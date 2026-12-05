# NEXUS / 27 data dictionary

Release 1.0.0 · Supplied data schema 1.0.0 · Research snapshot 2026-12-04

## Files and integrity

The application embeds the supplied research payload without changing its data model. The checksums below identify the privacy-reviewed public downloads. The independent source directory and the embedded source list are equal in content and order.

| File | SHA-256 |
| --- | --- |
| NEXUS_27_RESEARCH.json | `601a08ec9dc9498e024a214ee156a0dd369445a4cfbdb4bb1a452580554bb47e` |
| NEXUS_27_SOURCES.json | `ee9bfae8d08aa86f3822af6476ae47f3abc4acff352520d284cfc7a402fd704e` |

## Top-level schema

| Key | Meaning |
| --- | --- |
| data | Object containing all 31 named arrays. |
| fx | Mapping from ISO currency code to INR per unit, using the snapshot date. |
| date | Research date, 2026-12-04. |
| pages | Fifteen ordered strings containing the report text with personal details removed. Element zero represents page one. |
| metadata | Provenance, schema version, known conflicts, prior reconstruction metadata and limits of validation. |

The standalone source file contains metadata and sources. The archive describes a recovered set of 79 citation URLs. The report describes an earlier 54-entry directory whose exact membership is unknown. Except for the unreferenced applicant identifier, all supplied identifiers are retained, including the labels reconstructed and reconstructed_from_report_citation.

## Shared record fields

| Field | Meaning |
| --- | --- |
| `id` | Unique within its dataset. The public applicant template has the anonymous ID applicant. |
| `title` | Human-readable record name. |
| `page` | One-based PDF page, or null when there is no assigned page. |
| `sources` | Printed numeric bibliography references as supplied. |
| `source_ids` | Supplied keys into data.sources. Includes additional report-citation records where available. |
| `status` | Record-level classification from the dataset. |
| `id_origin` | Provenance of the identifier itself. |
| `original_id` | Earlier machine-file identifier if known. The supplied file keeps this field null. |
| `snapshot_date` | Research snapshot date. An ISO date does not establish present-day validity. |

Null means unknown or unavailable. Empty source arrays mean the record has no supplied explicit reference in that field. A false flag is distinct from null. The database keeps local currency, period, dates and conditions together. Workspace changes never overwrite source values.

## Category inventory

