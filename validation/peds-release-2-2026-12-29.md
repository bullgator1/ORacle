# Pediatric calculators, second release

24 more cards on (31 total). 19 built but off. 40 held. Full list: `review/peds-calculator-inventory-v2.md`.

## Rule for turning a card on

1. A current label or guideline supports the dose, age and maximum.
2. Another institution has published worked doses that the app must match (`review/peds-published-fixtures.json`).
3. It passes on every page that shows it.

Rules without a published worked dose, or that need a local decision, stay off. The published doses are separate from, and do not extend, Dr. Young's verified fixtures.

## Choices worth knowing

- Under 1 month: nothing calculates. Emergency cards also need a measured weight and an age.
- Atropine maximum is 0.5 mg (AHA). Queensland uses 0.6 mg, so those rows are not used as tests.
- Shocks stop at 200 J (defibrillation), 50 J then 100 J (cardioversion), where Queensland switches to fixed adult settings. Above that the card says to use the adult setting.
- Succinylcholine stops at 150 mg IV, ketamine at 200 mg (Queensland), fentanyl at 100 mcg (Queensland and Oregon). The US labels set no IV maximum.
- Seizure loads start at age 2, as in ESETT. Fosphenytoin is tested against published phenytoin doses, which use the same number in phenytoin equivalents.
- Maintenance fluid has one published worked example (25 kg, 65 mL/h).
- Etomidate has one usable published weight (30 kg, 9 mg).
- The published charts were read with a page-reading tool, not checked page by page as images.

## Rollback

Remove an id from `RELEASED` in `peds/index.html`, or revert the commit.

## Update, 2026-12-29: age-estimated weight in cardiac arrest

Dr. Young approved this. Epinephrine, amiodarone, lidocaine and the two defibrillation cards accept the age estimate, only after the clinician ticks it, and say so on the card. Bradycardia, SVT, cardioversion and everything else still need a measured weight. The estimate uses the APLS formulas in completed years, 1 month through 12 years. RSI rocuronium stays off, per the US label.
