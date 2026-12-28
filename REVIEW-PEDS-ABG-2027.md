## Separate pediatric safety / ABG review branch — December 28, 2026
**Draft only — not merged, not deployed, not signed off.** No release gates closed. This branch contains both the Procedures and Peds candidate files, including cross-module trauma TXA reconciliation. All changes are candidates awaiting clinical and browser review; none are approved for clinical use. Owner's phone-width browser retest of the form confirmed the opt-in, wrapping and no errors. The Peds candidate age-only banner distinguishes age saved from absent dosing weight; browser retest of the initial branch was subsequently completed by the owner, as recorded below.

| Finding | Candidate change / pending sign-off |
| --- | --- |
| Infant ETT depth | Removed both weight-plus-constant copies and fixed newborn 6 cm display. Shared ANZCOR age landmarks and older-child starting estimate; infants at other ages need a neonatal/pediatric airway chart rather than extrapolation. Confirm tube placement and depth clinically. ETT diameter recommendations remain outside this focused depth correction and need independent review. |
| Cryoprecipitate | Replaced incorrect units/kg and assumed pool volumes with AABB pediatric single-donor unit guidance (<50 kg); no automated pool/volume until Metropolitan blood bank confirms product composition, volume, target and MTP. |
| Dexmedetomidine | Corrected IV lookup to 0.004 mg/mL (4 mcg/mL diluted); intranasal has separate off-label reference and no calculated dose/volume pending local protocol. Review actual IV preparation and age-specific dose ranges. |
| IM ketamine | No assumed 50 mg/mL or automatic IM dose/volume; verify 50 vs 100 mg/mL and distinguish procedural sedation from surgical induction. Local anesthesia protocol and airway monitoring required. |
| Premed / neonatal atropine | Removed bradycardia minimum from selective Peds preintubation row, kept PALS bradycardia rows unchanged; Procedures neonatal nonemergent intubation statement corrected and separated from resuscitation. Confirm local premedication upper limit and neonatal protocol. |
| Pediatric trauma TXA | Harmonized Peds and Procedures; no automated infusion or loading dose. Limited pediatric evidence, example is explicitly Australian NBA <12 y guidance (not US local policy or surgical dosing). Confirm trauma/MTP age eligibility, regimen, renal adjustment and prior doses. |
| ABG card | Restored original ID and topic, with updated co-oximetry and adult/infant CPB distinctions; removed categorical syringe/timing advice and old external figure. |
| Age-only patient banner | Age shown, no dosing weight stated, action prompt to enter valid weight or confirm emergency estimate. No weight-estimation behavior changed. |

Primary sources for this focused review:
- ANZCOR Guideline 12.2, PALS, ETT depth table: https://www.anzcor.org/home/paediatric-advanced-life-support/guideline-12-2-paediatric-advanced-life-support-pals
- AABB Circular of Information (2024): https://www.aabb.org/docs/default-source/default-document-library/resources/circular-of-information-watermark.pdf
- Dexmedetomidine prescribing information: https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=548a88c0-afda-427e-75ac-5af0cfa2224c ; pediatric IN trial https://pubmed.ncbi.nlm.nih.gov/22950484/ ; perioperative studies https://pubmed.ncbi.nlm.nih.gov/29752853/ and https://pubmed.ncbi.nlm.nih.gov/34918443/
- Ketamine prescribing information: https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=bb912318-2e22-4469-b0a2-774803ee1bb8 ; RCH procedural sedation guideline https://www.rch.org.au/clinicalguide/guideline_index/Ketamine_use_for_procedural_sedation/
- AHA/AAP PALS 2025: https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/pediatric-advanced-life-support ; AAP neonatal nonemergent intubation clinical report https://publications.aap.org/pediatrics/article/125/3/608/72641/Premedication-for-Nonemergency-Endotracheal
- TIC-TOC feasibility trial: https://pmc.ncbi.nlm.nih.gov/articles/PMC9463410/ ; Australian NBA neonatal/pediatric blood management guide https://www.blood.gov.au/sites/default/files/documents/2024-06/Module%206%20Neonatal%20and%20Paediatrics.pdf
- 2024 EACTS/EACTAIC/EBCP CPB guideline https://pmc.ncbi.nlm.nih.gov/articles/PMC11947607/ ; randomized infant CPB study https://pubmed.ncbi.nlm.nih.gov/9434694/

