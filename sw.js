// Vite supplies the immutable release assets and the entry point at build time.
const BUILD = 'assets/index-lpi9MMgR.js';
const FILES = ["assets/draco_wasm_wrapper-DxJM36Ib.js","assets/draco_decoder-fzg4nYZr.js","assets/draco_wasm_wrapper-fZCQGLGb.js","assets/index-zfPq5Y2g.css","assets/App-BU4fT3GZ.css","assets/CoachDesk-BLVEX9zP.css","assets/OutdoorActivityModal-CIGW-MKW.css","assets/index-lpi9MMgR.js","assets/WebLanding-B5VonrIf.js","assets/App-Dyl810G3.js","assets/BrandMark-C6J_8q5I.js","assets/AtlasSection-Ca5SF2vQ.js","assets/AdminPanel-DZ4_olqH.js","assets/SmartHome-BYSrwhaD.js","assets/SportSection-Bht-55P8.js","assets/database-PlYjPLKw.js","assets/CoachingSection-wbvwXVvO.js","assets/file-text-DecK67P3.js","assets/eye-CbOIHtw0.js","assets/crown-Cjkk5jBl.js","assets/ExerciseDemoViewer-ieyvpnGe.js","assets/ThreeAnatomyCanvas-DpggSi6B.js","assets/layers-c-OD61Dm.js","assets/CoachDesk-WK6voDXV.js","assets/CoachWorkspace-CGHjAE6r.js","assets/clipboard-list-Cw6SjuZQ.js","assets/lock-keyhole-JkycX49C.js","assets/coachService-C2ga_Yed.js","assets/MultisportWorkoutSection-Cr-jotA9.js","assets/OutdoorActivityModal-CSUEEEnM.js","assets/clock-3-CKtZrktA.js","assets/MultisportWorkoutModal-Dqb8y-AR.js","assets/chevron-down-Cz3nDlbh.js","assets/clock-Bo_aiDzE.js","assets/waves-GKaG21em.js","assets/rotate-ccw-Dw1x2jae.js","assets/InclusiveTrainingSection-BVWMyAqa.js","assets/calendar-days-CfzLwtM1.js","assets/ShopSection-C_7HNNeF.js","assets/arrow-up-right---Ndb6Ih.js","assets/NutritionCoachingSection-WIpmnqbz.js","assets/WearableSyncSection-C23OG8rG.js","assets/share-2-tewAr9Vp.js","assets/sliders-vertical-Dx9D5yPu.js","assets/calendar-D0akjXwV.js","assets/localDay-DTl335Oh.js","assets/ProgressSection-CeSCsech.js","assets/watch-DltRkAml.js","assets/LibrarySection-DTBiwCVM.js","assets/shield-CokgrJRi.js","assets/search--nq5CLQG.js","assets/CommunitySection-BPUG0p86.js","assets/web-BICnvlIs.js","assets/web-YD-nNbjy.js","assets/ProgressTrendChart-C-rrvHv5.js","assets/LineChart-tmGq0Vxa.js","assets/vision_bundle-B_t6Wn8r.js","assets/web-BhfmSrJc.js","assets/web-DrFzwFwH.js","manifest.webmanifest","mx-sport-logo-v3.png","mx-sport-icon-192-v3.png","mx-sport-icon-512-v3.png","mx-sport-icon-maskable-512-v3.png"];
const ENTRY = 'assets/index-lpi9MMgR.js';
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
