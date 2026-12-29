# Pediatric calculators, third release

36 more cards on (67 total), in three steps the same day: 25, then 8 antibiotics, then rocuronium and atracurium maintenance and nasal tube depth. 1 built but off. 30 held. Full list: `review/peds-calculator-inventory-v2.md`.

## Where the expected answers come from

- 101 worked doses in `review/peds-worksheet-fixtures.json`: worked by hand by Claude from the stated rule, then checked by Dr. Young on the worksheet. They are not his original 26 fixtures, which are unchanged.
- TXA (Queensland chart), albuterol (Royal Children's Hospital Melbourne) and LMA size (Ambu data sheets) use published values.
- The hand math found two faults in cards that were still off: acetaminophen every 4 h rounded 612.5 mg up to 613, and a cuffed tube at age 5 came out 5.0 instead of 4.5. Both are fixed.

## Choices worth knowing

- Tube sizes round down to a half size. The worksheet covered this for cuffed tubes; the uncuffed card does the same at ages 3 and 7.
- Fentanyl 0.5-2 mcg/kg starts at 6 months. The US label has no dose under age 2. 4-10 mcg/kg is reference text only.
- Morphine stops at 10 mg, reached only at 100 kg. No source sets one agreed maximum.
- Naloxone after surgery is 1-5 mcg/kg, chosen by Dr. Young. The US pediatric label dose is 10 mcg/kg. The 200 mcg limit is the adult step on the label.
- Ketorolac is off label in children: one dose, age 2 and up, max 15 mg.
- Vecuronium maintenance changed from 0.025 to the label's 0.01-0.015 mg/kg.
- 20% lipid is the only drug shown in mL. The infusion is not calculated.
- Epinephrine IM from 30 kg shows 0.3 mg, the low end of 0.3-0.5 mg.
- Antibiotics use the ASHP/IDSA/SIS/SHEA 2013 pediatric doses, chosen and checked by Dr. Young. Ceftriaxone uses 50 mg/kg, the low end of 50-75. The vancomycin 1.5 g maximum is from Metropolitan's adult sheet. No pharmacy or infectious disease review has been done.
- RSI rocuronium stays off, per the US label.

## Rollback

Remove an id from `RELEASED` in `peds/index.html`, or revert the commit.
