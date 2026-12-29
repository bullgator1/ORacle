/* ORacle service worker — offline support for OR dead-zones.
 *
 * Strategy:
 *   - App pages + scripts: NETWORK-FIRST. When you have signal you always get the
 *     freshest content (no stale-dosing risk); when you're offline you fall back to
 *     the last cached copy. Because it's network-first, content updates propagate
 *     automatically online — you do NOT need to bump the version for content edits.
 *   - Images / fonts: CACHE-FIRST (fast, and available offline once seen).
 *
 * Only bump CACHE below if you change THIS file's logic or the precache list.
 */
const CACHE = 'oracle-v6';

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

function putInCache(req, res) {
  try { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } catch (e) {}
  return res;
}

function networkFirst(req) {
  const key = pageKey(req);
  return fetch(req, {cache:'no-cache'})
    .then((res) => (res && res.status === 200) ? putInCache(key, res) : res)
    .catch(() => caches.open(CACHE).then(async c => {
      const page = await c.match(key); if (page) return page;
      if (req.mode !== 'navigate') return Response.error();
      return new Response('ORacle: this page is not cached. Reconnect to load the requested clinical reference.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
    }));
}

function cacheFirst(req) {
  return caches.open(CACHE).then((c) => c.match(req)).then((m) => m || fetch(req)
    .then((res) => (res && (res.status === 200 || res.type === 'opaque')) ? putInCache(req, res) : res)
    .catch(() => m || Response.error()));
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let path = '';
  try { path = new URL(req.url).pathname; } catch (e) {}
  const fresh = req.mode === 'navigate' || path.endsWith('.js') || path.endsWith('index.html') || path.endsWith('/');
  event.respondWith(fresh ? networkFirst(req) : cacheFirst(req));
});
