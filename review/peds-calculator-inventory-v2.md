# Pediatric calculator inventory, version 3

2026-12-29. Made from `peds-calculator-inventory-v2.json` (file name kept); the tests check it against the app.

- **On**: calculates in the app.
- **Built, off**: coded and tested for limits, but shows no number.
- **Held**: not coded, for the reason given.

Cardiac arrest drugs and the two defibrillation cards may use an age-estimated weight if the clinician ticks it (Dr. Young, 2026-12-29). Nothing else may. Tube size and depth use age only.

## Routine drugs, dose only

| Item | Screens | State | What it waits on |
|---|---|---|---|
| Rocuronium 0.6 mg/kg, routine intubation | cat-nmb b-routineGA b-mask | On | — |
| Sugammadex 2 mg/kg | cat-reversal b-routineGA | On | — |
| Sugammadex 4 mg/kg | cat-reversal b-routineGA | On | — |
| Neostigmine, minimal block | cat-reversal b-routineGA | On | — |
| Neostigmine, 1-4 twitches | cat-reversal b-routineGA | On | — |
| Ondansetron, PONV | cat-antiemetics b-routineGA | On | — |
| Dexamethasone, PONV | cat-antiemetics b-routineGA | On | — |
| Glycopyrrolate paired to neostigmine | cat-reversal b-routineGA | On | — |
| Vecuronium 0.1 mg/kg, intubation | cat-nmb | On | — |
| Ketamine 1-2 mg/kg IV, induction | cat-induction b-rsi | On | — |
| Etomidate 0.3 mg/kg, over age 10 | cat-induction | On | — |
| Fentanyl 2-3 mcg/kg, induction | cat-opioids | On | — |
| Atropine 0.02 mg/kg before intubation | cat-preop em-laryngospasm b-mask b-rsi | On | — |
| Fentanyl 0.5-2 mcg/kg, age 6 months and up | cat-opioids b-routineGA b-mask | On | — |
| Morphine 0.05-0.1 mg/kg, max 10 mg | cat-opioids | On | — |
| Midazolam 0.05 mg/kg IV, max 2 mg | cat-preop | On | — |
| Glycopyrrolate 0.004 mg/kg IM | cat-preop | On | — |
| Glycopyrrolate 0.004 mg/kg IV, max 0.1 mg | cat-emergency | On | — |
| Acetaminophen IV, every 6 h | cat-preop cat-analgesics | On | — |
| Acetaminophen IV, every 4 h | cat-preop cat-analgesics | On | — |
| Vecuronium 0.01-0.015 mg/kg, maintenance | cat-nmb | On | — |
| Cisatracurium 0.1-0.15 mg/kg, intubation, ages 2-12 | cat-nmb | On | — |
| Atracurium 0.4-0.5 mg/kg, intubation, age 2 and up | cat-nmb | On | — |
| Lidocaine 1-1.5 mg/kg IV before intubation | cat-induction b-routineGA b-rsi | On | — |
| Naloxone 1-5 mcg/kg, postop | cat-reversal | On | — |
| Ketorolac 0.5 mg/kg, one dose, max 15 mg | cat-analgesics b-routineGA | On | — |
| Ibuprofen 10 mg/kg PO | cat-preop cat-analgesics | On | — |
| Cefazolin 30 mg/kg, max 2 g | cat-abx b-routineGA | Built, off | Rule settled (national guideline). Needs Dr. Young to check the worked doses on the worksheet. |
| Cefoxitin 40 mg/kg | cat-abx | Built, off | Rule settled (national guideline). Needs Dr. Young to check the worked doses on the worksheet. |
| Ceftriaxone 50 mg/kg | cat-abx | Built, off | Rule settled (national guideline). Needs Dr. Young to check the worked doses on the worksheet. |
| Vancomycin 15 mg/kg | cat-abx | Built, off | Rule settled (national guideline). Needs Dr. Young to check the worked doses on the worksheet. |
| Clindamycin 10 mg/kg | cat-abx | Built, off | Rule settled (national guideline). Needs Dr. Young to check the worked doses on the worksheet. |
| Ampicillin-sulbactam 50 mg/kg of ampicillin | cat-abx | Built, off | Rule settled (national guideline). Needs Dr. Young to check the worked doses on the worksheet. |
| Metronidazole 15 mg/kg | cat-abx | Built, off | Rule settled (national guideline). Needs Dr. Young to check the worked doses on the worksheet. |
| Ciprofloxacin 10 mg/kg | cat-abx | Built, off | Rule settled (national guideline). Needs Dr. Young to check the worked doses on the worksheet. |
| Rocuronium 0.15 mg/kg, maintenance | cat-nmb | Held | Repeat dose: needs a twitch-based rule, not weight alone. |
| Cisatracurium and atracurium, maintenance | cat-nmb | Held | Repeat dose: needs a twitch-based rule, not weight alone. |
| Fentanyl 4-10 mcg/kg | cat-opioids | Held | Settled 2026-12-29: reference text only. Dr. Young usually gives 1 mcg/kg and repeats it. |
| Hydromorphone 10-15 mcg/kg | cat-opioids | Held | No pediatric label dose. Needs a local dose and maximum. |
| Acetaminophen PO/PR | cat-preop cat-analgesics b-routineGA | Held | Needs a product and a 24-hour total from all routes. |
| Dexmedetomidine IV 0.5-1 mcg/kg | cat-analgesics | Held | Off label in most ages. Needs a local protocol. |
| Diphenhydramine 0.25 mg/kg | cat-analgesics cat-antiemetics | Held | Settled 2026-12-29 by Dr. Young: reference text only. |
| Droperidol 10-15 mcg/kg | cat-antiemetics | Held | Boxed QT warning. Needs a local protocol. |
| Propofol, induction | cat-induction | Held | Dose range by age and technique; no single rule. |
| Midazolam PO and intranasal, ketamine PO and IM, dexmedetomidine intranasal | cat-preop cat-induction ref-midaz-routes ref-ketamine-routes | Held | Needs local products and protocols. |
| Gentamicin, ampicillin, piperacillin-tazobactam | cat-abx | Held | Needs the pharmacy pediatric regimen. |

