# Pediatric calculator inventory, version 2

2026-12-29. Replaces version 1. Made from `peds-calculator-inventory-v2.json`; the tests check it against the app.

- **On**: calculates in the app.
- **Built, off**: coded and tested for limits, but shows no number.
- **Held**: not coded, for the reason given.

Cardiac arrest drugs and the two defibrillation cards may use an age-estimated weight if the clinician ticks it (Dr. Young, 2026-12-29). Nothing else may.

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
| Fentanyl 2-3 mcg/kg, induction | cat-opioids b-routineGA | On | — |
| Atropine 0.02 mg/kg before intubation | cat-preop em-laryngospasm b-mask b-rsi | On | — |
| Fentanyl 0.5-2 mcg/kg, after induction or at wake-up | b-routineGA b-mask | Built, off | Needs your expected answers on the worksheet. No published worked dose found. |
| Morphine 0.05-0.1 mg/kg | cat-opioids | Built, off | Needs your expected answers on the worksheet. No published worked dose found. Also: what maximum? The stored 10 mg has no source. |
| Midazolam 0.05 mg/kg IV, max 2 mg | cat-preop | Built, off | Needs your expected answers on the worksheet. No published worked dose found. |
| Glycopyrrolate 0.004 mg/kg IM | cat-preop | Built, off | Needs your expected answers on the worksheet. No published worked dose found. |
| Glycopyrrolate 0.004 mg/kg IV, max 0.1 mg | cat-emergency | Built, off | Needs your expected answers on the worksheet. No published worked dose found. |
| Acetaminophen IV, every 6 h | cat-preop cat-analgesics | Built, off | Needs your expected answers on the worksheet. No published worked dose found. |
| Acetaminophen IV, every 4 h | cat-preop cat-analgesics | Built, off | Needs your expected answers on the worksheet. No published worked dose found. |
| Cefazolin prophylaxis | cat-abx b-routineGA | Built, off | Decision: 25, 30 or 40 mg/kg? The app cites all three. |
| Cisatracurium 0.1-0.15 mg/kg, intubation, ages 2-12 | cat-nmb | Built, off | Label checked. Needs your expected answers on the worksheet. No published worked dose found. |
| Atracurium 0.4-0.5 mg/kg, intubation, age 2 and up | cat-nmb | Built, off | Label checked. Needs your expected answers on the worksheet. No published worked dose found. |
| Rocuronium 0.15 mg/kg, maintenance | cat-nmb | Held | Repeat dose: needs a twitch-based rule, not weight alone. |
| Vecuronium 0.025 mg/kg, maintenance | cat-nmb | Held | Label says 0.01-0.015 mg/kg. Decision: change the card? |
| Cisatracurium and atracurium, maintenance | cat-nmb | Held | Repeat dose: needs a twitch-based rule, not weight alone. |
| Lidocaine 1-1.5 mg/kg IV before intubation | cat-induction b-routineGA b-rsi | Held | Decision: keep it? It adds to the local anesthetic total, and the benefit is small. |
| Naloxone 1-5 mcg/kg, postop | cat-reversal | Held | Decision: the card gives 1-5 mcg/kg, the US label 10 mcg/kg for children. Which one? |
| Fentanyl 4-10 mcg/kg | cat-opioids | Held | Decision: remove? High-dose and cardiac use only. |
| Hydromorphone 10-15 mcg/kg | cat-opioids | Held | No pediatric label dose. Needs a local dose and maximum. |
| Ketorolac 0.5 mg/kg | cat-analgesics b-routineGA | Held | Decision: a current US injection label (Pfizer) says it is not indicated in children. Keep the card? |
| Ibuprofen 10 mg/kg PO | cat-preop cat-analgesics | Held | Needs the product, time of last dose, and other NSAIDs. The 10 mg/kg label dose is still to be confirmed. |
| Acetaminophen PO/PR | cat-preop cat-analgesics b-routineGA | Held | Needs a product and a 24-hour total from all routes. |
| Dexmedetomidine IV 0.5-1 mcg/kg | cat-analgesics | Held | Off label in most ages. Needs a local protocol. |
| Diphenhydramine 0.25 mg/kg | cat-analgesics cat-antiemetics | Held | Decision: 0.25 mg/kg for nausea is not a label dose. Keep, change or remove? |
| Droperidol 10-15 mcg/kg | cat-antiemetics | Held | Boxed QT warning. Needs a local protocol. |
| Propofol, induction | cat-induction | Held | Dose range by age and technique; no single rule. |
| Midazolam PO and intranasal, ketamine PO and IM, dexmedetomidine intranasal | cat-preop cat-induction ref-midaz-routes ref-ketamine-routes | Held | Needs local products and protocols. |
| Cefoxitin, ceftriaxone, vancomycin, clindamycin, ampicillin-sulbactam, metronidazole, ciprofloxacin | cat-abx | Held | Decision: adopt one pediatric antibiotic table. Sources on the card disagree. |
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
| Epinephrine IM, anaphylaxis | em-anaphylaxis cat-emergency | Built, off | Needs your expected answers on the worksheet. No published worked dose found. Published charts use fixed bands instead of the US label rule. |
| Rocuronium 1.2 mg/kg, RSI | cat-nmb b-rsi | Built, off | Decided 2026-12-29 by Dr. Young: follow the US label, keep off. |
| Succinylcholine 3-4 mg/kg IM | cat-nmb em-laryngospasm b-mask | Built, off | Needs your expected answers on the worksheet. No published worked dose found. |
| Tranexamic acid 15 mg/kg, trauma | em-hemorrhage | Built, off | Decision: adopt the Australian dose at Met? Published expected doses exist. |
| Albuterol for hyperkalemia | em-hyperk | Built, off | Decision: adopt the Melbourne weight bands? |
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
| Lipid bolus 1.5 mL/kg, under 70 kg | em-last | Built, off | Needs your expected answers on the worksheet. No published worked dose found. |
| All drug volumes in mL | all | Held | Needs pharmacy to confirm each stocked vial and dilution. |
| Calcium chloride and gluconate | em-hyperk | Held | Sources differ by dose and salt. Needs the stocked product and a chosen protocol. |
| Lipid infusion for LAST, 0.25 mL/kg/min | em-last | Held | Depends on pump use and the 12 mL/kg total. ASRA update expected in early 2027. |
| Vasoactive infusions | cat-vasoactive | Held | Needs the smart-pump library. |
| Remifentanil infusion | cat-opioids | Held | Needs the smart-pump library. |
| Epinephrine infusion | em-anaphylaxis | Held | Needs the smart-pump library. |
| Tranexamic acid infusion | em-hemorrhage | Held | Follows the TXA decision, then the pump library. |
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
| Cuffed tube size | eq-ett b-room | Built, off | Needs your expected answers on the worksheet. No published worked dose found. |
| Uncuffed tube size | eq-ett b-room | Built, off | Needs your expected answers on the worksheet. No published worked dose found. |
| Oral tube depth | eq-ett b-room | Built, off | Needs your expected answers on the worksheet. No published worked dose found. |
| Estimated blood volume | eq-fluids eq-mabl em-hemorrhage | Built, off | Needs your expected answers on the worksheet. No published worked dose found. |
| Allowable blood loss | eq-mabl | Built, off | Needs your expected answers on the worksheet. No published worked dose found. |
| Later shocks, 4-10 J/kg | em-pals eq-defib | Held | A range, set by the device. Shown as text. |
| Nasal tube depth | eq-ett | Held | Same source question as oral depth; follows that answer. |
| LMA size | eq-airway | Held | Brand-specific bands that overlap. Which LMA does Met stock? |
| Tidal volume | eq-vent b-room | Held | Needs ideal body weight, so a height. No height field yet. |
| BP cuff size | eq-bpcuff | Held | Needs arm circumference and cuff brand. |
| Red cells, plasma, platelets, cryo | eq-fluids em-hemorrhage | Held | Needs the blood bank pediatric protocol. |
| Neonatal fluid and glucose rates | eq-fluids | Held | Needs a neonatal protocol. Under 1 month stays off everywhere. |
