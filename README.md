# WordAbide

A personal, non-commercial Scripture meditation web app: read, search, browse by topic, build playlists, and listen with verse-by-verse repeat.

- Berean Standard Bible (public domain) and World English Bible British Edition (public domain), from eBible.org.
- The Message, Amplified Bible and NKJV are loaded at runtime from [API.Bible](https://api.bible) with the user's own key (stored only on their device). No licensed text is stored in this repository.
- Topics and cross-references: [OpenBible.info](https://www.openbible.info), CC BY.
- Natural voices: Kokoro-82M (Apache 2.0) via kokoro-js and ONNX Runtime Web, running on the device.
- Verse finder for "My audio Bible": Whisper tiny.en (MIT, OpenAI; ONNX export by onnx-community) via Transformers.js (Apache 2.0), running on the device. The user's own recordings stay on their phone and are never uploaded.
- Meaning search: BGE-small-en-v1.5 (MIT, BAAI; ONNX export by Xenova) via Transformers.js, running on the device. Verse meanings were computed from the World English Bible (public domain).
