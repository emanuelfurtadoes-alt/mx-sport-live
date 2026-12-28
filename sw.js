// Vite supplies the immutable release assets and the entry point at build time.
const BUILD = 'assets/index-t8QxAxCC.js';
const FILES = ["assets/draco_wasm_wrapper-DxJM36Ib.js","assets/draco_decoder-fzg4nYZr.js","assets/draco_wasm_wrapper-fZCQGLGb.js","assets/index-CkE7cqM8.css","assets/App-BUGSW3DR.css","assets/CoachDesk-BLVEX9zP.css","assets/OutdoorActivityModal-CIGW-MKW.css","assets/index-t8QxAxCC.js","assets/WebLanding-BkibCmu8.js","assets/App-T7JSuF2A.js","assets/BrandMark-DENY2GOV.js","assets/AtlasSection-DiEuhvjf.js","assets/AdminPanel-D4Nii6LV.js","assets/SmartHome-BQIwHOLx.js","assets/SportSection-_ytjk9-M.js","assets/database-Bn45Nutn.js","assets/CoachingSection-zM5LamBq.js","assets/file-text-BnPY8HUC.js","assets/eye-CR_IoswN.js","assets/crown-CuC-kVad.js","assets/ExerciseDemoViewer-CsjBfeGM.js","assets/ThreeAnatomyCanvas-CU8-ZHeZ.js","assets/layers-CWsEqbJh.js","assets/CoachDesk-CUBFiXsm.js","assets/CoachWorkspace-18VXN16w.js","assets/clipboard-list-2NB4rb8Q.js","assets/lock-keyhole-Duyt8kBZ.js","assets/coachService-Deh8XTJr.js","assets/MultisportWorkoutSection-BIvdVWlk.js","assets/OutdoorActivityModal-DortFGFU.js","assets/clock-3-Cv7inBCj.js","assets/MultisportWorkoutModal-CFwbe1Yj.js","assets/chevron-down-CyxQh_oX.js","assets/clock-BuDMHKxr.js","assets/waves-DcuuIJCD.js","assets/rotate-ccw-Ga-5AqoL.js","assets/InclusiveTrainingSection-CTacjF13.js","assets/calendar-days-CohaQpmO.js","assets/ShopSection-D06q-CKa.js","assets/arrow-up-right-CgXBvIW7.js","assets/NutritionCoachingSection-C1xaL2Ed.js","assets/WearableSyncSection-Dx3HRO7i.js","assets/share-2-BBCxdr_x.js","assets/sliders-vertical-BRdME4OR.js","assets/calendar-B0JzpZmf.js","assets/localDay-DTl335Oh.js","assets/ProgressSection-B-FFDYLg.js","assets/watch-GBmkxTqq.js","assets/LibrarySection-lUWo25xU.js","assets/shield-DoFxwID0.js","assets/search-rwBB72rv.js","assets/CommunitySection-vyyyaypE.js","assets/web-Buw8LnO0.js","assets/web-ByU_qOKg.js","assets/ProgressTrendChart-BonwQoYo.js","assets/LineChart-DbTjyy_w.js","assets/vision_bundle-B_t6Wn8r.js","assets/web-h690HDO2.js","assets/web-Df7z_BCx.js","manifest.webmanifest","mx-sport-logo-v3.png","mx-sport-icon-192-v3.png","mx-sport-icon-512-v3.png","mx-sport-icon-maskable-512-v3.png"];
const ENTRY = 'assets/index-t8QxAxCC.js';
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
