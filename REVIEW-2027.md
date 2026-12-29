# ORacle 2027 review — release checklist
**Review date:** December 28, 2026. **Status:** draft for clinician and pharmacy review, not an approved institutional policy or validated dosing system. Published to the existing site solely for owner-directed interface testing; not approved for clinical decision-making. Pre-2027 source preserved on branch backup/pre-2027-2026-12-28.

## Completed on this branch
- OB: 19 topics in a fourth module, reported Metropolitan practices marked separately from guidance, unknowns explicitly identified, emergency references and cross-links. No hospital phone directory.
- Pre-op / Procedures: harmonized adult perioperative glucose discussion (including conservative ISF estimates, no blind IV substitution), ASRA fifth-edition neuraxial and deep plexus timing, 2024 risk-based GLP-1 guidance, penicillin allergy and cefazolin distinction, fasting risk, reversal monitoring, Fifth Consensus PONV guidance, maternal resuscitative delivery, AFE clinical diagnosis and MH cooling.
- Peds: corrected PALS bradycardia atropine distinction from preintubation use; patient details no longer persist across reload; explicit opt-in for age-estimated weight; invalid weight does not generate a dose; clear/new-patient control; no default hematocrit in MABL; revised LAST and reversal references; removed patient-specific Rule of Six infusion mixing and universal pediatric LA/caudal calculator pending review. These are intentionally unavailable rather than unvalidated competing recipes.
- Service worker: required core assets cached together; optional asset failure does not hide failed required install; offline navigation does not silently fall back to a different clinical module. Cache version bumped.
- Crosslinks: static registry check found all 64 topic entries' target IDs in their named modules. JavaScript syntax parsed successfully for edited scripts; 185 Pre-op and 42 Peds registration entries remained present; that count alone did not establish that their pages rendered. A later browser audit identified 12 Pre-op rendering failures. These tests do NOT validate rendering, calculations, all links on all devices, or clinical decisions.

## Primary guidance for changes
- ASRA fifth edition (2025): https://doi.org/10.1136/rapm-2024-105766
- 2024 multi-society GLP-1 guidance: https://doi.org/10.1007/s00464-024-11263-2
- 2022 drug-allergy practice parameter: https://doi.org/10.1016/j.jaci.2022.08.028
- 2025 AHA algorithms: https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/algorithms
- ASRA LAST checklist (2020): https://asra.com/news-publications/asra-updates/blog-landing/guidelines/2020/11/01/checklist-for-treatment-of-local-anesthetic-systemic-toxicity — ASRA page indicates replacement expected early 2027; check then.
- ASA neuromuscular blockade monitoring/reversal (2023): https://doi.org/10.1097/ALN.0000000000004379
- MHAUS crisis guidance: https://www.mhaus.org/healthcare-professionals/managing-a-crisis/
- Fifth Consensus PONV (2026): https://doi.org/10.1213/ANE.0000000000007816
- DAS adult unanticipated difficult tracheal intubation (2025): https://pubmed.ncbi.nlm.nih.gov/41203471/
- ASRA/ESRA pediatric regional dosing (2018): https://doi.org/10.1097/AAP.0000000000000702
- OB-specific references are listed within the individual OB sections.

## Release gates (not complete)
- Local confirmation: labor pump hourly maximum and configured library; disconnect/contamination policy; intrathecal catheter protocol and handoff; neuraxial morphine respiratory monitoring orders; PDPH postdischarge ownership; current medication stock and concentrations (including preservative-free products, vasopressors, calcium and fibrinogen concentrate); hemorrhage devices and escalation resources; difficult-airway and FONA equipment; antibiotics/aspiration prophylaxis order sets; emergency standard concentrations and insulin preparation/double check.
- Independently validate every exposed dosing calculator against clinician/pharmacist-approved cases (neonates, adolescents, adult caps, decimal/unit conversion, invalid/missing inputs, reset behavior); finalize peds regional and infusion reference before re-enabling those calculations. Confirm age-specific restrictions, actual vial concentrations, rescue drug and timing consistency.
- Continue detailed individual procedure-card review; targeted risk-based check was performed, not exhaustive clinical validation of all content. Review legacy diagrams and incidental statements for discrepancies.
- Test actual desktop/mobile browser navigation, cross-links (standalone and embedded), search, patient reset, all emergency pages, service worker and offline updates. Chromium launcher exists locally but its actual binary is missing; Playwright browser executable is also absent. Static checks only in this run.
- Clinician and local pharmacy sign-off before clinical release; document review date and owner. Remove the test-build notice only after release acceptance; roll back to the preserved pre-2027 source if problems arise.


