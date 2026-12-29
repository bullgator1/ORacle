'use strict';
// Release checks in a simulated browser: patient changes, unconfirmed strengths, update, cache and offline.
// This is NOT a physical iPhone test. OLD_PEDS=<file> uses a real earlier build as the "old" version.
const assert = require('node:assert/strict'), http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const pw = require('playwright'), root = path.resolve(__dirname, '..');
const now = fs.readFileSync(path.join(root, 'peds/index.html'), 'utf8');
const old = process.env.OLD_PEDS ? fs.readFileSync(process.env.OLD_PEDS, 'utf8') : now.replace('perKg: 0.01, cap: 1, unit', 'perKg: 0.02, cap: 1, unit');
assert.notEqual(old, now, 'old and new builds differ');
const swNow = fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), swOld = process.env.OLD_SW ? fs.readFileSync(process.env.OLD_SW, 'utf8') : swNow, CACHE = swNow.match(/oracle-v\d+/)[0];
let version = now, mode = 'up', sw = swNow;
const make = () => { const sockets = new Set(); const s = http.createServer((q, r) => {
  if (mode === 'hang') return; if (mode === '500') return r.writeHead(500).end('error');
  let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const type = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.png': 'image/png' }[path.extname(p)] || 'application/octet-stream';
  r.setHeader('Content-Type', type); r.setHeader('Cache-Control', 'max-age=600'); // GitHub Pages sends the same 10-minute cache header
  if (p === '/peds/index.html') return r.end(version); if (p === '/sw.js') return r.end(sw);
  fs.readFile(path.join(root, path.normalize(p)), (e, d) => e ? r.writeHead(404).end() : r.end(d)); });
  s.on('connection', c => { sockets.add(c); c.on('close', () => sockets.delete(c)); }); s.kill = () => new Promise(d => { s.close(d); sockets.forEach(c => c.destroy()); }); return s; };
