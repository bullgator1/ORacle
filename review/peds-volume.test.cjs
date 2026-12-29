'use strict';
// Drug volumes: worked examples, limits, on/off control, and (with BROWSERS set) the mL shown on screen.
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'peds/index.html'), 'utf8');
const load = h => new Function('//' + h.slice(h.indexOf('PEDS DOSE ENGINE (START)'), h.indexOf('PEDS DOSE ENGINE (END)')) + '\nreturn PEDS_DOSE_ENGINE;')();
const E = load(html), fx = require('./peds-volume-fixtures.json');
const allOn = html.replace(/const VOLUMES_ON = Object\.freeze\(\[[^\]]*\]\);/, 'const VOLUMES_ON = Object.freeze(Object.keys(VIAL));'), A = load(allOn);
let n = 0; const ok = f => { f(); n++; };
for (const c of fx.cases) ok(() => assert.equal(A.volume(c.rule, c.dose, c.strength).mL, c.mL, JSON.stringify(c)));
for (const k of Object.keys(E.vialList)) { ok(() => assert(fx.cases.some(c => E.vialFor[c.rule] === k), k + ' has no worked volume')); for (const v of E.vialList[k]) ok(() => assert(fx.cases.some(c => E.vialFor[c.rule] === k && c.strength === v[0]), k + ' ' + v[1])); }
for (const [id, k] of Object.entries(E.vialFor)) { ok(() => assert(E.isReleased(id) && E.vialList[k], id)); if (!E.volumesOn.includes(k)) ok(() => { assert.deepEqual(E.vials(id), []); assert.equal(E.volume(id, 10, E.vialList[k][0][0]), null); });
  for (const bad of [null, 'none', 0, 999, undefined]) ok(() => assert.equal(A.volume(id, 10, bad), null)); for (const d of [null, NaN, 0, -1, Infinity]) ok(() => assert.equal(A.volume(id, d, E.vialList[k][0][0]), null)); }
