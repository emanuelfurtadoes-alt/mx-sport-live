// Vite supplies the immutable release assets and the entry point at build time.
const BUILD = 'assets/index-C6R0r4mL.js';
const FILES = ["assets/draco_wasm_wrapper-DxJM36Ib.js","assets/draco_decoder-fzg4nYZr.js","assets/draco_wasm_wrapper-fZCQGLGb.js","assets/index-BoZTPwsz.css","assets/App-BU4fT3GZ.css","assets/CoachDesk-BLVEX9zP.css","assets/OutdoorActivityModal-CIGW-MKW.css","assets/index-C6R0r4mL.js","assets/WebLanding-BkTXO0f3.js","assets/App-oTYPNZV3.js","assets/BrandMark-D82XotIL.js","assets/AtlasSection-nN4JBFlT.js","assets/AdminPanel-DjYsxZ5k.js","assets/SmartHome-DUAwzqwu.js","assets/SportSection-Bh0MeOgm.js","assets/database-BYu2ndzt.js","assets/CoachingSection-BljY0VIx.js","assets/file-text-BIdqXa4a.js","assets/eye-CPLFu_1C.js","assets/crown-Do7AwRYM.js","assets/ExerciseDemoViewer-Cv6aqdt1.js","assets/ThreeAnatomyCanvas-D-_r4fbM.js","assets/layers-Cojv1PU5.js","assets/CoachDesk-BU3n8O8P.js","assets/CoachWorkspace-DaFI-XBc.js","assets/clipboard-list-DUP9ZOlB.js","assets/lock-keyhole-BCOUn8Ev.js","assets/coachService-DoxkSIes.js","assets/MultisportWorkoutSection-jQwjT2dI.js","assets/OutdoorActivityModal-IUHXgRBJ.js","assets/clock-3-C1xVBddM.js","assets/MultisportWorkoutModal-Bs4Fcqj7.js","assets/chevron-down-7OLkEg4U.js","assets/clock-Y4-DHEol.js","assets/waves-UYpMYgqR.js","assets/rotate-ccw-PJxKeIHt.js","assets/InclusiveTrainingSection-DefwgY2l.js","assets/calendar-days-DvFkUO-A.js","assets/ShopSection-Cx9qIjk5.js","assets/arrow-up-right-C0n24p4Z.js","assets/NutritionCoachingSection-BtismSz2.js","assets/WearableSyncSection-BvfffGGj.js","assets/share-2-Bw4RyKIb.js","assets/sliders-vertical-BZJJN5Rs.js","assets/calendar-IoaDTvJL.js","assets/localDay-DTl335Oh.js","assets/ProgressSection-Diji5kH_.js","assets/watch-D48RgL9f.js","assets/LibrarySection-D5mpLD1L.js","assets/shield-E5_f_yex.js","assets/search-CDs_ALr1.js","assets/CommunitySection-QzcUxqyd.js","assets/web-DJwmPlqc.js","assets/web-Av6GJWpF.js","assets/ProgressTrendChart-CcbXE4tD.js","assets/LineChart-BPXu8L7L.js","assets/vision_bundle-B_t6Wn8r.js","assets/web-mD4fua8f.js","assets/web-DsWpGM8k.js","manifest.webmanifest","mx-sport-logo-v3.png","mx-sport-icon-192-v3.png","mx-sport-icon-512-v3.png","mx-sport-icon-maskable-512-v3.png"];
const ENTRY = 'assets/index-C6R0r4mL.js';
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
