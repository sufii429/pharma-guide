/* Pharma Guide service worker (cache v5).
   Caches the app shell, data and pack photos on first load so search
   keeps working offline. Update CACHE when shipping new data. */
var CACHE = 'pharma-guide-v5';
var CORE = [
  "./",
  "index.html",
  "privacy.html",
  "terms.html",
  "data.js",
  "app.js",
  "manifest.json",
  "icon.svg",
  "icon-192.png",
  "icon-512.png",
  "assets/pack-photos/acicon-20mg.jpg",
  "assets/pack-photos/acireg-40mg.jpg",
  "assets/pack-photos/aerokast-10mg.jpg",
  "assets/pack-photos/alphagan.jpg",
  "assets/pack-photos/ampress-10mg.jpg",
  "assets/pack-photos/artimov-k-50mg.jpg",
  "assets/pack-photos/bambec-10mg.jpg",
  "assets/pack-photos/barilol-5mg.jpg",
  "assets/pack-photos/barimox-400mg.jpg",
  "assets/pack-photos/baripenem-1g.jpg",
  "assets/pack-photos/baritral-50mg.jpg",
  "assets/pack-photos/barizold-400mg.jpg",
  "assets/pack-photos/barizold-600mg.jpg",
  "assets/pack-photos/baromalt-500mg.jpg",
  "assets/pack-photos/baropent-dr-40mg.jpg",
  "assets/pack-photos/britanyl-tab.jpg",
  "assets/pack-photos/cavalor-500mg.jpg",
  "assets/pack-photos/cefizox-1g.jpg",
  "assets/pack-photos/cefizox-500mg.jpg",
  "assets/pack-photos/cefspan-400mg.jpg",
  "assets/pack-photos/clotnil-75mg.jpg",
  "assets/pack-photos/combigan.jpg",
  "assets/pack-photos/diabold-2mg.jpg",
  "assets/pack-photos/domal-tab.jpg",
  "assets/pack-photos/dynaquin-500mg.jpg",
  "assets/pack-photos/febrol-extra.jpg",
  "assets/pack-photos/febrol-fast.jpg",
  "assets/pack-photos/febrol-tab.jpg",
  "assets/pack-photos/fidaxo-120mg.jpg",
  "assets/pack-photos/gixer-10mg.jpg",
  "assets/pack-photos/gutset-50mg.jpg",
  "assets/pack-photos/inocef-1g.jpg",
  "assets/pack-photos/inocef-500mg-iv.jpg",
  "assets/pack-photos/inoquin-500mg.jpg",
  "assets/pack-photos/ivefer-100mg.jpg",
  "assets/pack-photos/lixer-5mg.jpg",
  "assets/pack-photos/losec-20mg.jpg",
  "assets/pack-photos/lumigan.jpg",
  "assets/pack-photos/megaklar-250mg.jpg",
  "assets/pack-photos/megaklar-500mg.jpg",
  "assets/pack-photos/mobikare-50mg.jpg",
  "assets/pack-photos/nebicare-5mg.jpg",
  "assets/pack-photos/pack-ferinject-flap.jpg",
  "assets/pack-photos/pack-ferinject.jpg",
  "assets/pack-photos/repar-20mg.jpg",
  "assets/pack-photos/rosubar-20mg.jpg",
  "assets/pack-photos/sartan-50mg.jpg",
  "assets/pack-photos/spasrid-inj.jpg",
  "assets/pack-photos/spasrid-tab.jpg",
  "assets/pack-photos/terlax-4mg.jpg"
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
    var net = fetch(e.request).then(function (res) {
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () { return hit; });
    return hit || net;
  }));
});
