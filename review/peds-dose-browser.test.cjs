'use strict';
// Types each case into the real screens and reads the dose shown. Expected values are read-only.
const assert = require('node:assert/strict'), http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const pw = require('playwright');
const { cases } = require('./peds-clinician-verified-fixtures.json');
const { toInput } = require('./peds-fixture-adapter.cjs');
const root = path.resolve(__dirname, '..');
const engines = (process.env.BROWSERS || 'chromium,webkit').split(',');
const PAGES = { rocuronium: ['cat-nmb', 'b-routineGA', 'b-mask'], sugammadex: ['cat-reversal', 'b-routineGA'], neostigmine: ['cat-reversal', 'b-routineGA'], ondansetron: ['cat-antiemetics', 'b-routineGA'], dexamethasone: ['cat-antiemetics', 'b-routineGA'] };
const server = http.createServer((q, r) => { let n = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (n.endsWith('/')) n += 'index.html'; fs.readFile(path.join(root, path.normalize(n)), (e, d) => { if (e) return r.writeHead(404).end(); r.setHeader('Content-Type', { '.html': 'text/html', '.js': 'application/javascript' }[path.extname(n)] || 'application/octet-stream'); r.end(d); }); });

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = process.env.BASE_URL || 'http://127.0.0.1:' + server.address().port;
  for (const name of engines) {
    const browser = await pw[name].launch();
    try {
      for (const width of [390, 1280]) {
        const page = await (await browser.newContext({ viewport: { width, height: 844 } })).newPage();
        const errors = []; page.on('pageerror', e => errors.push(String(e))); page.setDefaultTimeout(10000);
        await page.goto(base + '/peds/', { waitUntil: 'load' }); await page.waitForTimeout(700);
        const go = k => page.evaluate(x => window.ORACLE_GOTO(x), k);
        const patient = async (age, kg, unit) => {
          await go('patient');
          const box = l => page.locator('.input-row', { hasText: l }).locator('input');
          for (const l of ['Age — months', 'Age — years', 'Weight — kg', 'Weight — lb']) await box(l).fill('');
          if (age != null) await box('Age — years').fill(String(age));
          if (kg != null) await box(unit === 'lb' ? 'Weight — lb' : 'Weight — kg').fill(String(kg));
        };
        const vis = k => page.locator('#stage [data-q="' + k + '"]:visible').first();
        const set = async (k, v) => { const e = vis(k); if (!(await e.count())) return; const tag = await e.evaluate(x => x.tagName + x.type);
          if (tag.startsWith('SELECT')) await e.selectOption(v === true ? 'yes' : v === false ? 'no' : String(v)); else if (tag.endsWith('checkbox')) await e.setChecked(!!v); else await e.fill(String(v)); };
        const answer = async i => { for (const k of ['weightRechecked', 'blocker', 'tofCount', 'ptc', 'tofRatio', 'firstTwitchAtLeast10Percent', 'routineIntubation', 'rocExclusion', 'sugExclusion', 'neoExclusion', 'antimuscarinic', 'selectedMgPerKg', 'ondExclusion', 'dexExclusion']) if (i[k] != null) await set(k, i[k]); };
        const shown = drug => page.locator('.dose-rule[data-rule^="' + drug + '"] .d-mg').allInnerTexts();
        const fits = async m => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), m + ' horizontal overflow');
        let n = 0;
        // 1. Every fixture, on every page that carries the drug
        for (const c of cases) for (const key of PAGES[c.drug]) {
          const i = toInput(c); await patient(i.ageYears, i.weightKg); await go(key);
          assert.deepEqual(await page.locator('.d-mg').allInnerTexts(), [], c.id + ' no dose before questions are answered');
          await answer(i);
          assert.deepEqual(await shown(c.drug), [c.expectedMg + ' mg'], c.id + ' ' + key + ' ' + width);
          await fits(c.id); n++;
        }
        console.log(name, width, n, 'fixture-by-page displayed doses match');
        // 2. Stale answers and changed patients
        const five = { blocker: 'rocuronium', tofCount: 2, sugExclusion: false, neoExclusion: false, antimuscarinic: true, selectedMgPerKg: 0.05 };
        await patient(5, 20); await go('cat-reversal'); await answer(five);
        assert.deepEqual([await shown('sugammadex'), await shown('neostigmine')], [['40 mg'], ['1 mg']]);
        assert(/sugammadex at this depth/.test(await page.locator('[data-rule=neostigmine_twitch_iv] .d-warn').innerText()));
        await set('tofCount', 1); assert.deepEqual([await shown('sugammadex'), await shown('neostigmine')], [['80 mg'], []], 'depth change clears the chosen neostigmine dose');
        await set('tofCount', 0); assert.deepEqual([await shown('sugammadex'), await shown('neostigmine')], [[], []], 'count 0 needs a PTC');
        await set('ptc', 1); assert.deepEqual(await shown('sugammadex'), ['80 mg']);
        await set('tofCount', 4); await set('tofRatio', 0.95); assert.deepEqual([await shown('sugammadex'), await shown('neostigmine')], [[], []], 'recovered');
        await set('tofRatio', 70); assert.deepEqual(await shown('sugammadex'), [], 'percent ratio refused');
        await set('tofCount', 2); assert.equal(await vis('tofRatio').count(), 0); assert.deepEqual(await shown('sugammadex'), ['40 mg']);
        await set('blocker', 'cisatracurium'); assert.deepEqual(await shown('sugammadex'), [], 'no sugammadex for cisatracurium');
        await set('blocker', 'rocuronium'); await set('sugExclusion', true); assert.deepEqual(await shown('sugammadex'), [], 'exclusion');
        await set('sugExclusion', false); assert.deepEqual(await shown('sugammadex'), ['40 mg']);
        await patient(10, 35); await go('cat-reversal'); assert.deepEqual(await page.locator('.d-mg').allInnerTexts(), [], 'new patient starts blank');
        assert.equal(await vis('tofCount').inputValue(), ''); await answer(five); assert.deepEqual(await shown('sugammadex'), ['70 mg']);
        await page.getByRole('button', { name: 'New patient' }).click(); await go('cat-reversal'); await answer(five);
        assert.deepEqual(await page.locator('.d-mg').allInnerTexts(), [], 'cleared patient gives no dose');
        // 3. Bad patient entries, estimate, units
        const ond = async () => { await go('cat-antiemetics'); await answer({ ondExclusion: false, dexExclusion: false }); return page.locator('.d-mg').allInnerTexts(); };
        for (const [a, w] of [[5, null], [null, 20], [5, 0], [5, -20], [-5, 20], [18, 60], [5, 400], [5, 100], [0.01, 4]]) { await patient(a, w); assert.deepEqual(await ond(), [], 'refused ' + a + ' y ' + w + ' kg'); }
        await patient(1, 10); assert.deepEqual(await ond(), ['1 mg'], 'age 1: ondansetron only');
        await patient(5, 44, 'lb'); assert.deepEqual(await ond(), ['2 mg', '3 mg'], 'pounds');
        await patient(5, null); await page.locator('.estimate-opt-in input').check(); assert.deepEqual(await ond(), [], 'estimated weight');
        await patient(5, 50); assert.deepEqual(await ond(), []); await set('weightRechecked', true); assert.deepEqual(await page.locator('.d-mg').allInnerTexts(), ['4 mg', '4 mg'], 'rechecked weight, capped');
        // 4. Everything else stays off, on every screen, with a valid patient
        await patient(5, 20);
        const html = await page.content(); const keys = [...new Set([...html.matchAll(/registerStep\('([^']+)'/g)].map(m => m[1]))].filter(k => k !== 'patient');
        assert(keys.length > 30, 'found screens'); let off = 0;
        // Width is checked on calculator screens. Only fluids, blood volume, blood loss and 20% lipid may show mL.
        // Same age, two weights: any other row whose text changes is calculating from weight.
        const sweep = async () => { const all = {}; for (const k of keys) { await go(k); if (await page.locator('.dose-rule').count()) await fits(k); all[k] = await page.evaluate(() => {
          document.querySelectorAll('.dose-rule:not([data-rule=crystalloid_bolus]):not([data-rule=maintenance_421]):not([data-rule=lipid_bolus_iv]):not([data-rule=ebv_ml]):not([data-rule=mabl_ml]) .d-calc').forEach(d => { if (/\bmL\b/i.test(d.innerText)) throw new Error('volume shown'); });
          return [...document.querySelectorAll('#stage > *:not(.dose-rule)')].map(d => d.innerText); }); } return all; };
        const at20 = await sweep(); await patient(5, 17.3); const at17 = await sweep();
        assert.deepEqual(at17, at20, 'only released rows may depend on weight');
        for (const k of keys) off += at20[k].length;
        await patient(5, 20);
        await go('b-rsi'); assert.equal(await page.locator('.dose-rule[data-rule^=rocuronium]').count(), 0, 'RSI has no calculated rocuronium');
        assert((await page.locator('.oracle-build').innerText()).includes('Personal reference, not affiliated with any hospital'), 'footer notice stays');
        assert.deepEqual(errors, []);
        console.log(name, width, 'stale-input, refusal and unit checks passed;', keys.length, 'screens,', off, 'other items unchanged by weight');
      }
    } finally { await browser.close(); }
  }
  server.close();
})().catch(e => { console.error(e); server.close(); process.exit(1); });
