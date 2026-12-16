// Keeps WordAbide's own files available offline. Licensed API.Bible text is not cached here.
const C = "wordabide-v33";
const CORE = ["./", "index.html", "app.js?v=3.7", "manifest.webmanifest", "data/kjv.json", "data/topics.json", "icons/icon-192.png", "data/keep.mp3", "data/daily.json", "data/promises.json", "manual.html"];
self.addEventListener("install", e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // The large voice model and engine are kept in IndexedDB by the app; the small voice engine files are cached here for offline use.
  if (/model_quantized\.onnx$|\.wasm$|\.onnx$|\.bin$|version\.json$|\.apk$/.test(u.pathname)) return;
  const isPage = e.request.mode === "navigate" || u.pathname.endsWith("index.html") || u.pathname.endsWith("/app.js");
  e.respondWith(isPage
    ? fetch(e.request).then(r => { caches.open(C).then(c => c.put(e.request, r.clone())); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match("./")))
    : caches.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok) caches.open(C).then(c => c.put(e.request, n.clone())); return n; })));
});
