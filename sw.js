// Keeps WordAbide's own files available offline. Licensed API.Bible text is not cached here.
const C = "wordabide-v2";
const CORE = ["./", "index.html", "manifest.webmanifest", "data/bsb.json", "data/webbe.json", "data/topics.json", "icons/icon-192.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (/\/kk\//.test(u.pathname)) return; // voice model is kept in IndexedDB by the app
  const isPage = e.request.mode === "navigate" || u.pathname.endsWith("index.html");
  e.respondWith(isPage
    ? fetch(e.request).then(r => { caches.open(C).then(c => c.put(e.request, r.clone())); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match("./")))
    : caches.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok) caches.open(C).then(c => c.put(e.request, n.clone())); return n; })));
});
