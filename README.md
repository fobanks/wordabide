# WordAbide

A personal, non-commercial Scripture meditation web app: read, search, browse by topic, build playlists, and listen with verse-by-verse repeat.

- Berean Standard Bible (public domain) and World English Bible British Edition (public domain), from eBible.org.
- The Message, Amplified Bible and NKJV are loaded at runtime from [API.Bible](https://api.bible) with the user's own key (stored only on their device). No licensed text is stored in this repository.
- Topics and cross-references: [OpenBible.info](https://www.openbible.info), CC BY.
- Natural voices: Kokoro-82M (Apache 2.0) via kokoro-js and ONNX Runtime Web, running on the device.
- Meaning search: BGE-small-en-v1.5 (MIT, BAAI; ONNX export by Xenova) via Transformers.js, running on the device. Verse meanings were computed from the World English Bible (public domain).
- Optional Google HD voices (Chirp 3 HD) use the reader's own Google Cloud API key, stored only on their phone; KJV text only.
- worker/bible-proxy.js is the Cloudflare Worker that holds the API.Bible key as a secret, so shared copies of WordAbide can read The Message, Amplified and NKJV without a key of their own.
