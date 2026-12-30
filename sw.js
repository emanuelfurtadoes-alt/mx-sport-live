// Vite supplies the immutable release assets and the entry point at build time.
const BUILD = 'assets/index-BDkXRc4z.js';
const FILES = ["assets/draco_wasm_wrapper-DxJM36Ib.js","assets/draco_decoder-fzg4nYZr.js","assets/draco_wasm_wrapper-fZCQGLGb.js","assets/index-CO4OaLrS.css","assets/App-Da4MOFO-.css","assets/CoachDesk-BLVEX9zP.css","assets/OutdoorActivityModal-CIGW-MKW.css","assets/index-BDkXRc4z.js","assets/WebLanding-DFan6mBe.js","assets/App-BYygsUpZ.js","assets/BrandMark-C3Vz4uXr.js","assets/AtlasSection-Bew952Sy.js","assets/AdminPanel-DmZMk9jY.js","assets/SmartHome-BeiX64bW.js","assets/SportSection-Ddb9i2es.js","assets/sliders-vertical-BDmXe_Da.js","assets/CoachingSection-BSICd7Qh.js","assets/file-text-BQxGOMJ7.js","assets/eye-CEz1rrRc.js","assets/crown-CR4d0kiB.js","assets/ExerciseDemoViewer-B9Rxu_c9.js","assets/ThreeAnatomyCanvas-CRE7n7dW.js","assets/layers-Dwxxrbks.js","assets/CoachDesk-BDMBaDNl.js","assets/CoachWorkspace-DbijRck6.js","assets/clipboard-list-Bi-NScm8.js","assets/lock-keyhole-CGGCTb3v.js","assets/coachService-DvADckfn.js","assets/MultisportWorkoutSection-Bot-eKFp.js","assets/OutdoorActivityModal-CD3wdIQp.js","assets/clock-3-DnlNKXA4.js","assets/MultisportWorkoutModal-DQJSyh8H.js","assets/chevron-down-0oW6jpeG.js","assets/clock-DQrjVX3E.js","assets/waves-CfhvrpTC.js","assets/rotate-ccw-sRVSdJwY.js","assets/InclusiveTrainingSection-ILK4U3Yp.js","assets/calendar-days-BiIOJlcV.js","assets/ShopSection-Ck-O0EgT.js","assets/arrow-up-right-DcPyFGPU.js","assets/NutritionCoachingSection-B7JFSUpM.js","assets/WearableSyncSection-BaZDim9f.js","assets/share-2-CKQ-qOGE.js","assets/WebBluetoothHRProvider-B8mmMne3.js","assets/calendar-Qbfdkw5K.js","assets/ProgressSection-CMKxk-QC.js","assets/watch-UCFV07h1.js","assets/LibrarySection-CKnEQftc.js","assets/shield-DsWZDSzN.js","assets/search-BQRZxIYN.js","assets/CommunitySection-DVVj7HyM.js","assets/circuitSync-CqPomXNd.js","assets/web-C2bcWyrK.js","assets/web-CWS1dXWE.js","assets/web-Dv7Q6E58.js","assets/ProgressTrendChart-BlnbiEoK.js","assets/LineChart-CjwjDg81.js","assets/vision_bundle-B_t6Wn8r.js","assets/web-CNWpup7I.js","manifest.webmanifest","mx-sport-logo-v4.png","mx-sport-logo-gold-v4.png","mx-sport-icon-180-v5.png","mx-sport-icon-192-v5.png","mx-sport-icon-512-v5.png","mx-sport-icon-maskable-512-v5.png"];
const ENTRY = 'assets/index-BDkXRc4z.js';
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
