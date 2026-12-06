# Data dictionary · 2.0.0

## File structure

NEXUS_27_RESEARCH.json contains data, metadata, the original report date, report pages and dated FX rates. NEXUS_27_SOURCES.json repeats the same source array and metadata. The HTML embeds the same research payload. Subject downloads include the selected tables and sources directly cited by their rows. Full related tables and correction targets can be resolved in the complete database.

Every record has an ID within a dataset, a title, a status, source_ids and a snapshot_date. The sources field retains original numbered PDF references. Original IDs and reconstructed IDs keep their origin metadata. New authored IDs are stable release identifiers. The metadata.source_backlinks map uses dataset|id references. A null field represents unavailable evidence. Date strings use YYYY-MM-DD. Currency fields identify nominal units. A weekly or semester price cannot be treated as a monthly price without conversion.

## Datasets

| Dataset | Records | Dataset-specific fields observed |
|---|---:|---|
| `applicant_profile` | 1 | cgpa, current_skills, degree, employer, employment, graduation_year, gre, home, household_finances, ielts, institution, job_title, math_credits, nationality, percentage, programming_credits, responsibilities, salary, savings, social_category, toefl, transcript, work_months |
| `countries` | 26 | coverage, currency, judgement, lat, lon, rank, reason, region |
| `universities` | 153 | city, country, official_url, verification_scope |
| `programmes` | 282 | application_fee, application_portal, assessment, associated_funding, campus, city, country, deadline, delivery, difficulty, duration_note, intake, internship, language, mandatory_charges, months, official_url, opening_date, priority_deadline, programme_type, rank, syllabus, thesis, tuition, tuition_amount, tuition_currency, tuition_max, tuition_min, tuition_period, university, verification_scope |
| `scholarships` | 102 | application_link, competitiveness, country, criteria, deadline, documents, funding_type, housing, indian_route, institutions, insurance, link_note, no_universal_work_minimum, official_url, opening_date, stem, stipend, travel, tuition |
| `tuition_fees` | 4 | country, currency, high, low, scope |
| `living_costs` | 6 | average, budget, comfortable, country, currency, unit |
| `accommodation` | 26 | availability, channels, country, deposit, lease_months, utilities, women_only |
| `part_time_jobs` | 26 | average_monthly_earnings, country, currency, hourly_wage, tax, term_rule |
| `student_visa_rules` | 26 | country, currency, period, proof_amount |
| `post_study_work` | 26 | country, pathway |
| `career_prospects` | 11 | demand, gross_salary, internship, net_salary, skills |
| `admission_requirements` | 282 | academic, cgpa, english_alternatives, gre, ielts, math_credits, programme, programming_credits, toefl, work_experience |
| `reddit_insights` | 117 | category, country, platform, publication_date, publication_period, takeaway, university, url |
| `application_deadlines` | 10 | category, date, linked_record |
| `preparation_roadmap` | 5 | plan |
| `risks_and_tips` | 8 |  |
| `sources` | 831 | accessed, citation_numbers, provenance, publication_date, publisher, reliability, report_citation_ref, report_publication_timestamp, url |
| `technical_skills` | 83 | assessment, certification, cost, country_relevance, difficulty, exercise, group, hours, prerequisites, priority, project, resource |
| `programming_languages` | 6 | skill |
| `ai_ml_skills` | 11 | skill |
| `data_engineering_skills` | 10 | skill |
| `research_skills` | 6 | skill |
| `certifications` | 1 | credential, guidance |
| `learning_resources` | 120 | credential, difficulty, last_updated, minutes, official_id, prerequisites, price_note, provider, related_roles, syllabus, topics, url |
| `language_requirements` | 16 | admission, countries, employment_target, exam, resource, study_duration |
| `language_examinations` | 8 | verified_thresholds |
| `country_language_matrix` | 29 | country, language, target |
| `portfolio_projects` | 20 | architecture, career, dataset_brief, dataset_url, deliverables, difficulty, evaluation, field_note, github, licence, milestones, objective, prerequisites, research_potential, technologies, tests |
| `learning_roadmap` | 5 | plan |
| `skill_priority_matrix` | 83 | priority, project, skill |
| `research_revisions` | 12 | currency, finding, linked_records, period, seeking_monthly, study_annual, study_monthly |
| `housing_evidence` | 26 | city, country, currency, monthly_max, monthly_min, terms, url |
| `employment_evidence` | 26 | country, summary |
| `finance_evidence` | 2 | finding |
| `salary_benchmarks` | 4 | country, currency, graduate_net_salary, high, low, median, period, unit |
| `job_market_evidence` | 3 | availability, country, employer, employer_job_id, experience_requirement, language_requirement, location, posting_date, required, salary, url, work_setting |
| `language_resources` | 18 | exam_fee, language, registration_note, url |
| `country_cost_breakdowns` | 26 | city_reference, country, currency, food, insurance, local_housing_evidence, monthly_living_scenario, notes, term_work_evidence, transport, utilities |
| `city_profiles` | 26 | city, country, currency, high, low, scope, unit, url |
| `graduate_routes` | 26 | country, maximum_months_for_described_route, permanent_residence, route_scope |

## Working with extensions

Programme records may provide a minimum, maximum, amount, period or fee-category explanation. Graduate-route durations apply only to the described nationality and qualification. Skill exercises and hour estimates are learning guidance. Source access dates describe when the record was reviewed; publication dates can be unknown. The metadata for the original December 4 research remains historical.

Local application progress uses a separate versioned schema. A research update is an additive annotation anchored to one existing dataset and ID. A corrected price used in program logic requires a reviewed release. See [workspace migration and research updates](MIGRATION.md).

## Field verification

The optional field-evidence.json catalogue supplements the published records by dataset, record ID and field name. Its companion JSON Schema defines the stored observations. Each observation carries the cited value, source type, URL, retrieval date, review date and AI-summary marker. The field inspector works offline. Observation dates describe the cited field. Historical record-level dates retain their original meanings.

The effective field has a value, status, source_url, retrieved_on, last_reviewed_on and a list of observations. A field without a reviewed observation resolves to UNVERIFIED with null provenance. The original supplied value remains visible for inspection. A linked community item can retain its original URL and retrieval date while remaining UNVERIFIED. A missing date stays null.

VERIFIED requires an official source supporting that exact field. PARTIAL covers secondary evidence, provisional figures and summaries. Official verification expires after six calendar months for fees and visa rules, or twelve months for other fields. On the anniversary the review is still current. After it the status is STALE. CONFLICT retains both comparable observations and leaves the resolved value and single-source fields null. Different fee categories, cycles or currency units should be recorded as distinct fields or records before comparing evidence. Human review establishes whether observations describe the same fact. An AI-summarised observation cannot establish VERIFIED. The Step 1 entries are a limited review of selected fields.

Budget drafts and saved plans may include evidencePolicy (planning or reviewed) and feeEvidenceId (the programme whose annual fee was explicitly transferred). Existing backups may omit both. Reviewed mode requires a current verified amount, billing period and currency. Editing the amount or changing programmes clears the link. Exclusions affect calculation and export without erasing entered values. Duration, available cash and the dated exchange rate are personal scenario assumptions. The original research and workspace schema versions are retained.