## Follow-up audit — December 28, 2026
The owner supplied a browser audit of the current release, including the unresolved October audit findings. This is not a clinical sign-off. The public test site remains a test build; the warning is not an access control. All five release gates above remain open.

### Follow-up engineering changes
- Restored the persistent test-build notice in the app shell (commit 8e330a3). The separate OB disclaimer remains at the bottom of that module.
- Fixed 13 obsolete `navPath` calls affecting 12 Pre-op renderers (commit a7b70c2); the related-link renderer already ignores the removed field. All 185 registrations remain. JavaScript parse and isolated execution of the 12 affected render functions passed; the owner's subsequent browser audit confirmed all 185 pages render, with related-topic links working on five formerly affected pages.
- Fixed `tools/check-xref.js` (commit 3f18d2d) to check OB and both quoted/unquoted registry forms against actual registered IDs. 162 anchor occurrences across 70 topic rows passed; an injected nonexistent OB target correctly failed. The owner's subsequent browser audit confirmed the 162-anchor count and successful embedded cross-links.
- Shared adult local anesthetic redosing/catheter reference (commit 85fd325) is now accessible across modules; not a new approved order set.

### Outstanding findings reported by the browser audit (pending independent verification unless noted)
| Area | Item | Status |
| --- | --- | --- |
| Procedures | Missing ABG / alpha-stat / pH-stat card identified on backup branch | Restored in targeted pediatric/ABG test-build update; clinical release pending |
| Peds | Premedication atropine now carries PALS bradycardia label/minimum | Corrected in targeted test-build update; independent clinical validation pending |
| Peds | ETT depth for infants/toddlers, cryoprecipitate guidance, dexmedetomidine measurable volumes, IM ketamine concentration | Corrected in targeted test-build update; cryo blood bank confirmation deferred, IM/IN calculations restricted; independent validation pending |
| Procedures | Neonatal atropine, trauma TXA regimen | Corrected in targeted test-build update; local trauma/NICU protocol and independent validation pending |
| Peds | Droperidol, gentamicin, inconsistent calcium ranges/dose caps, ventilation tidal volume | Open — clinical verification and consistency |
| Pre-op | Steroid stress dosing, COVID timing, ertugliflozin, metformin, enoxaparin restart, ICD interrogation, andexanet withdrawal rationale | Open — clinical verification and consistency |
| Procedures | Coagulopathy reversal and previous ranitidine references | Open — clinical verification |
| OB | ASA staging URLs | Open — replace with verified official canonical references |
| Code | Procedures standalone service-worker path | Removed redundant module-relative registration; shell remains responsible for root scope; owner browser retest passed |
| Content | Repetitive glucose cards / bedside insulin warning | Open — consolidate without losing safety guidance |
| Governance | Publicly accessible local practice and resource details | Owner/institution decision required; banner alone does not restrict access |

Reported resolved October items: Rule of Six, A-OK, glucose target. Other harmonizations reported: ASRA fifth edition, GLP-1, and SGLT2 in Procedures. Treat reported fixes as candidates for regression validation, not release acceptance. Do not remove the test-build notice until the five gates are closed and the owner accepts release.

### Second browser audit and technical follow-up
The owner reported successful real-browser checks of all 185 Pre-op pages, the 162 anchor occurrences, the shell warning at phone width, and no regressions in Peds or OB. Directly opened modules lacked a persistent warning; all four now contain default-visible static test-build notices hidden only when embedded in a shell that actually displays its own notice (including a fallback for an older cached shell). Peds input rows now allow their input to shrink at narrow widths; the redundant Procedures module-relative service-worker registration was removed. The owner's next browser audit confirmed standalone warnings without duplication, Peds 390 px layout (previously 519 px), and error-free Procedures loads at phone and desktop sizes. No regressions reported. No clinical dosing guidance was changed in this patch; all clinical release gates remain open.

