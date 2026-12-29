# Pediatric dose-only release (issue #4)

Mass in mg only. No volumes. Ages 1 month to under 18 (dexamethasone from 2 years). Measured weight required.

## Enabled

| Rule | Dose | Main checks | Source |
|---|---|---|---|
| Rocuronium, routine intubation | 0.6 mg/kg | not RSI; allergy or neuromuscular disease | US label: actual body weight, including obesity |
| Sugammadex, 2-4 twitches (ratio <0.9) | 2 mg/kg | rocuronium/vecuronium; CrCl <30, dialysis, allergy | BRIDION label |
| Sugammadex, PTC >=1 up to 1 twitch | 4 mg/kg | same | Label for PTC 1-2; APSF summary of ASA 2023 for the rest (S10, S11) |
| Neostigmine, ratio 0.4 to <0.9 | 0.015-0.04 mg/kg, chosen, max 5 mg | antimuscarinic ready; obstruction, peritonitis, allergy | ASA 2023 |
| Neostigmine, 1-4 twitches below that | 0.03-0.07 mg/kg, chosen, max 5 mg | same; at 1 twitch, first twitch >=10% of baseline | US label, children included (N09, N10) |
| Ondansetron, PONV prevention | 0.1 mg/kg, max 4 mg; 4 mg from age 13 | long QT, apomorphine, allergy, already given | US label |
| Dexamethasone, PONV prevention | 0.15 mg/kg, max 4 mg | allergy, fungal infection, possible leukemia/lymphoma, diabetes, other steroid | Fifth Consensus PONV guideline |

## Decisions made here

- Four twitches with no measured ratio: only 0.03-0.04 mg/kg is offered, because the block may be shallow or minimal.
- "Older than 12 years" is read as the 13th birthday. Age 12 uses weight, the lower dose.
- Dexamethasone starts at 2 years, where the tonsillectomy trials start. The guideline gives no lower age.
- Under 1 month: no output. Neonatal review was never done.
- A weight under 0.4 or over 2.5 times the age estimate must be rechecked. The estimate is never used for a dose.
- Pounds now convert at 2.20462 (was 2.2), and the banner no longer rounds weight to a whole kg.

## Still off

RSI and maintenance rocuronium, 16 mg/kg sugammadex, a glycopyrrolate amount, all volumes, infusions, shock energies and emergency drugs, and every other weight-based drug.

## Tests

`review/peds-dose-engine.test.cjs` (numbers, refusals, boundaries), `review/peds-dose-browser.test.cjs` (displayed doses on each page, phone and desktop), plus the earlier checks. Expected fixture values were not changed. `peds-fixture-adapter.cjs` lists the inputs the fixtures omit.

## Rollback

One rule: remove its id from `RELEASED` in `peds/index.html`. Everything: `git revert` this commit and push. Pages load network-first, so online users get the change on the next load.

## Known, not caused by this release

On a phone, `eq-ett` and `b-room` can run 15-35 px wide with some system fonts. The previous build does the same. No doses on either page.
