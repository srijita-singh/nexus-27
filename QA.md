# Application tests · 2.0.0

The release candidate was exercised in Chromium 158.0.8127.107 using Playwright, with an offline standalone file and a temporary HTTP origin serving the PWA under /nexus-27/. Synthetic workspace data was confined to isolated browser profiles. The repository screenshots show the candidate with an empty workspace.

| Test area | Result |
|---|---|
| 1440, 1280, 1024, 768, 390 and 360 CSS pixels | Each module rendered without document-level horizontal overflow. Responsive menu and theme changes passed. |
| Research and navigation | All 20 modules and 2,509 research records opened. Search, country and funding filters, comparisons, source inspection and personal search passed. |
| Academic and funding checks | English thresholds, marked missing evidence, recorded cohort-band comparison, work-duration and graduation checks passed. |
| Finance | Itemised and aggregate costs, cash vs expenditure, priced accommodation transfers, zero-interest loans, amortised repayments and both grace-interest models passed. |
| Career and learning | Course workload limits, four-part language practice, skill states, editable project tasks, career links and seven decision pathways passed. |
| Applications | Dossier and offer edits, dated replies, calendar reminders, CSV, print output and leap-day ICS ending on the next date passed. |
| Workspace | A stored v1 workspace migrated to v2 with its fields preserved. The rollback copy was retained. Export, reset, import, storage denial and invalid-file rejection passed. |
| Research updates | A cited local update appeared on its target record. A package with an unknown record was declined and personal progress remained available. |
| Offline and updates | Service worker installed on a scoped test origin. Offline reload and module navigation passed. A changed worker produced an update prompt; accepting it preserved local notes. |
| Optional AI | An isolated mock endpoint returned text. Its synthetic key did not enter workspace JSON. |
| Runtime and keyboard | Regression run completed without console exceptions or unexpected external requests. Keyboard search, dialog dismissal and printable programme profiles passed. |

Headless Chromium can test manifest contents, worker registration, cache updates and offline navigation. Native OS installation dialogs, screen-reader usability and Safari/Firefox rendering were not independently tested. Social metadata and the PNG are testable as public HTTP resources. WhatsApp, LinkedIn, Telegram and Discord maintain their own preview caches.

The release includes reproducible checks for the data, original features and new workflows. Run them from a git checkout with the v1.0.0 tag. The browser suites use Python Playwright and Chromium. Set CHROME_BIN if using an explicit Chromium binary. These tools are only needed for maintenance and testing.
