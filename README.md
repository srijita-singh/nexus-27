# NEXUS / 27

Global Education and Career Intelligence System · **v2.0.0**

[Open the application](https://srijita-singh.github.io/nexus-27/) · [Download the release](https://github.com/srijita-singh/nexus-27/releases/tag/v2.0.0) · [Research coverage](RESEARCH_REPORT.md)

![NEXUS / 27 social banner](og-v2.png)

Compare postgraduate programmes, scholarships, housing and employment evidence. Model the money needed before departure, plan professional preparation, and track offers in one offline-capable workspace.

## Start with one decision

1. Open **University discovery**, select a programme, inspect the source and save it. Add a second programme to compare admission requirements, duration and deadlines.
2. Open **Build budget**. Choose the correct currency and enter actual tuition or a clearly labelled estimate. Use a room from the accommodation shortlist, then check the no-job case, loan repayment and the effect of a late stipend.
3. Use **Decision studio** to compare applying now, waiting, funding routes and a loan. Unknown figures remain visible. Academic positioning requires comparable published evidence and your own prerequisite review.
4. Track an application, draft its statement of purpose, enter a confirmed offer and download an all-day calendar event. Then put a course in the **Learning planner** and check whether it fits your working week.
5. Use **Personal workspace → Notes & backup** to export local progress. The public release starts blank.

## Coverage and evidence

| Area | Included |
|---|---:|
| Destinations / institutions / programmes | 26 / 153 / 282 |
| Funding records / community discussions | 102 / 117 |
| Skills / learning resources / portfolio projects | 83 / 120 / 20 |
| Data collections / records including sources / sources | 41 / 2,509 / 831 |

The 17 original modules are joined by Learning planner, Decision studio and Research maintenance. Degree listings establish a place to investigate. A closing date, fee, funding award and personal admission outcome each need distinct evidence. City prices include different units and housing types. Four occupational earnings benchmarks and three employer advertisements provide examples. The coverage report details what remains unknown.

## Offline use and installation

Download **NEXUS_27.html** from the release and open it in a modern browser. Research data, map, styles, search and calculations are embedded. No registration, API key or installation is required. External source pages require internet access.

For the installable edition, open the live site once while connected. A compatible browser can offer Install or Add to Home Screen after the service worker and application assets are available. Browser storage policies and OS installation controls vary. Local reminders appear while NEXUS is open. Import a downloaded ICS file into your chosen calendar for external reminders.

## Architecture and maintenance

GitHub Pages serves the static root directory. The HTML uses vanilla JavaScript and browser storage. The extension is maintained in `development.js` and embedded into `index.html`. The service worker caches the application shell within the repository subdirectory. New versions notify open sessions before changing the offline cache. Published research and local workspace data have independent schemas.

The release ZIP includes the standalone HTML, PWA entry point and assets, research and source JSON, five subject downloads, the evidence and corrections reports, migration documentation and engineering checks. Original release history and the seven development checkpoint ZIPs remain available in the repository.

[Data dictionary](DATA_DICTIONARY.md) · [Research corrections](RESEARCH_CORRECTIONS.md) · [Verification](VERIFICATION.md) · [Browser tests](QA.md) · [Privacy](PRIVACY.md) · [Migration and updates](MIGRATION.md) · [Version history](CHANGELOG.md)

## Application views

![Desktop command centre](desktop-v2.png)

[Mobile command centre](mobile-v2.png)

No new software licence has been selected. Individual linked publications and public project datasets retain their own terms.

For a maintenance checkout, run `python nexus_embed.py` after changing the embedded extension or research payload, followed by `python nexus_integrity.py`. Run `python nexus_regression.py` and `python nexus_features.py` with a Playwright-compatible Chromium available. The published HTML itself needs no build step.

## Programme research updates

In **University discovery → Advanced search and ranking**, enter a phrase or set the facets directly. Review the interpreted chips, change the currency and save the search locally. The ranking explanation shows the evidence contributing to each result. Programme-linked awards and country funding routes have different weights. Past awards labelled closed or historical are excluded from the funding matches. Sparse records may have no comparable annual tuition.

Programme, destination and calendar views include **Admission, fee and policy timeline**. The 30 sourced observations include five cycles of applications, admissions and accepted places for Helsinki Data Science and Computer Science. Separate records cover institution-wide rounds, Chevening windows, HKU fees and the UK graduate route. The estimate uses past comparable deadlines; each source retains its cycle and scope.

In **Student experiences → Community signals**, add a public link with your own short summary. Assign a programme or country for it to appear in the corresponding record. Curation and filter presets are part of your local workspace backup. The scheduled Reddit collector requires Reddit-approved OAuth access and repository secrets named `REDDIT_CLIENT_ID` and `REDDIT_CLIENT_SECRET`. An optional `REDDIT_USER_AGENT` identifies the registered client. Without approved credentials the collector skips collection. It requests public metadata through OAuth and publishes a rolling set of topic labels, post IDs, links and dates. It does not publish account names, post titles or bodies. The public feed is loaded only when requested. GradCafe, Quora and alumni links can be added manually.

In **Financial planner → Exchange-rate reference**, refresh a Frankfurter reference quote and choose whether to use it. The quote retains its rate date, retrieval timestamp and URL. A failed refresh keeps the saved rate. In **Research maintenance → Changes**, check the embedded snapshot or refresh the monitored proposals. The scheduled monitor reads annual tuition and application closing dates from the two supported Helsinki programme pages. You can propose a cited change for any programme. Approval, dismissal and reopening are local decisions. Approved observations appear on the relevant programme and the original values stay available.

The `Refresh research observations` GitHub Actions workflow runs daily and on demand. It writes only the public feed JSON files. GitHub must permit workflow writes on the production branch. A failed source lookup cannot alter the catalogue. After editing the embedded application, run `python nexus_embed.py` as before. Run `research_tools_test.py` alongside the existing integrity, browser regression, migration and evidence tests. No developer tools are required to open the standalone file.