| Dataset | Records | Purpose and relationships |
| --- | ---: | --- |
| `applicant_profile` | 1 | Blank applicant template with private profile fields withheld. Personal edits are stored separately. |
| `countries` | 26 | The 26 destinations in the report’s funding-first order. Region and approximate latitude/longitude drive the offline map. Rank is an analyst judgement. |
| `universities` | 9 | One institutional identity per university. Join programmes.university to id. official_url can be a cited programme or provider page. |
| `programmes` | 10 | One entry per programme, including two distinct Pisa routes. months is a fixed duration only when supplied. Preserve duration_note for variable pathways. associated_funding contains scholarship IDs. |
| `scholarships` | 14 | Funding route, package components, conditions and cycle status. Text values can be annual, monthly, per-semester or aggregate amounts. Preserve their units. Unknown eligibility flags mean no positive evidence. |
| `tuition_fees` | 4 | Country or programme-specific fee benchmarks. low/high use the recorded currency and scope. A country key does not make a programme fee representative nationally. |
| `living_costs` | 6 | Six monthly analyst scenario sets. budget, average and comfortable are envelopes in the source currency. Do not add itemised monthly expenses to these totals. |
| `accommodation` | 26 | Country housing channels and availability evidence. Most deposits, lease lengths, utilities and women-only availability are unknown. A platform mention gives no guarantee of a room. |
| `part_time_jobs` | 26 | Country-specific student work rules, including permission and term caveats. Monetary fields are in the accompanying currency. Interpret average earnings and hourly wages independently. |
| `student_visa_rules` | 26 | Proof amount, currency and source period. Preserve annual, academic-year and monthly periods. Financial proof is a liquidity/evidence constraint. |
| `post_study_work` | 26 | Post-study routes linked to destination. A route grants conditional permission; the data do not establish permanent residence or employment. |
| `career_prospects` | 9 | Nine target roles and their suggested skill names. Country demand, internship and gross/net salary fields retain source nulls. |
| `admission_requirements` | 10 | Programme-specific formal entry evidence. IELTS/TOEFL are alternative numeric routes where present. Text conditions require manual review. |
| `reddit_insights` | 4 | Four community insight records. Includes takeaway, source platform, geography, topic and publication period where supplied. Source-directory dates can be more precise. |
| `application_deadlines` | 6 | Six dated research entries with category and linked_record. Resolve the linked ID against programmes or scholarships using category. Preserve institutional deadlines and closed cycles. |
| `preparation_roadmap` | 5 | Research preparation priorities across five relative horizons. A time horizon is a planning recommendation, not a calendar deadline. |
| `risks_and_tips` | 8 | Eight supplied cautions covering funding, accommodation, application evidence and the documented German arithmetic discrepancy. |
| `sources` | 79 | The complete 79-entry supplied source directory. The initial 31 identifiable bibliography entries contain all 36 printed citation numbers. Other records retain their report citation metadata. |
| `technical_skills` | 43 | The 43 skill records used in the academy. Includes group, priority, prerequisites, evidence project, learning material and unknown credential/time fields. |
| `programming_languages` | 6 | Programming-language subset. skill links to the full technical_skills record. |
| `ai_ml_skills` | 11 | AI and ML subset. skill links to the full technical_skills record. |
| `data_engineering_skills` | 10 | Data engineering subset. skill links to the full technical_skills record. |
| `research_skills` | 6 | Research skills subset. skill links to the full technical_skills record. |
| `certifications` | 1 | Supplied guidance on credential evidence. The null credential field preserves the lack of a verified required certification. |
| `learning_resources` | 4 | Four named resources. When a direct resource URL is null, source_ids may still point to a provider page. |
| `language_requirements` | 16 | Admission context, recommended career targets, exam systems and country sets. CEFR and native exam scales must retain their individual meanings. |
| `language_examinations` | 8 | Eight examination-system records. Programme thresholds are stored with admission_requirements when quantified. |
| `country_language_matrix` | 29 | Country/language relationships with recommended career targets. A recommendation is distinct from a formal admission minimum. |
| `portfolio_projects` | 7 | Seven research-recommended project themes. field_note identifies implementation-authored briefs, exercises, milestones and deliverables in the supplied JSON. |
| `learning_roadmap` | 5 | Five learning horizons and recommended activities. The supplied record set remains independent of preparation_roadmap. |
| `skill_priority_matrix` | 43 | Priority and project linkage for each technical skill. Join skill to technical_skills and project to portfolio_projects. |

## Dataset schemas

The following tables list every category-specific field observed in the supplied file. Each record also has the shared fields above. Types describe observed JSON values. A field containing only null has no inferred numeric or string type. “Present” counts keys, including explicit nulls.

### applicant_profile

Blank applicant template with private profile fields withheld. Personal edits are stored separately.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `cgpa` | null | 1/1 | 1 |
| `current_skills` | null | 1/1 | 1 |
| `degree` | null | 1/1 | 1 |
| `employer` | null | 1/1 | 1 |
| `employment` | null | 1/1 | 1 |
| `graduation_year` | null | 1/1 | 1 |
| `gre` | null | 1/1 | 1 |
| `home` | null | 1/1 | 1 |
| `household_finances` | null | 1/1 | 1 |
| `ielts` | null | 1/1 | 1 |
| `institution` | null | 1/1 | 1 |
| `job_title` | null | 1/1 | 1 |
| `math_credits` | null | 1/1 | 1 |
| `nationality` | null | 1/1 | 1 |
| `percentage` | null | 1/1 | 1 |
| `programming_credits` | null | 1/1 | 1 |
| `responsibilities` | null | 1/1 | 1 |
| `salary` | null | 1/1 | 1 |
| `savings` | null | 1/1 | 1 |
| `social_category` | null | 1/1 | 1 |
| `toefl` | null | 1/1 | 1 |
| `transcript` | null | 1/1 | 1 |
| `verification_note` | string | 1/1 | 0 |
| `work_months` | null | 1/1 | 1 |

### countries

The 26 destinations in the report’s funding-first order. Region and approximate latitude/longitude drive the offline map. Rank is an analyst judgement.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `coverage` | string | 26/26 | 0 |
| `currency` | string | 26/26 | 0 |
| `judgement` | string | 26/26 | 0 |
| `lat` | number | 26/26 | 0 |
| `lon` | number | 26/26 | 0 |
| `rank` | number | 26/26 | 0 |
| `reason` | string | 26/26 | 0 |
| `region` | string | 26/26 | 0 |

