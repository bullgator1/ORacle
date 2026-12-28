# ORacle 2027 review — release checklist
**Review date:** December 28, 2026. **Status:** draft for clinician and pharmacy review, not an approved institutional policy or validated dosing system. Published to the existing site solely for owner-directed interface testing; not approved for clinical decision-making. Pre-2027 source preserved on branch backup/pre-2027-2026-12-28.

## Completed on this branch
- OB: 19 topics in a fourth module, reported Metropolitan practices marked separately from guidance, unknowns explicitly identified, emergency references and cross-links. No hospital phone directory.
- Pre-op / Procedures: harmonized adult perioperative glucose discussion (including conservative ISF estimates, no blind IV substitution), ASRA fifth-edition neuraxial and deep plexus timing, 2024 risk-based GLP-1 guidance, penicillin allergy and cefazolin distinction, fasting risk, reversal monitoring, Fifth Consensus PONV guidance, maternal resuscitative delivery, AFE clinical diagnosis and MH cooling.
- Peds: corrected PALS bradycardia atropine distinction from preintubation use; patient details no longer persist across reload; explicit opt-in for age-estimated weight; invalid weight does not generate a dose; clear/new-patient control; no default hematocrit in MABL; revised LAST and reversal references; removed patient-specific Rule of Six infusion mixing and universal pediatric LA/caudal calculator pending review. These are intentionally unavailable rather than unvalidated competing recipes.
- Service worker: required core assets cached together; optional asset failure does not hide failed required install; offline navigation does not silently fall back to a different clinical module. Cache version bumped.
- Crosslinks: static registry check found all 64 topic entries' target IDs in their named modules. JavaScript syntax parsed successfully for edited scripts; original 185 Pre-op and 42 Peds registration entries preserved. These tests do NOT validate rendering, calculations, all links on all devices, or clinical decisions.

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