### Third browser audit — Peds form consistency
The owner identified a stale welcome tip that implied automatic age-only dose calculation and a checkbox background that did not span wrapped text. Updated the tip, patient-entry subtitles and validation message to reflect the existing emergency-only opt-in; changed the checkbox label to a wrapping flex row. No weight estimation, dose calculation or medication data changed. Retest the form at phone width. The pediatric medication/airway items and restored ABG card require a separate clinical review and explicit sign-off.

### Focused pediatric safety / ABG test-build update — December 28, 2026
See [REVIEW-PEDS-ABG-2027.md](REVIEW-PEDS-ABG-2027.md) for the corrected items, owner-reported browser results, evidence, and outstanding sign-off checklist. Owner authorized deployment to main as a limited safety correction to the existing test build, not clinical release. Formal clinician/pharmacist sign-off has not been recorded; blood bank confirmation is deferred, no automated cryo pool/volume offered. All broader review items above remain open unless marked otherwise. Retain warning in shell and standalone modules. Next review prioritizes Pre-op steroid stress dosing, COVID timing, ertugliflozin and metformin, followed by remaining Pre-op/Peds/Procedures/OB findings.

## Pre-op guideline follow-up — draft, December 28, 2026
Owner-reported browser suite on published commit edda957 passed all 185 Pre-op and 42 Peds registrations, 237 Procedures cards, 162 cross-link anchors and warning behavior. Owner clarified the phone shows the new ETT age-chart text; no cache change made. No change to clinical release status.

This review branch changes Pre-op and the linked Procedures SGLT2 reference (plus these notes), not main. Owner requested first four items:
- Steroids: replace historical prednisone cutoffs incorrectly attributed to ESE 2024; distinguish exposure risk, known/possible adrenal insufficiency, maintenance, stress coverage and crisis. Suggested adult regimen aligned with joint ESE/Endocrine Society 2024 R3.1/R3.2 and Table 8; acknowledged limited comparative evidence and lower-dose regimens in practice. Verify local pathway and formal clinician review before release. https://doi.org/10.1210/clinem/dgae250
- COVID: replace outdated fixed ASA 2022 delays in both the day-of and summary cards with the 2023 ASA/APSF timing and shared risk assessment. https://www.apsf.org/news-updates/asa-and-apsf-joint-statement-on-elective-surgery-and-anesthesia-for-patients-after-covid-19-infection/
- SGLT2: minimum 3 days for empagliflozin/dapagliflozin/canagliflozin, 4 for ertugliflozin; consistent with Procedures. https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=e6f3e718-bb99-48f1-ab94-b9f0af05fed6 ; https://doi.org/10.2337/dc27-S016 . Also removed the previously cited STOP-SGLT2 2025 RCT claim (could not substantiate after targeted search; not a basis to override current hold guidance). Retained existing page ID; revised missed-hold and ketosis guidance to avoid automatic clearance by one normal lab or automatic DKA diagnosis from ketones alone. No new dosing calculator. Review local missed-hold workflow before release.
- Metformin: consistent general US ADA day-of hold in oral agents and hyperglycemia med list; individualized resumption, contrast and AKI precautions, not a blanket cancellation rule. ADA 2026 §16 directly verified: https://doi.org/10.2337/dc26-S016 . Other oral medication and insulin regimen differences are outside this focused edit and should be separately reviewed.

Static checks: all scripts parse; 185 Pre-op registration IDs identical in order; Metropolitan references unchanged; old COVID, ertugliflozin 72 h and STOP-SGLT2 claims absent. Browser and clinical review remain required. Other unresolved audit findings (including DKA treatment details, perioperative insulin regimen consistency, enoxaparin restart, ICD interrogation, andexanet, etc.) remain open. No change to warning or service worker; no merge or deployment.

### Evidence provenance and claim verification — additional release requirement
The owner identified a risk of fabricated or conflated trials and requested explicit evidence-type labeling. The previously cited STOP-SGLT2 claim remains removed; no matching published trial supporting the former statement was verified. Do not substitute similarly named studies.

