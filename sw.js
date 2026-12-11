/* WYD Pray service worker: always tries the network first, so every update
   reaches installed phones; falls back to the saved copy when offline. */
const CACHE = "wyd-pray-v6";
const CORE = ["./","index.html", "i18n.js","prayer.html","rosary.html","schedule.html","resources.html","news.html","photos.html","manifest.webmanifest","icons/icon-192.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(()=>{})); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.headers.get("range")) return; /* audio streaming */
  e.respondWith(fetch(req, {cache: "no-cache"}).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then(r => r || caches.match("index.html"))));
});
