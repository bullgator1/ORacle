/* ORacle service worker — offline support for OR dead-zones.
 *
 * Strategy:
 *   - App pages + scripts: NETWORK FIRST, WITH A TIME LIMIT. The server's answer is used when it arrives in time,
 *     though the host can briefly serve an older copy after an update.
 *     If the whole file has not arrived in WAIT_MS, or there is no connection, the saved copy opens instead and is
 *     marked data-oracle-saved="1". The page then says it is a saved copy, shows its build, and keeps checking.
 *     A saved copy is always labeled when the update check fails.
 *   - Images / fonts: CACHE-FIRST, with the same limit so a font can't hold up a page.
 *
 * One copy is stored per page. Bump CACHE only if you change THIS file's logic or the precache list.
 * After changing any app file run: node tools/stamp-build.cjs
 */
const WAIT_MS = 5000;       // longest wait for the network when a saved copy exists
const WAIT_WEAK_MS = 500;   // used for WEAK_FOR_MS after a timeout, so four pages don't each wait in turn
const WEAK_FOR_MS = 20000;
const WAIT_NO_COPY_MS = 30000;
const CACHE = 'oracle-v7';

// Precached on install so the apps work offline even before each one is opened.
const CORE = [
  './', './index.html', './xref.js', './manifest.webmanifest',
  './procedures/index.html', './preop/index.html', './peds/index.html', './ob/index.html'
];
const OPTIONAL=['./icon-192.png','./icon-512.png','./apple-touch-icon.png','./favicon-32.png'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then(async (c) => { await c.addAll(CORE.map(url => new Request(url, {cache:'reload'}))); await Promise.all(OPTIONAL.map(p=>c.add(p).catch(()=>{}))); })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('oracle-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// One stored copy per page. /peds/, /peds/index.html and /peds/?x are the same page: stored apart, one address could
// be updated while another kept an old build for offline use.
function pageKey(req) {
  const u = new URL(req.url);
  if (u.pathname.endsWith('/')) u.pathname += 'index.html';
  u.search = ''; u.hash = '';
  return u.href;
}

let weakUntil = 0;
const overdue = new Map(); // page address -> stop(), for requests that ran past the limit
const after = (ms, value) => new Promise((done) => setTimeout(() => done(value), ms));

// Fetches a whole file, not just its headers, and saves it. A stalled download counts as no answer.
async function fromNetwork(url, key) {
  // A request that never answered would hold up the next one for the same page, so drop it first.
  if (overdue.has(key)) { overdue.get(key)(); overdue.delete(key); }
  const ctl = new AbortController(), stop = () => ctl.abort();
  const limit = setTimeout(() => overdue.set(key, stop), WAIT_WEAK_MS), giveUp = setTimeout(stop, WAIT_NO_COPY_MS);
  let res, body;
  try { res = await fetch(url, {cache: 'no-cache', signal: ctl.signal}); body = await res.arrayBuffer(); }
  finally { clearTimeout(limit); clearTimeout(giveUp); if (overdue.get(key) === stop) overdue.delete(key); }
  const headers = {'Content-Type': res.headers.get('Content-Type') || 'application/octet-stream'};
  if (res.status === 200) {
    weakUntil = 0;
    try { const c = await caches.open(CACHE); await c.put(key, new Response(body.slice(0), {headers})); } catch (e) {}
  }
  return new Response(body, {status: res.status, headers});
}

async function savedCopy(key) {
  const page = await (await caches.open(CACHE)).match(key);
  if (!page) return null;
  const type = page.headers.get('Content-Type') || '', headers = {'Content-Type': type, 'X-Oracle-Saved': '1'};
  if (!type.includes('text/html')) return new Response(await page.arrayBuffer(), {headers});
  return new Response((await page.text()).replace('<html', '<html data-oracle-saved="1"'), {headers});
}

function networkFirst(event) {
  const req = event.request, key = pageKey(req);
  // The page's own "is there an update?" question: a real answer from the network, or a failure. Never the saved copy.
  if (req.headers.get('X-Oracle-Check')) return Promise.race([fromNetwork(key, key), after(WAIT_NO_COPY_MS, null)]).then((r) => r || Response.error()).catch(() => Response.error());
  const net = fromNetwork(key, key).catch(() => null);
  event.waitUntil(net);     // a late answer is still saved for next time
  return (async () => {
    const first = await Promise.race([net, after(Date.now() < weakUntil ? WAIT_WEAK_MS : WAIT_MS, 'late')]);
    if (first && first !== 'late' && first.status < 500) return first;
    if (first === 'late') weakUntil = Date.now() + WEAK_FOR_MS;
    const saved = await savedCopy(key);
    if (saved) return saved;
    const last = first === 'late' ? await Promise.race([net, after(WAIT_NO_COPY_MS, null)]) : first;
    if (last) return last;
    if (req.mode !== 'navigate') return Response.error();
    return new Response('ORacle: this page is not cached. Reconnect to load the requested clinical reference.', {status: 503, headers: {'Content-Type': 'text/plain; charset=utf-8'}});
  })();
}

function putInCache(req, res) {
  try { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } catch (e) {}
  return res;
}

function cacheFirst(req) {
  return caches.open(CACHE).then((c) => c.match(req)).then((m) => m || Promise.race([
    fetch(req).then((res) => (res && (res.status === 200 || res.type === 'opaque')) ? putInCache(req, res) : res),
    after(WAIT_MS, null)
  ]).then((res) => res || Response.error()).catch(() => Response.error()));
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  const own = url.origin === self.location.origin, p = url.pathname;
  const fresh = own && (req.mode === 'navigate' || p.endsWith('.js') || p.endsWith('index.html') || p.endsWith('/'));
  event.respondWith(fresh ? networkFirst(event) : cacheFirst(req));
});
