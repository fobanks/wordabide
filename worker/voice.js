// WordAbide voice server (Cloudflare Worker).
// Lets anyone using WordAbide hear a few HD voices without a key of their own. Each King James verse is made
// once by Google or Microsoft, kept in storage, and played from there for everyone afterwards.
// It only ever speaks KJV verses and their references, looked up here by number: it never accepts text.
//
// Settings (Cloudflare dashboard):
//   DB           D1 database (the existing wordabide-sync one is fine): keeps the monthly count
//   CLIPS        R2 bucket, or KV namespace: keeps the recordings
//   GOOGLE_KEY   secret: a Google key for the Cloud Text-to-Speech API only
//   GOOGLE_LIMIT optional: characters a month (default 700000)
//   AZURE_KEY    secret, optional: key of a PAID (S0) Speech resource. Microsoft only lets paid-tier audio be shared with others.
//   AZURE_LIMIT  optional: characters a month. The Nigerian voices stay off until both are set.
//   AZURE_REGION optional (default uksouth)
const SITE = "https://fobanks.github.io";
const VOICES = {
  iapetus: { by: "g", id: "en-GB-Chirp3-HD-Iapetus", n: "Iapetus · British, male" },
  sulafat: { by: "g", id: "en-GB-Chirp3-HD-Sulafat", n: "Sulafat · British, female" },
  abeo: { by: "m", id: "en-NG-AbeoNeural", n: "Abeo · Nigerian, male" },
  ezinne: { by: "m", id: "en-NG-EzinneNeural", n: "Ezinne · Nigerian, female" },
};
const RATES = ["0.7", "0.85", "1", "1.15"];
const PATH = /^\/v1\/([a-z]+)\/([0-9.]+)\/(r?)(\d{1,2})\.(\d{1,3})\.(\d{1,3})(?:-(\d{1,3})\.(\d{1,3}))?\.mp3$/;
const BOOKS = ["Genesis","Exodus","Leviticus","Numbers","Deuteronomy","Joshua","Judges","Ruth","First Samuel","Second Samuel","First Kings","Second Kings","First Chronicles","Second Chronicles","Ezra","Nehemiah","Esther","Job","Psalm","Proverbs","Ecclesiastes","Song of Songs","Isaiah","Jeremiah","Lamentations","Ezekiel","Daniel","Hosea","Joel","Amos","Obadiah","Jonah","Micah","Nahum","Habakkuk","Zephaniah","Haggai","Zechariah","Malachi","Matthew","Mark","Luke","John","Acts","Romans","First Corinthians","Second Corinthians","Galatians","Ephesians","Philippians","Colossians","First Thessalonians","Second Thessalonians","First Timothy","Second Timothy","Titus","Philemon","Hebrews","James","First Peter","Second Peter","First John","Second John","Third John","Jude","Revelation"];
const TABLES = [
  "CREATE TABLE IF NOT EXISTS voice_use (k TEXT PRIMARY KEY, n INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS voice_hits (k TEXT PRIMARY KEY, n INTEGER NOT NULL, exp INTEGER NOT NULL)",
];
let ready = false;
const books = new Map();

const limitOf = (env, by) => { const v = by === "g" ? env.GOOGLE_LIMIT ?? 700000 : env.AZURE_LIMIT ?? 0, n = Math.floor(+v); return n > 0 ? n : 0; };
const keyOf = (env, by) => (by === "g" ? env.GOOGLE_KEY : env.AZURE_KEY) || "";
const on = (env, by) => !!(env.DB && env.CLIPS && keyOf(env, by) && limitOf(env, by));
const month = () => new Date(Date.now() - 8 * 3600000).toISOString().slice(0, 7); // Google's month turns over in Pacific time

