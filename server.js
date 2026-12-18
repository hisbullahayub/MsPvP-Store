/*
  MS PvP Store standalone backend (Node 18+, zero npm dependencies).
  Serves static files from ./dist (if built) and handles:
    POST /api/auth/request  { username }               -> sends 6-digit login code via Minecraft RCON
    POST /api/auth/verify   { username, code }         -> verifies code and returns session token
    POST /api/order         { token?, text?, order? }  -> forwards order & gift details to Discord webhook
*/

const http = require("http");
const net = require("net");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const CONFIG = {
  port: Number(process.env.PORT) || 3000,
  origin: (process.env.ALLOWED_ORIGIN || "").replace(/\/+$/, ""),
  rconHost: process.env.RCON_HOST || "127.0.0.1",
  rconPort: Number(process.env.RCON_PORT) || 25575,
  rconPass: process.env.RCON_PASSWORD || "",
  webhook: process.env.DISCORD_WEBHOOK || "",
  label: "MS PvP Store",
};

const NAME_OK = /^[A-Za-z0-9_]{3,16}$/;
const DIST_DIR = path.resolve(__dirname, "dist");
const codes = new Map();
const sessions = new Map();
const hits = new Map();

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};

function limited(key, max, windowMs) {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (arr.length >= max) {
    hits.set(key, arr);
    return true;
  }
  arr.push(now);
  hits.set(key, arr);
  return false;
}

function rcon(cmd) {
  return new Promise((resolve, reject) => {
    const socket = net.connect(CONFIG.rconPort, CONFIG.rconHost);
    let buf = Buffer.alloc(0);
    let authed = false;
    const timer = setTimeout(() => {
      socket.destroy();
      reject(new Error("rcon timeout"));
    }, 5000);

    const pkt = (id, type, body) => {
      const b = Buffer.from(body, "utf8");
      const p = Buffer.alloc(14 + b.length);
      p.writeInt32LE(10 + b.length, 0);
      p.writeInt32LE(id, 4);
      p.writeInt32LE(type, 8);
      b.copy(p, 12);
      return p;
    };

    socket.on("connect", () => socket.write(pkt(1, 3, CONFIG.rconPass)));
    socket.on("data", (d) => {
      buf = Buffer.concat([buf, d]);
      while (buf.length >= 4) {
        const len = buf.readInt32LE(0);
        if (buf.length < 4 + len) break;
        const id = buf.readInt32LE(4);
        const body = buf.toString("utf8", 12, 4 + len - 2);
        buf = buf.subarray(4 + len);
        if (!authed) {
          if (id === -1) {
            clearTimeout(timer);
            socket.destroy();
            return reject(new Error("rcon auth failed"));
          }
          authed = true;
          socket.write(pkt(2, 2, cmd));
        } else {
          clearTimeout(timer);
          socket.end();
          return resolve(body);
        }
      }
    });
    socket.on("error", (e) => {
      clearTimeout(timer);
      reject(e);
    });
  });
}

async function sendCodeInGame(user, code) {
  const msg = [
    { text: "[MS PvP Store] ", color: "aqua", bold: true },
    { text: "Your login code is ", color: "gray" },
    { text: code, color: "green", bold: true, clickEvent: { action: "copy_to_clipboard", value: code } },
    { text: ". Expires in 5 minutes. Do not share it.", color: "gray" },
  ];
  const out = await rcon(`tellraw ${user} ${JSON.stringify(msg)}`);
  return !/no player was found/i.test(out);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => {
      data += c;
      if (data.length > 20000) {
        reject(new Error("too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(data || "{}"));
      } catch (e) {
        reject(e);
      }
    });
  });
}

function corsHeaders(req) {
  const reqOrigin = req.headers.origin;
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  };
  if (CONFIG.origin && reqOrigin === CONFIG.origin) {
    headers["Access-Control-Allow-Origin"] = CONFIG.origin;
    headers["Vary"] = "Origin";
  }
  return headers;
}

function send(req, res, status, obj) {
  res.writeHead(status, corsHeaders(req));
  res.end(JSON.stringify(obj));
}

function serveStatic(req, res) {
  if (!fs.existsSync(DIST_DIR)) {
    res.writeHead(200, { "Content-Type": "text/plain" });
    return res.end("MS PvP Store API is running. Build the frontend with 'npm run build' to serve the storefront here.");
  }
  const urlPath = (req.url || "/").split("?")[0];
  let filePath = path.resolve(DIST_DIR, urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, ""));
  if (!filePath.startsWith(DIST_DIR + path.sep) && filePath !== path.join(DIST_DIR, "index.html")) {
    res.writeHead(403);
    return res.end("Forbidden");
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, "index.html");
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
}

