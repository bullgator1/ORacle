# Pediatric calculator restoration: implementation inventory

Version: 1.0
Status: static code inventory completed; NOT clinical validation or release approval.
Source: peds/index.html on main, blob 9e55ada2f9e9aaba8438a80cbbf20390aa52249c.
Scope: routine medication category and bundle rows. Listed text describes existing code, not recommended orders.

## Completed findings

- The shared drug renderer suppresses every weight-based result; this is a global gate, not evidence of individual drug defects.
- mlOf returns null globally. Mass-output restoration and concentration-dependent volume restoration can be separate releases.
- The current dexmedetomidine IV concentration metadata already uses an mg/mL representation. The older mismatch is historical; do not report it as an unresolved current value. No intranasal volume restoration follows from the IV fix.
- Current shared renderer does not calculate minimum or maximum values. Any replacement must explicitly implement eligible rule minima/maxima, not simply restore the historical helper.
- Multiple bundles duplicate medication definitions rather than referencing shared rules. Synchronize by indication-specific rule ID before release.
- Some reference-only category entries still have weight-based metadata in bundles (notably ketamine in RSI). Do not infer clinical approval from metadata presence.
- Glycopyrrolate reversal is represented as a relationship to selected neostigmine amount, not an independent universal weight rule.
- Missing age, nonfinite or nonpositive weight, estimated versus measured weight, patient reset, units, rounding, eligibility and cumulative-dose dependencies require explicit tests.

## Routine row inventory

No item below is marked clinically validated. A stored cap is not asserted to be a supported clinical ceiling.