// Storage: works with an R2 bucket or a KV namespace.
const isR2 = (s) => typeof s.head === "function";
async function load(s, k) { if (isR2(s)) { const o = await s.get(k); return o ? await o.arrayBuffer() : null; } return await s.get(k, "arrayBuffer"); }
async function save(s, k, u) { if (isR2(s)) await s.put(k, u, { httpMetadata: { contentType: "audio/mpeg" } }); else await s.put(k, u); }

async function book(env, b) {
  if (books.has(b)) return books.get(b);
  const r = await fetch((env.TEST_SITE || SITE + "/wordabide/") + "data/say/" + b + ".json", { cf: { cacheTtl: 86400, cacheEverything: true } });
  if (!r.ok) throw new Error("text unavailable");
  const j = await r.json(); if (books.size > 8) books.clear(); books.set(b, j); return j;
}
// The words to speak for a verse ("18.23.1") or a reference ("r18.23.1", "r41.15.8-15.10"); null if there is no such verse.
async function words(env, isRef, b, c, v, c2, v2) {
  if (b > 65) return null;
  const K = await book(env, b), has = (x, y) => x > 0 && y > 0 && K[x - 1] && typeof K[x - 1][y - 1] === "string";
  if (!has(c, v)) return null;
  if (!isRef) return c2 ? null : K[c - 1][v - 1];
  if (!c2) return `${BOOKS[b]} ${c}, verse ${v}.`;
  if (!has(c2, v2) || c2 < c || (c2 === c && v2 <= v)) return null;
  return c2 === c ? `${BOOKS[b]} ${c}, verses ${v} to ${v2}.` : `${BOOKS[b]} ${c}, verse ${v}, to chapter ${c2}, verse ${v2}.`;
}
const xml = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const inner = (t, rate) => `<prosody rate="${(+rate).toFixed(2)}">${xml(t)}</prosody>`;
const cost = (by, t, rate) => (by === "g" ? t.length : inner(t, rate).length);

class Busy extends Error {}
async function google(env, voice, rate, text) {
  const r = await fetch((env.TEST_GOOGLE || "https://texttospeech.googleapis.com") + "/v1/text:synthesize", { method: "POST", headers: { "Content-Type": "application/json", "X-Goog-Api-Key": env.GOOGLE_KEY },
    body: JSON.stringify({ input: { text }, voice: { languageCode: "en-GB", name: voice }, audioConfig: { audioEncoding: "MP3", speakingRate: +rate } }) });
  if (r.status === 429) throw new Busy();
  if (r.status === 400 && text.length > 120) { // a sentence too long for Google: make it in two halves
    const mid = text.length / 2, cut = [...text.matchAll(/[;:.?!,] /g)].map((m) => m.index + 1).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0];
    if (cut) { const a = await google(env, voice, rate, text.slice(0, cut).trim().replace(/[;:,]$/, ".")), b = await google(env, voice, rate, text.slice(cut).trim()), u = new Uint8Array(a.length + b.length); u.set(a); u.set(b, a.length); return u; }
  }
  if (!r.ok) throw new Error("google " + r.status);
  const s = atob((await r.json()).audioContent || ""), u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  if (!u.length) throw new Error("google empty");
  return u;
}
async function azure(env, voice, rate, text) {
  const reg = /^[a-z0-9]{3,30}$/.test(env.AZURE_REGION || "") ? env.AZURE_REGION : "uksouth";
  const r = await fetch((env.TEST_AZURE || `https://${reg}.tts.speech.microsoft.com`) + "/cognitiveservices/v1", { method: "POST", headers: { "Ocp-Apim-Subscription-Key": env.AZURE_KEY, "Content-Type": "application/ssml+xml", "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3", "User-Agent": "WordAbide" },
    body: `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="en-NG"><voice name="${voice}">${inner(text, rate)}</voice></speak>` });
  if (r.status === 429) throw new Busy();
  if (!r.ok) throw new Error("azure " + r.status);
  const u = new Uint8Array(await r.arrayBuffer()); if (!u.length) throw new Error("azure empty"); return u;
}

