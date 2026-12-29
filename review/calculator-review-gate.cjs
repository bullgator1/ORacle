'use strict';
// Review-only scope gate. NO dose arithmetic or clinical clearance.
const SUPPORTED = new Set(['ondansetron-iv-ponv', 'acetaminophen-iv-pain']);
function assess(input = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) input = {};
  const reasons = [];
  if (!SUPPORTED.has(input.calculatorId)) reasons.push('calculator_not_in_initial_scope');
  if (input.setting !== 'routine') reasons.push('routine_setting_required');
  if (typeof input.ageYears !== 'number' || !Number.isFinite(input.ageYears) || input.ageYears < 2)
    reasons.push('initial_scope_requires_known_age_at_least_2');
  if (input.weightUnit !== 'kg' || typeof input.weight !== 'number' || !Number.isFinite(input.weight) || input.weight <= 0)
    reasons.push('positive_numeric_weight_in_kg_required');
  if (input.weightSource !== 'measured') reasons.push('measured_weight_required');
  if (input.output !== 'mass') reasons.push('volume_output_not_enabled');
  if (input.route !== 'IV') reasons.push('iv_route_required');
  if (!input.patientContextId || !input.inputRevision || input.reviewedRevision !== input.inputRevision)
    reasons.push('current_patient_input_review_required');
  if (input.calculatorId === 'acetaminophen-iv-pain' && !['q4h', 'q6h'].includes(input.schedule))
    reasons.push('acetaminophen_schedule_required');
  // In-scope is NOT dosing eligibility.
  return Object.freeze({status: reasons.length ? 'outside_review_scope' : 'pending_clinical_and_numerical_validation',
    scopePassed: reasons.length === 0, reasons: Object.freeze(reasons), amount: null, volume: null, enabled: false});
}
module.exports = {assess};