| Rendering function | Medication | Existing reference text | Implementation state | Concentration key | Stored cap |
|---|---|---|---|---|---|
| renderPreop | Midazolam | 0.05 mg/kg IV | Stored weight-based metadata; globally suppressed | midazolam_iv | 2 |
| renderPreop | Midazolam PO syrup | US label usual single 0.25–0.5 mg/kg, max 20 mg | Reference/custom; no weight-based metadata on row | None | None |
| renderPreop | Midazolam intranasal premedication | Use age-/formulation-specific off-label protocol | Reference/custom; no weight-based metadata on row | None | None |
| renderPreop | Dexmedetomidine | 2 mcg/kg intranasal | Reference/custom; no weight-based metadata on row | None | None |
| renderPreop | Ketamine oral premedication | Off-label; verify age-, route- and product-specific protocol | Reference/custom; no weight-based metadata on row | None | None |
| renderPreop | Glycopyrrolate | 0.004 mg/kg IM | Stored weight-based metadata; globally suppressed | glycopyrrolate | None |
| renderPreop | Atropine | 0.02 mg/kg IV | Stored weight-based metadata; globally suppressed | atropine | 0.5 |
| renderPreop | Acetaminophen PO / PR | Verify age-specific route and product protocol | Reference/custom; no weight-based metadata on row | None | None |
| renderPreop | Ibuprofen | 10 mg/kg PO | Stored weight-based metadata; globally suppressed | None | 400 |
| renderInduction | Propofol | Age-, technique- and physiology-specific | Reference/custom; no weight-based metadata on row | None | None |
| renderInduction | Ketamine | 1–3 mg/kg IV | Reference/custom; no weight-based metadata on row | None | None |
| renderInduction | Ketamine | IM: verify indication-specific protocol | Reference/custom; no weight-based metadata on row | None | None |
| renderInduction | Etomidate | US label usual 0.3 mg/kg IV for adults and children above age 10; individualize | Reference/custom; no weight-based metadata on row | None | None |
| renderInduction | Lidocaine | 1–1.5 mg/kg IV | Stored weight-based metadata; globally suppressed | lidocaine_iv | 100 |
| renderNMB | Succinylcholine — emergency IV | US label: 2 mg/kg infants/small children; 1 mg/kg older children/adolescents | Reference/custom; no weight-based metadata on row | None | None |
| renderNMB | Succinylcholine — IM | US label: 3–4 mg/kg, max 150 mg total | Reference/custom; no weight-based metadata on row | None | None |
| renderNMB | Rocuronium | 0.6 mg/kg IV | Stored weight-based metadata; globally suppressed | rocuronium | None |
| renderNMB | Rocuronium | 1.2 mg/kg IV | Stored weight-based metadata; globally suppressed | rocuronium | None |
| renderNMB | Rocuronium | 0.15 mg/kg IV | Stored weight-based metadata; globally suppressed | rocuronium | None |
| renderNMB | Vecuronium | 0.1 mg/kg IV | Stored weight-based metadata; globally suppressed | vecuronium | None |
| renderNMB | Vecuronium | 0.025 mg/kg IV | Stored weight-based metadata; globally suppressed | vecuronium | None |
| renderNMB | Cisatracurium | 0.1 mg/kg IV | Stored weight-based metadata; globally suppressed | cisatracurium | None |
| renderNMB | Cisatracurium | 0.02 mg/kg IV | Stored weight-based metadata; globally suppressed | cisatracurium | None |
| renderNMB | Atracurium | 0.5 mg/kg IV | Stored weight-based metadata; globally suppressed | atracurium | None |
| renderNMB | Atracurium | 0.1 mg/kg IV | Stored weight-based metadata; globally suppressed | atracurium | None |
| renderReversal | Sugammadex | 2 mg/kg IV | Stored weight-based metadata; globally suppressed | sugammadex | None |
| renderReversal | Sugammadex | 4 mg/kg IV | Stored weight-based metadata; globally suppressed | sugammadex | None |
| renderReversal | Neostigmine | 0.015–0.04 mg/kg IV | Stored weight-based metadata; globally suppressed | neostigmine | 5 |
| renderReversal | Glycopyrrolate | 0.2 mg IV per 1 mg neostigmine (label) | Reference/custom; no weight-based metadata on row | None | None |
| renderReversal | Naloxone — full reversal | Use opioid emergency protocol | Reference/custom; no weight-based metadata on row | None | None |
| renderReversal | Naloxone — postop | 0.001–0.005 mg/kg IV | Stored weight-based metadata; globally suppressed | naloxone | None |
| renderOpioids | Fentanyl | 1–3 mcg/kg IV | Stored weight-based metadata; globally suppressed | fentanyl | 100 |
| renderOpioids | Fentanyl | 4–6 mcg/kg IV | Stored weight-based metadata; globally suppressed | fentanyl | None |
| renderOpioids | Fentanyl | 7–10 mcg/kg IV | Stored weight-based metadata; globally suppressed | fentanyl | None |
| renderOpioids | Morphine | 0.05–0.1 mg/kg IV | Stored weight-based metadata; globally suppressed | morphine | 10 |
| renderOpioids | Hydromorphone | 10–15 mcg/kg IV | Stored weight-based metadata; globally suppressed | hydromorphone | 1500 |
| renderOpioids | Remifentanil | 0.05–0.5 mcg/kg/min | Reference/custom; no weight-based metadata on row | None | None |
| renderAnalgesics | Acetaminophen PO / PR | Verify age-specific route and product protocol | Reference/custom; no weight-based metadata on row | None | None |
| renderAnalgesics | Toradol (ketorolac) | 0.5 mg/kg IV | Stored weight-based metadata; globally suppressed | toradol | 15 |
| renderAnalgesics | Ibuprofen | 10 mg/kg PO | Stored weight-based metadata; globally suppressed | None | 400  |
| renderAnalgesics | Dexmedetomidine | 0.5–1 mcg/kg IV bolus | Stored weight-based metadata; globally suppressed | dexmedetomidine_iv | None |
| renderAnalgesics | Diphenhydramine | 0.25 mg/kg IV | Stored weight-based metadata; globally suppressed | diphenhydramine | 25 |
| renderAntiemetics | Ondansetron | 0.1 mg/kg IV (max 4 mg) | Stored weight-based metadata; globally suppressed | ondansetron | 4 |
| renderAntiemetics | Dexamethasone | 0.15 mg/kg IV | Stored weight-based metadata; globally suppressed | dexamethasone | 4 |
| renderAntiemetics | Droperidol | Prophylaxis reference: 10–15 mcg/kg IV (max 1.25 mg) | Reference/custom; no weight-based metadata on row | None | None |
| renderAntiemetics | Diphenhydramine | 0.25 mg/kg IV | Stored weight-based metadata; globally suppressed | diphenhydramine | 25 |
| renderBundleRoutineGA | Acetaminophen PO | Verify age-specific oral dose | Reference/custom; no weight-based metadata on row | None | None |
| renderBundleRoutineGA | Fentanyl | 1–3 mcg/kg IV | Stored weight-based metadata; globally suppressed | fentanyl | 100 |
| renderBundleRoutineGA | Lidocaine | 1 mg/kg IV | Stored weight-based metadata; globally suppressed | lidocaine_iv | 100 |
| renderBundleRoutineGA | Rocuronium | 0.6 mg/kg IV | Stored weight-based metadata; globally suppressed | rocuronium | None |
| renderBundleRoutineGA | Cefazolin | 25 mg/kg IV | Stored weight-based metadata; globally suppressed | None | 2000 |
| renderBundleRoutineGA | Ondansetron | 0.1 mg/kg IV (max 4 mg) | Stored weight-based metadata; globally suppressed | ondansetron | 4 |
| renderBundleRoutineGA | Dexamethasone | 0.15 mg/kg IV | Stored weight-based metadata; globally suppressed | dexamethasone | 4 |
| renderBundleRoutineGA | Sugammadex | 2 mg/kg IV | Stored weight-based metadata; globally suppressed | sugammadex | None |
| renderBundleRoutineGA | Sugammadex | 4 mg/kg IV | Stored weight-based metadata; globally suppressed | sugammadex | None |
| renderBundleRoutineGA | Neostigmine | 0.015–0.04 mg/kg IV | Stored weight-based metadata; globally suppressed | neostigmine | 5 |
| renderBundleRoutineGA | Glycopyrrolate | 0.2 mg IV per 1 mg neostigmine (label) | Reference/custom; no weight-based metadata on row | None | None |
| renderBundleRoutineGA | Fentanyl | 1–2 mcg/kg IV | Stored weight-based metadata; globally suppressed | fentanyl | None |
| renderBundleRoutineGA | Toradol | 0.5 mg/kg IV | Stored weight-based metadata; globally suppressed | toradol | 15 |
| renderBundleMask | Fentanyl | 1–2 mcg/kg IV | Stored weight-based metadata; globally suppressed | fentanyl | 100 |
| renderBundleMask | Rocuronium | 0.6 mg/kg IV | Stored weight-based metadata; globally suppressed | rocuronium | None |
| renderBundleMask | Propofol | 0.5–1 mg/kg IV | Stored weight-based metadata; globally suppressed | propofol | None |
| renderBundleMask | Succinylcholine IV | 0.5–1 mg/kg | Stored weight-based metadata; globally suppressed | succinylcholine | 150 |
| renderBundleMask | Succinylcholine IM | 4 mg/kg | Stored weight-based metadata; globally suppressed | succinylcholine | 150 |
| renderBundleMask | Atropine | 0.02 mg/kg IV | Stored weight-based metadata; globally suppressed | atropine | 0.5 |
| renderBundleRSI | Lidocaine | 1 mg/kg IV | Stored weight-based metadata; globally suppressed | lidocaine_iv | 100 |
| renderBundleRSI | Atropine | 0.02 mg/kg IV | Stored weight-based metadata; globally suppressed | atropine | 0.5 |
| renderBundleRSI | Ketamine | 1–2 mg/kg IV | Stored weight-based metadata; globally suppressed | ketamine_iv | 200 |
| renderBundleRSI | Rocuronium | 1.2 mg/kg IV | Reference/custom; no weight-based metadata on row | None | None |

## Restoration work packages

1. Shared rule registry and explicit eligibility; mass and volume enablement separate. No global return to historical code.
2. Reconcile ondansetron/dexamethasone category and bundle rules against exact current guidance; document age eligibility and constraints.
3. Reconcile routine rocuronium and reversal rules independently from RSI/emergency rescue. Resolve product/age eligibility and quantitative monitoring context.
4. Reconcile acetaminophen route/schedule/prior-exposure pathway; retain separate oral/rectal handling.
5. Reconcile sedation, opioids and other routine agents individually; classify evidence-supported rules versus local choices. Do not use an unsourced adult cap.
6. Check antibiotic procedure selection, dosing component and local pediatric policy separately from mass multiplication.
7. Validate actual product/concentration before releasing corresponding mL outputs.

## Verification boundary

This pass performs text/metadata inspection only: no patient-specific dose arithmetic, no numerical calculator tests, no claim of pharmacy sign-off, no change to live medication calculations. Exact-source clinical verification and executable regression tests remain outstanding. A banner is not a substitute for correcting a known defect.
