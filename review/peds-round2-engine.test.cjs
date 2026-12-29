'use strict';
// Table rules: published doses, limits, refusals, and agreement between the app and the inventory.
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../peds/index.html'), 'utf8');
const E = new Function('//' + html.slice(html.indexOf('PEDS DOSE ENGINE (START)'), html.indexOf('PEDS DOSE ENGINE (END)')) + '\nreturn PEDS_DOSE_ENGINE;')();
const pub = require('./peds-published-fixtures.json'), sheet = require('./peds-worksheet-fixtures.json'), inv = require('./peds-calculator-inventory-v2.json');
const { published } = require('./peds-fixture-adapter.cjs');
let n = 0; const ok = f => { f(); n++; };
for (const c of pub.cases) ok(() => { const r = E.evaluate(c.rule, published(c, E.rule(c.rule))); assert.equal(r.mg, c.expected, JSON.stringify(c) + r.code); assert(pub.sources[c.source]); });
for (const c of sheet.cases) ok(() => { const r = E.evaluate(c.rule, published(c, E.rule(c.rule))); assert.equal(r.mg, c.expected, JSON.stringify(c) + r.code); });
const nFix = n;
const relTable = E.ruleIds.filter(E.isReleased), staged = E.ruleIds.filter(id => !E.isReleased(id));
for (const id of relTable) ok(() => assert(pub.cases.concat(sheet.cases).some(c => c.rule === id), id + ' has no independent expected dose'));
// Glycopyrrolate follows the neostigmine dose shown
const neo = { weightSource: 'measured', blocker: 'cisatracurium', tofCount: 2, neoExclusion: false, antimuscarinic: true, selectedMgPerKg: 0.05 };
ok(() => assert.equal(E.evaluate('glycopyrrolate_reversal_iv', { ...neo, ageYears: 5, weightKg: 20 }).mg, 0.2));
ok(() => assert.equal(E.evaluate('glycopyrrolate_reversal_iv', { ...neo, ageYears: 16, weightKg: 100 }).mg, 1));
for (const x of [{ selectedMgPerKg: null }, { tofCount: 0, ptc: 1 }, { antimuscarinic: false }, { weightSource: 'estimated' }]) ok(() => assert.equal(E.evaluate('glycopyrrolate_reversal_iv', { ...neo, ageYears: 5, weightKg: 20, ...x }).mg, null));
// Refusals for every table rule, released or not
const base = id => { const r = E.rule(id), a = Math.max(r.from, 5) === 5 && !(r.from > 5) ? 5 : r.from; return { ...published({ rule: id, weightKg: a === 5 ? 20 : 40, pick: r.pick && r.pick[0] }, r), ageYears: a, ebvPerKg: 70, hctStart: 36, hctLow: 24 }; };
for (const id of E.ruleIds) {
  const run = x => E.evaluateUnreleased(id, { ...base(id), ...x }), r = E.rule(id);
  const none = (x, code) => ok(() => { const o = run(x); assert.equal(o.mg, null, id + JSON.stringify(x)); if (code) assert.equal(o.code, code, id + JSON.stringify(x)); });
  ok(() => { assert.equal(run({}).status, 'dose', id + run({}).code); });
  const blood = { ebvPerKg: 70, hctStart: 36, hctLow: 24 };
  if (!r.ageOnly) for (const w of [null, 0, -5, NaN, Infinity, '20', 301]) none({ weightKg: w });
  for (const a of [null, -1, NaN, '5']) none({ ageYears: a });
  if (r.ageOnly) { for (const x of [{ weightKg: null, weightSource: undefined }, { weightKg: 200 }, { weightSource: 'estimated' }]) ok(() => assert.equal(run(x).mg, run({}).mg, id + ' uses age only')); none({ ageYears: 18 }); }
  else { if (r.estOk) ok(() => assert.equal(run({ weightSource: 'estimated' }).mg, run({}).mg)); else none({ weightSource: 'estimated' }, 'weight_not_measured');
  none({ weightSource: undefined }, 'weight_not_measured');
  none({ ageYears: 18, weightKg: 60 }); none({ weightKg: 200 }, 'weight_implausible'); }
  if (r.nums) for (const x of [{ hctLow: 36 }, { hctLow: 40 }, { hctStart: null }, { ebvPerKg: null }, { ebvPerKg: 20 }, { hctStart: NaN }, { hctLow: 0 }]) none({ ...blood, ...x }, 'input_missing');
  if (r.from > 0) none({ ageYears: r.from * 0.98, weightKg: r.from < 1 ? 4 : 0.98 * r.from * 3 + 7, weightRechecked: true }, 'age_below');
  if (r.to) none({ ageYears: r.to, weightKg: 40 }, 'age_above');
  if (r.confirm) { none({ ['confirm:' + id]: undefined }, 'indication'); none({ ['confirm:' + id]: 'yes' }, 'indication'); }
  if (r.ask) { none({ ['ask:' + id]: null }, 'question_open'); none({ ['ask:' + id]: true }, 'exclusion'); }
  if (r.pick) { none({ ['pick:' + id]: null }, 'choose_dose'); none({ ['pick:' + id]: 99 }, 'dose_out_of_range'); }
  if (r.cap) ok(() => { const o = run({ ageYears: Math.min(17, (r.to || 18) - 0.1), weightKg: 199, weightRechecked: true, ...(r.pick ? { ['pick:' + id]: r.pick[r.pick.length - 1] } : {}) }); assert(o.mg <= r.cap, id + ' cap'); });
  if (r.stopAbove) none({ ageYears: 17, weightKg: 199, ...(r.pick ? { ['pick:' + id]: r.pick[r.pick.length - 1] } : {}) }, 'adult_range');
}
// Named edges, from the source limits
const at = (id, kg, age, x) => E.evaluate(id, { ...published({ rule: id, weightKg: kg, ...x }, E.rule(id)), ageYears: age });
for (const [id, kg, age, v, x] of [['atropine_bradycardia_iv', 4, 0.1, 0.1], ['atropine_bradycardia_iv', 25, 8, 0.5], ['atropine_bradycardia_iv', 26, 8, 0.5], ['epinephrine_arrest_iv', 120, 17, 1], ['amiodarone_arrest_repeat_iv', 31, 9, 150], ['levetiracetam_status_iv', 75, 16, 4500], ['levetiracetam_status_iv', 76, 16, 4500], ['fosphenytoin_status_iv', 76, 16, 1500], ['valproate_status_iv', 76, 16, 3000], ['succinylcholine_emergency_iv', 76, 16, 150, { pick: 2 }], ['defibrillation_second', 51, 14, null], ['cardioversion_first', 51, 14, null, { pick: 1 }], ['lidocaine_arrest_iv', 101, 17, null], ['etomidate_induction_iv', 30, 10.9, null], ['maintenance_421', 10, 1, 40], ['maintenance_421', 20, 5, 60],
  ['epinephrine_anaphylaxis_im', 29, 9, 0.29], ['epinephrine_anaphylaxis_im', 60, 15, 0.3], ['succinylcholine_im', 37.5, 11, 150, { pick: 4 }], ['tranexamic_trauma_iv', 40, 12, null], ['lipid_bolus_iv', 69.9, 17, 105], ['lipid_bolus_iv', 70, 17, null], ['fentanyl_low_iv', 10, 1, 10, { pick: 1 }], ['fentanyl_low_iv', 5, 0.4, null, { pick: 1 }], ['morphine_iv', 110, 17, 10, { pick: 0.1 }], ['naloxone_postop_iv', 60, 15, 200, { pick: 5 }], ['ketorolac_iv', 30, 9, 15], ['ketorolac_iv', 11, 1.9, null], ['ibuprofen_po', 6, 0.4, null], ['cisatracurium_intubation_iv', 45, 13, null, { pick: 0.1 }], ['cefazolin_prophylaxis_iv', 119, 17, 2000], ['cefazolin_prophylaxis_iv', 120, 17, 3000], ['vancomycin_prophylaxis_iv', 101, 17, 1500], ['clindamycin_prophylaxis_iv', 91, 17, 900], ['ceftriaxone_prophylaxis_iv', 4, 0.2, null], ['ciprofloxacin_prophylaxis_iv', 9, 0.9, null], ['lma_ambu_size', 100, 17, 5], ['lma_ambu_size', 101, 17, 6], ['lma_ambu_size', 1.9, 0.02, null], ['ett_cuffed_mm', 14, 3, 4], ['ett_uncuffed_mm', 14, 3, 4.5], ['ett_cuffed_mm', 11, 1.9, null], ['ett_uncuffed_mm', 30, 9, null], ['ett_oral_depth_cm', 45, 13, null]])
  ok(() => assert.equal(at(id, kg, age, x).mg, v, id + kg));
