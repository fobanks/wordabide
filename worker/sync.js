// WordAbide accounts and sync (Cloudflare Worker with a D1 database bound as DB).
//
// Privacy: the server never sees passwords, recovery codes or anyone's data. The phone turns the password
// into an "auth" value (PBKDF2) and keeps the separate encryption key to itself; everything uploaded is
// encrypted on the phone first. The server stores a hash of the auth value and an encrypted blob.
const SITE = "https://fobanks.github.io";
const MAX_BLOB = 1900000; // D1 holds at most 2,000,000 bytes in one row
const SESSION_DAYS = 180;
const LOCK_AFTER = 10, LOCK_MIN = 15;

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE NOT NULL, salt TEXT NOT NULL,
     auth_hash TEXT NOT NULL, rec_hash TEXT NOT NULL, wrap_pwd TEXT NOT NULL, wrap_rec TEXT NOT NULL, kdf TEXT NOT NULL,
     ver INTEGER NOT NULL DEFAULT 0, blob TEXT, fails INTEGER NOT NULL DEFAULT 0, lock_until INTEGER NOT NULL DEFAULT 0,
     created INTEGER NOT NULL, updated INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id)`,
  `CREATE TABLE IF NOT EXISTS hits (k TEXT PRIMARY KEY, n INTEGER NOT NULL, exp INTEGER NOT NULL)`,
];

const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const sha = async (s) => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
const rand = (n) => hex(crypto.getRandomValues(new Uint8Array(n)));
// Compare secrets without leaking timing.
function same(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
const okName = (n) => typeof n === "string" && /^[a-z0-9._@+-]{3,64}$/.test(n);
const okHex = (s, len) => typeof s === "string" && /^[0-9a-f]+$/.test(s) && (!len || s.length === len);
const okB64 = (s, max) => typeof s === "string" && s.length <= max && /^[A-Za-z0-9+/=]+$/.test(s);

// Counts requests per network address (stored only as a hash) and says when a limit is passed.
async function over(db, ip, what, max, windowMs) {
  const now = Date.now(), bucket = Math.floor(now / windowMs);
  const r = await db.prepare("INSERT INTO hits (k, n, exp) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET n = n + 1 RETURNING n")
    .bind(what + ":" + ip + ":" + bucket, (bucket + 2) * windowMs).first();
  if (Math.random() < 0.02) {
    await db.prepare("DELETE FROM hits WHERE exp < ?").bind(now).run();
    await db.prepare("DELETE FROM sessions WHERE expires < ?").bind(now).run();
  }
  return r.n > max;
}
let ready = false;
async function setup(db) {
  if (ready) return;
  for (const q of SCHEMA) await db.prepare(q).run();
  ready = true;
}

async function newSession(db, userId) {
  const token = rand(32);
  await db.prepare("INSERT INTO sessions (token_hash, user_id, expires) VALUES (?, ?, ?)")
    .bind(await sha(token), userId, Date.now() + SESSION_DAYS * 864e5).run();
  return token;
}
async function bySession(db, token) {
  if (!okHex(token, 64)) return null;
  const s = await db.prepare("SELECT user_id, expires FROM sessions WHERE token_hash = ?").bind(await sha(token)).first();
  if (!s || s.expires < Date.now()) return null;
  return await db.prepare("SELECT * FROM users WHERE id = ?").bind(s.user_id).first();
}
// Checks a password (or recovery) value, with a lock after repeated wrong tries.
async function check(db, u, field, value) {
  if (u.lock_until > Date.now()) return "locked";
  const good = okHex(value, 64) && same(await sha(u.salt + value), u[field]);
  if (good) { if (u.fails) await db.prepare("UPDATE users SET fails = 0 WHERE id = ?").bind(u.id).run(); return "ok"; }
  const fails = u.fails + 1;
  await db.prepare("UPDATE users SET fails = ?, lock_until = ? WHERE id = ?")
    .bind(fails >= LOCK_AFTER ? 0 : fails, fails >= LOCK_AFTER ? Date.now() + LOCK_MIN * 6e4 : 0, u.id).run();
  return "bad";
}

export default {
  async fetch(req, env) {
    const cors = { "Access-Control-Allow-Origin": env.ALLOW_ORIGIN || SITE, "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin" };
    const out = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if ((req.headers.get("Origin") || "") !== (env.ALLOW_ORIGIN || SITE)) return out({ error: "not allowed" }, 403);
    if (req.method !== "POST") return out({ error: "not allowed" }, 405);
    let b;
    try { const t = await req.text(); if (t.length > MAX_BLOB + 4096) return out({ error: "too large" }, 413); b = JSON.parse(t); }
    catch (e) { return out({ error: "bad request" }, 400); }
    const db = env.DB;
    await setup(db);
    const path = new URL(req.url).pathname;
    const ip = (await sha("wa-ip:" + (req.headers.get("CF-Connecting-IP") || ""))).slice(0, 32);
    const slow = (m) => out({ error: m || "Too many requests. Please wait a few minutes and try again." }, 429);
    if (await over(db, ip, "all", 600, 600000)) return slow();
    if (path === "/signup" && await over(db, ip, "signup", 5, 3600000)) return slow("Too many new accounts from this network. Try again in an hour.");
    if (["/login", "/recover", "/password", "/newcode", "/delete"].includes(path) && await over(db, ip, "pw", 30, 900000)) return slow("Too many sign-in attempts from this network. Try again in 15 minutes.");
    const name = typeof b.name === "string" ? b.name.trim().toLowerCase() : "";
    const now = Date.now();

    if (path === "/signup") {
      if (!okName(name)) return out({ error: "Usernames are 3 to 64 letters, numbers or . _ - @ +" }, 400);
      if (!okHex(b.auth, 64) || !okHex(b.rec, 64) || !okB64(b.wrapPwd, 200) || !okB64(b.wrapRec, 200) || typeof b.kdf !== "string" || b.kdf.length > 40)
        return out({ error: "bad request" }, 400);
      const salt = rand(16);
      try {
        const r = await db.prepare("INSERT INTO users (name, salt, auth_hash, rec_hash, wrap_pwd, wrap_rec, kdf, created, updated) VALUES (?,?,?,?,?,?,?,?,?)")
          .bind(name, salt, await sha(salt + b.auth), await sha(salt + b.rec), b.wrapPwd, b.wrapRec, b.kdf, now, now).run();
        return out({ token: await newSession(db, r.meta.last_row_id), ver: 0 });
      } catch (e) { if (/UNIQUE/i.test(String(e && e.message))) return out({ error: "That username is taken" }, 409); throw e; }
    }

    if (path === "/login" || path === "/recover") {
      const u = okName(name) ? await db.prepare("SELECT * FROM users WHERE name = ?").bind(name).first() : null;
      if (!u) return out({ error: "Wrong username or password" }, 401);
      const r = await check(db, u, path === "/login" ? "auth_hash" : "rec_hash", path === "/login" ? b.auth : b.rec);
      if (r === "locked") return out({ error: `Too many wrong tries. Try again in ${LOCK_MIN} minutes.` }, 429);
      if (r !== "ok") return out({ error: path === "/login" ? "Wrong username or password" : "Wrong username or recovery code" }, 401);
      if (path === "/recover") {
        // Recovery: set a new password (and keep the recovery code), then sign in.
        if (!okHex(b.newAuth, 64) || !okB64(b.wrapPwd, 200)) return out({ wrapRec: u.wrap_rec, kdf: u.kdf });
        await db.prepare("UPDATE users SET auth_hash = ?, wrap_pwd = ?, updated = ? WHERE id = ?").bind(await sha(u.salt + b.newAuth), b.wrapPwd, now, u.id).run();
        await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(u.id).run();
      }
      return out({ token: await newSession(db, u.id), wrapPwd: path === "/login" ? u.wrap_pwd : b.wrapPwd, kdf: u.kdf, ver: u.ver, blob: u.blob });
    }

    const u = await bySession(db, b.token);
    if (!u) return out({ error: "Please sign in again" }, 401);

    if (path === "/pull") {
      const since = Number(b.since) || 0;
      return out(u.ver > since ? { ver: u.ver, blob: u.blob } : { ver: u.ver });
    }
    if (path === "/push") {
      if (!okB64(b.blob, MAX_BLOB)) return out({ error: "bad request" }, 400);
      const r = await db.prepare("UPDATE users SET blob = ?, ver = ver + 1, updated = ? WHERE id = ? AND ver = ?").bind(b.blob, now, u.id, Number(b.base) || 0).run();
      if (!r.meta.changes) return out({ error: "conflict", ver: u.ver }, 409);
      return out({ ver: (Number(b.base) || 0) + 1 });
    }
    if (path === "/password" || path === "/newcode" || path === "/delete") {
      const r = await check(db, u, "auth_hash", b.auth);
      if (r === "locked") return out({ error: `Too many wrong tries. Try again in ${LOCK_MIN} minutes.` }, 429);
      if (r !== "ok") return out({ error: "Wrong password" }, 401);
      if (path === "/delete") {
        await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(u.id).run();
        await db.prepare("DELETE FROM users WHERE id = ?").bind(u.id).run();
        return out({ deleted: true });
      }
      if (path === "/password") {
        if (!okHex(b.newAuth, 64) || !okB64(b.wrapPwd, 200)) return out({ error: "bad request" }, 400);
        await db.prepare("UPDATE users SET auth_hash = ?, wrap_pwd = ?, updated = ? WHERE id = ?").bind(await sha(u.salt + b.newAuth), b.wrapPwd, now, u.id).run();
        await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(u.id).run();
        return out({ token: await newSession(db, u.id) });
      }
      if (!okHex(b.rec, 64) || !okB64(b.wrapRec, 200)) return out({ error: "bad request" }, 400);
      await db.prepare("UPDATE users SET rec_hash = ?, wrap_rec = ?, updated = ? WHERE id = ?").bind(await sha(u.salt + b.rec), b.wrapRec, now, u.id).run();
      return out({ ok: true });
    }
    if (path === "/logout") {
      await db.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha(b.token)).run();
      return out({ ok: true });
    }
    return out({ error: "not found" }, 404);
  },
};
