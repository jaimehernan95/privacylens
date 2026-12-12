# PrivacyLens

**Understand privacy text before you act.** Built by Team 07 for the Toronto Public Library AI for Digital Rights Hackathon (December 12, 2026).

[Live Demo](https://privacylens-8vbz.onrender.com/) · [Live Global Threats Globe](https://privacylens-8vbz.onrender.com/threats.html) · [Presentation Slides](https://privacylens-8vbz.onrender.com/slides.html) · [Architecture](docs/ARCHITECTURE.md)

## The problem

Everyday residents—especially newcomers and seniors—meet personal-data decisions in three moments written against them:
- **Suspicious messages:** urgent texts or delivery pretexts with lookalike links (`rn`→`m`, mixed alphabets, defanged domains) designed to create panic.
- **Privacy notices:** dense online store fine print that hides saved payment cards, marketing partner sharing, and missing retention periods.
- **Breach notices:** regulator-style updates that often omit discovery dates or leave exposure unclear.

Encryption is the last line of defense—but once someone is pressured into typing a SIN, password, or card number, encryption cannot undo exposure. **Awareness has to come first.**

## What works today

- **Three fictional examples on a separate How it works page:** Suspicious message (`Service Canada` SIN pretext), Privacy notice (`Larkfield Market` online store sign-up), and Breach notice (`Lakeside Public Library`). They show as neutral previews; risk colours appear only on results for your own upload or scan. Open it with **How does this work?** under Upload and Scan.
- **Upload file (multi-format) & Camera Scan:**
  - Accepts screenshots and photos (`PNG`, `JPG`, `WebP`, `GIF`, `BMP`) read **on-device** via self-hosted **Tesseract.js v5** (`vendor/tesseract/`) — images never leave the browser.
  - Accepts text files (`TXT`, `MD`, `HTML`, `CSV`, `LOG`), including Windows UTF-16 `.txt` files.
  - Live camera supports **QR scanning** (`jsQR`), **Capture & read text**, and **Take photo** (native phone camera autofocus).
- **Two-stage MCP Agent Pipeline (`POST /api/analyze` & `POST /mcp`):**
  1. **Orchestrator (`privacylens_orchestrate`):** Uses live AI when an organizer-approved `AI_API_KEY` is configured, or falls back automatically to the built-in deterministic rule engine (catching delivery pretexts, lookalike domains, `rn`→`m` / `0`→`o` / `1`→`l` swaps, mixed-alphabet Cyrillic/Latin homoglyphs, hidden zero-width characters, `@` redirect URLs, and unusual symbol insertions like `-@`).
  2. **Policy & Quote Reviewer (`privacylens_review`):** Verifies every quote verbatim against the source text, enforces no-legal-advice and no-"guaranteed safe" guardrails, attaches fixed-table **Do now** and **Keep an eye on** actions (PIPEDA/OPC for businesses, MFIPPA/IPC for municipal bodies, CAFC/Service Canada/Equifax/TransUnion), and outputs **Approval status** + **Confidence score**.
- **Red / Yellow / Green 4-part result card:** Risk colour + accessible shape icon, **What you uploaded → What it's asking → Do now → Keep an eye on**, verified quotes, and a mandatory disclaimer on Green (`No issue spotted`) cards.
- **Live Global Threats Globe (`threats.html`):** Interactive WebGL NASA Blue Marble + Night Earth 3D globe centered on **Toronto, Canada** (green beacon) with mouse/touch drag and zoom. Displays live, free, no-key public security feeds (`CISA KEV`, `SANS ISC`, and aggregated country/sector counts from `ransomware.live`). Country markers show reported counts and global scanner pulses—**never fabricated country-to-country flight paths**.
- **Header Share & QR modal:** One-tap Share button and QR popup sharing only the page address.

## How it works

```mermaid
flowchart LR
    subgraph Browser["Resident Browser (On-Device)"]
        Input["Upload file / Screenshot / Camera Scan / 3 Examples"]
        OCR["Tesseract.js OCR + jsQR (on device)"]
        UI["Red/Yellow/Green 4-Part Card + Approval & Confidence"]
    end

    subgraph Server["Node.js Server (server.js)"]
        Orch["MCP Agent 1: Orchestrator (Live AI if key set, else Rule Engine)"]
        Rev["MCP Agent 2: Policy & Quote Reviewer (verifies quotes + guardrails)"]
        Rules["Fixed Action Tables (PIPEDA/OPC, MFIPPA/IPC, CAFC)"]
        Threats["GET /api/threats (CISA KEV + SANS ISC + ransomware.live)"]
    end

    Input --> OCR --> Orch
    Input --> Orch
    Orch --> Rev --> Rules --> UI
    Threats -.->|"Toronto-centered 3D Earth"| UI
```

## Run locally

Requires Node.js 20 or later (zero npm package installs needed):

```sh
git clone https://github.com/jaimehernan95/privacylens.git
cd privacylens
npm start
```

Open <http://localhost:3000>. Run automated tests with `npm test` (8 tests covering routes, USPS delivery detection, store privacy notice, breach notice, homoglyph/lookalike spoofing, no-issue green disclaimer, and MCP JSON-RPC 2.0 endpoints).

## Honest limits & privacy guarantees

- **Not legal advice:** PrivacyLens summarizes what a text says and links to general public resources.
- **Green does not mean "guaranteed safe":** Green means none of the warning patterns checked by this tool matched.
- **Live AI vs. Rule Engine:** Every card clearly labels whether it ran with `LIVE AI`, `RULE-BASED CHECK`, or `PREPARED DEMO`. Without an `AI_API_KEY` set on Render, uploads use the rule-based engine + Reviewer.
- **OCR limits:** Basic on-device OCR reads printed and screen text well, but small handwritten pen marks added onto paper (such as `-@`) can be missed by OCR; physical tampering detection needs a specialized document-forensics model.
- **Privacy:** Fictional examples only. Images stay on your device for OCR. Text sent to `/api/analyze` is not stored or logged by our server. No user accounts or server-side history.
