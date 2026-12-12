const CACHE_NAME = 'mx-sport-runtime-c275ff793dfa';
const BASE_PATH = new URL('./', self.registration.scope).pathname;
const APP_SHELL = [
  ...["assets/index-Cw8jjYhr.js","assets/index-xJtihi0G.css","assets/WebLanding-CKLvaSgx.js","assets/BrandMark-JaGaIFgK.js","assets/Showroom-CcKd0Y3k.js","assets/search-B7JUqxjt.js","assets/Showroom-Mu7T-Ycj.css","assets/arrow-up-right-BdQMijSm.js","assets/chevron-down-CY2jPWXJ.js","assets/App-Dm-KH9Pu.js"].map(path => BASE_PATH + path),
  BASE_PATH,
  `${BASE_PATH}manifest.webmanifest`,
  `${BASE_PATH}mx-sport-logo-v3.png`,
  `${BASE_PATH}mx-sport-icon-192-v3.png`,
  `${BASE_PATH}mx-sport-icon-512-v3.png`,
  `${BASE_PATH}mx-sport-icon-maskable-512-v3.png`,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL.map(path => new Request(path, {cache:'reload'})))),
  );
});

self.addEventListener('message', event => {
  if (event.data === 'MX_APPLY_UPDATE') event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith('mx-sport-runtime-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE_PATH) ||
      request.headers.has('Authorization') || request.headers.has('Range')) return;
  const path = url.pathname.slice(BASE_PATH.length);

  if (request.mode === 'navigate') {
    if (path && path !== 'index.html') return;
    event.respondWith(fetch(request, { cache: 'no-cache' }).catch(async () =>
      (await caches.open(CACHE_NAME)).match(BASE_PATH)));
    return;
  }

  if (!/^(assets\/|showroom\/|products\/|models\/|draco\/|mx-sport-|manifest\.webmanifest$)/.test(path)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok && !response.redirected && !/no-store|private/i.test(response.headers.get('Cache-Control') || '')) {
      await cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  })());
});
