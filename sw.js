// Vite supplies the immutable release assets and the entry point at build time.
const BUILD = 'assets/index-OBq3auGg.js';
const FILES = ["assets/draco_wasm_wrapper-DxJM36Ib.js","assets/draco_decoder-fzg4nYZr.js","assets/draco_wasm_wrapper-fZCQGLGb.js","assets/index-m6-gcq1_.css","assets/App-Da4MOFO-.css","assets/CoachDesk-BLVEX9zP.css","assets/OutdoorActivityModal-CIGW-MKW.css","assets/index-OBq3auGg.js","assets/WebLanding-DajWS6np.js","assets/App-CcaUWmBh.js","assets/BrandMark-CjPFqK64.js","assets/AtlasSection-CPKn-BBF.js","assets/AdminPanel-CRIIBO38.js","assets/SmartHome-BOZIFsEB.js","assets/SportSection-CMORbMVn.js","assets/sliders-vertical-BB6k2Uoa.js","assets/CoachingSection-DD8JrNWm.js","assets/file-text-BICBJYn1.js","assets/eye-CedDhBqc.js","assets/crown-Bal0DfMK.js","assets/ExerciseDemoViewer-nZ_ydYCH.js","assets/ThreeAnatomyCanvas-L9AiXc6p.js","assets/layers-CHbGDvhR.js","assets/CoachDesk-Cluqy7pP.js","assets/CoachWorkspace-BekTgngA.js","assets/clipboard-list-X6FaTFdM.js","assets/lock-keyhole-CqnzjJWV.js","assets/coachService-DMU00p-J.js","assets/MultisportWorkoutSection-DOkE5RFQ.js","assets/OutdoorActivityModal-D_HBta8H.js","assets/clock-3-DwFaoFrB.js","assets/MultisportWorkoutModal-CWQnmt-l.js","assets/chevron-down-DWdHGSJW.js","assets/clock-PdyNJBol.js","assets/waves-Bl-cIPx0.js","assets/rotate-ccw-BZCAaXbK.js","assets/InclusiveTrainingSection-DUBJjEMz.js","assets/calendar-days-C1rTtX_8.js","assets/ShopSection-C-qYFKwx.js","assets/arrow-up-right-Djg7anUw.js","assets/NutritionCoachingSection-C3d2ivID.js","assets/WearableSyncSection-Dz1jzL5h.js","assets/share-2-C1dH8P9X.js","assets/calendar-DlKOMrmY.js","assets/localDay-DTl335Oh.js","assets/ProgressSection-DnYlBtmI.js","assets/watch-DfyBIxS4.js","assets/LibrarySection-CB4jUH_A.js","assets/shield-DBq6o9aZ.js","assets/search-BaxUOZXz.js","assets/CommunitySection-CfixC5DV.js","assets/web-BY1VGi0l.js","assets/web-uWgflrOI.js","assets/ProgressTrendChart-D3mHm0zk.js","assets/LineChart-Dgsfm5GA.js","assets/vision_bundle-B_t6Wn8r.js","assets/web-B3UZ6_WX.js","assets/web-DF65uoc_.js","manifest.webmanifest","mx-sport-logo-v4.png","mx-sport-logo-gold-v4.png","mx-sport-icon-192-v4.png","mx-sport-icon-512-v4.png","mx-sport-icon-maskable-512-v4.png"];
const ENTRY = 'assets/index-OBq3auGg.js';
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
