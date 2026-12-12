# PrivacyLens v2 build-kit review

This review compares the team's supplied v2 build kit with the prototype. It is not a claim that the team has approved the v2 plan.

## Covered or partly covered

| v2 request | Current status |
| --- | --- |
| Shorter statement and easier phone navigation | **Partial:** the local prototype has a shorter headline, compact example buttons, and shows the result before the source on smaller screens. The full three-panel design and mobile drawer are not built. |
| Phone and tablet layout | **Partial:** the local layout was checked at simulated widths of 375, 768, 1024, and 1366 pixels with no horizontal overflow. A physical-device test is still needed. |
| Readable labels and tap targets | **Partial:** the small status labels and demo controls were enlarged; a complete accessibility audit is still needed. |
| QR sharing | **Partial:** the QR code and share controls share the page address. A device's native share sheet may offer social apps. The QR scanner remains available. |
| Sample file upload | **Partial:** `.txt` files matching the three prepared fictional samples can be selected and recognized locally. Arbitrary text, images, and OCR are not supported. |
| Fictional examples and prepared answers | **Partial:** three examples work with local fallback and optional Supabase reads. Four new samples, grouped categories, and a follow-up comparison are not built. |
| Matching the real stack | **Yes:** the current app uses plain HTML/CSS/JavaScript and a Node server, not Next.js. |

## Not implemented

Arbitrary text input or analysis, image uploads, photo-to-text, AI analysis, `/api/analyze`, the proposed result-card actions, document history and comparisons, additional grouped examples, direct social integrations, and the full three-panel layout. Do not present the v2 screenshots, diagrams, claims, or proposed features as the current application.

## Points to resolve before more building

1. **Privacy and safety:** The hackathon prototype is limited to fictional examples and must not provide legal advice. The kit's real-document workflow, personal-history features, and legal-related actions need review with the team and a mentor; do not implement them as written.
2. **Team sign-off:** The v2 kit calls for the team to approve its scope and architecture before code. The approved first pass was mobile layout and navigation, not the whole kit.
3. **Evidence validation:** The kit's sample validator accepts an empty quote because every string contains `""`. Require a non-empty quote before matching. A matching quote alone still does not establish that a claim or advice is correct.
4. **Database migration:** The current shared-example table constrains IDs to three values, and the browser expects exactly three rows. Supporting new categories and IDs requires a reviewed migration for an existing table as well as interface changes; editing the original create-table script alone would not migrate it.
5. **Claims and sources:** The kit flags its fraud statistic and some action links for verification. Do not publish unverified numbers or imply that a provider, host, or server never stores data without checking its policies and actual behaviour.

## Suggested next pass

Have the team review the actual local demo and choose one small, fictional-only improvement. Test it with a keyboard and on a phone, and keep the prepared local examples available if the network fails.
