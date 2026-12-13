/* Benthic Intel service worker (offline-first PWA).
 * Strategy:
 *  - App shell (HTML, manifest, icon): precached on install, network-first for navigations
 *    with the cached shell as fallback, so the app opens offline.
 *  - Same-origin static assets (JS, CSS, fonts): cache-first, filled on first use.
 *  - Open-Meteo and OBIS API responses: network-first with cache fallback, so the last
 *    known data stays visible on unreliable connections.
 * Plain JavaScript on purpose: service workers are not bundled by Vite.
 */
const SHELL_CACHE = 'benthic-shell-v1';
const API_CACHE = 'benthic-api-v1';
const SHELL_URLS = ['./', './index.html', './manifest.webmanifest', './icons/icon.svg'];
const API_HOSTS = ['marine-api.open-meteo.com', 'api.obis.org'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => ![SHELL_CACHE, API_CACHE].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  if (API_HOSTS.includes(url.hostname)) {
    event.respondWith(networkFirst(request, API_CACHE));
    return;
  }
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, SHELL_CACHE, './index.html'));
    return;
  }
  event.respondWith(cacheFirst(request, SHELL_CACHE));
});

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (err) {
    return Response.error();
  }
}

async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (err) {
    const hit = (await cache.match(request)) || (fallbackUrl ? await cache.match(fallbackUrl) : undefined);
    return hit || new Response('You are offline and this item is not cached yet.', { status: 503, statusText: 'Offline' });
  }
}
