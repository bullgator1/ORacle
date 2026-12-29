'use strict';
// Gives every app page the same build id: date plus a fingerprint of all app files. Also places the saved-copy bar.
//   node tools/stamp-build.cjs           write a new id (run after changing any app file)
//   node tools/stamp-build.cjs --check   fail if a file changed and the id did not
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const root = path.resolve(__dirname, '..'), PAGES = ['index.html', 'preop/index.html', 'procedures/index.html', 'peds/index.html', 'ob/index.html'];
const OTHER = ['sw.js', 'xref.js', 'manifest.webmanifest'], META = /<meta name="oracle-build" content="[^"]*">/, A = '<!-- saved-copy:start -->', B = '<!-- saved-copy:end -->';
const bar = A + '\n' + fs.readFileSync(path.join(__dirname, 'saved-copy.html'), 'utf8').trim() + '\n' + B;
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
function place(f, s) {
  if (!META.test(s)) s = s.replace(/<meta charset="[^"]*">/i, m => m + '<meta name="oracle-build" content="">');
  if (f === 'index.html') return s; // the home page only frames the others; each of them shows its own bar
  if (s.includes(A)) return s.slice(0, s.indexOf(A)) + bar + s.slice(s.indexOf(B) + B.length);
  const i = s.lastIndexOf('</body>'); return s.slice(0, i) + bar + '\n' + s.slice(i);
}
const pages = Object.fromEntries(PAGES.map(f => [f, place(f, read(f))]));
const h = crypto.createHash('sha256'); for (const f of PAGES) h.update(f).update(pages[f].replace(META, '')); for (const f of OTHER) h.update(f).update(read(f));
const print = h.digest('hex').slice(0, 7);
if (process.argv.includes('--check')) {
  const ids = new Set(PAGES.map(f => { const s = read(f); if (s !== pages[f]) throw Error(f + ': saved-copy bar or build tag is out of date'); return s.match(META)[0]; }));
  if (ids.size !== 1 || !new RegExp('content="\\d{4}-\\d{2}-\\d{2}-' + print + '"').test([...ids][0])) throw Error('App files changed without a new build id. Run: node tools/stamp-build.cjs');
  console.log('Build id matches the app files: ' + [...ids][0].match(/content="([^"]*)"/)[1]);
} else {
  const id = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' }) + '-' + print;
  for (const f of PAGES) fs.writeFileSync(path.join(root, f), pages[f].replace(META, '<meta name="oracle-build" content="' + id + '">'));
  console.log(id);
}