ok(() => assert.equal(A.volume('rocuronium_maintenance_iv', 0.9, 10).mL, null)); ok(() => assert.equal(A.volume('rocuronium_maintenance_iv', 1, 10).mL, 0.1)); ok(() => assert.equal(A.volume('ketamine_induction_iv', 200, 10).mL, 20));
ok(() => assert(/0\.4 mL plus 9\.6 mL saline/.test(html) && Math.abs(0.4 * 1000 / (0.4 + 9.6) - 40) < 1e-9));
for (const id of ['ibuprofen_po', 'albuterol_hyperkalemia_neb', 'cefoxitin_prophylaxis_iv', 'ceftriaxone_prophylaxis_iv', 'vancomycin_prophylaxis_iv', 'ampicillin_sulbactam_prophylaxis_iv']) ok(() => assert.deepEqual(A.vials(id), [], id + ' has no mL'));
ok(() => assert.deepEqual([...E.volumesOn].sort(), [...require('./peds-calculator-inventory-v2.json').volumesOn].sort()));
console.log(n + ' volume checks passed; mL on for: ' + (E.volumesOn.join(' ') || 'nothing'));
if (!process.env.BROWSERS) process.exit(0);
const pw = require('playwright');
const server = http.createServer((q, r) => { let p = new URL(q.url, 'http://x').pathname; if (p.endsWith('/')) p += 'index.html'; if (p === '/peds/index.html') { r.setHeader('Content-Type', 'text/html'); return r.end(html); } fs.readFile(path.join(root, path.normalize(p)), (e, d) => { if (e) return r.writeHead(404).end(); r.setHeader('Content-Type', { '.js': 'application/javascript' }[path.extname(p)] || 'application/octet-stream'); r.end(d); }); });
server.listen(0, '127.0.0.1', async () => { try { for (const name of process.env.BROWSERS.split(',')) { const b = await pw[name].launch(), page = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); page.setDefaultTimeout(10000);
  await page.goto('http://127.0.0.1:' + server.address().port + '/peds/'); await page.waitForTimeout(700);
  const inp = l => page.locator('.input-row', { hasText: l }).locator('input'), go = k => page.evaluate(x => window.ORACLE_GOTO(x), k);
  const patient = async (a, w) => { await go('patient'); await inp('Age — years').fill(String(a)); await inp('Weight — kg').fill(String(w)); };
  const card = id => page.locator('.dose-rule[data-rule="' + id + '"]'), q = (id, k) => card(id).locator('[data-q="' + k + id + '"]'), vol = async id => { const v = card(id).locator('.d-vol'); return await v.count() ? v.innerText() : null; };
  await patient(5, 20); await go('cat-opioids'); const f = 'fentanyl_low_iv'; assert.equal(await q(f, 'vial:').isVisible(), false, 'hidden until there is a dose');
  await q(f, 'ask:').selectOption('no'); await q(f, 'pick:').selectOption('1'); assert.equal(await vol(f), null, 'nothing preselected'); await q(f, 'vial:').selectOption('50'); assert.equal(await vol(f), '0.4 mL of 50 mcg/mL');
  await q(f, 'pick:').selectOption('2'); assert.equal(await vol(f), '0.8 mL of 50 mcg/mL', 'follows the dose'); await q(f, 'vial:').selectOption('none'); assert.equal(await vol(f), 'No mL: work it out from your label'); await q(f, 'vial:').selectOption('50'); await q(f, 'ask:').selectOption('yes'); assert.equal(await vol(f), null, 'an exclusion clears it');
  await patient(5, 18); await go('cat-opioids'); assert.equal(await vol(f), null, 'a new patient clears it');
  await patient(5, 20); await go('em-pals'); const e = 'epinephrine_arrest_iv'; await q(e, 'vial:').selectOption('0.1'); assert.equal(await vol(e), '2 mL of 0.1 mg/mL'); assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  // Every card that offers mL, on every page: shown volume equals shown dose divided by the chosen strength
  const inv = require('./peds-calculator-inventory-v2.json').items; let seen = 0;
  for (const [id] of Object.entries(E.vialFor)) for (const k of inv.find(i => i.rule === id).pages.split(' ')) { if (/^(sugammadex|neostigmine|glycopyrrolate_reversal)/.test(id)) continue;
    const r = E.rule(id), age = r && r.from > 5 ? 11 : 5, kg = r && r.from > 5 ? 35 : 20; await patient(age, kg); await go(k);
    for (const x of await card(id).locator('input[type=checkbox]:visible').all()) await x.evaluate(e => { if (!e.checked) e.click(); });
    for (const x of await card(id).locator('select:not([data-q^="vial:"]):visible').all()) { const vals = await x.locator('option').evaluateAll(o => o.map(y => y.value)); await x.selectOption(vals.includes('no') ? 'no' : vals[1]); }
    const mg = parseFloat(await card(id).locator('.d-mg').innerText()); assert.equal(await vol(id), null, id + ' preselected');
    for (const v of E.vials(id)) { await q(id, 'vial:').selectOption(String(v[0])); const t = await vol(id), want = mg / v[0]; if (want < 0.1 - 1e-9) assert(/Under 0.1 mL/.test(t), id + t); else assert(Math.abs(parseFloat(t) - want) <= (want < 3 ? 0.00501 : 0.0501) && t.includes(' mL of ' + v[1].split(' (')[0]), id + ' ' + k + ' ' + t + ' want ' + want); seen++; } }
  await patient(5, 20); await go('cat-reversal'); const p = x => page.locator('#stage [data-q="' + x + '"]:visible').first(); await p('blocker').selectOption('rocuronium'); await p('tofCount').selectOption('2'); await p('sugExclusion').selectOption('no'); await q('sugammadex_t2_iv', 'vial:').selectOption('100'); assert.equal(await vol('sugammadex_t2_iv'), '0.4 mL of 100 mg/mL');
  await p('neoExclusion').selectOption('no'); await p('antimuscarinic').check(); await p('selectedMgPerKg').selectOption('0.05'); await q('neostigmine_twitch_iv', 'vial:').selectOption('0.5'); assert.equal(await vol('neostigmine_twitch_iv'), '2 mL of 0.5 mg/mL'); await q('glycopyrrolate_reversal_iv', 'vial:').selectOption('0.2'); assert.equal(await vol('glycopyrrolate_reversal_iv'), '1 mL of 0.2 mg/mL');
  await p('tofCount').selectOption('4'); assert.equal(await vol('neostigmine_twitch_iv').then(v => v === null || /mL of/.test(v)), true); assert(seen > 45, 'cards seen ' + seen); console.log(name, seen, 'card-by-strength volumes agree with the dose on screen');
  await b.close(); console.log(name, 'volumes on screen: correct, never preselected, cleared by exclusions and new patients'); } } catch (e) { console.error(e); process.exitCode = 1; } server.close(); });
