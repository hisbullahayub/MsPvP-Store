import express, { type Request, type Response } from "express";
import net from "node:net";
import crypto from "node:crypto";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import JSZip from "jszip";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname);

const CONFIG = {
  port: Number(process.env.PORT) || 3000,
  origin: (process.env.ALLOWED_ORIGIN || "").replace(/\/+$/, ""),
  rconHost: process.env.RCON_HOST || "127.0.0.1",
  rconPort: Number(process.env.RCON_PORT) || 25575,
  rconPass: process.env.RCON_PASSWORD || "",
  webhook: process.env.DISCORD_WEBHOOK || "",
};

const NAME_OK = /^[A-Za-z0-9_]{3,16}$/;
const codes = new Map<string, { code: string; exp: number; tries: number }>();
const sessions = new Map<string, { user: string; exp: number }>();
const hits = new Map<string, number[]>();

function limited(key: string, max: number, windowMs: number): boolean {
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

function sendRcon(cmd: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const socket = net.connect(CONFIG.rconPort, CONFIG.rconHost);
    let buf = Buffer.alloc(0);
    let authed = false;
    const timer = setTimeout(() => {
      socket.destroy();
      reject(new Error("rcon timeout"));
    }, 5000);

    const pkt = (id: number, type: number, body: string) => {
      const b = Buffer.from(body, "utf8");
      const p = Buffer.alloc(14 + b.length);
      p.writeInt32LE(10 + b.length, 0);
      p.writeInt32LE(id, 4);
      p.writeInt32LE(type, 8);
      b.copy(p, 12);
      return p;
    };

    socket.on("connect", () => socket.write(pkt(1, 3, CONFIG.rconPass)));
    socket.on("data", (d: Buffer) => {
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
    socket.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

async function sendCodeInGame(user: string, code: string): Promise<boolean> {
  const msg = [
    { text: "[MsPvP Store] ", color: "aqua", bold: true },
    { text: "Your login code is ", color: "gray" },
    { text: code, color: "green", bold: true, clickEvent: { action: "copy_to_clipboard", value: code } },
    { text: ". Expires in 5 minutes. Do not share it.", color: "gray" },
  ];
  const out = await sendRcon(`tellraw ${user} ${JSON.stringify(msg)}`);
  return !/no player was found/i.test(out);
}

function getBearerToken(req: Request): string {
  const header = String(req.headers.authorization || "");
  if (header.startsWith("Bearer ")) return header.slice(7).trim();
  const bodyToken = req.body && typeof req.body.token === "string" ? req.body.token : "";
  return bodyToken.trim();
}

function addDirectoryToZip(zip: JSZip, absDir: string, zipPrefix: string, excludeNames: Set<string>): void {
  const resolved = path.resolve(absDir);
  if (!resolved.startsWith(ROOT_DIR + path.sep) && resolved !== ROOT_DIR) return;
  if (!fs.existsSync(resolved)) return;

  const entries = fs.readdirSync(resolved, { withFileTypes: true });
  for (const entry of entries) {
    if (excludeNames.has(entry.name)) continue;
    const childAbs = path.resolve(resolved, entry.name);
    if (!childAbs.startsWith(ROOT_DIR + path.sep)) continue;
    const childZipPath = zipPrefix ? `${zipPrefix}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      addDirectoryToZip(zip, childAbs, childZipPath, excludeNames);
    } else if (entry.isFile()) {
      zip.file(childZipPath, fs.readFileSync(childAbs));
    }
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "32kb" }));

  app.use((req: Request, res: Response, next) => {
    const reqOrigin = req.headers.origin;
    if (CONFIG.origin && reqOrigin === CONFIG.origin) {
      res.setHeader("Access-Control-Allow-Origin", CONFIG.origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    }
    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }
    next();
  });

  app.post("/api/auth/request", async (req: Request, res: Response) => {
    const user = String(req.body?.username || "").trim();
    if (!NAME_OK.test(user)) {
      res.status(400).json({ error: "Enter a valid Minecraft username (3 to 16 letters, numbers, or underscores)." });
      return;
    }
    const ip = req.ip || "unknown";
    if (limited(`ip:${ip}`, 12, 600000) || limited(`u:${user.toLowerCase()}`, 1, 25000)) {
      res.status(429).json({ error: "Wait about 25 seconds before asking for another code." });
      return;
    }

    const code = String(crypto.randomInt(100000, 1000000));
    if (!CONFIG.rconPass) {
      codes.set(user.toLowerCase(), { code, exp: Date.now() + 300000, tries: 0 });
      res.json({ ok: true, mode: "demo", demoCode: code });
      return;
    }

    try {
      const online = await sendCodeInGame(user, code);
      if (!online) {
        res.status(404).json({ error: `${user} is not online right now. Join the server first, then grab a code.` });
        return;
      }
      codes.set(user.toLowerCase(), { code, exp: Date.now() + 300000, tries: 0 });
      res.json({ ok: true, mode: "rcon" });
    } catch (err) {
      console.error("RCON error:", err instanceof Error ? err.message : err);
      res.status(502).json({ error: "Could not reach the Minecraft server. Try again in a moment." });
    }
  });

  app.post("/api/auth/verify", (req: Request, res: Response) => {
    const rawUser = String(req.body?.username || "").trim();
    const key = rawUser.toLowerCase();
    const entry = codes.get(key);
    if (!entry || entry.exp < Date.now()) {
      res.status(400).json({ error: "That code expired. Ask for a fresh one." });
      return;
    }
    if (++entry.tries > 5) {
      codes.delete(key);
      res.status(429).json({ error: "Too many wrong attempts. Request a new code." });
      return;
    }
    const given = Buffer.from(String(req.body?.code || "").trim().padEnd(6));
    const real = Buffer.from(entry.code);
    if (given.length !== real.length || !crypto.timingSafeEqual(given, real)) {
      res.status(400).json({ error: "That code does not match. Double-check your chat and try again." });
      return;
    }

    codes.delete(key);
    const token = crypto.randomBytes(24).toString("hex");
    sessions.set(token, { user: rawUser, exp: Date.now() + 7 * 86400000 });
    res.json({ token, user: rawUser });
  });

  app.get("/api/auth/session", (req: Request, res: Response) => {
    const token = getBearerToken(req);
    const sess = token ? sessions.get(token) : undefined;
    if (!sess || sess.exp < Date.now()) {
      res.status(401).json({ error: "Not signed in." });
      return;
    }
    res.json({ user: sess.user });
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    const token = getBearerToken(req);
    if (token) sessions.delete(token);
    res.json({ ok: true });
  });

  app.post("/api/order", async (req: Request, res: Response) => {
    const token = getBearerToken(req);
    const sess = token ? sessions.get(token) : undefined;
    if (!sess || sess.exp < Date.now()) {
      res.status(401).json({ error: "Your sign-in timed out. Sign in again to place your order." });
      return;
    }
    if (limited(`order:${sess.user.toLowerCase()}`, 6, 600000)) {
      res.status(429).json({ error: "You placed several orders already. Wait a few minutes before sending another." });
      return;
    }

    const text = String(req.body?.text || "").slice(0, 1800).replace(/```/g, "'''");
    if (!text.trim()) {
      res.status(400).json({ error: "Order details are missing." });
      return;
    }

    if (!CONFIG.webhook) {
      res.json({ ok: true, mode: "local" });
      return;
    }

    try {
      const discordRes = await fetch(CONFIG.webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: "```\n" + text + "\n```\nVerified account: " + sess.user,
        }),
      });
      if (!discordRes.ok) {
        res.status(502).json({ error: "Could not send the order to Discord right now." });
        return;
      }
      res.json({ ok: true, mode: "discord" });
    } catch (err) {
      console.error("Discord webhook error:", err instanceof Error ? err.message : err);
      res.status(502).json({ error: "Could not reach Discord right now." });
    }
  });

  app.get("/api/export-zip", async (_req: Request, res: Response) => {
    try {
      const distPath = path.resolve(ROOT_DIR, "dist");
      if (!fs.existsSync(distPath)) {
        const { build } = await import("vite");
        await build({ root: ROOT_DIR, logLevel: "silent" });
      }

      const zip = new JSZip();
      const prefix = "mspvp-store";

      const excludedUploads = new Set([
        "server_7d3bd458.js",
        "ecosystem.config_932e9996.js",
        "index_8841995e.html",
        "image_97a6b451.png",
        ".DS_Store",
      ]);

      // 1. Root readme.txt
      const readmeAbs = path.resolve(ROOT_DIR, "deploy/readme.txt");
      if (readmeAbs.startsWith(ROOT_DIR + path.sep) && fs.existsSync(readmeAbs)) {
        zip.file(`${prefix}/readme.txt`, fs.readFileSync(readmeAbs));
      }

      // 2. InfinityFree ready-to-upload htdocs folder
      if (fs.existsSync(distPath)) {
        addDirectoryToZip(zip, distPath, `${prefix}/infinityfree-htdocs`, excludedUploads);
      }

      // 3. VPS zero-dependency Node backend
      const backendFiles: Array<{ src: string; dest: string }> = [
        { src: "deploy/server.js", dest: `${prefix}/backend-vps/server.js` },
        { src: "deploy/ecosystem.config.js", dest: `${prefix}/backend-vps/ecosystem.config.js` },
      ];
      for (const item of backendFiles) {
        const abs = path.resolve(ROOT_DIR, item.src);
        if (abs.startsWith(ROOT_DIR + path.sep) && fs.existsSync(abs) && fs.statSync(abs).isFile()) {
          zip.file(item.dest, fs.readFileSync(abs));
        }
      }

      // 4. Full editable source code
      const sourceTopFiles = [
        "index.html",
        "package.json",
        "tsconfig.json",
        "vite.config.ts",
        ".env.example",
        "metadata.json",
        "server.ts",
      ];
      for (const fileName of sourceTopFiles) {
        const abs = path.resolve(ROOT_DIR, fileName);
        if (abs.startsWith(ROOT_DIR + path.sep) && fs.existsSync(abs) && fs.statSync(abs).isFile()) {
          zip.file(`${prefix}/source/${fileName}`, fs.readFileSync(abs));
        }
      }
      addDirectoryToZip(zip, path.resolve(ROOT_DIR, "src"), `${prefix}/source/src`, new Set([".DS_Store"]));
      addDirectoryToZip(zip, path.resolve(ROOT_DIR, "public"), `${prefix}/source/public`, excludedUploads);

      const archive = await zip.generateAsync({
        type: "nodebuffer",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
        platform: "UNIX",
      });

      res.status(200);
      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Content-Disposition", 'attachment; filename="mspvp-store-full.zip"');
      res.setHeader("Content-Length", String(archive.length));
      res.setHeader("Cache-Control", "no-store");
      res.end(archive);
    } catch (err) {
      console.error("ZIP export error:", err);
      res.status(500).json({ error: "Could not build the ZIP file right now." });
    }
  });

  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(CONFIG.port, "0.0.0.0", () => {
    console.log(`MsPvP Store running on http://0.0.0.0:${CONFIG.port}`);
  });
}

setInterval(() => {
  const now = Date.now();
  for (const [k, v] of codes) if (v.exp < now) codes.delete(k);
  for (const [k, v] of sessions) if (v.exp < now) sessions.delete(k);
}, 600000);

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