Use short labels at the point of decision, with expandable source details where appropriate:
- Established guidance: current regulator labeling or professional society guideline; identify jurisdiction, version, recommendation and strength when available. A guideline is not necessarily backed by high-certainty evidence.
- Consensus / emerging guidance: expert consensus or newer risk-stratified advice; describe evidence limits and conflicting guidance rather than silently replacing a US safety default.
- Research evidence: specify randomized trial, systematic review, observational cohort, case report, or ongoing registered study (no results if none verified). Report the actual population, comparison, outcome and limits; do not extrapolate without stating it.
- Local practice: distinguish an approved institutional protocol (document/version verified) from reported practice or individual preference; mark unconfirmed stock, settings and policies as such.
- Unverified: withhold unsupported actionable recommendations, doses or study claims pending source confirmation; an uncertainty label is not a substitute for evidence.

Before clinical release, inventory named studies, guideline citations and actionable claims across all four modules. Verify the primary document (title, authors/year, DOI/PMID/registry, actual comparison and finding); verify that it supports the specific claim and population, not just that the link resolves. For guideline statements verify the precise version, recommendation, applicability and whether superseded. Log source, status, review date, and reviewer; separately flag unresolved contradictions and local confirmation. Prioritize emergencies, medication doses/concentrations, pediatric calculations, neuraxial timing, insulin and airway guidance. Browser tests and cross-link checks do not establish clinical correctness. This full evidence audit remains OPEN.

SGLT2 and metformin follow-up: retain FDA/ACC-AHA/ADA elective hold defaults while distinguishing SPAQI's newer conditional recommendations; note indication, type of surgery, carbohydrate restriction and metabolic risk. No local continuation policy inferred. MERCURI-2 is perioperative initiation vs placebo in elective cardiac surgical patients, not a chronic use hold vs continue trial. EMPEROR withdrawal is not a brief perioperative hold study; VA cohort is observational with unknown actual hold duration and a laboratory proxy for euglycemic ketoacidosis; DISCO is registered, not completed evidence. Metformin: ADA hold and ACC/AHA continuation recommendation are distinguished. The affected cards in Pre-op and Procedures were harmonized; no new local facts or calculator changes.
- SPAQI 2026: https://doi.org/10.1016/j.bja.2026.02.031
- MERCURI-2: https://doi.org/10.1001/jama.2026.9268
- EMPEROR withdrawal: https://pubmed.ncbi.nlm.nih.gov/37621153/
- VA cohort: https://pubmed.ncbi.nlm.nih.gov/40305034/ (doi:10.1001/jamasurg.2025.0940)
- DISCO: https://clinicaltrials.gov/study/NCT07766109 (registered study; EU record https://euclinicaltrials.eu/ctis-public/view/2025-524395-30-00?lang=en)
- ACC/AHA 2024: https://doi.org/10.1016/j.jacc.2024.06.013
- ADA 2027: https://doi.org/10.2337/dc27-S016
- Adult hyperglycemic crises consensus: https://doi.org/10.2337/dci24-0032

Static JavaScript parse and unchanged registration identifiers checked. No browser retest or additional clinical sign-off performed. All prior release gates and the test-build warning remain. Review branch only; no deployment.

## Evidence provenance audit — first verification batch
See [REVIEW-EVIDENCE-2027.md](REVIEW-EVIDENCE-2027.md) for the source inventory and individually verified findings, including corrections to MANAGE, IRIS, Andexxa, LMWH, CIED, Stop-or-Not, GAS, ULTRA, ranitidine, pediatric evidence provenance and canonical OB references. All four modules were inventoried; the full source-to-claim and uncited-claim review is not complete. No new institutional facts or dose calculators; no clinical acceptance or deployment. Browser regression and clinical review pending.

## Evidence provenance audit — second verification batch
Reviewed PAUSE, BRIDGE, RE-VERSE AD, POISE-3 and selected pediatric medication sources. See [REVIEW-EVIDENCE-2027.md](REVIEW-EVIDENCE-2027.md) for source verification and scope. Corrected elective DOAC and dabigatran guidance, and removed unverified automatic acetaminophen, gentamicin and droperidol dosing pending clinical/pharmacy sign-off. Static JS syntax passed; browser and full cross-module clinical regression pending. No new local details, no merge/deployment, no changes to the test-build warning. Broader evidence review and local confirmation remain open.

