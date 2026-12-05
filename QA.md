# NEXUS / 27 v1.0.0 release QA

Tested 5 December 2026 in Chromium 158. Both the downloadable HTML with networking disabled and the deployed GitHub Pages application passed the regression checks below. Hosted tests used a fresh browser context with no GitHub session. Optional provider calls used a controlled mock.

| Width × height | Module layouts checked | Result |
| --- | ---: | --- |
| 1440 × 930 | 17 | Pass |
| 1280 × 900 | 17 | Pass |
| 768 × 1024 | 17 | Pass |
| 390 × 844 | 17 | Pass |
| 360 × 800 | 17 | Pass |

At each width the tests opened every module and checked for page-level horizontal overflow. They exercised the drawer at all three narrow widths. The full interaction suite ran at desktop size. Separate keyboard checks covered the skip link, global search, Escape dismissal, a main heading on each view, labelled form inputs and named visible buttons.

## Regression results

- All 17 modules opened with the expected public data.
- Destination search, empty state, affordability filter, comparison and weighted decision engine.
- University sorting, four-way comparison, academic match, persistent application, shortlist CSV and print.
- Funding type filters, dated award amounts, EPOS and Chevening eligibility checks.
- Financial model, reserve/deposit/visa separation, dated FX, all stress levels, saved CSV, itemisation and invalid award duration.
- Arrival cost transfer and part-time income calculation.
- Skills, native language scales, custom portfolio milestones and career links.
- Calendar/reminders, notes, readiness, local persistence, validated import/export/reset round-trip.
- Offline assistant, global personal search, source inspection and all 484 record dialogs.
- Desktop, tablet and phone widths; mobile navigation, themes, no unexpected requests and no console exceptions.
- External provider request/response tested against a mock endpoint.
- Storage-denied memory fallback.

## Integrity and privacy

All 31 datasets, 484 records, 79 distinct source records, 111 explicit source references, 36 numbered citations, 26 destinations and 43 skills passed structural checks. The source objects and their order match the private original. The public research JSON is equal to the embedded payload. The only changed record identifier belongs to the blank public applicant template. The public export preserves the supplied source-membership caveat and the German visa-proof discrepancy.

Public files were checked for private applicant details, embedded credentials and workspace backups. Only the public application, research, artwork, release documentation and fresh empty-workspace screenshots are distributed. Local profile data, notes and financial plans stay in browser storage. The provider test confirmed that a test credential was excluded from the workspace. The optional provider requires an HTTPS endpoint, refuses credential-bearing URLs and redirects, sends only after confirmation, and renders output as text. Application external links allow HTTP(S). Invalid backup imports leave the existing workspace intact.

## Sharing and scope

The production HTML supplies canonical, Open Graph and large-image Twitter card tags directly in its head. The document, research files and image assets were retrieved over HTTPS without signing in. The banner is 1200 × 630. Platform rendering, cache expiry and link-preview settings vary by client. A preview already cached by a service may persist after a deployment.

Testing covers Chromium, its storage-denied fallback and a mock chat-completions provider. It does not certify assistive technology compatibility, real iOS/Android devices, production AI providers, or current admissions and visa rules.
