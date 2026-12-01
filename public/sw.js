/* PGOS service worker — hand-rolled, no dependencies.
 * Strategy:
 * - Static assets (JS/CSS/images/fonts under /_next/static, /icons, manifest):
 *   cache-first, then network, and cache the fresh copy.
 * - Pages / navigations (HTML): network-first, so dashboard numbers are
 *   never served stale for long; on network failure fall back to the cached
 *   copy of that page, else the cached app shell (/).
 * - API calls (/api/*) and Supabase: never cached, network only.
 * Bump CACHE_NAME on every shell change to invalidate old caches.
 */
const CACHE_NAME = 'pgos-v1';
const APP_SHELL = ['/', '/discover', '/tenant/dashboard'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .catch(() => undefined) // install must not fail if one page is down
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

function isStaticAsset(url) {
  return (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname === '/manifest.webmanifest' ||
    /\.(?:js|css|png|jpg|jpeg|webp|svg|ico|woff2?|ttf)$/i.test(url.pathname)
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // third-party: leave alone
  if (url.pathname.startsWith('/api/')) return; // never cache API / Supabase data

  // Static assets: cache-first.
  if (isStaticAsset(url)) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return res;
          })
      )
    );
    return;
  }

  // Pages / navigations: network-first, cached fallback, then app shell.
  if (request.mode === 'navigate' || request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(() =>
          caches
            .match(request)
            .then((cached) => cached || caches.match('/'))
        )
    );
  }
});