## Evidence provenance audit — third verification batch
Updated pediatric calcium references, ventilation, PONV and selected caps; clarified Procedures awareness, INVICTUS/CAST and TXA study interpretation. See [REVIEW-EVIDENCE-2027.md](REVIEW-EVIDENCE-2027.md). Static script syntax passed. Device, pediatric MTP and pharmacy protocols not confirmed; browser and clinician review still required. No deployment.

## Evidence provenance audit — fourth verification batch
See [REVIEW-EVIDENCE-2027.md](REVIEW-EVIDENCE-2027.md) for individual source-to-claim checks and a consolidated release-blocker queue. Updated adult DKA, hyperkalemia, HbA1c, pediatric arrest/anaphylaxis/hypoglycemia/hyperkalemia/MH/status epilepticus, and selected Procedures SCD, hip fracture, MH/anaphylaxis and TXA references. Some unverified automatic dosing pathways are intentionally withheld pending validated local protocols. All inline scripts parse; 162 cross-link anchors across 70 topic rows pass static checks. No browser or clinical calculator validation, local protocol confirmation, clinical sign-off, merge, or deployment. Full source-to-claim audit remains open; test-build warning unchanged.

## Evidence provenance audit — fifth verification batch
Reconciled overlapping Pre-op potassium and insulin pages and beta-blocker evidence; see [REVIEW-EVIDENCE-2027.md](REVIEW-EVIDENCE-2027.md). Static script checks passed; no local policy or clinical calculation validation inferred. All release gates remain open.

## Metropolitan ESRD/HD memorandum — local evidence clarification
Owner supplied the text of “Clinical Guidelines for ESRD Patients Undergoing Surgical Procedures” (enactment date TBD); owner reports local adoption of the seven-hour spacing rule after a clinical event prompted literature review. Added the supplied elective HD potassium bands, ECG and day-of testing workflow, and same-day HD timing. The app distinguishes an owner-reported adopted practice and the supplied draft memo from verified enacted institutional policy; formal enactment/current version is still to be confirmed. Scope is elective maintenance-HD patients, not all hyperkalemia or urgent surgery. No case-specific details stored. See evidence audit for the supporting study, limitations, and separate larger 2022 cohort. No deployment.


## Evidence provenance audit — sixth verification batch
Harmonized Pre-op CBC and Procedures patient blood management/major hemorrhage cards: AABB stable versus acute MI thresholds; PROPPR scope and early MTP activation; 2026 whole-blood RCTs; FIBRES and CRYOSTAT-2; WHO PPH timing and component targets; trauma-specific perfusion and coagulation goals; suspected transfusion reaction actions. Metropolitan workflow retained, not inferred from general evidence. Source-by-source details are in [REVIEW-EVIDENCE-2027.md](REVIEW-EVIDENCE-2027.md). Static JS and cross-link checks passed; browser testing, clinical validation and local inventory verification remain pending. Review branch only, no merge or deployment.


## Evidence provenance audit — seventh verification batch
Updated adult preoperative anemia workup and iron/ESA indication, ICCAMS vs disease-specific Hb criteria, PREVENTT interpretation, FDA 2026 ferric carboxymaltose boxed warning, POISE-3 TXA safety interpretation and selected cell salvage/conservation claims, including malignancy and obstetrics. See [REVIEW-EVIDENCE-2027.md](REVIEW-EVIDENCE-2027.md). Static JS and cross-link checks passed. No new inventory claims, dosing automation, browser validation, clinical sign-off or deployment.


## Evidence provenance audit — eighth verification batch
Rapid infusion/warmer and adjacent major-hemorrhage cards updated: exact-model distinctions, 2025 FDA Ranger high-flow thermal limitations, Belmont weight/battery and product restrictions, compatible filtered circuit use, removal of unsupported universal device flow/temperature claims, and physiology/weight-based monitoring rather than automatic calcium and pediatric flow directions. See [REVIEW-EVIDENCE-2027.md](REVIEW-EVIDENCE-2027.md). Clinical use must follow current model-specific IFU; Metropolitan inventory and remediation unconfirmed. Static JS/cross-link verification passed; no browser, clinical sign-off, merge or deployment.


