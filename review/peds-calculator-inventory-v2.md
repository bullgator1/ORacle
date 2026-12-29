# Pediatric calculator inventory, version 3

2026-12-29. Made from `peds-calculator-inventory-v2.json` (file name kept); the tests check it against the app.

- **On**: calculates in the app.
- **Built, off**: coded and tested for limits, but shows no number.
- **Held**: not coded, for the reason given.

Cardiac arrest drugs and the two defibrillation cards may use an age-estimated weight if the clinician ticks it (Dr. Young, 2026-12-29). Nothing else may. Tube size and depth use age only.

Drug volumes: on for 32 products. The clinician must pick the strength on the label each time.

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
| Cefazolin 30 mg/kg, max 2 g | cat-abx b-routineGA | On | — |
| Cefoxitin 40 mg/kg | cat-abx | On | — |
| Ceftriaxone 50 mg/kg | cat-abx | On | — |
| Vancomycin 15 mg/kg | cat-abx | On | — |
| Clindamycin 10 mg/kg | cat-abx | On | — |
| Ampicillin-sulbactam 50 mg/kg of ampicillin | cat-abx | On | — |
| Metronidazole 15 mg/kg | cat-abx | On | — |
| Ciprofloxacin 10 mg/kg | cat-abx | On | — |
| Rocuronium 0.15 mg/kg, maintenance, at the third twitch | cat-nmb | On | — |
| Vecuronium 0.01-0.015 mg/kg, maintenance | cat-nmb | On | — |
| Cisatracurium 0.1-0.15 mg/kg, intubation, ages 2-12 | cat-nmb | On | — |
| Atracurium 0.4-0.5 mg/kg, intubation, age 2 and up | cat-nmb | On | — |
| Atracurium 0.08-0.1 mg/kg, maintenance, age 2 and up | cat-nmb | On | — |
| Lidocaine 1-1.5 mg/kg IV before intubation | cat-induction b-routineGA b-rsi | On | — |
| Naloxone 1-5 mcg/kg, postop | cat-reversal | On | — |
| Ketorolac 0.5 mg/kg, one dose, max 15 mg | cat-analgesics b-routineGA | On | — |
| Ibuprofen 10 mg/kg PO | cat-preop cat-analgesics | On | — |
| Cisatracurium, maintenance | cat-nmb | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| Fentanyl 4-10 mcg/kg | cat-opioids | Held | Settled 2026-12-29: reference text only. Dr. Young usually gives 1 mcg/kg and repeats it. |
| Hydromorphone 10-15 mcg/kg | cat-opioids | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| Acetaminophen PO/PR | cat-preop cat-analgesics b-routineGA | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| Dexmedetomidine IV 0.5-1 mcg/kg | cat-analgesics | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| Diphenhydramine 0.25 mg/kg | cat-analgesics cat-antiemetics | Held | Settled 2026-12-29 by Dr. Young: reference text only. |
| Droperidol 10-15 mcg/kg | cat-antiemetics | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| Propofol, induction | cat-induction | Held | Dose range by age and technique; no single rule. |
| Midazolam PO and intranasal, ketamine PO and IM, dexmedetomidine intranasal | cat-preop cat-induction ref-midaz-routes ref-ketamine-routes | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| Gentamicin, ampicillin, piperacillin-tazobactam | cat-abx | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |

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
| Propofol 0.5-1 mg/kg, laryngospasm | em-laryngospasm b-mask | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| Epinephrine IV for anaphylaxis, titrated | em-anaphylaxis | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| Benzodiazepine for seizures | em-status | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| Dextrose for hypoglycemia | em-pals cat-emergency | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| Naloxone, full reversal | cat-reversal | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| Ephedrine, phenylephrine, labetalol, esmolol, furosemide | cat-hemodynamic | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| Insulin with glucose, bicarbonate, magnesium | em-hyperk em-pals em-mh | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |

## Volumes, mixing and infusions

| Item | Screens | State | What it waits on |
|---|---|---|---|
| Lipid bolus 1.5 mL/kg, under 70 kg | em-last | On | — |
| mL for atropine, powder antibiotics, ibuprofen and albuterol | all | Held | mL is on for every other drug with a dose. Atropine: needs the pharmacy syringe label (0.5 mg/mL not confirmed). Powder antibiotics: need the strength after mixing. Ibuprofen: only tablets stocked. Albuterol: only the inhaler reported. |
| Calcium chloride and gluconate | em-hyperk | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| Lipid infusion for LAST, 0.25 mL/kg/min | em-last | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| Vasoactive infusions | cat-vasoactive | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| Remifentanil infusion | cat-opioids | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| Epinephrine infusion | em-anaphylaxis | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| Tranexamic acid infusion | em-hemorrhage | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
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
| Nasal tube depth | eq-ett b-room | On | — |
| LMA size, Ambu | eq-airway | On | — |
| Later shocks, 4-10 J/kg | em-pals eq-defib | Held | A range, set by the device. Shown as text. |
| Tidal volume | eq-vent b-room | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| BP cuff size | eq-bpcuff | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| Red cells, plasma, platelets, cryo | eq-fluids em-hemorrhage | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
| Neonatal fluid and glucose rates | eq-fluids | Held | Settled 2026-12-29 by Dr. Young: clinical judgment at Metropolitan, no set protocol. Reference text only. |
