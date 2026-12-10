// Finds verses by meaning on the phone: compares the question with a summary of every verse
// and blends in the best-matching OpenBible.info topics.
let ex = null, E, TE, names, topics, refs, at;
const S = 0.35 / 127, DIM = 384;
function dot(v, M, i) { let s = 0; const o = i * DIM; for (let k = 0; k < DIM; k++) s += v[k] * M[o + k]; return s * S; }
self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === "init") {
      const e2 = m.eng;
      const blobUrl = (txt, real) => URL.createObjectURL(new Blob([txt.split("import.meta.url").join(JSON.stringify(real))], { type: "text/javascript" }));
      const { pipeline, env } = await import(blobUrl(e2.tf, m.base + "kk/transformers.min.js"));
      env.allowRemoteModels = false; env.allowLocalModels = true; env.localModelPath = m.base + "kk/"; env.useBrowserCache = false;
      const w = env.backends.onnx.wasm;
      w.wasmPaths = { mjs: blobUrl(e2.mjs, m.base + "kk/ort/ort-wasm-simd-threaded.jsep.mjs") }; w.numThreads = 1; w.wasmBinary = m.wasm;
      const f = m.files;
      env.useCustomCache = true;
      env.customCache = { async match(k) { const n = String(k).split("/").pop(); return f[n] ? new Response(f[n]) : undefined; }, async put() {} };
      ex = await pipeline("feature-extraction", "sem", { dtype: "q8", device: "wasm" });
      E = new Int8Array(m.E); TE = new Int8Array(m.TE); names = m.names; topics = m.topics; refs = m.refs;
      at = {}; refs.forEach((r, i) => at[r] = i);
      self.postMessage({ type: "ready" });
    } else if (m.type === "run") {
      const q = m.q;
      const qv = (await ex("Represent this sentence for searching relevant passages: " + q, { pooling: "cls", normalize: true })).data;
      const pv = (await ex(q, { pooling: "cls", normalize: true })).data;
      const ts = names.map((n, i) => [dot(pv, TE, i), n]).sort((a, b) => b[0] - a[0]).slice(0, 6);
      const boost = new Float32Array(refs.length);
      for (const [s, n] of ts) {
        const wgt = Math.max(0, s - ts[0][0] + 0.08) / 0.08, list = topics[n] || [];
        list.forEach((r, ri) => {
          const [a, z] = r.split("-"), i = at[a], j = z ? at[z] : i;
          if (i == null) return;
          const val = wgt * (1 - 0.6 * ri / Math.max(1, list.length));
          for (let k = i; k <= Math.min(j ?? i, i + 6); k++) boost[k] = Math.max(boost[k], val * (k === i ? 1 : 0.85));
        });
      }
      const sc = new Float32Array(refs.length);
      for (let i = 0; i < refs.length; i++) sc[i] = dot(qv, E, i) + 0.12 * boost[i];
      const top = [];
      for (let i = 0; i < refs.length; i++) {
        if (top.length < 60 || sc[i] > top[top.length - 1][1]) {
          top.push([i, sc[i]]); top.sort((a, b) => b[1] - a[1]); if (top.length > 60) top.pop();
        }
      }
      self.postMessage({ type: "done", id: m.id, refs: top.map(x => refs[x[0]]), scores: top.map(x => x[1]), topics: ts.filter(x => x[0] >= ts[0][0] - 0.04).map(x => x[1]) });
    }
  } catch (err) {
    self.postMessage({ type: "error", id: m.id, msg: String((err && err.message) || err) });
  }
};
