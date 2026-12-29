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
for (const id of ['atropine_intubation_iv', 'atropine_bradycardia_iv', 'ibuprofen_po', 'albuterol_hyperkalemia_neb', 'cefoxitin_prophylaxis_iv', 'ceftriaxone_prophylaxis_iv', 'vancomycin_prophylaxis_iv', 'ampicillin_sulbactam_prophylaxis_iv']) ok(() => assert.deepEqual(A.vials(id), [], id + ' has no mL'));
console.log(n + ' volume checks passed; mL on for: ' + (E.volumesOn.join(' ') || 'nothing'));
if (!process.env.BROWSERS) process.exit(0);
const pw = require('playwright');
const server = http.createServer((q, r) => { let p = new URL(q.url, 'http://x').pathname; if (p.endsWith('/')) p += 'index.html'; if (p === '/peds/index.html') { r.setHeader('Content-Type', 'text/html'); return r.end(allOn); } fs.readFile(path.join(root, path.normalize(p)), (e, d) => { if (e) return r.writeHead(404).end(); r.setHeader('Content-Type', { '.js': 'application/javascript' }[path.extname(p)] || 'application/octet-stream'); r.end(d); }); });
server.listen(0, '127.0.0.1', async () => { try { for (const name of process.env.BROWSERS.split(',')) { const b = await pw[name].launch(), page = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage(); page.setDefaultTimeout(10000);
  await page.goto('http://127.0.0.1:' + server.address().port + '/peds/'); await page.waitForTimeout(700);
  const inp = l => page.locator('.input-row', { hasText: l }).locator('input'), go = k => page.evaluate(x => window.ORACLE_GOTO(x), k);
  const patient = async (a, w) => { await go('patient'); await inp('Age — years').fill(String(a)); await inp('Weight — kg').fill(String(w)); };
  const card = id => page.locator('.dose-rule[data-rule="' + id + '"]'), q = (id, k) => card(id).locator('[data-q="' + k + id + '"]'), vol = async id => { const v = card(id).locator('.d-vol'); return await v.count() ? v.innerText() : null; };
  await patient(5, 20); await go('cat-opioids'); const f = 'fentanyl_low_iv'; assert.equal(await q(f, 'vial:').isVisible(), false, 'hidden until there is a dose');
  await q(f, 'ask:').selectOption('no'); await q(f, 'pick:').selectOption('1'); assert.equal(await vol(f), null, 'nothing preselected'); await q(f, 'vial:').selectOption('50'); assert.equal(await vol(f), '0.4 mL of 50 mcg/mL');
  await q(f, 'pick:').selectOption('2'); assert.equal(await vol(f), '0.8 mL of 50 mcg/mL', 'follows the dose'); await q(f, 'vial:').selectOption('none'); assert.equal(await vol(f), 'No mL: work it out from your label'); await q(f, 'vial:').selectOption('50'); await q(f, 'ask:').selectOption('yes'); assert.equal(await vol(f), null, 'an exclusion clears it');
  await patient(5, 18); await go('cat-opioids'); assert.equal(await vol(f), null, 'a new patient clears it');
  await patient(5, 20); await go('em-pals'); const e = 'epinephrine_arrest_iv'; await q(e, 'vial:').selectOption('0.1'); assert.equal(await vol(e), '2 mL of 0.1 mg/mL (1 mg in 10 mL)'); assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await b.close(); console.log(name, 'volumes on screen: correct, never preselected, cleared by exclusions and new patients'); } } catch (e) { console.error(e); process.exitCode = 1; } server.close(); });
