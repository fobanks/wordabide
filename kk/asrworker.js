// Listens to a chapter of the user's own recording and writes down what is said, with times,
// so WordAbide can find where each verse starts. Runs on the phone only.
let asr = null;
self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === "init") {
      const e2 = m.eng || {};
      // Code loaded from saved storage has no real file location, so give it the original one.
      const blobUrl = (txt, real) => URL.createObjectURL(new Blob([txt.split("import.meta.url").join(JSON.stringify(real))], { type: "text/javascript" }));
      const { pipeline, env } = await import(e2.tf ? blobUrl(e2.tf, m.base + "kk/transformers.min.js") : m.base + "kk/transformers.min.js");
      env.allowRemoteModels = false; env.allowLocalModels = true;
      env.localModelPath = m.base + "kk/"; env.useBrowserCache = false;
      const w = env.backends.onnx.wasm;
      w.wasmPaths = { mjs: e2.mjs ? blobUrl(e2.mjs, m.base + "kk/ort/ort-wasm-simd-threaded.jsep.mjs") : m.base + "kk/ort/ort-wasm-simd-threaded.jsep.mjs" }; w.numThreads = 1; w.wasmBinary = m.wasm;
      const f = m.files;
      env.useCustomCache = true;
      env.customCache = {
        async match(k) {
          const n = String(k).split("/").pop();
          if (f[n]) return new Response(f[n], { headers: { "content-type": n.endsWith(".json") ? "application/json" : "application/octet-stream" } });
          return undefined;
        },
        async put() {}
      };
      asr = await pipeline("automatic-speech-recognition", "asr", { dtype: { encoder_model: "fp32", decoder_model_merged: "q8" }, device: "wasm" });
      self.postMessage({ type: "ready" });
    } else if (m.type === "run") {
      const out = await asr(m.pcm, { return_timestamps: "word", no_repeat_ngram_size: 6 });
      self.postMessage({ type: "done", id: m.id, chunks: out.chunks || [{ text: out.text, timestamp: [0, m.pcm.length / 16000] }] });
    }
  } catch (err) {
    self.postMessage({ type: "error", id: m.id, msg: String((err && err.message) || err) });
  }
};
