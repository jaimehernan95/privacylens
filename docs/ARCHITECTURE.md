# PrivacyLens — System Architecture (v2.1 Implemented)

## 1. End-to-End Architecture

```mermaid
flowchart LR
    subgraph Client["Resident Browser (On-Device)"]
        Upload["Upload file (TXT, MD, HTML, CSV, Images)"]
        Camera["Camera: QR (jsQR) + Text Capture / Take Photo"]
        OCR["Tesseract.js v5 WASM (self-hosted in vendor/tesseract/)"]
        Card["Risk card + next-step choice + Orchestrator/Reviewer Approval & Confidence"]
    end

    subgraph Server["Node.js Server (server.js — zero npm dependencies)"]
        Analyze["POST /api/analyze"]
        MCP["POST /mcp (JSON-RPC 2.0)"]
        Orch["Stage 1: Orchestrator Agent (Live AI if AI_API_KEY set, else Rule Engine)"]
        Rev["Stage 2: Policy & Quote Reviewer (verbatim quote check + guardrails + confidence)"]
        Rules["Fixed Action Tables (PIPEDA/OPC, MFIPPA/IPC, CAFC, Equifax/TransUnion)"]
        Threats["GET /api/threats (5-min cache: CISA KEV, SANS ISC, ransomware.live)"]
        Supa["GET /api/examples (optional read-only Supabase)"]
    end

    Upload --> OCR --> Analyze
    Upload --> Analyze
    Camera --> OCR
    Camera --> Analyze
    Analyze --> Orch --> Rev --> Rules --> Card
    MCP --> Orch
    MCP --> Rev
```

## 2. Two-Stage MCP Agent Pipeline (`POST /mcp` & `POST /api/analyze`)

| Stage | Tool Name | Responsibility |
| --- | --- | --- |
| **1. Orchestrator** | `privacylens_orchestrate` | Classifies text (`suspicious_message`, `privacy_notice`, `breach_notice`, `no_issue`), extracts organization, data types, red flags (including lookalike domains, `rn`→`m` / `0`→`o` / `1`→`l` swaps, mixed-script Cyrillic/Latin homoglyphs, zero-width chars, `@` URL tricks, and `-@` symbol obfuscation), and attaches fixed-table recommendations. Uses Live AI if `AI_API_KEY` is set; otherwise runs the deterministic rule engine. |
| **2. Reviewer** | `privacylens_review` | Independently checks every quote verbatim against the input (dropping unverified quotes), checks guardrails (no legal advice, no "guaranteed safe" verdicts, Green disclaimer required on `green` cards), and calculates a transparent **Approval status** (`Approved`, `Approved with edits`, `Needs human review`) and **Confidence score**. |

## 3. Global Awareness Globe (`threats.html`)

- Pure WebGL shader rendering self-hosted NASA Blue Marble + NASA Black Marble textures (`assets/earth-blue-marble.jpg`, `assets/earth-night.jpg`), with automatic 2D vector fallback.
- Centered on **Toronto, Canada** (`43.65°N, 79.38°W`) with a green home beacon.
- **No fabricated attack paths:** Red markers show aggregated recent incident counts by country (`ransomware.live`, stripped of extortion links/leak text); gold concentric ripples reflect global scanning pressure (`SANS ISC`); blue orbital nodes represent the global telemetry layer alongside the live `CISA KEV` exploited-vulnerability count.

## 4. What Is Real vs. Fallback

| Component | Live Deployment | Fallback / Limits |
| --- | --- | --- |
| On-device OCR & QR | Real (`vendor/tesseract/`, `vendor/jsQR.js`) | Images never leave the browser; handwritten pen marks on paper may be skipped by OCR |
| Analysis Engine | Live AI if `AI_API_KEY` is configured | Deterministic Rule-Based Engine + Reviewer (explicitly labeled on card) |
| MCP Server | Real JSON-RPC 2.0 at `POST /mcp` | Exposes `initialize`, `tools/list`, `tools/call` |
| Threat Feeds | Real live public feeds via `GET /api/threats` | 5-min server cache; honest offline state if unreachable |
| Storage | None for user text or images | Optional read-only Supabase table for fictional examples; local examples if Supabase is unset or restoring |
