const CACHE_NAME = 'mx-sport-runtime-1.1.0-565b2bc25b54-1';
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

// Both public entry routes share the same HTML. Never substitute it for an API
// response, an unknown path or a permission error.
async function navigate(request) {
  const controller = new AbortController();
  const network = fetch(request, {cache: 'no-cache', signal: controller.signal})
    .catch(() => null);
  const shell = caches.open(CACHE_NAME).then(cache => cache.match(BASE_PATH)).catch(() => null);
  let timer;
  try {
    const deadline = new Promise(resolve => {
      timer = setTimeout(() => resolve(null), 4000);
    });
    const response = await Promise.race([network, deadline]);
    if (response && response.status < 500) return response;
    const fallback = await shell;
    if (!fallback) return response || (await network) || Response.error();
    if (!response) controller.abort();
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE_PATH) ||
      request.headers.has('Authorization') || request.headers.has('Range')) return;
  const path = url.pathname.slice(BASE_PATH.length);

  if (request.mode === 'navigate') {
    if (path && path !== 'index.html') return;
    event.respondWith(navigate(request));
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
