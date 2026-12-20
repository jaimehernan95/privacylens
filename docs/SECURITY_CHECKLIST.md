# Hackathon Security Checklist: PrivacyLens

Practical release check, not a compliance certificate.

**Owner:** Team 07 · **Date:** 2026-12-20 · **Environment:** Local and Render production

## 1. Quick release gate
- [x] **Secrets:** `.env` and `.env.*` are ignored; only `.env.example` is committed. Evidence: `.gitignore`.
- [x] **Dependencies:** Zero npm runtime dependencies. Evidence: `package.json`.
- [x] **Inputs:** `/api/analyze` rejects empty, non-JSON, and over-long text. Evidence: `test/server.test.js`.
- [x] **Injection and output:** Result text is written with `textContent`. Supabase reads use a fixed table query.
- [x] **Access control:** No user accounts. Public demo routes are read-only except analysis of submitted fictional text.
- [ ] **Abuse limits:** Request body size is limited. Public endpoints do not yet have a rate limit. Follow-up.
- [x] **Data and database:** Optional Supabase table is fictional examples only, with RLS and anon SELECT. User uploads are not stored.
- [x] **Errors and logs:** API errors return short messages, not stack traces.
- [x] **Deployment:** Render serves HTTPS. CSP, `nosniff`, and `frame-ancestors 'none'` are set.
- [x] **Public demo:** Golden path uses fictional examples only.

## 2. Add when the feature applies
- [x] **Authentication/session:** N/A. No accounts.
- [x] **Uploads:** Browser accepts size and type limits. Images stay on the device for OCR. Server analyzes text only.
- [x] **User-controlled URLs / webhooks:** N/A for the core check. Threat feeds are server-side public sources with timeouts.
- [x] **AI / agents:** Provider keys stay server-side. Quotes are verified against the source text.
- [x] **AI-assisted development:** No secrets belong in prompts or screenshots.
- [x] **Payments / sensitive data:** N/A. Demo forbids real personal information.
- [x] **Cross-origin/browser protections:** CSP is same-origin. Inline slide CSS/JS was moved to files.

## 3. Five-minute threat check
- **Most valuable data or action:** Uploaded text, if a visitor ignored the fictional-only warning.
- **Likely abuse path:** Sending real personal information to `/api/analyze`, or flooding the public analyze endpoint.
- **Highest-impact mitigation tested:** Server does not store analyze payloads; homepage warns against real personal information.
- **Known risk accepted for demo:** No rate limit yet on public endpoints.

## 4. Evidence and follow-up
| Check / finding | Evidence or reproduction | Severity | Owner | Status |
|---|---|---|---|---|
| Analyze input limits | `npm test` | Med | Team 07 | Done |
| Examples stay available without Supabase | `GET /api/examples` returns local fictional rows | Low | Team 07 | Done |
| No public rate limit | Review of `server.js` | Med | Team 07 | Follow-up |
