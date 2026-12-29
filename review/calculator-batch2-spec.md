# Routine calculator restoration: batch 2

Specification review only. No executable dose calculation, numerical test oracle, app output or deployment changed. Independent numerical fixtures and clinical approval remain pending.

## IV acetaminophen for perioperative pain

Source: https://www.dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=8481d9f3-d2a5-457f-b92c-99445d063c8f sections 1 and 2, and contraindications in label https://www.dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=a0cece43-256e-4adc-92f8-11a0f473bb83&type=display .

Proposed scope: pain, age 2 years and older; IV only, with selected schedule. Source label: children 2-12 years 15 mg/kg q6h or 12.5 mg/kg q4h, single maximum 750 mg, daily maximum 75 mg/kg up to 3750 mg. Age 13 years and older below 50 kg: same weight-based schedule, single maximum 750 mg, daily maximum 75 mg/kg up to 3750 mg. Age 13 years and older at least 50 kg: 1000 mg q6h or 650 mg q4h, maximum daily 4000 mg. Infuse over 15 minutes. These are source-quoted regimens, not calculated patient doses.

The app's reference note omits the 750 mg/3750 mg absolute limits for the weight-based groups. Do not replace with a universal 1000 mg cap. Track all routes and combination products; prior dose/time and cumulative exposure must be reviewed, not presumed zero. Severe hepatic impairment or severe active liver disease excludes ordinary label dosing; other hepatic risks, malnutrition, alcohol use and severe renal impairment require review. Hypersensitivity is contraindicated. Below age 2 perioperative pain is not made on-label by neonatal/infant fever labeling. Do not transfer IV rules to oral or rectal dosing.

Fixtures required: age 2, under 2 pain, 12/13-year transition, weight just below/at/above 50 kg, pediatric high weight, schedule selection, prior doses across routes, hepatic risk, unknown age or prior exposure. Expected numerical values require independent verification.

## Rocuronium: routine intubation versus maintenance

Source: https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=04c9812d-5aa3-4949-ad02-c618028f1bb0 sections 2.1 and 2.6.

Label pediatric initial intubation 0.6 mg/kg; 0.45 mg/kg is an alternative depending on technique and age, not an automatic substitute. Maintenance 0.15 mg/kg at reappearance of T3 is described under sevoflurane induction/isoflurane-nitrous maintenance. No time-only automatic redosing. Require explicit indication, dose selection, age, reviewed dosing-weight basis, prior NMBA/reversal history and neuromuscular monitoring. Ventilation, airway rescue, adequate anesthesia/sedation and appropriate oversight are prerequisites. Routine candidate must not silently unlock pediatric RSI or neonatal/infusion dosing. Obesity, neuromuscular disease, organ dysfunction and interacting drugs require separate review; weight-basis specification is not yet complete, so this candidate is NOT implementation-ready.

Fixtures: routine versus maintenance, unknown recovery, previous sugammadex, neonate outside proposed first scope, obesity/weight-basis unresolved, inadequate prerequisites. No patient dose arithmetic performed.

## Sugammadex: routine reversal

Source: https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=5171d883-fe8f-482c-97ab-40b00975b64a sections 2.1-2.2, 5 and 8.4. Current label includes pediatric use with data from birth. Excluding neonates from the first restoration release is a proposed scope restriction, NOT a claim of no pediatric approval below age 2.

Source-quoted dose rules: actual body weight; 2 mg/kg at reappearance of T2; 4 mg/kg at 1-2 PTC with no TOF twitch. Require rocuronium/vecuronium identity and measured block depth. No generic choice inferred from time since relaxant. Immediate pediatric reversal has not been studied: do not automatically expose 16 mg/kg as pediatric rescue. Require renal-status review, hypersensitivity review and ventilation/airway/neuromuscular monitoring. Full safety specification (including severe renal impairment, bradycardia/anaphylaxis, hormonal contraceptive counseling and subsequent NMBA timing) remains to be completed before implementation. Actual concentration remains a separate mL gate.

Fixtures: T2, PTC 1-2/no TOF, unknown block depth, unsupported NMBA, immediate reversal request, renal impairment, estimated rather than actual weight, prior reversal and planned re-paralysis. No numerical expected results independently verified.

## Dexamethasone and antibiotics: not completed

Search retrieved the publisher-hosted Fifth Consensus Guidelines supplement reporting pediatric PONV dexamethasone 0.15 mg/kg up to 4 mg (https://cdn-links.lww.com/permalink/aa/f/aa_1_1_2025_09_14_gan_aa-d-25-00465_sdc1.pdf), but opening the complete document failed. Do not encode this as a verified full guideline specification yet; confirm table, age, timing and scope through accessible primary text. Do not conflate PONV, airway edema and tonsillectomy regimens.

Antibiotic prophylaxis specification is still pending: procedure-specific selection, allergy pathway, MRSA context, age/renal considerations and redosing source must be verified before enabling any routine antibiotic output.

## Status

This batch is source/specification progress only. No numerical clinical validation, code restoration, clinical acceptance or live deployment occurred. Next action: complete unresolved source/safety/weight-basis fields and supply independent expected-result cases, rather than enable a blanket weight multiplier.
