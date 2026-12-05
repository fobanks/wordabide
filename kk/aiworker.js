// Runs the natural voice model off the main thread so the app stays responsive.
let tts = null, voices = null;
function b64(s) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s);
  const bin = atob(s), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return u;
}
self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === "init") {
      voices = m.voices;
      globalThis.KOKORO_VOICE_LOADER = async (name) => {
        if (!voices[name]) throw new Error("voice missing");
        return b64(voices[name]).buffer;
      };
      const e = m.eng || {};
      // Code loaded from saved storage has no real file location, so give it the original one.
      const blobUrl = (txt, real) => URL.createObjectURL(new Blob([real ? txt.split("import.meta.url").join(JSON.stringify(real)) : txt], { type: "text/javascript" }));
      const { KokoroTTS, tenv } = await import(e.kokoro ? blobUrl(e.kokoro, m.base + "kk/kokoro.web.js") : m.base + "kk/kokoro.web.js");
      tenv.allowRemoteModels = false; tenv.allowLocalModels = true;
      tenv.localModelPath = m.base + "kk/"; tenv.useBrowserCache = false;
      const w = tenv.backends.onnx.wasm;
      w.wasmPaths = e.mjs ? { mjs: blobUrl(e.mjs, m.base + "kk/ort/ort-wasm-simd-threaded.jsep.mjs") } : m.base + "kk/ort/"; w.numThreads = 1; w.wasmBinary = m.wasm;
      const model = m.model;
      tenv.useCustomCache = true;
      tenv.customCache = {
        async match(k) {
          k = String(k);
          if (k.endsWith("model_quantized.onnx")) return new Response(model);
          const json = { "config.json": e.cfg, "tokenizer.json": e.tok, "tokenizer_config.json": e.tokcfg }[k.split("/").pop()];
          if (json) return new Response(json, { headers: { "content-type": "application/json" } });
          return undefined;
        },
        async put() {}
      };
      tts = await KokoroTTS.from_pretrained("kokoro", { dtype: "q8", device: "wasm" });
      try { await tts.generate("Amen.", { voice: m.voice }); } catch (err) {}
      self.postMessage({ type: "ready" });
    } else if (m.type === "gen") {
      const a = await tts.generate(m.text, { voice: m.voice, speed: m.speed });
      const audio = a.audio;
      self.postMessage({ type: "audio", id: m.id, audio, sr: a.sampling_rate }, [audio.buffer]);
    }
  } catch (err) {
    self.postMessage({ type: "error", id: m.id, msg: String((err && err.message) || err) });
  }
};
