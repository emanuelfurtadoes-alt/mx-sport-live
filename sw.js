// Vite supplies the immutable release assets and the entry point at build time.
const BUILD = 'assets/index-D83vmNqs.js';
const FILES = ["assets/draco_wasm_wrapper-DxJM36Ib.js","assets/draco_decoder-fzg4nYZr.js","assets/draco_wasm_wrapper-fZCQGLGb.js","assets/index-m6-gcq1_.css","assets/App-D7qK0_Z7.css","assets/CoachDesk-BLVEX9zP.css","assets/OutdoorActivityModal-CIGW-MKW.css","assets/index-D83vmNqs.js","assets/WebLanding-B9bBiQx9.js","assets/App-fqyCpc1A.js","assets/BrandMark-BYs5YH6H.js","assets/AtlasSection-hIQomq6_.js","assets/AdminPanel-Dz4GZh6B.js","assets/SmartHome-DGqJRbCe.js","assets/SportSection-DmBmzOUy.js","assets/sliders-vertical-X4tHEJvS.js","assets/CoachingSection-C1ud6kKm.js","assets/file-text-EPC3kwf6.js","assets/eye-BhtFhBRi.js","assets/crown-BhBsrBr2.js","assets/ExerciseDemoViewer-BUT3voeP.js","assets/ThreeAnatomyCanvas-CP9uJqNM.js","assets/layers-D6wOhQyz.js","assets/CoachDesk-DDWo1bK3.js","assets/CoachWorkspace-DyPmeFxR.js","assets/clipboard-list-CUBwKOEn.js","assets/lock-keyhole-DGBOEz4O.js","assets/coachService-B2XlPzi4.js","assets/MultisportWorkoutSection-C2GPl48R.js","assets/OutdoorActivityModal-C6ZUq8bq.js","assets/clock-3-Dnt332IH.js","assets/MultisportWorkoutModal-DeLGo-p-.js","assets/chevron-down-Cddjnw_e.js","assets/clock-Cmatqw8P.js","assets/waves-1zXT9_Zl.js","assets/rotate-ccw-CsVOE20L.js","assets/InclusiveTrainingSection-D1M8Yke7.js","assets/calendar-days-B_SlpOTk.js","assets/ShopSection-aRmdiOBk.js","assets/arrow-up-right-C9S5xit_.js","assets/NutritionCoachingSection-CdbYhbWT.js","assets/WearableSyncSection-CDxp_VjQ.js","assets/share-2-B-avRH6h.js","assets/calendar-B0ZD6ndH.js","assets/localDay-DTl335Oh.js","assets/ProgressSection-Cuxk8fYl.js","assets/watch-D0tYo45q.js","assets/LibrarySection-D3ulDpXM.js","assets/shield-B-qs0WIL.js","assets/search-P1OwnXgt.js","assets/CommunitySection-C2562kWA.js","assets/web-bxnxe32T.js","assets/web-gIC5k6Gg.js","assets/ProgressTrendChart-OkAL7Ylv.js","assets/LineChart-DDMnbag5.js","assets/vision_bundle-B_t6Wn8r.js","assets/web-D7sc2JrE.js","assets/web-Dvwc8P3F.js","manifest.webmanifest","mx-sport-logo-v3.png","mx-sport-icon-192-v3.png","mx-sport-icon-512-v3.png","mx-sport-icon-maskable-512-v3.png"];
const ENTRY = 'assets/index-D83vmNqs.js';
const ROOT = self.registration.scope;
const PREFIX = 'mx-manual-' + ROOT + ':';
const STATE = PREFIX + 'state';
const KEY = ROOT + '__mx_selected';
const bundle = id => PREFIX + 'bundle:' + id;
async function selected() {
  const record = await (await caches.open(STATE)).match(KEY);
  return record ? record.json() : {};
}
async function choose() {
  const cache = await caches.open(bundle(BUILD));
  if (!await cache.match(ROOT)) throw Error('Incomplete release');
  const old = await selected();
  if (old.id !== BUILD) await (await caches.open(STATE)).put(KEY,
    new Response(JSON.stringify({id:BUILD, previous:old.id})));
}
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(bundle(BUILD));
  const request = path => new Request(new URL(path,ROOT),{cache:'reload'});
  const page = await fetch(request(''));
  if (!page.ok || !(await page.clone().text()).includes(ENTRY)) throw Error('Release mismatch');
  await cache.addAll(FILES.map(request));
  await cache.put(ROOT,page);
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  // Closing the last tab activates a worker automatically. Keep the user's release.
  if (!(await selected()).id) await choose();
  const {id,previous} = await selected();
  const keep = [id,previous,BUILD].filter(Boolean).map(bundle);
  for (const name of await caches.keys()) {
    if (name.startsWith(PREFIX+'bundle:') && !keep.includes(name)) await caches.delete(name);
  }
  await self.clients.claim();
})()));
self.addEventListener('message', event => {
  const port = event.ports[0];
  if (event.data === 'MX_VERSION') return port?.postMessage(BUILD);
  if (event.data !== 'MX_APPLY_UPDATE') return;
  event.waitUntil((async () => {
    try {
      await choose();
      await self.skipWaiting();
      port?.postMessage(BUILD);
    } catch { port?.postMessage(false); }
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(ROOT)) return;
  const path = req.url.slice(ROOT.length).split('?')[0];
  const shell = req.mode === 'navigate' && (!path || path === 'index.html');
  if (!shell && !path.startsWith('assets/') && !FILES.includes(path)) return;
  event.respondWith((async () => {
    const {id,previous} = await selected();
    for (const version of [id,previous].filter(Boolean)) {
      const cached = await caches.match(shell ? ROOT : req,{cacheName:bundle(version)});
      if (cached) return cached;
    }
    return fetch(req);
  })());
});