// His stated practice, in chat 2026-12-29: 10 kg infant, 10 mcg at induction. Also the text shown for sizes on an edge.
ok(() => assert.equal(at('fentanyl_low_iv', 10, 0.75, { pick: 1 }).mg, 10));
for (const c of pub.cases.filter(c => c.shown)) ok(() => assert.equal(E.evaluate(c.rule, published(c, E.rule(c.rule))).text, c.shown));
// Unreleased rules can never reach the app
for (const id of staged) ok(() => assert.equal(E.evaluate(id, base(id)).code, 'not_released', id));
ok(() => assert.deepEqual(E.ruleIds.filter(id => E.rule(id).estOk).sort(), ['amiodarone_arrest_first_iv', 'amiodarone_arrest_repeat_iv', 'defibrillation_first', 'defibrillation_second', 'epinephrine_arrest_iv', 'lidocaine_arrest_iv'], 'only cardiac arrest rules take an estimate'));
// The inventory and the app agree
ok(() => assert.deepEqual(inv.items.filter(i => i.state === 'released').map(i => i.rule).sort(), [...E.released].sort()));
ok(() => assert.deepEqual(inv.items.filter(i => i.state === 'built_awaiting_verification').map(i => i.rule).sort(), staged.sort()));
for (const i of inv.items) ok(() => assert(i.state === 'released' || i.dependency.length > 10, i.item));
console.log(`${n} checks passed: ${nFix} expected doses (${pub.cases.length} published, ${sheet.cases.length} from the worksheet), ${E.released.length} rules on, ${staged.length} built but off, ${inv.items.filter(i => i.state === 'held').length} held`);
