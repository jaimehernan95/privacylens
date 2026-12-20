# PrivacyLens

**Understand privacy text before you act.** PrivacyLens helps everyday residents, newcomers, and seniors read a fictional message, privacy notice, or breach letter in plain language.

![PrivacyLens result card after checking a fictional suspicious text](docs/assets/privacylens-demo.png)

- Check a fictional file, screenshot, or camera scan and get a red, yellow, or green result card
- See what the text is, what looks suspicious, and what to do now and later
- Choose a next step on the result card; that choice stays on the page and is not stored
- Try three built-in examples even if the network or database is unavailable

## Demo

- Live: [https://privacylens-8vbz.onrender.com/](https://privacylens-8vbz.onrender.com/)
- How it works: [https://privacylens-8vbz.onrender.com/how-it-works.html](https://privacylens-8vbz.onrender.com/how-it-works.html)
- Presentation slides: [https://privacylens-8vbz.onrender.com/slides.html](https://privacylens-8vbz.onrender.com/slides.html) · Team 07: Deepiga Ganesan, Thais Lima, Vidhula Kooreti, Jaime Achircano
- Slide pictures and the logo are stored in this repository under `assets/` and served by the same site.
- Source: [https://github.com/jaimehernan95/privacylens](https://github.com/jaimehernan95/privacylens)

Team 07 already presented this live at the Toronto Public Library AI for Digital Rights Hackathon on December 12, 2026. The live site and slides are the current demo.

## Install / run

```sh
git clone https://github.com/jaimehernan95/privacylens.git
cd privacylens
npm start
```

Requires Node.js 20 or later. No npm install is needed. The demo works with no paid API keys: analysis falls back to the built-in rule engine, and the three fictional examples stay available locally.

Optional settings are listed in [`.env.example`](.env.example). Copy that file only if you want live AI or the optional Supabase example table.

```sh
npm test
```

## Use

1. Open the homepage and choose **Suspicious text**, **Store sign-up**, or **Breach notice**, or upload a fictional screenshot or text file.
2. Read the result card: risk level, what the text is, what looks suspicious, and what to do now and later.
3. Choose a next step, such as **I will not reply or click**. The follow-up stays on the page. Then use **Check another file** to try again.

## How it works

The browser reads images on the device. Text is checked by a two-stage pipeline: an orchestrator classifies the text, then a reviewer verifies quotes and applies fixed action tables. If `AI_API_KEY` is missing, the same pipeline uses the built-in rule engine.

Optional Supabase storage holds only the three public fictional examples. If that table is restoring or unreachable, PrivacyLens serves the built-in examples instead.

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · [docs/UI.md](docs/UI.md)

## Limitations

- Fictional examples only. Do not upload or scan real personal information.
- Not legal advice. Green means no warning signs matched; it does not confirm a message is safe.
- PDF and Word files are not supported yet. Use a screenshot or plain text.
- On-device text reading can miss small handwriting or faint print.
- Live AI is used only when an organizer-approved key is configured. Otherwise every check is rule-based.
- Uploaded text is not stored. There are no accounts and no history.

## Security

Report vulnerabilities as described in [SECURITY.md](SECURITY.md).

## License

MIT