### universities

One institutional identity per university. Join programmes.university to id. official_url can be a cited programme or provider page.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `city` | null, string | 9/9 | 2 |
| `country` | string | 9/9 | 0 |
| `official_url` | null, string | 9/9 | 4 |

### programmes

One entry per programme, including two distinct Pisa routes. months is a fixed duration only when supplied. Preserve duration_note for variable pathways. associated_funding contains scholarship IDs.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `assessment` | string | 10/10 | 0 |
| `associated_funding` | array | 10/10 | 0 |
| `country` | string | 10/10 | 0 |
| `deadline` | null, string | 10/10 | 8 |
| `difficulty` | string | 10/10 | 0 |
| `duration_note` | null, string | 10/10 | 9 |
| `language` | null, string | 10/10 | 9 |
| `months` | null, number | 10/10 | 1 |
| `rank` | number | 10/10 | 0 |
| `tuition` | null, string | 10/10 | 9 |
| `university` | string | 10/10 | 0 |

### scholarships

Funding route, package components, conditions and cycle status. Text values can be annual, monthly, per-semester or aggregate amounts. Preserve their units. Unknown eligibility flags mean no positive evidence.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `application_link` | null | 14/14 | 14 |
| `competitiveness` | null, string | 14/14 | 13 |
| `country` | string | 14/14 | 0 |
| `criteria` | string | 14/14 | 0 |
| `deadline` | null, string | 14/14 | 10 |
| `documents` | null, string | 14/14 | 12 |
| `funding_type` | string | 14/14 | 0 |
| `housing` | null, string | 14/14 | 10 |
| `indian_route` | boolean, null | 14/14 | 13 |
| `institutions` | null, string | 14/14 | 2 |
| `insurance` | null, string | 14/14 | 13 |
| `link_note` | string | 14/14 | 0 |
| `no_universal_work_minimum` | boolean, null | 14/14 | 9 |
| `stem` | boolean, null | 14/14 | 12 |
| `stipend` | null, string | 14/14 | 7 |
| `travel` | null, string | 14/14 | 10 |
| `tuition` | null, string | 14/14 | 6 |
| `verification_note` | string | 4/14 | 0 |

### tuition_fees

Country or programme-specific fee benchmarks. low/high use the recorded currency and scope. A country key does not make a programme fee representative nationally.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `country` | string | 4/4 | 0 |
| `currency` | string | 4/4 | 0 |
| `high` | number | 4/4 | 0 |
| `low` | number | 4/4 | 0 |
| `scope` | string | 4/4 | 0 |

### living_costs

Six monthly analyst scenario sets. budget, average and comfortable are envelopes in the source currency. Do not add itemised monthly expenses to these totals.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `average` | number | 6/6 | 0 |
| `budget` | number | 6/6 | 0 |
| `comfortable` | number | 6/6 | 0 |
| `country` | string | 6/6 | 0 |
| `currency` | string | 6/6 | 0 |
| `unit` | string | 6/6 | 0 |

### accommodation

Country housing channels and availability evidence. Most deposits, lease lengths, utilities and women-only availability are unknown. A platform mention gives no guarantee of a room.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `availability` | null | 26/26 | 26 |
| `channels` | null, string | 26/26 | 23 |
| `country` | string | 26/26 | 0 |
| `deposit` | null | 26/26 | 26 |
| `lease_months` | null | 26/26 | 26 |
| `utilities` | null | 26/26 | 26 |
| `women_only` | null | 26/26 | 26 |

### part_time_jobs

Country-specific student work rules, including permission and term caveats. Monetary fields are in the accompanying currency. Interpret average earnings and hourly wages independently.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `average_monthly_earnings` | null, number | 26/26 | 25 |
| `country` | string | 26/26 | 0 |
| `currency` | string | 26/26 | 0 |
| `hourly_wage` | null, number | 26/26 | 25 |
| `tax` | null | 26/26 | 26 |
| `term_rule` | null, string | 26/26 | 10 |

### student_visa_rules

Proof amount, currency and source period. Preserve annual, academic-year and monthly periods. Financial proof is a liquidity/evidence constraint.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `country` | string | 26/26 | 0 |
| `currency` | string | 26/26 | 0 |
| `period` | null, string | 26/26 | 23 |
| `proof_amount` | null, number | 26/26 | 23 |

### post_study_work

