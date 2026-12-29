'use strict';
// Table rules: published doses, limits, refusals, and agreement between the app and the inventory.
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../peds/index.html'), 'utf8');
const E = new Function('//' + html.slice(html.indexOf('PEDS DOSE ENGINE (START)'), html.indexOf('PEDS DOSE ENGINE (END)')) + '\nreturn PEDS_DOSE_ENGINE;')();
const pub = require('./peds-published-fixtures.json'), inv = require('./peds-calculator-inventory-v2.json');
const { published } = require('./peds-fixture-adapter.cjs');
let n = 0; const ok = f => { f(); n++; };
for (const c of pub.cases) ok(() => { const r = E.evaluate(c.rule, published(c, E.rule(c.rule))); assert.equal(r.mg, c.expected, JSON.stringify(c) + r.code); assert(pub.sources[c.source]); });
const nFix = n;
const relTable = E.ruleIds.filter(E.isReleased), staged = E.ruleIds.filter(id => !E.isReleased(id));
for (const id of relTable) ok(() => assert(pub.cases.some(c => c.rule === id), id + ' has no published expected dose'));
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
  for (const w of [null, 0, -5, NaN, Infinity, '20', 301]) none({ weightKg: w });
  for (const a of [null, -1, NaN, '5']) none({ ageYears: a });
  if (r.estOk) ok(() => assert.equal(run({ weightSource: 'estimated' }).mg, run({}).mg)); else none({ weightSource: 'estimated' }, 'weight_not_measured');
  none({ weightSource: undefined }, 'weight_not_measured');
  none({ ageYears: 18, weightKg: 60 }); none({ weightKg: 200 }, 'weight_implausible');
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
for (const [id, kg, age, v, x] of [['atropine_bradycardia_iv', 4, 0.1, 0.1], ['atropine_bradycardia_iv', 25, 8, 0.5], ['atropine_bradycardia_iv', 26, 8, 0.5], ['epinephrine_arrest_iv', 120, 17, 1], ['amiodarone_arrest_repeat_iv', 31, 9, 150], ['levetiracetam_status_iv', 75, 16, 4500], ['levetiracetam_status_iv', 76, 16, 4500], ['fosphenytoin_status_iv', 76, 16, 1500], ['valproate_status_iv', 76, 16, 3000], ['succinylcholine_emergency_iv', 76, 16, 150, { pick: 2 }], ['defibrillation_second', 51, 14, null], ['cardioversion_first', 51, 14, null, { pick: 1 }], ['lidocaine_arrest_iv', 101, 17, null], ['etomidate_induction_iv', 30, 10.9, null], ['maintenance_421', 10, 1, 40], ['maintenance_421', 20, 5, 60]])
  ok(() => assert.equal(at(id, kg, age, x).mg, v, id + kg));
// Unreleased rules can never reach the app
for (const id of staged) ok(() => assert.equal(E.evaluate(id, base(id)).code, 'not_released', id));
ok(() => assert.deepEqual(E.ruleIds.filter(id => E.rule(id).estOk).sort(), ['amiodarone_arrest_first_iv', 'amiodarone_arrest_repeat_iv', 'defibrillation_first', 'defibrillation_second', 'epinephrine_arrest_iv', 'lidocaine_arrest_iv'], 'only cardiac arrest rules take an estimate'));
// The inventory and the app agree
ok(() => assert.deepEqual(inv.items.filter(i => i.state === 'released').map(i => i.rule).sort(), [...E.released].sort()));
ok(() => assert.deepEqual(inv.items.filter(i => i.state === 'built_awaiting_verification').map(i => i.rule).sort(), staged.sort()));
for (const i of inv.items) ok(() => assert(i.state === 'released' || i.dependency.length > 10, i.item));
console.log(`${n} checks passed: ${nFix} published doses, ${E.released.length} rules on, ${staged.length} built but off, ${inv.items.filter(i => i.state === 'held').length} held`);
