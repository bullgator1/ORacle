# ORacle calculator verification sheet

Proposed release scope; not a clinical protocol or completed validation. No calculator enabled by this document. Prior specifications: calculator-batch1-spec.md and calculator-batch2-spec.md. This sheet does not supersede unresolved safety fields in those files.

## Decision 1: first release population and outputs

Proposal: routine, non-emergency use in children age 2 years and older; measured weight only; medication amount in mg/mcg, not mL; per-indication allowlist. This deliberately narrow software-release population is not a claim that younger patients lack approved treatment. No auto-dose from emergency age-estimated weight. No generic age cap or adult ceiling copied between drugs.

Owner accepted initial release scope: routine cases, age at least 2 years, measured weight, mass outputs first (conversation approval). This is not clinical or numerical validation. Narrower scope still requires per-drug eligibility, organ-function, prior-dose, interaction and monitoring review; age/weight alone is insufficient.

## Decision 2: PONV dosing pathway

Ondansetron: choose explicitly between current US label age-banded PONV rule and pediatric consensus weight-based prophylaxis recommendation. Earlier review described label discordance as a coding defect; correction: consensus offers a distinct weight-based pathway, so this is a source-selection decision, not proof the existing rule is inherently wrong. Label and consensus must be labeled separately, not mixed silently. Timing needs source-specific confirmation. Prior prophylaxis, apomorphine, hypersensitivity, congenital long-QT and relevant hepatic/QT/electrolyte/serotonergic risks require review.

Dexamethasone: publisher-indexed Fifth Consensus supplement explicitly reports 0.15 mg/kg up to 4 mg for pediatric PONV. Full PDF remains inaccessible, so complete age/timing/safety specification is not yet verified. University of Illinois Chicago Drug Information Group May 2026 guidance corroborates the dose but does not replace the full primary guideline. Do not conflate PONV with airway edema or tonsillectomy regimens. Do not mark implementation-ready.

Owner selected clearly labeled pediatric consensus PONV framework (conversation approval); individual rules remain subject to verification. Source work for timing and complete dexamethasone eligibility continues independently.

## Decision 3: acetaminophen

Proposal: IV perioperative pain only, age 2 years and older, with explicit schedule selection, age/weight branch and absolute limits from the verified label in batch 2. Prior amount/time and all-route exposure required for eligibility review. No automatic oral/rectal/neonatal transfer. Hepatic risk and organ-function review required.

Working first implementation candidate: IV acetaminophen for perioperative pain; no activation approval or numerical acceptance recorded. Independent expected-result fixtures absent.

## Decision 4: glycopyrrolate and neuromuscular drugs

Glycopyrrolate: separate premedication IM, intraoperative IV and reversal-pairing records; indication-specific caps. Routine practice selection pending.

Rocuronium: defer calculator activation until dosing-weight/obesity policy and monitoring-dependent maintenance specification are resolved. Routine selection must not unlock pediatric RSI, neonatal or infusion pathways.

Sugammadex: routine TOF/PTC-selected reversal only, actual body weight, NMBA identity and renal review. No automatic immediate pediatric reversal output. Preserve hypersensitivity/bradycardia and ventilation monitoring warnings, hormonal-contraceptive 7-day backup advice when relevant, and re-paralysis review. Severe renal impairment is not recommended by label. Full re-paralysis timing implementation remains pending.

Owner decision: proposed routine-only scope pending; no numerical validation yet.

## Decision 5: antibiotic first scope

Proposal: cefazolin surgical prophylaxis only after clinician confirms procedure-specific eligibility; not antibiotic treatment or endocarditis prophylaxis. Historical 2013 joint ASHP/IDSA/SIS/SHEA source provides pediatric 30 mg/kg and adult caps, with 4-hour redosing from start of preoperative dose in normal renal function. Do not portray this historical document as a newly issued guideline. Pediatric high-weight/adult-cap interpretation and product-label differences require explicit review; no invented universal cap. Renal dysfunction, significant blood loss, allergy details, prior antimicrobials and MRSA/procedure selection must not be assumed normal. Allergy pathway/current SSI recommendations still need verification. No automated agent selection, vancomycin/gentamicin or redosing calculator in initial scope.

Owner decision: cefazolin-only first antibiotic candidate pending. Not implementation-ready.

## Independent numerical verification

For each selected indication, reviewer supplies patient age, measured weight, relevant dose selector/organ function/prior exposure and expected medication amount or expected no-output reason, with source, reviewer and date. Include ordinary, cap/age/weight boundary, unsupported, missing/invalid input and previous-dose cases. Existing code output is not a reference answer. No independently verified numerical fixtures supplied yet; no approved dosing comparator available in current tool set at initial capability check.

## Software validation after implementation

Only selected entries may run. All unselected entries remain reference-only. Test units, rounding, stale context, patient reset, source consistency across duplicate pages, estimated-weight exclusion, contraindication gates and no-volume behavior. Real URL/storage/cache tests remain separate from DOM harness. No clinical approval or release recorded.

## Sources

Ondansetron label: https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=95ca0d81-a0a8-441d-820e-cb6624018a15
Sugammadex label: https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=5171d883-fe8f-482c-97ab-40b00975b64a
Other label identities and specific unresolved issues: batch 1 and 2 specifications.
Fifth Consensus publisher supplement (full retrieval failed): https://cdn-links.lww.com/permalink/aa/f/aa_1_1_2025_09_14_gan_aa-d-25-00465_sdc1.pdf
UIC May 2026 summary: https://dig.pharmacy.uic.edu/faqs/2026-2/may-2026-faqs/what-are-current-recommendations-for-prevention-and-treatment-of-post-operative-nausea-and-vomiting-ponv/
2013 joint surgical prophylaxis guideline: https://www.idsociety.org/globalassets/idsa/practice-guidelines/clinical-practice-guidelines-for-antimicrobial-prophylaxis-in-surgery.pdf
