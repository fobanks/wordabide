// WordAbide key keeper (Cloudflare Worker).
// Holds the API.Bible key as a secret (API_BIBLE_KEY) so friends' copies of WordAbide can read
// The Message, Amplified and NKJV without ever seeing the key. Only answers WordAbide's own site,
// and only the few API.Bible addresses WordAbide uses.
const SITE = "https://fobanks.github.io";
const ALLOWED = /^\/v1\/bibles(\/[A-Za-z0-9-]+(\/chapters\/[A-Za-z0-9]+\.[0-9]+)?)?$/;

export default {
  async fetch(req, env) {
    const origin = req.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": SITE,
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin",
    };
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (origin !== SITE) return new Response("Not allowed", { status: 403, headers: cors });
    if (req.method !== "GET") return new Response("Not allowed", { status: 405, headers: cors });
    const u = new URL(req.url);
    if (!ALLOWED.test(u.pathname)) return new Response("Not found", { status: 404, headers: cors });
    if (!env.API_BIBLE_KEY) return new Response("Key not set", { status: 500, headers: cors });
    const r = await fetch("https://rest.api.bible" + u.pathname + u.search, {
      headers: { "api-key": env.API_BIBLE_KEY },
    });
    return new Response(r.body, {
      status: r.status,
      headers: { ...cors, "Content-Type": r.headers.get("Content-Type") || "application/json", "Cache-Control": "no-store" },
    });
  },
};
