// Offline saving for the adventure (docs/ADVENTURE_PLAN.md). It keeps copies of this site's own
// files in the browser, so the adventure opens without internet after the first visit.
// It sends nothing anywhere, and it never touches the badges.
const CACHE = 'adventure-1';
const PAGE = '/adventure';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

const ours = (url) => new URL(url, self.location.origin).origin === self.location.origin;

/** The page sends the files it has loaded. Code from older versions of the site is thrown away. */
self.addEventListener('message', (e) => {
  if (!Array.isArray(e.data?.save)) return;
  const wanted = [PAGE, ...e.data.save.filter(ours)].map((u) => new URL(u, self.location.origin).href);
  const save = async () => {
    const cache = await caches.open(CACHE);
    const have = (await cache.keys()).map((r) => r.url);
    await Promise.all(wanted.filter((u) => u.endsWith(PAGE) || !have.includes(u)).map((u) => cache.add(u).catch(() => {})));
    await Promise.all(have.filter((u) => u.includes('/_next/static/') && !wanted.includes(u)).map((u) => cache.delete(u)));
    e.ports[0]?.postMessage('saved');
  };
  e.waitUntil(save());
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  // The page itself: the newest version when there is internet, the saved one when there isn't
  if (request.mode === 'navigate') {
    if (url.pathname.replace(/\/$/, '') === PAGE) e.respondWith(fetch(request).catch(() => caches.match(PAGE)));
    return;
  }
  // Files whose names or contents never change: the saved copy first. Voices are saved as they are heard
  if (/^\/(_next\/static|fonts|voice)\//.test(url.pathname)) e.respondWith(saved(request));
});

async function saved(request) {
  const hit = await caches.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) {
    const copy = res.clone();
    const cache = await caches.open(CACHE);
    await cache.put(request, copy);
  }
  return res;
}
