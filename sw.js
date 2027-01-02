// Keeps WordAbide's own files available offline. Licensed API.Bible text is not cached here.
// App files live in a cache named for the version (replaced on each update). Data files (Bible text, topics,
// Strong's, related verses) live in a separate cache that survives updates; when a data file changes, raise its
// number in DV so phones fetch the new copy once.
const C = "wordabide-v67";
const D = "wordabide-data";
const DV = { kjv: 1, topics: 3, daily: 1, promises: 4, xref: 2, kjvs: 1, strongs: 1, narrator: 26, confessions: 1 };
const CORE = ["./", "index.html", "app.js?v=4.30", "manifest.webmanifest", "icons/icon-192.png", "data/keep.mp3", "manual.html"];
const PRE = ["kjv", "topics", "daily", "promises"];
const dname = u => { const m = u.pathname.match(/\/data\/([a-z]+)\.json$/); return m && DV[m[1]] ? m[1] : null; };
const dkey = (u, n) => u.origin + u.pathname + "?dv=" + DV[n];
async function dataGet(u, n) {
  const c = await caches.open(D), k = dkey(u, n), hit = await c.match(k);
  if (hit) return hit;
  const r = await fetch(u.origin + u.pathname, { cache: "no-cache" });
  if (r.ok) await c.put(k, r.clone());
  return r;
}
self.addEventListener("install", e => {
  e.waitUntil((async () => {
    await (await caches.open(C)).addAll(CORE);
    const scope = new URL(self.registration.scope);
    for (const n of PRE) { const u = new URL("data/" + n + ".json", scope); try { await dataGet(u, n); } catch (err) {} }
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== C && k !== D) await caches.delete(k);
    const c = await caches.open(D);
    for (const req of await c.keys()) { const u = new URL(req.url), n = dname(u); if (!n || u.searchParams.get("dv") !== String(DV[n])) await c.delete(req); }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const n = dname(u);
  if (n) { e.respondWith(dataGet(u, n).catch(() => caches.match(e.request))); return; }
  // The voice and search models are kept in IndexedDB by the app.
  if (/model_quantized\.onnx$|\.wasm$|\.onnx$|\.bin$|version\.json$|\.apk$|\/data\/music\//.test(u.pathname)) return;
  const isPage = e.request.mode === "navigate" || u.pathname.endsWith("index.html") || u.pathname.endsWith("/app.js");
  e.respondWith(isPage
    ? fetch(e.request).then(r => { caches.open(C).then(c => c.put(e.request, r.clone())); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match("./")))
    : caches.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.ok) caches.open(C).then(c => c.put(e.request, n.clone())); return n; })));
});