async function hash(s) { return [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32); }
async function tables(db) { if (!ready) { await db.batch(TABLES.map((t) => db.prepare(t))); ready = true; } }
async function over(db, k, max, ms) {
  const t = Date.now(), slot = Math.floor(t / ms);
  if (Math.random() < 0.02) await db.prepare("DELETE FROM voice_hits WHERE exp < ?").bind(t).run();
  const r = await db.prepare("INSERT INTO voice_hits (k, n, exp) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n").bind(k + ":" + slot, (slot + 2) * ms).first();
  return r.n > max;
}

export default {
  async fetch(req, env) {
    const site = env.TEST_ORIGIN || SITE;
    const cors = { "Access-Control-Allow-Origin": site, "Access-Control-Allow-Methods": "GET, OPTIONS", Vary: "Origin", "X-Content-Type-Options": "nosniff" };
    const say = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store", ...extra } });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.headers.get("Origin") !== site) return say({ error: "not allowed" }, 403);
    if (req.method !== "GET") return say({ error: "not allowed" }, 405);
    const u = new URL(req.url);
    if (u.pathname === "/ready") return say({ voices: Object.keys(VOICES).filter((k) => on(env, VOICES[k].by)).map((k) => [k, VOICES[k].n]) }, 200, { "Cache-Control": "max-age=300" });

    const m = u.pathname.match(PATH), voice = m && Object.hasOwn(VOICES, m[1]) ? VOICES[m[1]] : null;
    if (!voice || !RATES.includes(m[2]) || !on(env, voice.by)) return say({ error: "not found" }, 404);
    const [b, c, v] = [+m[4], +m[5], +m[6]], c2 = m[7] ? +m[7] : 0, v2 = m[8] ? +m[8] : 0;
    const name = `${m[1]}/${m[2]}/${m[3]}${b}.${c}.${v}${c2 ? `-${c2}.${v2}` : ""}.mp3`; // numbers normalised, so 018 and 18 can't be made twice
    const audio = (a, how) => new Response(a, { headers: { ...cors, "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=31536000, immutable", "X-Clip": how, "Access-Control-Expose-Headers": "X-Clip" } });
    try {
      const a = await load(env.CLIPS, name);
      if (a) return audio(a, "saved");
      if (u.searchParams.get("saved") === "1") return say({ error: "not made yet" }, 404);
      const text = await words(env, !!m[3], b, c, v, c2, v2);
      if (!text) return say({ error: "not found" }, 404);

      const db = env.DB; await tables(db);
      const ip = await hash("wa-voice:" + (req.headers.get("CF-Connecting-IP") || ""));
      if (await over(db, "new:" + ip, 300, 3600000)) return say({ error: "slow" }, 429);
      // Set the characters aside first, so many requests at once can't slip past the monthly limit.
      const n = cost(voice.by, text, m[2]), k = voice.by + ":" + month(), max = limitOf(env, voice.by);
      await db.prepare("INSERT INTO voice_use (k, n) VALUES (?, 0) ON CONFLICT(k) DO NOTHING").bind(k).run();
      const r = await db.prepare("UPDATE voice_use SET n = n + ?1 WHERE k = ?2 AND n + ?1 <= ?3 RETURNING n").bind(n, k, max).first();
      if (!r) return say({ error: "limit" }, 429);
      let clip;
      try { clip = await (voice.by === "g" ? google : azure)(env, voice.id, m[2], text); }
      catch (e) { await db.prepare("UPDATE voice_use SET n = MAX(0, n - ?) WHERE k = ?").bind(n, k).run(); if (!(e instanceof Busy)) console.error(e.message); return say({ error: e instanceof Busy ? "busy" : "unavailable" }, e instanceof Busy ? 429 : 502); }
      try { await save(env.CLIPS, name, clip); } catch (e) { console.error("save failed: " + e.message); }
      return audio(clip, "new");
    } catch (e) { console.error(e.message); return say({ error: "unavailable" }, 502); }
  },
};
