// Vite supplies the immutable release assets and the entry point at build time.
const BUILD = 'assets/index-ChzLYA_c.js';
const FILES = ["assets/draco_wasm_wrapper-DxJM36Ib.js","assets/draco_decoder-fzg4nYZr.js","assets/draco_wasm_wrapper-fZCQGLGb.js","assets/index-BvVjPymf.css","assets/App-D7qK0_Z7.css","assets/CoachDesk-BLVEX9zP.css","assets/OutdoorActivityModal-CIGW-MKW.css","assets/index-ChzLYA_c.js","assets/WebLanding-CTBlP33E.js","assets/App-CskpJgDk.js","assets/BrandMark-DkgDuTRo.js","assets/AtlasSection-BsCjFygO.js","assets/AdminPanel-CLbMXvfn.js","assets/SmartHome-Dvthtkxh.js","assets/SportSection-aWU7YEbN.js","assets/database-D3joMkG1.js","assets/CoachingSection-CSY4U-Fy.js","assets/file-text-CeAuZjg5.js","assets/eye-Ck1DL_0R.js","assets/crown-CvijOBWS.js","assets/ExerciseDemoViewer-qNUJMyuq.js","assets/ThreeAnatomyCanvas-Dxe5nC6V.js","assets/layers-Dw5srALm.js","assets/CoachDesk-DIpTR_z2.js","assets/CoachWorkspace-DD-YTVyd.js","assets/clipboard-list-CJq2QIbg.js","assets/lock-keyhole-DBk_74Zw.js","assets/coachService-w45OaSNM.js","assets/MultisportWorkoutSection-vkLzH66Z.js","assets/OutdoorActivityModal-BbYQK5Lq.js","assets/clock-3-Ds7hFGe0.js","assets/MultisportWorkoutModal-CFvKkeuF.js","assets/chevron-down-C0Yjl9dh.js","assets/clock-CLlWwDdF.js","assets/waves-BhpXFHBT.js","assets/rotate-ccw-RiRAeB04.js","assets/InclusiveTrainingSection-Cxpa2azu.js","assets/calendar-days-3yG-cw5g.js","assets/ShopSection-DWGA2PKY.js","assets/arrow-up-right-D0LVKKu2.js","assets/NutritionCoachingSection-CwN146j5.js","assets/WearableSyncSection-BFzgG3b7.js","assets/share-2-D85k7f0P.js","assets/sliders-vertical-CWWt6kJZ.js","assets/calendar-CHRuf6Ai.js","assets/localDay-DTl335Oh.js","assets/ProgressSection-iPZqHvyC.js","assets/watch-MSIrLHid.js","assets/LibrarySection-BrEdRngu.js","assets/shield-Iyrnifw1.js","assets/search-D-ShE-Cy.js","assets/CommunitySection-Bi35gvIF.js","assets/web-B99WqLtg.js","assets/web-CVsywJ0A.js","assets/ProgressTrendChart-DPN7vV5W.js","assets/LineChart-JKEGyuAk.js","assets/vision_bundle-B_t6Wn8r.js","assets/web-CitZsRPK.js","assets/web-fftQqHAh.js","manifest.webmanifest","mx-sport-logo-v3.png","mx-sport-icon-192-v3.png","mx-sport-icon-512-v3.png","mx-sport-icon-maskable-512-v3.png"];
const ENTRY = 'assets/index-ChzLYA_c.js';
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
