'use strict';
// Adds the safety answers the app requires and the fixtures don't carry. Never touches expected values.
//  - sugammadex "depth: T2" means a TOF count of 2.
//  - a TOF ratio needs 4 twitches, so N01-N03 get tofCount 4.
//  - N01-N03 name no relaxant; rocuronium is supplied.
function toInput(c) {
  const i = { ...c.input };
  if (i.depth === 'T2') { i.tofCount = 2; delete i.depth; }
  if (i.tofRatio != null && i.tofCount == null) i.tofCount = 4;
  if (c.drug === 'neostigmine' && !i.blocker) i.blocker = 'rocuronium';
  return Object.assign(i, { routineIntubation: true, rocExclusion: false, sugExclusion: false, neoExclusion: false, antimuscarinic: true, ondExclusion: false, dexExclusion: false });
}
// Published charts list weight only. The age is a typical one for that weight, at or above the rule's minimum.
const AGE = { 4: 0.15, 5: 0.3, 8: 0.6, 10: 1, 15: 3, 16: 4, 17: 4, 18: 5, 19: 5, 20: 5, 22: 6, 25: 7, 26: 8, 30: 9, 35: 10, 40: 12, 45: 13, 50: 14, 55: 14, 60: 15, 65: 15 };
function published(c, rule) {
  const age = c.ageYears != null ? c.ageYears : Math.min(Math.max(AGE[c.weightKg] || 16, rule.from), rule.to ? rule.to - 0.5 : 17);
  const i = { ageYears: age, weightKg: c.weightKg, weightSource: 'measured' };
  if (rule.confirm) i['confirm:' + c.rule] = true;
  if (rule.ask) i['ask:' + c.rule] = false;
  for (const k of ['ebvPerKg', 'hctStart', 'hctLow']) if (c[k] != null) i[k] = c[k];
  if (c.pick != null) i['pick:' + c.rule] = c.pick;
  return i;
}
module.exports = { toInput, published };