Post-study routes linked to destination. A route grants conditional permission; the data do not establish permanent residence or employment.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `country` | string | 26/26 | 0 |
| `pathway` | null, string | 26/26 | 17 |

### career_prospects

Nine target roles and their suggested skill names. Country demand, internship and gross/net salary fields retain source nulls.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `demand` | null | 9/9 | 9 |
| `gross_salary` | null | 9/9 | 9 |
| `internship` | null | 9/9 | 9 |
| `net_salary` | null | 9/9 | 9 |
| `skills` | array | 9/9 | 0 |

### admission_requirements

Programme-specific formal entry evidence. IELTS/TOEFL are alternative numeric routes where present. Text conditions require manual review.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `academic` | null, string | 10/10 | 6 |
| `cgpa` | null | 10/10 | 10 |
| `english_alternatives` | null, string | 10/10 | 8 |
| `gre` | null | 10/10 | 10 |
| `ielts` | null, number | 10/10 | 8 |
| `math_credits` | null | 10/10 | 10 |
| `programme` | string | 10/10 | 0 |
| `programming_credits` | null | 10/10 | 10 |
| `toefl` | null, number | 10/10 | 8 |

### reddit_insights

Four community insight records. Includes takeaway, source platform, geography, topic and publication period where supplied. Source-directory dates can be more precise.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `category` | string | 4/4 | 0 |
| `country` | string | 4/4 | 0 |
| `platform` | string | 4/4 | 0 |
| `publication_period` | null, string | 4/4 | 2 |
| `takeaway` | string | 4/4 | 0 |
| `university` | null | 4/4 | 4 |

### application_deadlines

Six dated research entries with category and linked_record. Resolve the linked ID against programmes or scholarships using category. Preserve institutional deadlines and closed cycles.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `category` | string | 6/6 | 0 |
| `date` | string | 6/6 | 0 |
| `linked_record` | string | 6/6 | 0 |
| `verification_note` | string | 6/6 | 0 |

### preparation_roadmap

Research preparation priorities across five relative horizons. A time horizon is a planning recommendation, not a calendar deadline.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `plan` | string | 5/5 | 0 |

### risks_and_tips

Eight supplied cautions covering funding, accommodation, application evidence and the documented German arithmetic discrepancy.

This category uses the shared fields only.

### sources

The complete 79-entry supplied source directory. The initial 31 identifiable bibliography entries contain all 36 printed citation numbers. Other records retain their report citation metadata.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `accessed` | string | 79/79 | 0 |
| `citation_numbers` | array | 79/79 | 0 |
| `provenance` | string | 79/79 | 0 |
| `publication_date` | null, string | 79/79 | 51 |
| `publisher` | string | 79/79 | 0 |
| `reliability` | string | 79/79 | 0 |
| `report_citation_ref` | string | 79/79 | 0 |
| `report_publication_timestamp` | null, number | 79/79 | 51 |
| `url` | string | 79/79 | 0 |

### technical_skills

The 43 skill records used in the academy. Includes group, priority, prerequisites, evidence project, learning material and unknown credential/time fields.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `certification` | null | 43/43 | 43 |
| `country_relevance` | string | 43/43 | 0 |
| `difficulty` | string | 43/43 | 0 |
| `group` | string | 43/43 | 0 |
| `hours` | null | 43/43 | 43 |
| `prerequisites` | string | 43/43 | 0 |
| `priority` | string | 43/43 | 0 |
| `project` | string | 43/43 | 0 |
| `resource` | string | 43/43 | 0 |

### programming_languages

Programming-language subset. skill links to the full technical_skills record.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `skill` | string | 6/6 | 0 |

### ai_ml_skills

AI and ML subset. skill links to the full technical_skills record.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `skill` | string | 11/11 | 0 |

### data_engineering_skills

Data engineering subset. skill links to the full technical_skills record.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `skill` | string | 10/10 | 0 |

### research_skills

Research skills subset. skill links to the full technical_skills record.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `skill` | string | 6/6 | 0 |

### certifications

Supplied guidance on credential evidence. The null credential field preserves the lack of a verified required certification.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `credential` | null | 1/1 | 1 |
| `guidance` | string | 1/1 | 0 |

### learning_resources

Four named resources. When a direct resource URL is null, source_ids may still point to a provider page.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `url` | null, string | 4/4 | 3 |

### language_requirements

