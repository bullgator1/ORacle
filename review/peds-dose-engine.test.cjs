'use strict';
// Numerical and refusal tests for the released pediatric dose rules.
// Expected values come from peds-clinician-verified-fixtures.json and are never edited here.
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../peds/index.html'), 'utf8');
const src = html.slice(html.indexOf('PEDS DOSE ENGINE (START)'), html.indexOf('PEDS DOSE ENGINE (END)'));
const E = new Function('//' + src + '\nreturn PEDS_DOSE_ENGINE;')();
const { cases } = require('./peds-clinician-verified-fixtures.json');
const { toInput } = require('./peds-fixture-adapter.cjs');
const IDS = ['rocuronium_intubation_iv', 'sugammadex_t2_iv', 'sugammadex_ptc_iv', 'neostigmine_minimal_block_iv', 'neostigmine_twitch_iv', 'ondansetron_ponv_iv', 'dexamethasone_ponv_iv'];
const of = drug => IDS.filter(id => id.startsWith(drug));
let n = 0; const results = [];
const t = (name, f) => { f(); n++; };
assert(IDS.every(id => E.released.includes(id)), 'first release still on');
assert.equal(cases.length, 26);

for (const c of cases) t(c.id, () => {
  const out = of(c.drug).map(id => E.evaluate(id, toInput(c))).filter(r => r.status === 'dose');
  assert.equal(out.length, 1, c.id + ' must give exactly one dose');
  assert.equal(out[0].mg, c.expectedMg, c.id);
  assert.equal(Number(out[0].text), c.expectedMg, c.id + ' text');
  results.push(c.id + '=' + out[0].text);
});

const P = { ageYears: 5, weightKg: 20, weightSource: 'measured' };
const ok = {
  rocuronium_intubation_iv: { ...P, routineIntubation: true, rocExclusion: false },
  sugammadex_t2_iv: { ...P, blocker: 'rocuronium', tofCount: 2, sugExclusion: false },
  sugammadex_ptc_iv: { ...P, blocker: 'rocuronium', tofCount: 0, ptc: 1, sugExclusion: false },
  neostigmine_minimal_block_iv: { ...P, blocker: 'rocuronium', tofCount: 4, tofRatio: 0.7, neoExclusion: false, antimuscarinic: true, selectedMgPerKg: 0.03 },
  neostigmine_twitch_iv: { ...P, blocker: 'cisatracurium', tofCount: 2, neoExclusion: false, antimuscarinic: true, selectedMgPerKg: 0.05 },
  ondansetron_ponv_iv: { ...P, ondExclusion: false },
  dexamethasone_ponv_iv: { ...P, dexExclusion: false }
};
const run = (id, x) => E.evaluate(id, { ...ok[id], ...x });
const none = (id, x, code) => t(id + ' ' + code, () => { const r = run(id, x); assert.equal(r.status, 'none', id + JSON.stringify(x)); assert.equal(r.mg, null); assert(r.reason); if (code) assert.equal(r.code, code, id + JSON.stringify(x)); });
const mg = (id, x, v, capped) => t(id + ' ' + v, () => { const r = run(id, x); assert.equal(r.status, 'dose', id + JSON.stringify(x) + r.code); assert.equal(r.mg, v); if (capped != null) assert.equal(r.capped, capped); });

