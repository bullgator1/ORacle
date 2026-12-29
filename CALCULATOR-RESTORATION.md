# Calculator restoration review

Status: investigation only. No calculator enabled; no clinical approval implied.
Baseline main: 767979762185581b241d1fa21c4af9863f39ef83.

## Initial source findings

- Pediatric shared drug(d) renderer suppresses all weight-based doses and volumes. This is a global suppression, not an individual validation status.
- mlOf() always returns null. The legacy CONC object still contains assumed concentrations and must not be treated as verified local stock.
- Patient weight handling remains active, including an explicit emergency age-estimate opt-in. Estimated weight and dose eligibility need separate policies.
- Adult local-anesthetic maximum calculator has been replaced with product/technique-specific reference material; it cannot safely be restored as one universal ceiling.
- Additional disabled families include pediatric fluid, EBV/MABL, shock energy, regional and custom infusion outputs. Full call-site inventory remains pending.

## Restoration design

Use a per-calculator/per-indication allowlist, not a global unlock. First proposed scope is routine non-neonatal medication mass-dose outputs, with exact route, indication, supported age group, weight basis, caps, repeat-dose constraints and contraindication inputs recorded for each entry. This is proposed scope, not approval of any drug or regimen.

Medication-volume outputs are a separate gate: require explicit verified product/concentration and compatible units. Do not infer concentration from the existing CONC map. Neonatal, emergency, local-anesthetic, fluid and infusion pathways require separate review.

## Evidence and validation gates

1. Retrieve current authoritative label/guideline for each proposed entry. Record population, route, indication, units, dose rule, cap, timing and relevant prerequisites.
2. Obtain independent expected results from an authorized validated calculator or clinician/pharmacist-verified test cases. General-purpose code must not be represented as independent clinical validation. No authorized clinical dose calculator was found among current tools/widgets at review start.
3. Implement only the supported specification; compare outputs to independently supplied expected results. Include boundary ages/weights, caps, invalid/missing values, unit errors, stale context, input changes and reset behavior.
4. Verify actual browser/storage/cache behavior separately from adapted DOM rendering. Record reviewer acceptance and release scope before enabling outputs.

## Immediate next work

Complete routine pediatric medication inventory and source verification, then request independent expected-result fixtures. No presumed stock-concentration confirmation is needed merely to begin reviewing mass-dose specifications. No automated numerical dose results have been generated or verified in this initial pass.
