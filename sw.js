// Vite supplies the immutable release assets and the entry point at build time.
const BUILD = 'assets/index-BkfSCnTZ.js';
const FILES = ["assets/draco_wasm_wrapper-DxJM36Ib.js","assets/draco_decoder-fzg4nYZr.js","assets/draco_wasm_wrapper-fZCQGLGb.js","assets/index-m6-gcq1_.css","assets/App-Da4MOFO-.css","assets/CoachDesk-BLVEX9zP.css","assets/OutdoorActivityModal-CIGW-MKW.css","assets/index-BkfSCnTZ.js","assets/WebLanding-6kN9h0jY.js","assets/App-DWvPrDQ9.js","assets/BrandMark-D6IS3frG.js","assets/AtlasSection-C-AQJn_F.js","assets/AdminPanel-B8UijP29.js","assets/SmartHome-BXqpG3uo.js","assets/SportSection-CJhmlQQt.js","assets/sliders-vertical-DenZLtSU.js","assets/CoachingSection-BAN9yin2.js","assets/file-text-C4lm5sZj.js","assets/eye-CJ6tXajM.js","assets/crown-D5dF6ReT.js","assets/ExerciseDemoViewer-C60tQdaI.js","assets/ThreeAnatomyCanvas-Bs0cbNOt.js","assets/layers-zQX_dh1h.js","assets/CoachDesk-CbwcK-w2.js","assets/CoachWorkspace-kgux2iFQ.js","assets/clipboard-list-CUUWbaTE.js","assets/lock-keyhole-FHnyG-07.js","assets/coachService-ChY-VAgm.js","assets/MultisportWorkoutSection-BNMQUaOT.js","assets/OutdoorActivityModal-BFqjCsSy.js","assets/clock-3-CrZ8Ys1K.js","assets/MultisportWorkoutModal-Cvpc4BFU.js","assets/chevron-down-rgvIU_Xt.js","assets/clock-BBii5DOx.js","assets/waves-BTQD9L0W.js","assets/rotate-ccw-DQ3yp4vS.js","assets/InclusiveTrainingSection-BIxpt0Bc.js","assets/calendar-days-Cz0nL_3h.js","assets/ShopSection-JHbbljfJ.js","assets/arrow-up-right-BXO5R4BI.js","assets/NutritionCoachingSection-BePcE8e3.js","assets/WearableSyncSection-DocZMiBY.js","assets/share-2-CJZjcXvh.js","assets/WebBluetoothHRProvider-2v3wqgMj.js","assets/calendar-BsNBmj-Y.js","assets/localDay-DTl335Oh.js","assets/ProgressSection-IK2dZMmw.js","assets/watch-cuhEP0Yo.js","assets/LibrarySection-EJ7SS4vu.js","assets/shield-C-zPlFrG.js","assets/search-C9pZKJV0.js","assets/CommunitySection-DtA2w_ku.js","assets/web-B1bxBFtn.js","assets/web-Bu_eR7yB.js","assets/web-9HjE9suq.js","assets/ProgressTrendChart-BGgldfnV.js","assets/LineChart-BsASeNF-.js","assets/vision_bundle-B_t6Wn8r.js","assets/web-CSKkUwo3.js","manifest.webmanifest","mx-sport-logo-v4.png","mx-sport-logo-gold-v4.png","mx-sport-icon-180-v5.png","mx-sport-icon-192-v5.png","mx-sport-icon-512-v5.png","mx-sport-icon-maskable-512-v5.png"];
const ENTRY = 'assets/index-BkfSCnTZ.js';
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