## Evidence provenance audit — ninth verification batch
Pediatrics Fluids & blood, MABL and Hemorrhage/MTP updated: separate stable/CHD and neonatal RBC/platelet evidence, early pediatric hemorrhage activation and limited ratio/whole-blood evidence, component-specific AABB reference ranges, neonatal potassium safeguards, serial assessment, removal of assumed adult bag conversions/caps and automatic bicarbonate. Repeated EBV and component reference material consolidated; automatic EBV/MABL numeric result and component calculations withheld until clinical validation; existing maintenance/other calculators remain unvalidated and out of scope. See [REVIEW-EVIDENCE-2027.md](REVIEW-EVIDENCE-2027.md). Static JS/cross-link checks passed; browser and clinical validation, blood-bank approval and deployment remain pending.


## Evidence provenance audit — tenth verification batch
Harmonized Pre-op and Procedures fasting guidance with Metropolitan's clinician-reported general adherence to ASA recommendations; shorter European pediatric fasting guidance and EUROFAST observational evidence explicitly distinguished from local practice. Corrected conflicting elective clear-liquid violation advice and blanket risk/RSI statements. Pediatric maintenance, neonatal glucose/fluid and delivery setup references updated; 4-2-1 educational reference retained, duplicate automatic maintenance/capped bolus results and unsupported drip-set heuristic withheld pending validation. Removed generic neonatal glucose range. See [REVIEW-EVIDENCE-2027.md](REVIEW-EVIDENCE-2027.md). Static JS and cross-link checks passed (162 anchors, 70 topic rows); local protocol/clinical validation, browser testing and deployment remain pending.


## Local practice clarification — GLP-1 and ASA alignment
Metropolitan aims to align with ASA recommendations; possible divergences have not all been identified or verified. Weekly GLP-1/GIP-GLP-1 medications are a clinician-reported intentional exception: seven-day pre-elective hold simplifies implementation. Daily-agent timing was not specified. The newer multisociety approach remains labeled external guidance; hold does not guarantee gastric emptying and does not replace risk or metabolic assessment. No formal written local policy supplied; no deployment.


## Evidence provenance audit — eleventh verification batch
Pediatric airway equipment and room setup references reconciled; corrected infant ETT diameter guidance, removed unsupported nasal-specific formula and default newborn estimates, retained published depth references rather than automatic outputs, clarified model-specific SGA sizing/cuff pressure and correct BP cuff fit. Individualized ventilation rather than fixed age-based rate and PEEP. Updated difficult airway and former-preterm apnea cards with ASA/ESAIC guidance, AAP 2026 facility policy requirements and Dalal 2026 IPD meta-analysis including December erratum; no automatic disposition threshold or routine caffeine prophylaxis. Local device inventory and apnea policy not verified. See [REVIEW-EVIDENCE-2027.md](REVIEW-EVIDENCE-2027.md). Static JavaScript and cross-reference checks passed (162 anchors, 70 rows). Review branch only, no deployment; browser/clinical validation still pending.


## Evidence provenance audit — twelfth verification batch
Neonatal general/thoracic surgical card: separated management of CDH, EA/TEF, gastroschisis/omphalocele, NEC, pyloric stenosis and shared airway; standardized CDH references to Canadian guideline and readiness framework, recognized 2020 pyloric Delphi consensus and modified RSI evidence, removed blanket NEC/gastroschisis fluid targets, inappropriate generic RSI, unverified lung-isolation device volumes and automatic neonatal analgesic doses. Added disease-specific stabilization/monitoring/escalation and updated source provenance. See [REVIEW-EVIDENCE-2027.md](REVIEW-EVIDENCE-2027.md). No formal local neonatal policy or capability inferred. Static JavaScript and cross-reference checks passed (162 anchors in 70 rows). Clinical/browser review and remaining regional/calculator checks pending; review branch only.