Admission context, recommended career targets, exam systems and country sets. CEFR and native exam scales must retain their individual meanings.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `admission` | string | 16/16 | 0 |
| `countries` | array | 16/16 | 0 |
| `employment_target` | string | 16/16 | 0 |
| `exam` | string | 16/16 | 0 |
| `resource` | string | 16/16 | 0 |
| `study_duration` | null | 16/16 | 16 |

### language_examinations

Eight examination-system records. Programme thresholds are stored with admission_requirements when quantified.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `verified_thresholds` | null, string | 8/8 | 6 |

### country_language_matrix

Country/language relationships with recommended career targets. A recommendation is distinct from a formal admission minimum.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `country` | string | 29/29 | 0 |
| `language` | string | 29/29 | 0 |
| `target` | string | 29/29 | 0 |

### portfolio_projects

Seven research-recommended project themes. field_note identifies implementation-authored briefs, exercises, milestones and deliverables in the supplied JSON.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `career` | string | 7/7 | 0 |
| `dataset_brief` | string | 7/7 | 0 |
| `dataset_url` | null | 7/7 | 7 |
| `deliverables` | string | 7/7 | 0 |
| `difficulty` | string | 7/7 | 0 |
| `field_note` | string | 7/7 | 0 |
| `github` | null | 7/7 | 7 |
| `milestones` | array | 7/7 | 0 |
| `objective` | string | 7/7 | 0 |
| `research_potential` | string | 7/7 | 0 |
| `technologies` | string | 7/7 | 0 |

### learning_roadmap

Five learning horizons and recommended activities. The supplied record set remains independent of preparation_roadmap.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `plan` | string | 5/5 | 0 |

### skill_priority_matrix

Priority and project linkage for each technical skill. Join skill to technical_skills and project to portfolio_projects.

| Field | Observed types | Present | Nulls |
| --- | --- | ---: | ---: |
| `priority` | string | 43/43 | 0 |
| `project` | string | 43/43 | 0 |
| `skill` | string | 43/43 | 0 |

## Evidence classifications

| Exact supplied status | Records | Interpretation |
| --- | ---: | --- |
| Community anecdote | 10 | An individual discussion or account. |
| Estimated | 8 | A planning scenario or approximate amount. |
| Historical figure | 3 | A past academic year or cycle-specific record. |
| Official source | 31 | A university, public authority or programme provider is identified. |
| Planning guidance | 69 | A suggested exercise, learning choice or preparation step. |
| Report assessment | 223 | An analyst conclusion or screening judgement. |
| Report citation metadata | 46 | A source transcribed from the completed research report’s citation metadata. |
| Report summary | 32 | A summary carried from the report. |
| Unknown | 40 | The record has no supplied verified value for the relevant question. |
| Verification required | 11 | Insufficient current or programme-specific evidence. |
| Verified | 11 | The research reports the snapshot finding as verified. |

## Personal workspace schema

Workspace version 1 uses localStorage key `nexus27.workspace.v1`. Exported workspace JSON has its own schema, separate from the research package.

| State | Contents |
| --- | --- |
| theme, country, career | Interface theme, destination focus and selected career. |
| saved, awards, preferred | Programme, scholarship and destination IDs. |
| compare, ccompare, recent | Programme/country comparison selections and recently opened research records. |
| profile, notes | Self-entered applicant evidence and saved notes. |
| apps | Application title, destination, stage, local deadline, notes and document checklist keyed by programme or personal ID. |
| skills, langs | Learning status, native language levels, practice hours and evidence. |
| projects, custom | Milestone completion, repository links, notes and user-created project briefs. |
| tasks | Local dates, categories, priorities, reminder lead times, date certainty and completion. |
| drafts, plans, fx | Per-destination editable budgets, named scenario snapshots with their own rates, and most recently entered dated exchange rates. |
| check, ratings, weights, readiness | Personal checklists, destination ratings and configurable weights. |
| housing, jobs | Entered arrival quotations and hypothetical gross-income assumptions. |

Dates use local civil dates for calendar operations. JSON restores personal data after validation and confirmation. External-provider endpoints, API keys and model replies are excluded.

## Reconciliation boundaries

The private source matched the PDF across 15 pages. The public edition retains all pages and edits identifying passages. The six dated deadlines, five FX assumptions and six sets of monthly living scenarios were checked against the report. All explicit source-ID references resolve. The validation does not independently establish that a linked institution currently accepts applications or that an applicant qualifies for an award.