http
  .createServer(async (req, res) => {
    if (req.method === "OPTIONS") return send(req, res, 204, {});

    if (req.method === "GET" && !req.url.startsWith("/api/")) {
      return serveStatic(req, res);
    }

    if (req.method !== "POST") return send(req, res, 404, { error: "Not found" });

    const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket.remoteAddress || "unknown";
    let body;
    try {
      body = await readJson(req);
    } catch {
      return send(req, res, 400, { error: "Bad request" });
    }

    try {
      if (req.url === "/api/auth/request") {
        const user = String(body.username || "").trim();
        if (!NAME_OK.test(user)) return send(req, res, 400, { error: "Enter a valid Minecraft username." });
        if (limited("ip:" + ip, 10, 600000) || limited("u:" + user.toLowerCase(), 1, 30000)) {
          return send(req, res, 429, { error: "Too many requests. Wait 30 seconds and try again." });
        }
        const code = String(crypto.randomInt(100000, 1000000));
        if (!CONFIG.rconPass) {
          codes.set(user.toLowerCase(), { code, exp: Date.now() + 300000, tries: 0 });
          return send(req, res, 200, { ok: true, mode: "demo", demoCode: code });
        }
        let online;
        try {
          online = await sendCodeInGame(user, code);
        } catch (e) {
          console.error(e.message);
          return send(req, res, 502, { error: "Could not reach the game server. Try again soon." });
        }
        if (!online) return send(req, res, 404, { error: `${user} is not online. Join the server first, then request a code.` });
        codes.set(user.toLowerCase(), { code, exp: Date.now() + 300000, tries: 0 });
        return send(req, res, 200, { ok: true, mode: "rcon" });
      }

      if (req.url === "/api/auth/verify") {
        const key = String(body.username || "").trim().toLowerCase();
        const entry = codes.get(key);
        if (!entry || entry.exp < Date.now()) return send(req, res, 400, { error: "That code expired. Request a new one." });
        if (++entry.tries > 5) {
          codes.delete(key);
          return send(req, res, 429, { error: "Too many wrong tries. Request a new code." });
        }
        const given = Buffer.from(String(body.code || "").padEnd(6));
        const real = Buffer.from(entry.code);
        if (given.length !== real.length || !crypto.timingSafeEqual(given, real)) {
          return send(req, res, 400, { error: "That code is wrong. Check your chat and try again." });
        }
        codes.delete(key);
        const token = crypto.randomBytes(24).toString("hex");
        sessions.set(token, { user: String(body.username).trim(), exp: Date.now() + 7 * 86400000 });
        return send(req, res, 200, { token, user: String(body.username).trim() });
      }

      if (req.url === "/api/order") {
        const authHeader = String(req.headers.authorization || "");
        const bearerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
        const token = bearerToken || String(body.token || "");
        const sess = sessions.get(token);
        if (!sess || sess.exp < Date.now()) return send(req, res, 401, { error: "Session expired. Sign in again." });
        if (limited("order:" + sess.user.toLowerCase(), 5, 600000)) {
          return send(req, res, 429, { error: "Too many orders. Wait a few minutes." });
        }
        const text = String(body.text || "").slice(0, 1800).replace(/```/g, "'''");
        if (!CONFIG.webhook) {
          return send(req, res, 200, { ok: true, mode: "local" });
        }
        const r = await fetch(CONFIG.webhook, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: "```\n" + text + "\n```\nSession user: " + sess.user }),
        });
        return r.ok ? send(req, res, 200, { ok: true, mode: "discord" }) : send(req, res, 502, { error: "Could not reach Discord." });
      }

      send(req, res, 404, { error: "Not found" });
    } catch (e) {
      console.error(e);
      send(req, res, 500, { error: "Server error." });
    }
  })
  .listen(CONFIG.port, () => console.log(`${CONFIG.label} running on :${CONFIG.port}`));

setInterval(() => {
  const now = Date.now();
  for (const [k, v] of codes) if (v.exp < now) codes.delete(k);
  for (const [k, v] of sessions) if (v.exp < now) sessions.delete(k);
}, 600000);
