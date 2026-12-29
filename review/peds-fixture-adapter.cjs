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
module.exports = { toInput };