Static verification of the candidate files: all inline scripts parse; legacy ETT depth formulas, erroneous cryo target, common dexmedetomidine concentration key, neonatal atropine dose and pediatric high-infusion TXA text absent; ABG ID restored once. No clinical calculator is validated by these checks. The owner subsequently completed the reported browser testing below; independent pharmacist/clinician-approved dosing tests and all other audit items remain outstanding. No service-worker version bump or live deploy for this review branch.

Repository owner confirmed the public review branch is acceptable and Pages deploys from main. The Peds diff adds no Metropolitan-specific details; all preexisting Metropolitan references are unchanged. Do not merge or deploy until sign-off.

## Review-branch browser audit and follow-up
Owner reported no errors or overflow at phone width, all Peds pages exercised across six age/weight test cases, 237 Procedures cards, no NaN/undefined output, and expected display behavior for the eight clinical/UI items. These are functional regression observations, not independent clinical validation. Follow-up: both ETT displays now render explicit 'Use age chart' or 'Use neonatal chart' for ages without a supported estimate (or 'Enter age' when missing); numerical estimates are unchanged. Retest the two displays at phone width.

**Cryoprecipitate — pending blood bank confirmation.** AABB 2024 Table 3 is correctly transcribed for patients under 50 kg. NICE NG24 gives a different pediatric volume recommendation (5–10 mL/kg, up to 2 pools): https://www.nice.org.uk/guidance/ng24/evidence/full-guideline-pdf-2177160733 . These are distinct published frameworks, not interchangeable default orders. Confirm the local pediatric MTP, product volume and constituent units/fibrinogen content; reassess bleeding and repeat fibrinogen. No automated pool or volume until confirmed.

**ABG — reviewed as new text, not a verbatim restoration.** Verified adult alpha-stat recommendation in 2024 EACTS/EACTAIC/EBCP CPB guidance (IIa/B for high-moderate hypothermia) and infant pH-stat evidence in the randomized deep-hypothermic CPB trial already cited. Measurement/derived values, including analyzer-dependent saturation and co-oximetry, cross-checked against laboratory recommendations https://pmc.ncbi.nlm.nih.gov/articles/PMC5082214/ ; handling and temperature reporting https://pmc.ncbi.nlm.nih.gov/articles/PMC3900096/ . The card intentionally does not prescribe a rigid universal syringe or transport rule. Owner/clinical reviewer sign-off remains required; no image restored.

No release gates closed, no merge or deployment. Clinical sign-off including pediatric medication and blood product guidance remains pending.

## Latest owner review and explicit sign-off checklist
Owner reports the ETT fallback fix worked on both ETT and Room Setup, without errors, and accepts the reference-only AABB cryoprecipitate approach and the shorter ABG rewrite. Clarified both fallback labels to point to the note, which now specifies that the full age/gestational-age airway chart is an external reference. No numerical estimate, clinical regimen or local detail changed. Retest the wording at phone width.

- [ ] **Confirm cryoprecipitate product and pediatric dose with blood bank**, including pediatric MTP, single-donor/pool composition and volume, fibrinogen content and clinical/laboratory reassessment. Keep automated pool/volume disabled pending confirmation.
- [ ] Clinician/pharmacist review and independent validation of pediatric medication doses, neonatal/preintubation atropine, concentrations, age restrictions, caps and displayed volumes; verify trauma/MTP TXA protocol and local formulations.
- [ ] Record clinician acceptance of the ABG card and all changed clinical references; owner has accepted the shorter wording for handheld use, not independently signed off the dosing engine.
- [ ] Retest final branch UI and cross-module links; review any remaining broader 2027 gates in REVIEW-2027.md before clinical release. Leave main and the test-build warning unchanged until explicit authorization to merge.
