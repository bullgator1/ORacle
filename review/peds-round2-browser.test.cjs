'use strict';
// Reads the number on screen for every published dose, on every page that shows the card.
const assert = require('node:assert/strict'), http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const pw = require('playwright');
const pub = require('./peds-published-fixtures.json'), inv = require('./peds-calculator-inventory-v2.json');
const sheet = require('./peds-worksheet-fixtures.json');
const { published } = require('./peds-fixture-adapter.cjs');
const root = path.resolve(__dirname, '..'), html = fs.readFileSync(path.join(root, 'peds/index.html'), 'utf8');
const E = new Function('//' + html.slice(html.indexOf('PEDS DOSE ENGINE (START)'), html.indexOf('PEDS DOSE ENGINE (END)')) + '\nreturn PEDS_DOSE_ENGINE;')();
const on = inv.items.filter(i => i.state === 'released'), table = on.filter(i => E.rule(i.rule));
const server = http.createServer((q, r) => { let n = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (n.endsWith('/')) n += 'index.html'; fs.readFile(path.join(root, path.normalize(n)), (e, d) => { if (e) return r.writeHead(404).end(); r.setHeader('Content-Type', { '.html': 'text/html', '.js': 'application/javascript' }[path.extname(n)] || 'application/octet-stream'); r.end(d); }); });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  for (const name of (process.env.BROWSERS || 'chromium,webkit').split(',')) {
    const browser = await pw[name].launch();
    try { for (const width of [390, 1280]) {
      const page = await (await browser.newContext({ viewport: { width, height: 844 } })).newPage(), errors = [];
      page.on('pageerror', e => errors.push(String(e))); page.setDefaultTimeout(10000);
      await page.goto('http://127.0.0.1:' + server.address().port + '/peds/', { waitUntil: 'load' }); await page.waitForTimeout(700);
      const go = k => page.evaluate(x => window.ORACLE_GOTO(x), k);
      const patient = async (age, kg) => { await go('patient'); const b = l => page.locator('.input-row', { hasText: l }).locator('input'); await b('Age — years').fill(age == null ? '' : String(age)); await b('Weight — kg').fill(kg == null ? '' : String(kg)); };
      const card = id => page.locator('.dose-rule[data-rule="' + id + '"]');
      const set = async (id, i) => { for (const p of ['confirm:', 'ask:', 'pick:']) { const v = i[p + id]; if (v == null) continue; const e = card(id).locator('[data-q="' + p + id + '"]'); if (p === 'confirm:') { if (!(await e.isChecked())) await e.evaluate(b => b.click()); } else await e.selectOption(v === false ? 'no' : v === true ? 'yes' : String(v)); }
        for (const k of ['ebvPerKg', 'hctStart', 'hctLow']) if (i[k] != null) await card(id).locator('[data-q="' + k + '"]').fill(String(i[k])); };
      const shown = async id => { const c = card(id).locator('.d-mg'); return await c.count() ? c.innerText() : null; };
      // Pages in the inventory are exactly the pages that show each card, once each
      const where = {}; const keys = [...new Set([...html.matchAll(/registerStep\('([^']+)'/g)].map(m => m[1]))].filter(k => k !== 'patient');
      await patient(5, 20);
      for (const k of keys) { await go(k); for (const id of await page.locator('.dose-rule').evaluateAll(r => r.map(x => x.dataset.rule))) (where[id] ||= []).push(k); }
      for (const i of on) assert.deepEqual((where[i.rule] || []).sort(), i.pages.split(' ').sort(), i.item);
      let n = 0;
      for (const c of pub.cases.concat(sheet.cases)) { const r = E.rule(c.rule), i = published(c, r); await patient(i.ageYears, i.weightKg);
        for (const k of where[c.rule]) { await go(k); if (r.confirm || r.ask || r.pick || r.nums) assert.equal(await shown(c.rule), null, c.rule + ' waits for answers'); await set(c.rule, i);
          assert.equal(await shown(c.rule), c.shown || c.expected + ' ' + r.unit, JSON.stringify(c) + k); n++; } }
      for (const i of table) { const r = E.rule(i.rule), a = Math.max(5, r.from), kg = a === 5 ? 20 : 40, inp = published({ rule: i.rule, weightKg: kg, ageYears: a, pick: r.pick && r.pick[0], ...(r.nums ? { ebvPerKg: 70, hctStart: 36, hctLow: 24 } : {}) }, r);
        for (const k of where[i.rule]) {
          await patient(a, kg); await go(k); await set(i.rule, inp); assert(await shown(i.rule), i.rule);
          assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), k + ' width');
          await patient(a, kg + 1); await go(k); if (r.ask) assert.equal(await shown(i.rule), null, i.rule + ' stale answer');
          await patient(a, null); await go(k); await set(i.rule, inp); if (r.ageOnly) assert(await shown(i.rule), i.rule + ' needs age only'); else assert.equal(await shown(i.rule), null, i.rule + ' no weight');
          await patient(null, kg); await go(k); await set(i.rule, inp); assert.equal(await shown(i.rule), null, i.rule + ' no age');
          await patient(5, null); await page.locator('.estimate-opt-in input').check(); await go(k); await set(i.rule, inp); if (r.estOk || r.ageOnly) assert(await shown(i.rule)); else assert.equal(await shown(i.rule), null, i.rule + ' estimated weight');
          if (r.ask) { await patient(a, kg); await go(k); await set(i.rule, { ...inp, ['ask:' + i.rule]: true }); assert.equal(await shown(i.rule), null, i.rule + ' exclusion'); }
        } }
      // The "Also in" links load ~70 ms after a page opens and push cards down, so the loops above press controls
      // directly. Here each confirm box gets a real mouse click once the page has settled.
      for (const i of table.filter(i => E.rule(i.rule).confirm)) for (const k of where[i.rule]) { await patient(5, 20); await go(k); await page.waitForTimeout(200); const e = card(i.rule).locator('[data-q="confirm:' + i.rule + '"]'); await e.click(); assert(await e.isChecked(), i.rule + ' mouse click'); }
      // Age estimate: off until ticked, right weight, published dose, clearly marked, gone when anything changes
      let est = 0; const months = page.locator('.input-row', { hasText: 'Age — months' }).locator('input'), tick = page.locator('.estimate-opt-in input');
      for (const e of pub.estimates) { await patient(null, null); await months.fill(String(e.ageMonths)); await go('em-pals'); assert.equal(await page.locator('.d-mg').count(), 0, 'nothing before the tick');
        await go('patient'); await tick.check(); await go('em-pals');
        if (e.weightKg == null) { assert.equal(await page.locator('.d-mg').count(), 0, 'no estimate at 13'); continue; }
        for (const id of E.ruleIds.filter(x => E.rule(x).estOk)) { const c = card(id), txt = await c.innerText(); assert(txt.includes('about ' + e.weightKg + ' kg, estimated from age') && txt.includes('ESTIMATED WEIGHT'), id + txt);
          for (const f of pub.cases.filter(f => f.rule === id && f.weightKg === e.weightKg)) { assert.equal(await shown(id), f.expected + ' ' + E.rule(id).unit); est++; } }
        assert.equal(await page.locator('.d-mg').count(), 6, 'only the six arrest cards'); }
      assert(est > 15); await go('patient'); await patient(5, 20); await go('em-pals'); assert(!(await card('epinephrine_arrest_iv').innerText()).includes('estimated')); assert.equal(await shown('epinephrine_arrest_iv'), '0.2 mg');
      await patient(5, null); await tick.check(); await page.locator('.input-row', { hasText: 'Age — years' }).locator('input').fill('6'); await go('em-pals'); assert.equal(await page.locator('.d-mg').count(), 0, 'a new age clears the tick');
      console.log(name, width, est, 'published doses match from an age estimate');
      // Glycopyrrolate follows the neostigmine choice
      for (const k of ['cat-reversal', 'b-routineGA']) { await patient(5, 20); await go(k); const q = x => page.locator('#stage [data-q="' + x + '"]:visible').first();
        await q('blocker').selectOption('cisatracurium'); await q('tofCount').selectOption('2'); await q('neoExclusion').selectOption('no'); await q('antimuscarinic').check(); assert.equal(await shown('glycopyrrolate_reversal_iv'), null);
        await q('selectedMgPerKg').selectOption('0.05'); assert.equal(await shown('glycopyrrolate_reversal_iv'), '0.2 mg'); await q('tofCount').selectOption('3'); assert.equal(await shown('glycopyrrolate_reversal_iv'), '0.2 mg'); await q('tofCount').selectOption('1'); assert.equal(await shown('glycopyrrolate_reversal_iv'), null); }
      assert.deepEqual(errors, []);
      console.log(name, width, n, 'expected doses match on screen;', on.length, 'cards on the right pages; stale, missing, estimated and excluded inputs give nothing');
    } } finally { await browser.close(); }
  }
  server.close();
})().catch(e => { console.error(e); server.close(); process.exit(1); });