for (const id of IDS) {
  t(id + ' baseline', () => assert.equal(run(id, {}).status, 'dose'));
  none(id, { weightKg: null }, 'weight_missing');
  for (const w of [0, -5, NaN, Infinity, '20', 301]) none(id, { weightKg: w }, 'weight_invalid');
  for (const w of ['estimated', null, undefined]) none(id, { weightSource: w }, 'weight_not_measured');
  none(id, { ageYears: null }, 'age_missing');
  for (const a of [-1, NaN, '5']) none(id, { ageYears: a }, 'age_invalid');
  none(id, { ageYears: 18, weightKg: 60 }, 'age_above');
  t(id + ' under 18', () => assert.equal(run(id, { ageYears: 17.9, weightKg: 60 }).status, 'dose'));
  none(id, { weightKg: 200 }, 'weight_implausible');
  none(id, { weightKg: 5 }, 'weight_implausible');
  t(id + ' rechecked', () => assert.equal(run(id, { weightKg: 50, weightRechecked: true }).status, 'dose'));
  for (const bad of [null, undefined, [], 'x', 3]) t(id + ' junk', () => assert.equal(E.evaluate(id, bad).status, 'none'));
}
for (const id of IDS.filter(x => !x.startsWith('dexa'))) {
  none(id, { ageYears: 0.9 / 12, weightKg: 4 }, 'age_below');
  t(id + ' 1 month', () => assert.equal(run(id, { ageYears: 1 / 12, weightKg: 4 }).status, 'dose'));
}
none('dexamethasone_ponv_iv', { ageYears: 1.99, weightKg: 12 }, 'age_below');
mg('dexamethasone_ponv_iv', { ageYears: 2, weightKg: 12 }, 1.8);

// Safety questions: unanswered and "yes" both withhold the dose.
for (const [id, k] of [['rocuronium_intubation_iv', 'rocExclusion'], ['sugammadex_t2_iv', 'sugExclusion'], ['sugammadex_ptc_iv', 'sugExclusion'], ['neostigmine_minimal_block_iv', 'neoExclusion'], ['neostigmine_twitch_iv', 'neoExclusion'], ['ondansetron_ponv_iv', 'ondExclusion'], ['dexamethasone_ponv_iv', 'dexExclusion']]) {
  none(id, { [k]: null }, 'question_open'); none(id, { [k]: 'no' }, 'question_open'); none(id, { [k]: true }, 'exclusion');
}
none('rocuronium_intubation_iv', { routineIntubation: null }, 'indication');

// Relaxant identity
for (const id of of('sugammadex')) { for (const b of ['cisatracurium', 'atracurium', 'succinylcholine', 'pancuronium']) none(id, { blocker: b }, 'blocker_wrong'); none(id, { blocker: null }, 'blocker_missing'); }
for (const id of of('neostigmine')) { none(id, { blocker: 'succinylcholine' }, 'blocker_wrong'); none(id, { blocker: null }, 'blocker_missing'); }

// Every depth, both drugs: exactly one row or none, never two.
const depths = [
  [{ tofCount: 0, ptc: 0 }, null, null], [{ tofCount: 0, ptc: 1 }, 80, null], [{ tofCount: 0, ptc: 2 }, 80, null], [{ tofCount: 0, ptc: 20 }, 80, null],
  [{ tofCount: 1 }, 80, 'neostigmine_twitch_iv'], [{ tofCount: 2 }, 40, 'neostigmine_twitch_iv'], [{ tofCount: 3 }, 40, 'neostigmine_twitch_iv'],
  [{ tofCount: 4 }, 40, 'neostigmine_twitch_iv'], [{ tofCount: 4, tofRatio: 0.39 }, 40, 'neostigmine_twitch_iv'], [{ tofCount: 4, tofRatio: 0.4 }, 40, 'neostigmine_minimal_block_iv'],
  [{ tofCount: 4, tofRatio: 0.89 }, 40, 'neostigmine_minimal_block_iv'], [{ tofCount: 4, tofRatio: 0.9 }, null, null], [{ tofCount: 4, tofRatio: 1.1 }, null, null]];
