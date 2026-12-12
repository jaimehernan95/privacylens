# PrivacyLens

Team 07's prototype for exploring privacy information in fictional examples.

The initial plan is in [docs/PRD.md](docs/PRD.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), and [docs/CHECKLIST.md](docs/CHECKLIST.md). The team should review the plan before implementation.

## Try the demo

Open `index.html` in a web browser and select an example. No installation or network connection is needed. The results are prepared by hand; this version does not use AI and does not accept pasted text.

## QR codes and camera

- On an HTTPS deployment, the page shows a QR code for its own address, excluding query parameters and fragments. A device must be able to reach that address; VPN and firewall rules can block it.
- Choose **Start camera** to scan a QR code on a phone, tablet, or PC with a webcam. The camera requires a secure context (HTTPS or localhost), browser support, and permission. Frames are processed locally and the camera stops after scanning, when stopped manually, or when the page is hidden.
- Use only fictional or public codes. The scanner does not open links automatically; it displays HTTPS addresses without credentials, query parameters, or fragments for review. Other content is rejected.
- Offline QR libraries: [qrcode-generator 1.4.4](https://github.com/kazuhikoarase/qrcode-generator) (MIT) and [jsQR 1.4.0](https://github.com/cozmo/jsQR) (Apache-2.0); their licenses are in `vendor/`.

## Deploy later on Render

Create a Render Static Site connected to this repository. There is no build step; use the repository root (`.`) as the publish directory. After deployment, open the HTTPS address to generate the share QR code. Test access on the relevant VPN and workplace devices; this project cannot override network or camera policies.

This project is not legal advice. Do not enter real personal information or real documents.
