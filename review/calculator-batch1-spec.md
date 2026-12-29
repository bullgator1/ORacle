# Routine calculator restoration: batch 1

Status: specifications only, no executable calculation or enabled output. No patient-specific numerical results generated. No clinical approval.

## Ondansetron IV, postoperative nausea/vomiting

Source: DailyMed, setid 95ca0d81-a0a8-441d-820e-cb6624018a15, effective 2026-03-23, sections 2.2, 4 and 5: https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=95ca0d81-a0a8-441d-820e-cb6624018a15

Label rule: age 1 month through 12 years, 40 kg or less: single 0.1 mg/kg IV; above 40 kg: 4 mg. Older than 12 years: 4 mg. IV administration at least 30 seconds, preferably 2-5 minutes. Label timing is immediately before induction; any end-of-case consensus alternative needs separate source verification. Do not transfer chemotherapy dosing. Contraindicated with apomorphine or hypersensitivity; avoid congenital long-QT, review electrolyte/arrhythmia/QT-drug risks and serotonergic interactions. Severe hepatic impairment requires cumulative-dose review (label daily maximum 8 mg). Pediatric prophylaxis studies excluded prior prophylactic ondansetron.

Existing call sites: renderAntiemetics and routine GA bundle. Current generic 0.1 mg/kg/cap metadata does not encode the older-than-12-years fixed-dose distinction. Both must share one reviewed specification.

Proposed UI gate: require known age, explicit PONV indication and IV route, prior-dose review, contraindication/interaction review and measured weight when weight-based. Missing input is not normal. Age representation at the 12-year boundary needs reviewer agreement; do not infer a label definition of fractional-year ages. Do not interpret 4 mg as a repeat-dose allowance. mL disabled pending product confirmation.

## Glycopyrrolate: separate indication records

Source: DailyMed Meitheal setid 02541cfd-b209-49b9-a73f-13ef18dce06d, updated 2026-10-19: https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=02541cfd-b209-49b9-a73f-13ef18dce06d

Preanesthetic: 0.004 mg/kg IM 30-60 minutes before induction; label permits higher doses in younger children, not an automatic escalation. Pediatric intraoperative: 0.004 mg/kg IV, maximum 0.1 mg per dose, repeat only as clinically indicated at 2-3-minute intervals. Reversal: 0.2 mg IV per 1 mg neostigmine; derive from actual selected neostigmine dose, not a generic weight-only rule. Review tachycardia/arrhythmia, renal impairment and anticholinergic susceptibility; this product contains benzyl alcohol, with neonatal toxicity warnings. Product verification is required, not presumed local inventory.

Existing call sites: premedication, hemodynamic page, reversal page and routine GA bundle. No universal maximum may be copied between these indications. Routine first-release proposal excludes neonates and individualized infant premedication escalation. This restriction is a proposed release scope, not a new label contraindication.

## Verification fixtures to obtain independently

Expected numerical results must be supplied by a clinician/pharmacist or approved validated comparator, with provenance and reviewer/date. No expected dose arithmetic generated here.

Ondansetron cases: below minimum age; minimum age; age/weight boundaries; above 12 years with low body weight; prior prophylaxis; unknown age; apomorphine; congenital long-QT; severe hepatic disease with prior doses. Explicitly resolve whether to implement label or consensus timing before enabling.

Glycopyrrolate cases: IM premedication versus IV intraoperative (same weight, different indication); cap boundary; reversal tied to selected neostigmine; unsupported neonatal/product cases; actual concentration unknown. Include repeat-dose review.

Shared tests: blank/zero/negative/nonfinite values; wrong units; unusually high weight requires review rather than invented cap; estimated-weight exclusion for elective scope; age change clears approval; new patient/reset; decimal display without misleading rounding; no mL until verified concentration. Dose arithmetic tests remain blocked until independent fixtures are available.

Next inventory: acetaminophen, dexamethasone, rocuronium, sugammadex, antibiotics and other routine agents. They are not validated by this batch. No application code or live deployment changed.