for (const [d, sug, neo] of depths) t('depth ' + JSON.stringify(d), () => {
  const x = { ...P, blocker: 'rocuronium', sugExclusion: false, neoExclusion: false, antimuscarinic: true, firstTwitchAtLeast10Percent: true, selectedMgPerKg: 0.03, ...d };
  assert.deepEqual(of('sugammadex').map(id => E.evaluate(id, x)).filter(r => r.mg != null).map(r => r.mg), sug == null ? [] : [sug]);
  assert.deepEqual(of('neostigmine').filter(id => E.evaluate(id, x).mg != null), neo ? [neo] : []);
});
for (const id of [...of('sugammadex'), ...of('neostigmine')]) {
  const clear = { ptc: null, tofRatio: null };
  none(id, { ...clear, tofCount: null }, 'depth_missing');
  for (const d of [{ tofCount: 5 }, { tofCount: -1 }, { tofCount: 1.5 }, { tofCount: '2' }, { tofCount: 0, ptc: 2.5 }, { tofCount: 0, ptc: -1 }, { tofCount: 0, ptc: 21 }, { tofCount: 2, ptc: 3 }, { tofCount: 2, tofRatio: 0.5 }, { tofCount: 4, tofRatio: 70 }, { tofCount: 4, tofRatio: 0 }, { tofCount: 4, tofRatio: NaN }]) none(id, { ...clear, ...d }, 'depth_invalid');
  none(id, { ...clear, tofCount: 0 }, 'ptc_missing');
}

// Neostigmine: chosen dose, antimuscarinic, first twitch, cap
const M = 'neostigmine_minimal_block_iv', T = 'neostigmine_twitch_iv';
for (const id of [M, T]) { none(id, { antimuscarinic: null }, 'antimuscarinic'); none(id, { selectedMgPerKg: null }, 'choose_dose'); }
for (const v of [0.014, 0.041, 0.05, NaN, '0.03']) none(M, { selectedMgPerKg: v }, 'dose_out_of_range');
for (const v of [0.029, 0.071]) none(T, { selectedMgPerKg: v }, 'dose_out_of_range');
none(T, { tofCount: 4, selectedMgPerKg: 0.05 }, 'dose_out_of_range'); mg(T, { tofCount: 4, selectedMgPerKg: 0.04 }, 0.8);
none(T, { tofCount: 1 }, 'twitch_weak'); mg(T, { tofCount: 1, firstTwitchAtLeast10Percent: true }, 1);
const big = { ageYears: 16 };
mg(T, { ...big, weightKg: 71, selectedMgPerKg: 0.07 }, 4.97, false); mg(T, { ...big, weightKg: 72, selectedMgPerKg: 0.07 }, 5, true); mg(T, { ...big, weightKg: 100, selectedMgPerKg: 0.05 }, 5, false); mg(M, { ...big, weightKg: 126, selectedMgPerKg: 0.04 }, 5, true);

// Ondansetron: age and cap edges. Dexamethasone and rocuronium edges.
const O = 'ondansetron_ponv_iv';
mg(O, { ageYears: 12, weightKg: 30 }, 3); mg(O, { ageYears: 12.99, weightKg: 30 }, 3); mg(O, { ageYears: 13, weightKg: 30 }, 4);
mg(O, { ageYears: 12, weightKg: 40 }, 4, false); mg(O, { ageYears: 12, weightKg: 40.1 }, 4, true); mg(O, { ageYears: 17, weightKg: 100 }, 4, false);
mg('dexamethasone_ponv_iv', { ageYears: 10, weightKg: 26.6 }, 4, false); mg('dexamethasone_ponv_iv', { ageYears: 10, weightKg: 26.7 }, 4, true);
mg('rocuronium_intubation_iv', { weightKg: 20.4 }, 12.2); mg('rocuronium_intubation_iv', { ageYears: 0.25, weightKg: 5.55 }, 3.3);
t('unreleased', () => assert.equal(E.evaluate('rocuronium_rsi', ok.rocuronium_intubation_iv).code, 'not_released'));
console.log('Fixtures 26/26: ' + results.join(' '));
console.log(n + ' engine tests passed (26 fixtures, ' + (n - 26) + ' refusal, boundary and cap checks)');
