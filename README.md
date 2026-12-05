# NEXUS / 27

**Global Education Intelligence System**  
Application release 1.0.0 · Research snapshot 4 December 2026

![NEXUS / 27 social banner](assets/og-banner.png)

[Open NEXUS / 27](https://srijita-singh.github.io/nexus-27/) · [Download the standalone edition](https://github.com/srijita-singh/nexus-27/releases/tag/v1.0.0) · [Data dictionary](DATA_DICTIONARY.md) · [Changelog](CHANGELOG.md)

## Screenshots

The public command centre at desktop and phone widths, captured from the deployed application with a fresh workspace.

![Desktop command centre](assets/desktop.png)

[View the mobile screenshot](assets/mobile.png) · [Release QA](QA.md)

## Architecture

GitHub Pages serves the static HTML entry point from the root of the production branch. Vanilla JavaScript renders 17 modules from an embedded JSON snapshot. The geometric map, CSS, calculations and search index run locally. The assets directory contains sharing artwork and launcher icons. No build step or server-side account is required.

## Open the workspace

Download **NEXUS_27.html** and open it in a modern browser. On a phone, choose a browser that runs JavaScript in downloaded HTML files. Embedded document previews can restrict JavaScript, downloads or storage. The HTML contains the application, map, styles, research records and report text. It runs offline without an account, installation or API key.

The research JSON and source directory are also supplied separately for inspection or reuse. The application requires only the HTML file.

## A first decision

1. Open **Country explorer**, select Germany, and inspect the funding-first assessment, living estimates, visa evidence, work restrictions and post-study information. Choose **Use destination focus** to carry Germany into other modules. Select **All destinations** to clear it.
2. Open **University discovery → TU Darmstadt**. Review the summer 2027 deadline, academic competence wording and alternatives for English evidence. Open **Edit academic profile** to enter test scores. See how the result changes when one listed test route reaches its threshold.
3. Select **Build budget** in the programme profile. Its supplied duration carries into the planner. The research provides German monthly living envelopes. Enter the applicable tuition and personal expenses, mark confirmed zeroes explicitly, and review the unresolved fields.
4. Open **Accommodation**, price any extra nights and refundable deposit, and transfer the quote with confirmation. The recurring rent fields affect the itemised method. The envelope method always uses its single monthly total.
5. Save the financial scenario, return to the programme and choose **Track application**. Add notes, complete the individual document checklist and set the stage. A dated application appears in the calendar. A matching research deadline and application date share one calendar entry.
6. Use **Personal workspace → Notes & backup** to export a restorable workspace file.

## What each module does

| Module | Working controls and results |
| --- | --- |
| Command centre | Opens linked destinations from an offline map, shows the research shortlist, upcoming local dates, applicant evidence gaps, preparation, funding and recent opportunities. |
| Country explorer | Filters 26 destinations by region, monthly cost, documented funding, language and post-study evidence. Compares up to six dossiers. Shows comparable INR living-cost bars and a separate personal weighted ranking. |
| University discovery | Searches, sorts and filters 10 programmes at nine universities. Opens academic and financial evidence, tracks individual applications, saves favourites, compares up to six programmes and exports the shortlist as CSV. Pisa has two distinct programmes. |
| Scholarships | Filters 14 funding records, including closed cycles and routes awaiting verification. Opens package components, source links, eligibility checks and editable preparation checklists. A route can be saved or modelled in a budget. |
| Financial planner | Maintains a draft per destination, models programme costs, arrival cash and financial proof, supports three research living scenarios where supplied, compares saved financial scenarios and exports CSV. |
| Accommodation | Compares sourced housing channels, records a verification checklist, calculates extra arrival accommodation and settlement, and transfers the confirmed quote to a budget. |
| Student employment | Shows country-specific rules and sourced wages, supports nine example job categories and four settings, and compares hypothetical gross monthly earnings with a monthly living estimate when available. |
| Applications | Creates researched or custom applications, edits ten possible stages, records notes and deadlines, tracks eleven document/evidence items per application and prints a plan. |
| Deadline calendar | Provides month and timeline views, filters past-due personal tasks, shows upcoming dates, records priorities, and supports editable local reminders with lead times and completion status. |
| Skills academy | Searches 43 skills across five disciplines, filters the priority matrix, records five learning states, links evidence projects, and opens course sources and learning roadmaps. |
| Language centre | Connects 16 language records to destinations, separates admission and career targets, records current and target levels, practice hours and examination notes. |
| Project laboratory | Tracks milestones, repositories and evaluation notes for seven supplied project themes. Supports custom projects, dataset briefs, technologies and deliverables. |
| Career pathways | Maps nine roles to skills and projects, with a destination’s language and post-study context. Missing salary, demand and internship evidence stays visible. |
| Student experiences | Filters four supplied insight records by country or topic. Opens the original discussions and their source metadata. Publication periods and source dates retain their separate meanings. |
| Research assistant | Answers common questions from embedded data, computes a budget from a personal draft, or finds matching records. Provides a separately configured external-provider mode. |
| Personal workspace | Collects saved items, preferred destinations, academic evidence, financial scenarios, personal notes, preparation weights, and export/import/reset controls. |
| Sources & methodology | Explains classifications and reconciliation, searches all 79 source entries, exposes all 31 datasets with raw records, and opens each of the 15 report pages offline. |

Use **Ctrl K** or **Cmd K** to search across research, personal applications, tasks, custom projects, scenario titles and saved notes. The theme button changes between dark and light. Tab and Enter work throughout the interface. Escape closes a record dialog. Wide tables scroll horizontally on small screens.

## How to read a match

**Research rank** is the report’s funding-sensitive judgement. Its approximate weights are 30% affordability, 30% funding, 20% academic fit and 20% career/post-study potential.

**Personal destination score** uses seven user-rated dimensions. Enter a rating from 0 to 5 for each dimension with a positive weight. Higher means more desirable, including an easier language transition. The result is the sum of rating × weight divided by the sum of weights. An unrated active dimension or zero total weight prevents a score.

**Readiness** is the percentage of active checklist weights marked complete under Personal workspace. A newly opened workspace has no completed tasks. The score describes recorded preparation.

**Academic matching** compares entered IELTS or TOEFL scores against the supplied numeric routes where available. A lower score flags the entered route. Equivalents, credit recognition, degree relevance, score validity and committee decisions require manual review. CGPA alone does not establish admission probability.

**Scholarship matching** highlights documented cut-offs, entered work duration or percentage, and missing evidence. The Chevening check is cycle-specific. A passing work-duration check for EPOS still requires qualifying professional experience. Funding filters include positively documented fields only. The report's “no universal two-year minimum” does not establish a zero-work requirement in every call.

## Financial model

All cost inputs use the selected destination’s currency. The results can also be displayed in INR. Enter an exchange rate as **INR per one unit of plan currency**, with its date. The snapshot supplies EUR 100.778, USD 92.9772, JPY 0.578687, KRW 0.070564 and TWD 2.81383. Other currencies require an entered rate. A Saudi plan uses SAR, while the reported KAUST stipend is denominated in USD. Convert the confirmed award separately before entering SAR.

A new country draft uses an illustrative 24-month duration. A fixed programme duration replaces it on selection. KAUST’s 18–24 month range requires a personal duration choice. City and accommodation type describe the plan. Enter the actual quote or personal estimate when the research lacks a city-level amount.

| Result | Calculation |
| --- | --- |
| Monthly living | Either one aggregate envelope or rent + food + transport + utilities + insurance + other. |
| Annual recurring cost | Annual tuition + 12 × monthly living. |
| One-off expenditure | Visa fee + flights + initial settlement + extra temporary housing. |
| First year including one-offs | Annual recurring cost × min(12, duration in months) / 12 + one-off expenditure. |
| Programme expenditure | Annual recurring cost × duration in months / 12 + one-off expenditure. |
| Tuition support | Lower of total tuition and confirmed annual tuition support × duration / 12. |
| Cash support | Confirmed monthly stipend × funded months. Funded months cannot exceed programme duration. |
| Net expenditure | Programme expenditure less tuition support and cash support, floored at zero. |
| Overall funding needed | Programme expenditure + refundable deposit + emergency reserve − tuition support − cash support, floored at zero. |
| Funding gap | Overall funding needed less available own funds, floored at zero. Unknown own funds leave the gap unknown. |
| Cash needed on arrival | First month’s living + one-off costs + deposit + reserve + net tuition due at arrival − confirmed stipend available by arrival, floored at zero. |
| Visa proof | A separate evidence reference. The Finnish monthly threshold is annualised in the budget field. The dossier shows the source period. |
| Currency stress | Funding needed × base INR rate × 1.05, 1.10 or 1.15. |

**Missing values matter.** Enter 0 only when an expense is zero under the chosen scenario. Blank costs yield explicitly partial subtotals. A reserve and a refundable deposit affect cash needs. They stay outside actual expenditure. Arrival cash and visa proof remain separate views of liquidity. Adding them to whole-programme expenditure would double-count funds.

Tuition is prorated linearly. For varying fees or tuition support, use an annual equivalent across the chosen duration and enter the actual net tuition due on arrival separately. Model a confirmed housing benefit through the remaining out-of-pocket housing cost. An award selection loads its terms. Only entered confirmed amounts are deducted. Stipend received by arrival is a timing subset of the total stipend.

Switching the lifestyle replaces the aggregate envelope with the selected country estimate where one exists. An itemised plan uses its own values. Changing one never adds the other. Price temporary nights only when they are additional to the recurring housing period. Hypothetical work income stays outside all guaranteed-funding and visa-proof calculations.

## Persistence, exports and printing

- Workspace edits use browser localStorage. Forms with a Save button commit on submission. Valid financial draft changes save on change. Use named scenarios to retain multiple alternatives for a destination.
- Exported workspace JSON includes personal information. Keep the backup under your control. The JSON files named **RESEARCH** and **SOURCES** serve a different purpose and cannot replace a personal workspace backup.
- Import checks the schema version, data types, linked IDs, numeric bounds, dates, progression states and financial invariants before asking to replace existing progress. Files larger than 4 MB are rejected. A rejected import preserves the current workspace.
- If browser storage is unavailable, full or unreadable, the application displays a notice. In-memory progress remains exportable. Browser storage behaviour can differ by file path, browser, private mode and device.
- Export personal notes as text, saved university programmes as CSV, and active/saved financial comparisons as CSV. Use a programme or scholarship profile’s print control, or print an application plan. Choose **Save as PDF** in the browser print dialog.
- Calendar reminders appear while the workspace is open. External source pages require internet access.

## Optional AI connection

The local assistant works immediately. The **External provider** tab accepts a full HTTPS chat-completions endpoint, model and key. The browser must be allowed to call that endpoint from the file’s origin. The application requests confirmation before sending the question and matching research excerpts. Provider credentials stay in memory and are excluded from workspace exports. Model output displays as text and cannot edit workspace state. The optional integration was tested with a simulated compatible endpoint. No live provider account or key was used.

## Research integrity and testing

The application embeds all 484 supplied records and all 79 supplied source entries. The standalone and embedded source arrays are equal. All 15 report pages are included. Identifying passages were edited for public distribution. The supplied metadata describes reconstructed identifiers and unverified original directory membership. Those labels are preserved. The public research download matches the payload embedded in the public HTML. The applicant record starts blank and uses an anonymous ID. The Chevening graduation check uses the year entered locally. The private original is preserved separately.

Germany’s report gives €11,904 annually and €1,091 monthly. The annual amount divided by 12 is €992. Both reported figures remain visible. Verify the applicable rule and date with the authority. Programme-specific coverage is concentrated in Germany, Italy and KAUST. The source archive supplies no comparable cross-country series of graduate net salaries.

Browser verification used Chromium 158 with networking disabled in the original private release. The public release was tested both offline and on GitHub Pages at widths of 1440, 1280, 768, 390 and 360 CSS pixels. Tests exercised all 17 modules, all 484 record dialogs, searches, filters, comparisons, eligibility states, calendar and project edits, housing transfers, work income, financial calculations, printable output, CSV downloads, workspace restore and invalid-import handling. Storage denial and an optional mock-provider call were tested in isolated contexts. Desktop and mobile browser engines other than Chromium were not independently exercised.