## Emergency drugs, dose only

| Item | Screens | State | What it waits on |
|---|---|---|---|
| Epinephrine, cardiac arrest | em-pals cat-emergency | On | — |
| Atropine, bradycardia | em-pals cat-emergency | On | — |
| Amiodarone, first dose | em-pals | On | — |
| Amiodarone, repeat dose | em-pals | On | — |
| Lidocaine, cardiac arrest | em-pals | On | — |
| Adenosine, first dose | em-pals | On | — |
| Adenosine, second dose | em-pals | On | — |
| Dantrolene 2.5 mg/kg | em-mh | On | — |
| Succinylcholine 1-2 mg/kg IV, emergency airway | cat-nmb em-laryngospasm b-mask | On | — |
| Levetiracetam load | em-status | On | — |
| Fosphenytoin load | em-status | On | — |
| Valproate load | em-status | On | — |
| Epinephrine IM, anaphylaxis | em-anaphylaxis cat-emergency | On | — |
| Succinylcholine 3-4 mg/kg IM | cat-nmb em-laryngospasm b-mask | On | — |
| Tranexamic acid 15 mg/kg, trauma | em-hemorrhage | On | — |
| Albuterol for hyperkalemia | em-hyperk | On | — |
| Rocuronium 1.2 mg/kg, RSI | cat-nmb b-rsi | Built, off | Decided 2026-12-29 by Dr. Young: follow the US label, keep off. |
| Propofol 0.5-1 mg/kg, laryngospasm | em-laryngospasm b-mask | Held | No published worked dose; needs an agreed range. |
| Epinephrine IV for anaphylaxis, titrated | em-anaphylaxis | Held | Needs a local dilution and protocol. |
| Benzodiazepine for seizures | em-status | Held | Needs the local drug, route and seizure order set. |
| Dextrose for hypoglycemia | em-pals cat-emergency | Held | Sources differ (0.2 or 0.5 g/kg). Needs a local protocol. |
| Naloxone, full reversal | cat-reversal | Held | Depends on the emergency protocol; no single dose. |
| Ephedrine, phenylephrine, labetalol, esmolol, furosemide | cat-hemodynamic | Held | No dose on the card now. Needs a local pediatric protocol. |
| Insulin with glucose, bicarbonate, magnesium | em-hyperk em-pals em-mh | Held | Needs a local order set. |

## Volumes, mixing and infusions

| Item | Screens | State | What it waits on |
|---|---|---|---|
| Lipid bolus 1.5 mL/kg, under 70 kg | em-last | On | — |
| All drug volumes in mL | all | Held | Needs pharmacy to confirm each stocked vial and dilution. |
| Calcium chloride and gluconate | em-hyperk | Held | Sources differ by dose and salt. Needs the stocked product and a chosen protocol. |
| Lipid infusion for LAST, 0.25 mL/kg/min | em-last | Held | Depends on pump use and the 12 mL/kg total. ASRA update expected in early 2027. |
| Vasoactive infusions | cat-vasoactive | Held | Needs the smart-pump library. |
| Remifentanil infusion | cat-opioids | Held | Needs the smart-pump library. |
| Epinephrine infusion | em-anaphylaxis | Held | Needs the smart-pump library. |
| Tranexamic acid infusion | em-hemorrhage | Held | Needs the smart-pump library. |
| Local anesthetic maximum and caudal volume | cat-la | Held | Depends on drug, block and technique; no single rule. The adult version in Pre-op is held for the same reason. |

## Everything else

| Item | Screens | State | What it waits on |
|---|---|---|---|
| Defibrillation, first shock | em-pals eq-defib | On | — |
| Defibrillation, second shock | em-pals eq-defib | On | — |
| Cardioversion, first shock | em-pals eq-defib | On | — |
| Cardioversion, next shock | em-pals eq-defib | On | — |
| Crystalloid bolus 10 or 20 mL/kg | em-pals em-anaphylaxis eq-fluids | On | — |
| Maintenance fluid, 4-2-1 | eq-fluids | On | — |
| Cuffed tube size | eq-ett b-room | On | — |
| Uncuffed tube size | eq-ett b-room | On | — |
| Oral tube depth | eq-ett b-room | On | — |
| Estimated blood volume | eq-fluids eq-mabl em-hemorrhage | On | — |
| Allowable blood loss | eq-mabl | On | — |
| LMA size, Ambu | eq-airway | On | — |
| Later shocks, 4-10 J/kg | em-pals eq-defib | Held | A range, set by the device. Shown as text. |
| Nasal tube depth | eq-ett | Held | Same source question as oral depth; follows that answer. |
| Tidal volume | eq-vent b-room | Held | Needs ideal body weight, so a height. No height field yet. |
| BP cuff size | eq-bpcuff | Held | Needs arm circumference and cuff brand. |
| Red cells, plasma, platelets, cryo | eq-fluids em-hemorrhage | Held | Needs the blood bank pediatric protocol. |
| Neonatal fluid and glucose rates | eq-fluids | Held | Needs a neonatal protocol. Under 1 month stays off everywhere. |