## Evidence provenance audit — thirteenth verification batch
Reconciled adult/pediatric local anesthetic, LAST and neuraxial anticoagulation reference duplication. Replaced adult standard and tumescent automated maximum-dose outputs with product/technique-specific references pending validation; corrected pediatric caudal volume-only dosing and overconfident placement/test-dose statements. Harmonized ASRA 2020 LAST rescue including weight-specific lipid bands, initial epinephrine guidance and observation; AHA 2025 indication-specific bicarbonate, early extracorporeal support consideration, and ASRA anticipated early-2027 checklist revision flagged. Updated central ASRA fifth-edition catheter guidance for fibrinolytic/GP IIb/IIIa exposure and higher-dose SC UFH; procedure card defers to central timing. See [REVIEW-EVIDENCE-2027.md](REVIEW-EVIDENCE-2027.md). Static JS parsing and xref checks passed (162 anchors in 70 topic rows); browser/clinical validation and deployment pending. No local policy or inventory inferred; remaining calculators not validated by this batch.


## Evidence provenance audit — fourteenth verification batch
Pediatric shared medication renderer and emergency dose safety: paused automatic patient-specific drug doses and volumes and custom fluid/shock-energy results pending clinical/pharmacy validation; added reference-only browsing without patient context, removed generic cap and unverified concentration lookups, and retained legacy static reference entries for subsequent review. Reconciled PALS amiodarone first/subsequent max, rhythm-specific epinephrine timing, adenosine and defibrillation/cardioversion references, cause-specific shock/metabolic rescue, MHAUS dantrolene, succinylcholine route/age labeling, selected off-label pediatric rocuronium RSI and product-specific sugammadex/glycopyrrolate reversal. No new dose calculator or assumed local stock. Adult Pre-op/OB active medication-input scan did not require changes in this batch. See [REVIEW-EVIDENCE-2027.md](REVIEW-EVIDENCE-2027.md). Static JS, 162-anchor/70-row cross-reference check and targeted source regression checks passed. Browser/clinical review and deployment still pending; remaining static medication entries and surgical procedure cards queued.


## Evidence provenance audit — fifteenth verification batch
Revised 13 high-risk Essentials cards (sepsis, pulmonary hypertension, adrenal steroids, rheumatoid arthritis, spinal cord injury, rhabdomyolysis, burns, carcinoid, methemoglobinemia, vasoactives, buprenorphine/methadone, myasthenia gravis and compartment syndrome) and three related procedure cards (pressure sore/burn grafting, small bowel/appendix, thymectomy). Reviewed selected pediatric static medication labeling and induction/premedication/antibiotic references; automated outputs remain disabled. See [REVIEW-EVIDENCE-2027.md](REVIEW-EVIDENCE-2027.md). All 233 procedure identifiers retained in order; static JS parsing, targeted source assertions and cross-reference checks passed (162 anchors, 70 topic rows). This was a targeted high-risk review, not an exhaustive validation of every legacy card or medication. Consolidation of duplicated recommendations, remaining local questions and final browser/clinical validation remain pending; review branch only.


## Batch 16 — consolidation and release handoff (December 29, 2026)

The targeted review is complete through the sixteenth batch; this is not an exhaustive audit or clinical approval. Earlier OPEN rows and dated notes are historical: use the subsequent evidence batches and this consolidated queue for current status. Existing public test build and this unpublished review branch are distinct. The review branch has not been merged or deployed.

### Consolidated decisions and remaining confirmations

