// Vite supplies the immutable release assets and the entry point at build time.
const BUILD = 'assets/index--xL1Y9Tn.js';
const FILES = ["assets/draco_wasm_wrapper-DxJM36Ib.js","assets/draco_decoder-fzg4nYZr.js","assets/draco_wasm_wrapper-fZCQGLGb.js","assets/index-BoZTPwsz.css","assets/App-BU4fT3GZ.css","assets/CoachDesk-BLVEX9zP.css","assets/OutdoorActivityModal-CIGW-MKW.css","assets/index--xL1Y9Tn.js","assets/WebLanding-aZJ_zQl-.js","assets/App-CQlAfbw3.js","assets/BrandMark-Cr_OQQXG.js","assets/AtlasSection-BE6vai9O.js","assets/AdminPanel-DO8KfwGO.js","assets/SmartHome-BFxn2rrS.js","assets/SportSection-B07dlrEM.js","assets/database-XAWEHMMu.js","assets/CoachingSection-CwnfI7c0.js","assets/file-text-z7gTdWZg.js","assets/eye-Dvc1jzgT.js","assets/crown-Cy8bOGBi.js","assets/ExerciseDemoViewer-ucHSD-0T.js","assets/ThreeAnatomyCanvas-dxVKKn3X.js","assets/layers-jwTUvMaG.js","assets/CoachDesk-fEZjSVfj.js","assets/CoachWorkspace-CMOUo0i_.js","assets/clipboard-list-CUEUrzj9.js","assets/lock-keyhole-Brrq2_CC.js","assets/coachService-Bfn4Ge45.js","assets/MultisportWorkoutSection-BpH60iFM.js","assets/OutdoorActivityModal-yMb-7Q00.js","assets/clock-3-DwbD4rUt.js","assets/MultisportWorkoutModal-DdC8nKph.js","assets/chevron-down-Dw8iJK7i.js","assets/clock-BOU8TV77.js","assets/waves-CdnwjGKc.js","assets/rotate-ccw-DS0fGuV3.js","assets/InclusiveTrainingSection-C3omzoy4.js","assets/calendar-days-xoC6tt_1.js","assets/ShopSection-C-965Ng1.js","assets/arrow-up-right-DeaanxuN.js","assets/NutritionCoachingSection-VJud0YyA.js","assets/WearableSyncSection-0HclzuU1.js","assets/share-2-C_AW9Nsq.js","assets/sliders-vertical-d9ML_FjD.js","assets/calendar-Bk2rpLzP.js","assets/localDay-DTl335Oh.js","assets/ProgressSection-DI7qVqG8.js","assets/watch-2qINEy1y.js","assets/LibrarySection-BshZqfo1.js","assets/shield-hT0lSsHL.js","assets/search-B0vBAYcE.js","assets/CommunitySection-7XmWLbBb.js","assets/web-DLmSzb5v.js","assets/web-C6XIMykQ.js","assets/ProgressTrendChart-CyOh5D3E.js","assets/LineChart-BBkVVV7e.js","assets/vision_bundle-B_t6Wn8r.js","assets/web-CK25kR47.js","assets/web-Ym7LSc4i.js","manifest.webmanifest","mx-sport-logo-v3.png","mx-sport-icon-192-v3.png","mx-sport-icon-512-v3.png","mx-sport-icon-maskable-512-v3.png"];
const ENTRY = 'assets/index--xL1Y9Tn.js';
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
