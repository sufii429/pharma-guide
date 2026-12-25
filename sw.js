/* Pharma Guide service worker (cache v32).
   Caches the app shell, data and pack photos on first load so search
   keeps working offline. Update CACHE when shipping new data. */
var CACHE = 'pharma-guide-v32';
var CORE = [
  "./",
  "index.html",
  "about.html",
  "contact.html",
  "cookie-consent.js",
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
  "assets/pack-photos/aerokast-4mg.jpg",
  "assets/pack-photos/aerokast-5mg.jpg",
  "assets/pack-photos/alphagan.jpg",
  "assets/pack-photos/ampress-10mg.jpg",
  "assets/pack-photos/ampress-5mg.jpg",
  "assets/pack-photos/artimov-k-50mg.jpg",
  "assets/pack-photos/bambec-10mg.jpg",
  "assets/pack-photos/barilol-5mg.jpg",
  "assets/pack-photos/barimox-400mg.jpg",
  "assets/pack-photos/baripenem-1g.png",
  "assets/pack-photos/baritral-50mg.jpg",
  "assets/pack-photos/barizold-400mg.jpg",
  "assets/pack-photos/barizold-600mg.jpg",
  "assets/pack-photos/barizold-susp-100mg.png",
  "assets/pack-photos/baromalt-500mg.png",
  "assets/pack-photos/baropent-dr-40mg.jpg",
  "assets/pack-photos/barresten-500mg.png",
  "assets/pack-photos/bonmin-susp-60ml.png",
  "assets/pack-photos/britanyl-tab.jpg",
  "assets/pack-photos/cac-1000-plus-10s.jpg",
  "assets/pack-photos/cac-1000-plus-20s.jpg",
  "assets/pack-photos/cavalor-500mg.jpg",
  "assets/pack-photos/cefizox-1g.jpg",
  "assets/pack-photos/cefizox-500mg.jpg",
  "assets/pack-photos/cefspan-400mg.jpg",
  "assets/pack-photos/cinoxin-500mg.jpg",
  "assets/pack-photos/clotnil-75mg.jpg",
  "assets/pack-photos/combigan.jpg",
  "assets/pack-photos/conkast-10mg.jpg",
  "assets/pack-photos/conkast-4mg.png",
  "assets/pack-photos/conkast-5mg.jpg",
  "assets/pack-photos/contour-40mg.png",
  "assets/pack-photos/diabold-2mg.jpg",
  "assets/pack-photos/domal-susp.jpg",
  "assets/pack-photos/domal-tab.jpg",
  "assets/pack-photos/dynaquin-500mg.jpg",
  "assets/pack-photos/evion.jpg",
  "assets/pack-photos/febrol-extra.jpg",
  "assets/pack-photos/febrol-fast.jpg",
  "assets/pack-photos/febrol-susp.jpg",
  "assets/pack-photos/febrol-tab.jpg",
  "assets/pack-photos/fidaxo-120mg.jpg",
  "assets/pack-photos/gixer-10mg.jpg",
  "assets/pack-photos/gixer-syrup.jpg",
  "assets/pack-photos/gutset-50mg.jpg",
  "assets/pack-photos/inocef-1g.jpg",
  "assets/pack-photos/inocef-500mg-im.png",
  "assets/pack-photos/inocef-500mg-iv.jpg",
  "assets/pack-photos/inoquin-250mg.jpg",
  "assets/pack-photos/inoquin-500mg.jpg",
  "assets/pack-photos/ivefer-100mg.png",
  "assets/pack-photos/ketobar-30mg.png",
  "assets/pack-photos/lixer-5mg.png",
  "assets/pack-photos/losec-20mg.jpg",
  "assets/pack-photos/lumigan.png",
  "assets/pack-photos/mazox-250mg-cap.png",
  "assets/pack-photos/megaklar-250mg.jpg",
  "assets/pack-photos/megaklar-500mg.jpg",
  "assets/pack-photos/mobikare-50mg.jpg",
  "assets/pack-photos/mobikare-inj.jpg",
  "assets/pack-photos/morniglo-dr.png",
  "assets/pack-photos/nebicare-5mg.jpg",
  "assets/pack-photos/pack-ferinject.jpg",
  "assets/pack-photos/polyfer-fa-syrup-60ml.png",
  "assets/pack-photos/polyfer-fa-tab.png",
  "assets/pack-photos/polyfer-syrup-60ml.png",
  "assets/pack-photos/repar-20mg.jpg",
  "assets/pack-photos/rosubar-10mg.jpg",
  "assets/pack-photos/rosubar-20mg.jpg",
  "assets/pack-photos/rosubar-5mg.jpg",
  "assets/pack-photos/sartan-50mg.jpg",
  "assets/pack-photos/sartan-h.jpg",
  "assets/pack-photos/semavi-3mg.jpg",
  "assets/pack-photos/semavi-7mg.jpg",
  "assets/pack-photos/sensicon-10mg.jpg",
  "assets/pack-photos/seven-seas-one-a-day-120s.jpg",
  "assets/pack-photos/spasrid-inj.png",
  "assets/pack-photos/spasrid-tab.png",
  "assets/pack-photos/surbex-z-30s.jpg",
  "assets/pack-photos/synibac-2-25g.png",
  "assets/pack-photos/terlax-4mg.png",
  "assets/pack-photos/tramal-50mg.jpg",
  "assets/pack-photos/victrin-10mg.jpg",
  "assets/pack-photos/xyloaid-fa-10g.png"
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