| Topic | Current basis / remaining action | Suggested owner |
|---|---|---|
| Elective maintenance HD | Supplied Metropolitan memorandum, enactment date TBD; clinician-reported adoption of same-day 7-hour minimum and elective HD-specific potassium pathway. Verify current enacted document/version and escalation workflow; do not extrapolate to non-HD patients or urgent surgery. | Anesthesia leadership / nephrology |
| General fasting / GLP-1 | Clinician reports general ASA alignment; weekly agents intentionally held 7 days for operational simplicity. Daily-agent local timing and formal written policy not supplied; external risk-based guidance remains separate. | Anesthesia leadership |
| Adult hyperkalemia and insulin | Non-HD caution above 5 is clinician-reported practice, not an enacted cutoff; individual physician management, no formal local treatment guideline identified. Verify pharmacy-standard high-alert preparation/double check and glucose-monitoring pathway before publishing any local dosing workflow. | Anesthesia / pharmacy |
| OB routine neuraxial care | Verify CADD programmed total hourly limit and approved order, exact test dose, concentrations/preservative-free stock, disconnect/contamination workflow, intrathecal labeling/handoff and separate pump policy. Wet-tap catheter retention/resiting remains attending judgment, not a uniform policy. | OB anesthesia / nursing / pharmacy |
| Neuraxial opioids and follow-up | Enterprise order set reported but not routinely entered at Met; nurses reportedly monitor. Verify actual order/monitoring fields, escalation and documentation. Dedicated anesthesia telephone follow-up for ADP/PDPH is a planned improvement, not an existing process; ensure appropriate assigned postdischarge follow-up and return precautions meanwhile. | OB anesthesia / nursing |
| Hemorrhage | Reported adult pickup workflow retained as such; cryo requested separately. Verify actual cooler/shipment configuration and activation, pediatric MTP, cryo pool size, fibrinogen concentrate stock/product, calcium formulations, PCC availability/product and preparation, Belmont disposables/model and warmer remediation, urgent IR escalation. Bakri/Jada stock unconfirmed; OB owns device selection. No assumed routine TEG/ROTEM or cell salvage. | Blood bank / pharmacy / OB / equipment lead |
| Other OB details | Standard phenylephrine infusion concentration, oxytocin follow-through into PACU, prophylactic antibiotic/aspiration orders, needle/LOR equipment, front-of-neck airway and rescue-medication locations. | OB anesthesia / pharmacy / nursing |
| Pediatric pharmacy / equipment | Verify product/route/age restrictions, neonatal/pediatric prophylaxis and redose policy, current airway/cuff models, rescue concentrations and independently validated dosing data. Adult local prophylaxis sheet not assumed to cover pediatric patients. | Pediatric anesthesia / pharmacy / stewardship |
| Governance | Decide whether local operational/stock details should remain publicly accessible; test banner is not access control. Obtain accountable owner and clinical/pharmacy sign-off; resolve or explicitly withhold unsupported content. | App owner / institution |

### Release blockers versus future enhancements
**Before clinical release:** (1) confirm high-impact local workflows or keep unconfirmed details explicitly unavailable; (2) verify remaining actionable legacy claims/diagrams and named studies in scope, or withdraw them; (3) inventory and independently validate every active calculated result, including retained weight estimate/conversions and non-dose risk tools as applicable; do not restore disabled medication, fluid, EBV/MABL or shock-energy outputs without independent validation; (4) run full post-change desktop/mobile/standalone/embedded browser and offline-cache regression; (5) record clinical/pharmacy approval and governance decision. Keep warning and preserved backup. Prior owner-reported browser tests were on earlier code, not this current branch.

**Future development (not required to expand scope before review):** dedicated anesthesia follow-up call workflow (with current safe ownership ensured); formalized local order-set references, versioned formulary/device data, source refresh workflow and reimplementation of optional calculation features after validation. Do not confuse clinician discretion or a lack of formal local guideline with a requirement to invent a policy.

### Targeted duplication fixes
Procedures cesarean hemorrhage now points to the updated OB reference rather than fixed ratios, prophylactic TXA or presumed resources. Reconciled pituitary DI/adrenal coverage, methylene blue localization, burn/denervation succinylcholine contraindication and elective pediatric dental premedication. OB fibrinogen concentrate stock correctly unconfirmed. Pediatric route-equivalence, equianalgesic and mixed-source redosing tables withheld pending product/indication-specific validation; oral syrup label retained and no new automated calculations added. All existing registration identifiers retained. See evidence log. 

Static validation: all inline scripts plus service worker/xref parse; 162 anchors across 70 topic rows pass actual xref test; targeted stale-text assertions passed; all 237 matched Procedures IDs, 42 Peds registrations, and 19 OB IDs preserved. Chromium launcher still lacks executable; no current browser run or clinician/pharmacy validation. Review branch only.