const listen = (s, port) => new Promise(d => s.listen(port, '127.0.0.1', d));
const keys = [...new Set([...now.matchAll(/registerStep\('([^']+)'/g)].map(m => m[1]))].filter(k => k !== 'patient');
const E = new Function('//' + now.slice(now.indexOf('PEDS DOSE ENGINE (START)'), now.indexOf('PEDS DOSE ENGINE (END)')) + '\nreturn PEDS_DOSE_ENGINE;')();
(async () => { for (const name of (process.env.BROWSERS || 'chromium,webkit').split(',')) {
  let server = make(); await listen(server, 0); const port = server.address().port, base = 'http://127.0.0.1:' + port; version = now; mode = 'up';
  const browser = await pw[name].launch();
  const open = async (ctx, url) => { const p = await ctx.newPage(); p.setDefaultTimeout(15000); await p.goto(base + url, { waitUntil: 'load' }); await p.waitForTimeout(700); return p; };
  const go = (p, k) => p.evaluate(x => window.ORACLE_GOTO(x), k);
  const box = (p, l) => p.locator('.input-row', { hasText: l }).locator('input');
  const enter = async (p, a, w) => { await box(p, 'Age — months').fill(''); await box(p, 'Age — years').fill(String(a)); await box(p, 'Weight — kg').fill(String(w)); };
  const snap = async p => { const o = {}; for (const k of keys) { await go(p, k); await p.waitForTimeout(90); o[k] = await p.evaluate(() => ({ text: document.getElementById('stage').innerText, left: [...document.querySelectorAll('#stage input,#stage select')].filter(e => e.type === 'checkbox' ? e.checked : e.value !== '').map(e => e.dataset.q), vol: document.querySelectorAll('.d-vol').length })); } return o; };
  // Answers every question on every screen, for the patient now entered
  const answerAll = p => p.evaluate(() => { let n = 0; for (let round = 0; round < 6; round++) document.querySelectorAll('#stage input,#stage select').forEach(e => { if (!e.dataset.q || e.closest('[hidden]')) return;
    if (e.type === 'checkbox') { if (!e.checked) { e.click(); n++; } } else if (e.tagName === 'SELECT') { if (e.value === '') { const v = [...e.options].map(o => o.value); e.value = v.includes('no') ? 'no' : v.includes('rocuronium') ? 'rocuronium' : v.includes('2') && e.dataset.q === 'tofCount' ? '2' : v[1]; e.dispatchEvent(new Event('change', { bubbles: true })); n++; } }
    else if (e.value === '') { e.value = { hctStart: 36, hctLow: 24, ebvPerKg: 70 }[e.dataset.q] || 1; e.dispatchEvent(new Event('input', { bubbles: true })); n++; } }); return { n, doses: document.querySelectorAll('.d-mg').length, vols: document.querySelectorAll('.d-vol').length }; });
  try {
    // 1. Patient change: after answering everything for A, patient B must look exactly like B on a fresh start
    const cB = await browser.newContext(), fresh = await open(cB, '/peds/'); await go(fresh, 'patient'); await enter(fresh, 9, 31); const want = await snap(fresh); await cB.close();
    for (const how of ['Change', 'New patient', 'open screen']) { const c = await browser.newContext(), p = await open(c, '/peds/'); await go(p, 'patient'); await enter(p, 5, 20); let a = 0, d = 0, v = 0;
      for (const k of keys) { await go(p, k); const r = await answerAll(p); a += r.n; d += r.doses; v += r.vols; } assert(a > 150 && d > 80 && v > 40, JSON.stringify({ a, d, v }));
      if (how === 'open screen') await go(p, 'cat-opioids'); if (how === 'open screen') await answerAll(p);
      await p.locator('.pt-edit', { hasText: how === 'New patient' ? 'New patient' : 'Change' }).click();
      if (how === 'New patient') for (const l of ['Age — months', 'Age — years', 'Weight — kg', 'Weight — lb']) assert.equal(await box(p, l).inputValue(), '', 'blank ' + l);
      await enter(p, 9, 31); const got = await snap(p);
      for (const k of keys) { assert.deepEqual(got[k].left, [], how + ' ' + k + ' kept an answer'); assert.equal(got[k].vol, 0, how + ' ' + k + ' kept a volume'); assert.equal(got[k].text, want[k].text, how + ' ' + k + ' differs from a fresh start'); }
      if (how === 'New patient') { await p.locator('.pt-edit', { hasText: 'New patient' }).click(); for (const k of keys) { await go(p, k); assert.equal(await p.locator('.dose-rule .d-mg').count(), 0, k + ' dose with no patient'); } }
      console.log(name, how + ': ' + a + ' answers, ' + d + ' doses and ' + v + ' volumes for patient A; none reach patient B on ' + keys.length + ' screens'); await c.close(); }
    // 2. Reload never restores a patient. Moving between apps inside the home page keeps no answers after a patient change.
    { const c = await browser.newContext(), p = await open(c, '/peds/'); await go(p, 'patient'); await enter(p, 5, 20); await go(p, 'cat-opioids'); await answerAll(p); await p.reload(); await p.waitForTimeout(700); await go(p, 'cat-opioids'); assert.equal(await p.locator('.dose-rule .d-mg').count(), 0, 'reload'); await go(p, 'patient'); assert.equal(await box(p, 'Weight — kg').inputValue(), ''); await c.close(); }
    // 3. Strengths: never preselected, status always stated beside the choice
    { const c = await browser.newContext(), p = await open(c, '/peds/'); await go(p, 'patient'); await enter(p, 5, 20); let seen = new Set();
      for (const k of keys) { await go(p, k); for (const r of await p.evaluate(() => [...document.querySelectorAll('.dose-rule')].map(c => { const s = c.querySelector('[data-q^="vial:"]'); return s && { id: c.dataset.rule, value: s.value, first: s.options[0].textContent, last: s.options[s.options.length - 1].value, note: c.querySelector('.vial-note').textContent, noteHidden: c.querySelector('.vial-note').hidden, selHidden: s.closest('.dose-q').hidden, vol: !!c.querySelector('.d-vol') }; }).filter(Boolean))) {
        assert.equal(r.value, '', r.id); assert.equal(r.first, 'Choose'); assert.equal(r.last, 'none'); assert.equal(r.vol, false); assert.equal(r.noteHidden, r.selHidden, r.id + ' note follows the choice');
        assert.match(r.note, E.unsure.includes(E.vialFor[r.id]) ? /NOT confirmed as Metropolitan stock/ : /not confirmed by pharmacy/, r.id); seen.add(E.vialFor[r.id]); } }
      assert.deepEqual([...seen].sort(), [...E.volumesOn].sort()); for (const u of E.unsure) assert(seen.has(u)); console.log(name, seen.size + ' strengths: none preselected; ' + E.unsure.length + ' marked not confirmed as local stock'); await c.close(); }
    // 4. Update and offline, opening /peds/ directly
    const epi = async p => { await go(p, 'patient'); await enter(p, 5, 20); await go(p, 'em-pals'); return p.locator('.dose-rule[data-rule=epinephrine_arrest_iv] .d-mg').innerText(); };
    const src = p => p.evaluate(() => document.documentElement.outerHTML.length);
    for (const entry of old.includes('serviceWorker') ? ['/peds/', '/'] : ['/']) { version = old; const c = await browser.newContext(); let p = await open(c, entry); await p.waitForFunction(() => navigator.serviceWorker && navigator.serviceWorker.controller !== null);
      const cached = () => p.evaluate(async name => { const c = await caches.open(name); const r = await c.match(new URL(location.pathname.includes('/peds') ? './index.html' : './peds/index.html', location.href.split('?')[0]).href); return r ? await r.text() : null; }, CACHE);
      assert.equal(await cached(), old, 'old build cached'); version = now; await p.goto(base + '/peds/', { waitUntil: 'load' }); await p.waitForTimeout(700);
      assert.equal(await p.evaluate(async () => (await fetch('./index.html')).text()), now, 'one online load gets the new build, past a 10-minute cache header'); assert.equal(await epi(p), '0.2 mg');
      await server.kill(); // no network at all
      for (const u of ['/peds/', '/peds/index.html', '/peds/?from=bookmark']) { await p.goto(base + u, { waitUntil: 'load' }); await p.waitForTimeout(700); assert.equal(await epi(p), '0.2 mg', 'offline ' + u); }
      await p.locator('.dose-rule[data-rule=epinephrine_arrest_iv] [data-q^="vial:"]').selectOption('0.1'); assert.equal(await p.locator('.dose-rule[data-rule=epinephrine_arrest_iv] .d-vol').innerText(), '2 mL of 0.1 mg/mL');
      assert.equal(await p.evaluate(async () => (await fetch('./')).text()), now, 'offline copy is the new build, not the old one');
      await p.goto(base + '/', { waitUntil: 'load' }); assert(await p.locator('.test-build-notice').isVisible(), 'home page and banner offline');
      server = make(); await listen(server, port); await p.goto(base + '/peds/', { waitUntil: 'load' }); await p.waitForTimeout(700); assert.equal(await epi(p), '0.2 mg', 'back online');
      console.log(name, 'opened at ' + entry + ': update reaches the user on the next online load; doses and mL work offline from the new build'); await c.close(); }
    // 4b. Update through one address, then go offline at every other address: no old build anywhere
    for (const via of ['/peds/', '/', '/peds/index.html']) { version = old; sw = swOld; const c = await browser.newContext(); let p = await open(c, '/'); await p.waitForFunction(() => navigator.serviceWorker.controller !== null);
      for (const u of ['/peds/', '/peds/index.html', '/']) { await p.goto(base + u, { waitUntil: 'load' }); await p.waitForTimeout(400); }
      version = now; sw = swNow; await p.goto(base + via, { waitUntil: 'load' }); await p.waitForTimeout(700); if (swOld !== swNow) { await p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); }); await p.waitForFunction(async n => { const k = await caches.keys(); return k.length === 1 && k[0] === n; }, CACHE); await p.waitForTimeout(500); }
      await server.kill(); for (const u of ['/peds/', '/peds/index.html', '/peds/?a=1']) { await p.goto(base + u, { waitUntil: 'load' }); await p.waitForTimeout(300); for (const f of ['./', './index.html']) assert.equal(await p.evaluate(async x => (await fetch(x)).text(), f === './' ? './index.html' : f), now, 'updated via ' + via + ', offline at ' + u); }
      const copies = await p.evaluate(async () => { const o = []; for (const n of await caches.keys()) { const c = await caches.open(n); for (const q of await c.keys()) if (/\/peds\//.test(q.url)) o.push(q.url); } return o; }); assert.equal(copies.length, 1, 'one stored copy: ' + copies);
      await p.goto(base + '/', { waitUntil: 'load' }); await p.waitForFunction(() => document.getElementById('if-peds').contentDocument.readyState === 'complete'); assert.equal(await p.evaluate(async () => (await fetch('peds/index.html')).text()), now);
      server = make(); await listen(server, port); await c.close(); console.log(name, 'updated via ' + via + ': one stored copy, new build at every address offline'); }
    // 5. What poor signal does. Recorded, not hidden: the app waits for the network and has no time limit.
    { version = now; const c = await browser.newContext(), p = await open(c, '/peds/'); await p.waitForFunction(() => navigator.serviceWorker.controller !== null); mode = 'hang'; const t = Date.now(); const r = await p.goto(base + '/peds/', { waitUntil: 'load', timeout: 8000 }).then(() => 'loaded', () => 'still waiting'); console.log(name, 'connected but no data: ' + r + ' after ' + Math.round((Date.now() - t) / 1000) + ' s'); mode = 'up'; await c.close(); }
  } finally { await browser.close(); await server.kill().catch(() => {}); } } })().catch(e => { console.error(e); process.exit(1); });
