/* Benthic Intel service worker (offline-first PWA). Lives at the site root so its scope covers the whole app.
 * Strategy:
 *  - App shell (HTML, CSS, JS, icons, manifest): precached on install. Requests try the network first and
 *    update the cache, so code changes reach users on the next reload. Cached copies open the app offline.
 *  - Open-Meteo and OBIS API responses: network-first with cache fallback, so the last known data stays visible.
 * Plain JavaScript on purpose. There is no build step.
 * When you change files, bump SHELL_CACHE (for example benthic-shell-v2) so old caches are removed.
 */
const SHELL_CACHE = 'benthic-shell-v1';
const API_CACHE = 'benthic-api-v1';
const SHELL_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon.svg',
  './css/bootstrap.min.css',
  './css/bootstrap-icons.min.css',
  './css/oceanic.css',
  './js/bootstrap.bundle.min.js',
  './js/core/base.js',
  './js/core/format.js',
  './js/core/validators.js',
  './js/core/ui.js',
  './js/services/db.js',
  './js/services/coastal-model.js',
  './js/services/triage-engine.js',
  './js/services/marine-api.js',
  './js/services/obis-api.js',
  './js/services/pwa.js',
  './js/data/ocean-data.js',
  './js/data/map-data.js',
  './js/modules/m01-depth-scroll.js',
  './js/modules/m02-basin-matrix.js',
  './js/modules/m03-depth-comparator.js',
  './js/modules/m04-mapping-matrix.js',
  './js/modules/m05-expedition-logs.js',
  './js/modules/m06-sea-level.js',
  './js/modules/m07-dive-hub.js',
  './js/modules/m08-fishing-ledger.js',
  './js/modules/m09-policy-tracker.js',
  './js/modules/m10-traceability.js',
  './js/modules/m11-biodiversity-map.js',
  './js/modules/m12-citizen-science.js',
  './js/modules/m13-submersible.js',
  './js/modules/m14-triage.js',
  './js/modules/m15-pledges.js',
  './js/modules/m16-pwa.js',
  './js/modules/registry.js',
  './js/pages/pages.js',
  './js/app.js',
];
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
  event.respondWith(networkFirst(request, SHELL_CACHE));
});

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
