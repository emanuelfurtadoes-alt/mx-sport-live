// Vite supplies the immutable release assets and the entry point at build time.
const BUILD = 'assets/index-B3h-MzaJ.js';
const FILES = ["assets/draco_wasm_wrapper-DxJM36Ib.js","assets/draco_decoder-fzg4nYZr.js","assets/draco_wasm_wrapper-fZCQGLGb.js","assets/index-CkE7cqM8.css","assets/App-D7qK0_Z7.css","assets/CoachDesk-BLVEX9zP.css","assets/OutdoorActivityModal-CIGW-MKW.css","assets/index-B3h-MzaJ.js","assets/WebLanding-ncvC4iia.js","assets/App-hZtK5BBe.js","assets/BrandMark-lZIcXRFE.js","assets/AtlasSection-cAb0PsA7.js","assets/AdminPanel-BCMUOQtR.js","assets/SmartHome-CLuIGNhb.js","assets/SportSection-BgCAKuQv.js","assets/database-BK04VLhV.js","assets/CoachingSection-C7LACwrA.js","assets/file-text-BcKLatSM.js","assets/eye-DCqPanIi.js","assets/crown-BpiIu2Wt.js","assets/ExerciseDemoViewer-CI0wMxby.js","assets/ThreeAnatomyCanvas-93tH6jSb.js","assets/layers-BaAwk6y0.js","assets/CoachDesk-DtzeWPNE.js","assets/CoachWorkspace-BpGhzqnC.js","assets/clipboard-list-DxR4yji_.js","assets/lock-keyhole-beYVdeTw.js","assets/coachService-CFV8z6XW.js","assets/MultisportWorkoutSection-B0cW24Mw.js","assets/OutdoorActivityModal-T29H8yk2.js","assets/clock-3-Ndq8wHJs.js","assets/MultisportWorkoutModal-BRFI07Xs.js","assets/chevron-down-DVYSnZt0.js","assets/clock-5L2tETxh.js","assets/waves-5m9dXucC.js","assets/rotate-ccw-CKr_GMse.js","assets/InclusiveTrainingSection-CoeqESXX.js","assets/calendar-days-B4QavB45.js","assets/ShopSection-CUQC6wR2.js","assets/arrow-up-right-CvnMQwAR.js","assets/NutritionCoachingSection-CIB5cAy5.js","assets/WearableSyncSection-DuLnRPbE.js","assets/share-2-BQCBOizw.js","assets/sliders-vertical-CghsKXqo.js","assets/calendar-BjhsyHz6.js","assets/localDay-DTl335Oh.js","assets/ProgressSection-D7HvMCOu.js","assets/watch-BswxOPNp.js","assets/LibrarySection-Db66APVR.js","assets/shield-DFd1Gv1z.js","assets/search-DYqXimFV.js","assets/CommunitySection-CeToHnLS.js","assets/web-C6Weycfm.js","assets/web-hrzhKNoD.js","assets/ProgressTrendChart-QzgWosrN.js","assets/LineChart--M1OmeGZ.js","assets/vision_bundle-B_t6Wn8r.js","assets/web-XHCVe2vc.js","assets/web-BVnz-LDA.js","manifest.webmanifest","mx-sport-logo-v3.png","mx-sport-icon-192-v3.png","mx-sport-icon-512-v3.png","mx-sport-icon-maskable-512-v3.png"];
const ENTRY = 'assets/index-B3h-MzaJ.js';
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
