# Pediatric routine medication validation worksheet

Status: review worksheet, NOT approval or clinical release. Automated medication doses and volumes remain disabled.

Baseline inspected: peds/index.html blob 0369bed0a296ade03ad93a1c6965778a508da51e.

## Findings requiring resolution before enabling outputs

1. Ondansetron: registry applies 0.1 mg/kg at every age >=1 month. US injection label instead specifies 4 mg for patients older than 12 years; age 1 month through 12 years uses 0.1 mg/kg at <=40 kg and 4 mg above 40 kg. Choose and explicitly identify label versus consensus pathway; do not silently blend them. Missing age and age <1 month must not yield an automatic dose.
2. Sugammadex: separate T2 and TOF count 0/PTC 1-2 eligibility must be machine-enforced, not merely described in presentation text. Require rocuronium/vecuronium identity, actual measured body weight and renal review. Immediate pediatric reversal is not studied. Retain warnings for hypersensitivity, marked bradycardia and contraception interaction.
3. Neostigmine: range 0.015-0.04 mg/kg is not an automatically selected dose. Require quantitative block assessment, clinician selection and paired antimuscarinic. ASA minimal-block guidance: TOF ratio 0.4 to <0.9; confirm >=0.9 at adductor pollicis before extubation. Review pediatric applicability and actual product with pediatric anesthesia/pharmacy.
4. Rocuronium: routine 0.6 mg/kg intubation must remain distinct from off-label pediatric RSI. Require clinician review of physiology, monitoring and weight basis. Do not use fixed onset/duration as guarantees across ages/anesthetic techniques.
5. Dexamethasone: Fifth Consensus pediatric PONV reference is 0.15 mg/kg, max 4 mg. Define locally approved age eligibility and exclusions before an automated pathway; do not interpret absent age restriction in the registry as neonatal approval.
6. Concentrations: CONC entries are legacy metadata, not verified local stock. No volume output may rely on these until exact product/preparation and measurable-volume rounding are approved.

## Independent expected-result worksheet

For EACH of the six registry IDs, record: indication; age; measured weight and chosen dosing scalar; block depth when relevant; organ function/exclusions; exact product/concentration; expected dose or expected suppression; expected cap behavior; expected volume if approved; display rounding; independent reference/calculator; reviewer and date; software observed result; pass/fail.

Expected numerical results: **Add details here**. These have not been calculated or validated by this review.

Include missing/invalid age and weight; youngest included age and just below it; adolescent transition; weights below/at/above applicable cap transitions; renal exclusion; wrong NMBA; wrong/unknown block depth; changed patient; alternate concentration; identical rule across category and bundle pages. Test suppression as deliberately as positive output. No patient-specific expected doses have been generated.

## Release gates

- Clinical rule and population approved: **Add details here**
- Pharmacy product/concentration and rounding approved: **Add details here**
- Independently verified expected numerical results supplied: **Add details here**
- Automated comparison/regression tests pass: **Add details here**
- Browser/device check and release authorization: **Add details here**

Approval applies per rule only; it does not release the entire pediatric module. Never relabel reference-only output as validated on the strength of schema tests.

## Sources matched to findings

- Ondansetron US injection label, Table 1: https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=97713356-f42b-4a67-95f6-561afa68c0c2
- BRIDION US label, revised March 2026, sections 2, 5, 7, 8: https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=5171d883-fe8f-482c-97ab-40b00975b64a
- ASA 2023 neuromuscular monitoring/antagonism guideline: https://csa-online.org/wp-content/uploads/2023/02/NMB23.pdf
- Rocuronium US label, sections 2.6 and 8.4: https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=04c9812d-5aa3-4949-ad02-c618028f1bb0
- Fifth Consensus PONV supplement (pediatric dexamethasone recommendation): https://cdn-links.lww.com/permalink/aa/f/aa_1_1_2025_09_14_gan_aa-d-25-00465_sdc1.pdf
