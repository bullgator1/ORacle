# Drug volumes (mL)

On for 33 products. Off for powder antibiotics, ibuprofen and albuterol.

- Strengths come from Dr. Young's vial list. Pharmacy has not confirmed them.
- The clinician picks the strength on the label every time. Nothing is preselected, and "Mine is different" gives no mL.
- Under 0.1 mL the card says to dilute first.
- 39 worksheet rows, including the naloxone dilution (`review/peds-volume-fixtures.json`) were done by hand by Claude and checked by Dr. Young.
- Changed from his list: epinephrine 1 mg (not 1 g) in 10 mL. Midazolam 1 mg/mL (he confirmed 2 mg in 2 mL).

- Atropine 0.4 mg/mL (pharmacy syringe, 0.8 mg in 2 mL) and the naloxone recipe for the 2 mg/2 mL syringe were added later the same day.

## Rollback

Remove a key from `VOLUMES_ON` in `peds/index.html`. The dose stays; the mL goes away.
