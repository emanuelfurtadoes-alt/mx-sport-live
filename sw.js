// Vite supplies the immutable release assets and the entry point at build time.
const BUILD = 'assets/index-Bp3wILWH.js';
const FILES = ["assets/draco_wasm_wrapper-DxJM36Ib.js","assets/draco_decoder-fzg4nYZr.js","assets/draco_wasm_wrapper-fZCQGLGb.js","assets/index-Kom-fL3x.css","assets/App-DrmWttWP.css","assets/CoachDesk-BLVEX9zP.css","assets/OutdoorActivityModal-CIGW-MKW.css","assets/index-Bp3wILWH.js","assets/WebLanding-DZpbT66u.js","assets/App-Dd75nEQ4.js","assets/BrandMark-CuzLSZAf.js","assets/AtlasSection-DkdxZdNA.js","assets/AdminPanel-DrraLqok.js","assets/SmartHome-C7EVyEWZ.js","assets/SportSection-DjNgvoaL.js","assets/database-C3zc_fzb.js","assets/CoachingSection-BLmBuGqj.js","assets/file-text-D4729sYn.js","assets/eye-BUMwpckQ.js","assets/crown-C9swZVZH.js","assets/ExerciseDemoViewer-DKcpYVim.js","assets/ThreeAnatomyCanvas-BMbNNaka.js","assets/layers-CU_tOpK8.js","assets/CoachDesk-CSx_9RmC.js","assets/CoachWorkspace-H6oo5PWX.js","assets/clipboard-list-CMA4uGpU.js","assets/lock-keyhole-3pzkNKkD.js","assets/coachService-D4ZPUp29.js","assets/MultisportWorkoutSection-BP4JKkGu.js","assets/OutdoorActivityModal-BcyiB3tg.js","assets/clock-3-DcG0jHVt.js","assets/MultisportWorkoutModal-CJm4Y3BN.js","assets/chevron-down-VsePbhIe.js","assets/clock-DUJL-Aij.js","assets/waves-CnpMDRe2.js","assets/rotate-ccw-TLJ39vcr.js","assets/InclusiveTrainingSection-BF6gSssn.js","assets/calendar-days-B_drM64L.js","assets/ShopSection-CY_Qj_u4.js","assets/arrow-up-right-wbUItISB.js","assets/NutritionCoachingSection-B5hbSU1f.js","assets/WearableSyncSection-B802ZEhy.js","assets/share-2-RfGpFG69.js","assets/sliders-vertical-eoYfACt-.js","assets/calendar-CY15O4tp.js","assets/localDay-DTl335Oh.js","assets/ProgressSection-sOh9qr38.js","assets/watch-BgnvnJwe.js","assets/LibrarySection-CsDILb3o.js","assets/shield-_3GMBOw4.js","assets/search-BUQeK3tq.js","assets/CommunitySection-7wrDIFrI.js","assets/web-BXNY-_uP.js","assets/web-Cb8VYV31.js","assets/ProgressTrendChart-Bs1kCqC6.js","assets/LineChart-BKf-v-L2.js","assets/vision_bundle-B_t6Wn8r.js","assets/web-CowDRA_X.js","assets/web-Bbw34yQC.js","manifest.webmanifest","mx-sport-logo-v3.png","mx-sport-icon-192-v3.png","mx-sport-icon-512-v3.png","mx-sport-icon-maskable-512-v3.png"];
const ENTRY = 'assets/index-Bp3wILWH.js';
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
