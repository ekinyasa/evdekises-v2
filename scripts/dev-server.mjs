#!/usr/bin/env node
/**
 * Evdeki Ses — Unified Local Development Server (Single Origin: Port 3000)
 *
 * Serves:
 *   - Static landing page from `evdekises-antigrv-landing` (/, /styles.css, /main.js, /legal/*, /assets/*)
 *   - Real Cognilink Cloudflare Pages Functions (/api/checkout/*, /api/webhooks/stripe, /api/admin/*)
 *   - Real persistent local D1 SQLite database (.wrangler/state/v3/d1/evdeki-ses-local.sqlite)
 *
 * Zero external dependencies. Preserves relative `/api/*` URLs with no production URL workarounds.
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const LANDING_DIR = path.resolve(process.env.LANDING_DIR || path.join(__dirname, ".."));
const COGNILINK_DIR = path.resolve(
  process.env.COGNILINK_DIR || "/Users/ekinyasa/Documents/Coding/projects/cognilink-nilufer-production"
);
const PORT = Number(process.env.PORT || 3000);
const ALLOW_LAN = process.argv.includes("--lan") || process.env.ALLOW_LAN === "true";
const HOST = process.env.HOST || (ALLOW_LAN ? "0.0.0.0" : "127.0.0.1");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".txt": "text/plain; charset=utf-8",
};

function parseWranglerVars(tomlPath) {
  const vars = {};
  if (!fs.existsSync(tomlPath)) return vars;
  const content = fs.readFileSync(tomlPath, "utf8");
  let inVars = false;
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    if (line.startsWith("[")) {
      inVars = line === "[vars]";
      continue;
    }
    if (!inVars) continue;
    const match = line.match(/^([A-Z0-9_]+)\s*=\s*"([^"]*)"/i);
    if (match) {
      vars[match[1]] = match[2];
    }
  }
  return vars;
}

function parseDotEnvFile(envPath) {
  const vars = {};
  if (!fs.existsSync(envPath)) return vars;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    vars[key] = val;
  }
  return vars;
}

function createLocalD1(sqlitePath, sqlFiles) {
  fs.mkdirSync(path.dirname(sqlitePath), { recursive: true });
  const sqlite = new DatabaseSync(sqlitePath);
  sqlite.exec("PRAGMA journal_mode = WAL;");
  sqlite.exec("PRAGMA foreign_keys = ON;");

  for (const file of sqlFiles) {
    if (fs.existsSync(file)) {
      const sql = fs.readFileSync(file, "utf8");
      for (const stmt of sql.split(";").map(s => s.trim()).filter(Boolean)) {
        try {
          sqlite.exec(stmt + ";");
        } catch (err) {
          if (!/duplicate column name/i.test(String(err?.message || err))) {
            throw err;
          }
        }
      }
    }
  }

  const tables = sqlite
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
    .all()
    .map(r => r.name);

  const db = {
    prepare(sql) {
      const stmt = sqlite.prepare(sql);
      let boundArgs = [];
      const api = {
        bind(...args) {
          boundArgs = args.map(v => (v === undefined ? null : v));
          return api;
        },
        async first(colName) {
          const row = stmt.get(...boundArgs);
          if (row === undefined) return null;
          return colName ? row[colName] : row;
        },
        async all() {
          const results = stmt.all(...boundArgs);
          return { results, success: true };
        },
        async run() {
          const info = stmt.run(...boundArgs);
          return {
            success: true,
            meta: {
              changes: Number(info.changes || 0),
              last_row_id: Number(info.lastInsertRowid || 0),
            },
          };
        },
      };
      return api;
    },
    async exec(sql) {
      sqlite.exec(sql);
      return { count: 1 };
    },
    async batch(statements) {
      const out = [];
      for (const s of statements) {
        out.push(await s.run());
      }
      return out;
    },
  };

  return { db, tables, sqlitePath };
}

function createLocalKvStore() {
  const store = new Map();
  return {
    async get(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async put(key, val) {
      store.set(key, String(val));
    },
    async delete(key) {
      store.delete(key);
    },
    async list({ prefix = "" } = {}) {
      const keys = [];
      for (const k of store.keys()) {
        if (!prefix || k.startsWith(prefix)) keys.push({ name: k });
      }
      return { keys, list_complete: true };
    },
  };
}

function buildLocalEnv(db, appConfigKv) {
  const wranglerVars = parseWranglerVars(path.join(COGNILINK_DIR, "wrangler.toml"));
  const devVarsFile = process.env.DEV_VARS_FILE
    ? path.resolve(COGNILINK_DIR, process.env.DEV_VARS_FILE)
    : path.join(COGNILINK_DIR, ".dev.vars");
  const devVars = parseDotEnvFile(devVarsFile);

  // Allow explicit shell env overrides for known keys without leaking unrelated host env
  const allowedOverrideKeys = [
    "STRIPE_MODE",
    "STRIPE_PUBLISHABLE_KEY",
    "STRIPE_SECRET_KEY",
    "STRIPE_WEBHOOK_SECRET",
    "STRIPE_PRODUCT_ID",
    "STRIPE_PRICE_FULL",
    "STRIPE_PRICE_INSTALLMENT",
    "KARTRA_FORM_URL",
    "KARTRA_FORM_ID",
    "KARTRA_NAKED_FORM_VERIFIED",
    "KARTRA_FIELD_MAP_JSON",
    "ADMIN_TOKEN",
    "ROOT_DOMAIN",
    "PUBLIC_CHECKOUT_ENABLED",
  ];
  const shellOverrides = {};
  for (const k of allowedOverrideKeys) {
    if (process.env[k] !== undefined) {
      shellOverrides[k] = process.env[k];
    }
  }

  return {
    ...wranglerVars,
    ...devVars,
    ...shellOverrides,
    ENV_NAME: "local-dev",
    DB: db,
    APP_CONFIG: appConfigKv,
  };
}

// Explicit mapping of Cognilink Pages Function API routes
const API_ROUTES = new Map([
  ["/api/checkout/config", path.join(COGNILINK_DIR, "functions/api/checkout/config.js")],
  ["/api/checkout/create-session", path.join(COGNILINK_DIR, "functions/api/checkout/create-session.js")],
  ["/api/checkout/status", path.join(COGNILINK_DIR, "functions/api/checkout/status.js")],
  ["/api/webhooks/stripe", path.join(COGNILINK_DIR, "functions/api/webhooks/stripe.js")],
  ["/api/admin/payments", path.join(COGNILINK_DIR, "functions/api/admin/payments.js")],
  ["/api/admin/payments/retry-kartra", path.join(COGNILINK_DIR, "functions/api/admin/payments/retry-kartra.js")],
  ["/api/admin/payments/checkout-gate", path.join(COGNILINK_DIR, "functions/api/admin/payments/checkout-gate.js")],
  ["/api/admin/health", path.join(COGNILINK_DIR, "functions/api/admin/health.js")],
]);

const moduleCache = new Map();

async function loadFunctionModule(filePath) {
  if (!moduleCache.has(filePath)) {
    const mod = await import(pathToFileURL(filePath).href);
    moduleCache.set(filePath, mod);
  }
  return moduleCache.get(filePath);
}

function readNodeRequestBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", chunk => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

async function handleApiRequest(req, res, pathname, env) {
  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const modulePath = API_ROUTES.get(normalizedPath);

  if (!modulePath || !fs.existsSync(modulePath)) {
    res.writeHead(404, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify({ ok: false, error: `API route not found: ${normalizedPath}` }));
    return;
  }

  try {
    const mod = await loadFunctionModule(modulePath);
    const method = (req.method || "GET").toUpperCase();
    const handlerName =
      method === "GET" ? "onRequestGet"
      : method === "POST" ? "onRequestPost"
      : method === "OPTIONS" ? "onRequestOptions"
      : method === "PUT" ? "onRequestPut"
      : method === "DELETE" ? "onRequestDelete"
      : null;

    const handler = (handlerName && mod[handlerName]) || mod.onRequest;
    if (typeof handler !== "function") {
      res.writeHead(405, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify({ ok: false, error: `Method ${method} not allowed` }));
      return;
    }

    const hostHeader = req.headers.host || `localhost:${PORT}`;
    const fullUrl = `http://${hostHeader}${req.url}`;
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (v === undefined) continue;
      if (Array.isArray(v)) {
        v.forEach(item => headers.append(k, item));
      } else {
        headers.set(k, v);
      }
    }

    const hasBody = method !== "GET" && method !== "HEAD" && method !== "OPTIONS";
    const rawBody = hasBody ? await readNodeRequestBody(req) : undefined;

    const webRequest = new Request(fullUrl, {
      method,
      headers,
      body: hasBody ? rawBody : undefined,
    });

    const context = {
      request: webRequest,
      env,
      params: {},
      waitUntil(promise) {
        Promise.resolve(promise).catch(err => {
          console.error("[dev-server] waitUntil error:", err?.message || err);
        });
      },
      next() {
        return new Response("Not Found", { status: 404 });
      },
    };

    const webResponse = await handler(context);
    const respHeaders = {};
    webResponse.headers.forEach((val, key) => {
      respHeaders[key] = val;
    });

    const buf = Buffer.from(await webResponse.arrayBuffer());
    res.writeHead(webResponse.status, respHeaders);
    res.end(buf);
  } catch (err) {
    console.error(`[dev-server] API error on ${normalizedPath}:`, err?.stack || err);
    res.writeHead(500, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    });
    res.end(JSON.stringify({ ok: false, error: "Local Pages Function execution error." }));
  }
}

function serveStaticFile(req, res, pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Bad Request");
    return;
  }

  let relPath = decoded === "/" ? "/index.html" : decoded;
  if (relPath.endsWith("/")) relPath += "index.html";

  const candidate = path.resolve(LANDING_DIR, "." + relPath);
  if (!candidate.startsWith(LANDING_DIR)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  let filePath = candidate;
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }

  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not Found");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || "application/octet-stream";

  // Local isolated E2E testing only: enable checkout UI in memory without mutating index.html on disk
  if (
    process.env.LOCAL_ENABLE_CHECKOUT_UI === "true" &&
    (relPath === "/index.html" || filePath.endsWith("/index.html"))
  ) {
    const rawHtml = fs.readFileSync(filePath, "utf8").replace(
      'data-public-checkout-enabled="false"',
      'data-public-checkout-enabled="true"'
    );
    const buf = Buffer.from(rawHtml, "utf8");
    res.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": buf.byteLength,
      "Cache-Control": "no-cache, no-store, must-revalidate",
      "Pragma": "no-cache",
      "Expires": "0",
    });
    if ((req.method || "GET").toUpperCase() === "HEAD") {
      res.end();
      return;
    }
    res.end(buf);
    return;
  }

  const stat = fs.statSync(filePath);

  res.writeHead(200, {
    "Content-Type": contentType,
    "Content-Length": stat.size,
    "Cache-Control": "no-cache, no-store, must-revalidate",
    "Pragma": "no-cache",
    "Expires": "0",
  });

  if ((req.method || "GET").toUpperCase() === "HEAD") {
    res.end();
    return;
  }

  fs.createReadStream(filePath).pipe(res);
}

function getLanIp() {
  const ifaces = os.networkInterfaces();
  for (const entries of Object.values(ifaces)) {
    for (const info of entries || []) {
      if (info.family === "IPv4" && !info.internal) {
        return info.address;
      }
    }
  }
  return null;
}

// ── Boot Local D1 + Unified Server ────────────────────────────────────────────

if (!fs.existsSync(COGNILINK_DIR)) {
  console.error(`[dev-server] Cognilink backend directory not found: ${COGNILINK_DIR}`);
  process.exit(1);
}

const localD1Path = process.env.LOCAL_D1_PATH
  ? path.resolve(COGNILINK_DIR, process.env.LOCAL_D1_PATH)
  : path.join(COGNILINK_DIR, ".wrangler/state/v3/d1/evdeki-ses-local.sqlite");
const { db, tables } = createLocalD1(localD1Path, [
  path.join(COGNILINK_DIR, "schema.sql"),
  path.join(COGNILINK_DIR, "migrations/001_evdeki_ses_payments.sql"),
  path.join(COGNILINK_DIR, "migrations/002_marketing_consent_audit.sql"),
]);

const localAppConfigKv = createLocalKvStore();
const env = buildLocalEnv(db, localAppConfigKv);

const server = http.createServer(async (req, res) => {
  const hostHeader = req.headers.host || `localhost:${PORT}`;
  const parsedUrl = new URL(req.url || "/", `http://${hostHeader}`);
  const pathname = parsedUrl.pathname;

  if (pathname.startsWith("/api/")) {
    await handleApiRequest(req, res, pathname, env);
    return;
  }

  serveStaticFile(req, res, pathname);
});

server.listen(PORT, HOST, () => {
  const lanIp = getLanIp();
  const hasSecret = Boolean(env.STRIPE_SECRET_KEY && env.STRIPE_SECRET_KEY.trim());
  const hasWebhook = Boolean(env.STRIPE_WEBHOOK_SECRET && env.STRIPE_WEBHOOK_SECRET.trim());
  const hasPub = Boolean(env.STRIPE_PUBLISHABLE_KEY && env.STRIPE_PUBLISHABLE_KEY.trim());

  console.log("==================================================================");
  console.log(" Evdeki Ses — Unified Local Dev Server (Landing + Cognilink API)");
  console.log("==================================================================");
  console.log(` Bind Host   : ${HOST}:${PORT} (${HOST === "0.0.0.0" ? "LAN enabled via explicit option" : "localhost-only default"})`);
  console.log(` Desktop URL : http://localhost:${PORT}/`);
  if (HOST === "0.0.0.0" && lanIp) {
    console.log(` Mobile URL  : http://${lanIp}:${PORT}/`);
  } else {
    console.log(" Mobile URL  : disabled (pass --lan to expose on local Wi-Fi)");
  }
  console.log(` Landing Dir : ${LANDING_DIR}`);
  console.log(` Backend Dir : ${COGNILINK_DIR}`);
  console.log(` Local D1 DB : ${localD1Path}`);
  console.log(` D1 Tables   : ${tables.join(", ")}`);
  console.log(` API Routes  : ${Array.from(API_ROUTES.keys()).join(", ")}`);
  console.log(` Stripe Keys : pub=${hasPub} secret=${hasSecret} webhook=${hasWebhook} (mode=${env.STRIPE_MODE || "live"})`);
  console.log(` Kartra Auto : ${String(env.KARTRA_NAKED_FORM_VERIFIED || "false")}`);
  console.log("==================================================================");
});
