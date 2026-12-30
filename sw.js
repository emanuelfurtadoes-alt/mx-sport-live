// Vite supplies the immutable release assets and the entry point at build time.
const BUILD = 'assets/index-B1iw59I1.js';
const FILES = ["assets/draco_wasm_wrapper-DxJM36Ib.js","assets/draco_decoder-fzg4nYZr.js","assets/draco_wasm_wrapper-fZCQGLGb.js","assets/index-m6-gcq1_.css","assets/App-Da4MOFO-.css","assets/CoachDesk-BLVEX9zP.css","assets/OutdoorActivityModal-CIGW-MKW.css","assets/index-B1iw59I1.js","assets/WebLanding-hJGO4Brw.js","assets/App-Cy7Pazz_.js","assets/BrandMark-TTXJin9I.js","assets/AtlasSection-C_4Tcy9i.js","assets/AdminPanel-DNUOVm9N.js","assets/SmartHome-ELd6a8qk.js","assets/SportSection-C1aatoea.js","assets/sliders-vertical-CR464gYw.js","assets/CoachingSection-CcNcWPPn.js","assets/file-text-DRqU74fj.js","assets/eye-Bj7OzUwo.js","assets/crown-DPt0G-Ss.js","assets/ExerciseDemoViewer-BZjcy0b5.js","assets/ThreeAnatomyCanvas-Cf9ionps.js","assets/layers-B35QKz6O.js","assets/CoachDesk-C0uKldIq.js","assets/CoachWorkspace-DLT8TPao.js","assets/clipboard-list-Cm3eldED.js","assets/lock-keyhole-DPnWzyB9.js","assets/coachService-C5CF1ocV.js","assets/MultisportWorkoutSection-BdA7nGEV.js","assets/OutdoorActivityModal-m-yP9M49.js","assets/clock-3-86l-fkHd.js","assets/MultisportWorkoutModal-CZ-BFCbV.js","assets/chevron-down-DyW-yCeR.js","assets/clock-D4DGwNf5.js","assets/waves-Q_k2GqCH.js","assets/rotate-ccw-BphEZfnW.js","assets/InclusiveTrainingSection-Bo6a_Az7.js","assets/calendar-days-CnCS6sVs.js","assets/ShopSection-DyNyD7XN.js","assets/arrow-up-right-C8bwPsMO.js","assets/NutritionCoachingSection-C1ppUIkG.js","assets/WearableSyncSection-DTvlP8Id.js","assets/share-2-D2PTYcfj.js","assets/calendar-h2yrSroB.js","assets/localDay-DTl335Oh.js","assets/ProgressSection-C4qR7i8M.js","assets/watch-27p5BYT_.js","assets/LibrarySection-LvNs2REW.js","assets/shield-EW8Aw_wR.js","assets/search-CoL1MQuf.js","assets/CommunitySection-BpPVIkWC.js","assets/web-DC5d8NpA.js","assets/web-BelB5kWd.js","assets/ProgressTrendChart-_l9PBjDu.js","assets/LineChart-BHkKmDBj.js","assets/vision_bundle-B_t6Wn8r.js","assets/web-DxMFuzmB.js","assets/web-By1SQ3EP.js","manifest.webmanifest","mx-sport-logo-v4.png","mx-sport-logo-gold-v4.png","mx-sport-icon-180-v5.png","mx-sport-icon-192-v5.png","mx-sport-icon-512-v5.png","mx-sport-icon-maskable-512-v5.png"];
const ENTRY = 'assets/index-B1iw59I1.js';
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
