import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import express, { type Request, Response, NextFunction } from "express";
import cors from "cors";
import { createServer } from "http";

// Local .env only — Vercel injects env vars from the dashboard
if (process.env.VERCEL !== "1") {
  try {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    dotenv.config({ path: path.join(__dirname, "..", ".env") });
  } catch {
    dotenv.config();
  }
}

const app = express();
const isVercel = process.env.VERCEL === "1";
const bootStartedAt = new Date().toISOString();

type BootState = {
  ready: boolean;
  error: string | null;
};

const bootState: BootState = { ready: false, error: null };

// CORS — set FRONTEND_URL to comma-separated origins (no trailing slash).
const normalizeOrigin = (value: string) => value.trim().replace(/\/+$/, "");
const defaultDevOrigins = ["http://localhost:3000", "http://localhost:5173"];
const corsOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",").map(normalizeOrigin).filter(Boolean)
  : defaultDevOrigins;
const isAllowedVercelPreview = (origin: string) =>
  /^https:\/\/site-track-acc[a-z0-9-]*\.vercel\.app$/i.test(origin);

app.use(
  cors({
    origin: (
      origin: string | undefined,
      cb: (err: Error | null, allow?: boolean) => void,
    ) => {
      if (!origin) return cb(null, true);
      const normalized = normalizeOrigin(origin);
      if (corsOrigins.includes(normalized)) return cb(null, true);
      if (isAllowedVercelPreview(normalized)) return cb(null, true);
      const allowAny =
        !process.env.FRONTEND_URL && process.env.NODE_ENV !== "production";
      cb(null, allowAny);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 200,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

function healthPayload() {
  return {
    ok: bootState.ready && !bootState.error,
    service: "api-site-track",
    message: bootState.error
      ? "API boot failed — see error"
      : bootState.ready
        ? "API is healthy"
        : "API is still starting",
    boot: {
      ready: bootState.ready,
      error: bootState.error,
      startedAt: bootStartedAt,
      now: new Date().toISOString(),
      uptimeSec: Math.round(process.uptime()),
    },
    env: {
      vercel: isVercel,
      node: process.version,
      hasDatabaseUrl: Boolean(process.env.DATABASE_URL),
      hasJwtSecret: Boolean(process.env.JWT_SECRET),
      frontendUrl: process.env.FRONTEND_URL || null,
    },
  };
}

function healthHtml() {
  const h = healthPayload();
  const color = h.ok ? "#0f766e" : bootState.error ? "#b91c1c" : "#a16207";
  const title = h.ok ? "API Online" : bootState.error ? "API Boot Error" : "API Starting";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title} · api-site-track</title>
  <style>
    :root { color-scheme: light dark; font-family: ui-sans-serif, system-ui, sans-serif; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center;
      background: radial-gradient(circle at top, #ecfeff, #f8fafc 45%, #e2e8f0); color: #0f172a; }
    main { width: min(560px, 92vw); background: #fff; border: 1px solid #e2e8f0;
      border-radius: 16px; padding: 28px 24px; box-shadow: 0 10px 40px rgba(15,23,42,.08); }
    .badge { display: inline-block; padding: 6px 10px; border-radius: 999px; background: ${color};
      color: #fff; font-size: 12px; font-weight: 700; letter-spacing: .02em; }
    h1 { margin: 14px 0 8px; font-size: 28px; }
    p { margin: 0 0 16px; color: #475569; line-height: 1.5; }
    dl { margin: 0; display: grid; grid-template-columns: 140px 1fr; gap: 8px 12px; font-size: 14px; }
    dt { color: #64748b; } dd { margin: 0; word-break: break-all; font-family: ui-monospace, monospace; }
    a { color: #0f766e; }
  </style>
</head>
<body>
  <main>
    <span class="badge">${title}</span>
    <h1>api-site-track</h1>
    <p>${h.message}. Use <a href="/health">/health</a> for JSON status.</p>
    <dl>
      <dt>ready</dt><dd>${String(h.boot.ready)}</dd>
      <dt>node</dt><dd>${h.env.node}</dd>
      <dt>DATABASE_URL</dt><dd>${h.env.hasDatabaseUrl ? "set" : "MISSING"}</dd>
      <dt>JWT_SECRET</dt><dd>${h.env.hasJwtSecret ? "set" : "MISSING"}</dd>
      <dt>FRONTEND_URL</dt><dd>${h.env.frontendUrl || "(not set)"}</dd>
      <dt>error</dt><dd>${h.boot.error || "none"}</dd>
    </dl>
  </main>
</body>
</html>`;
}

// Always-available health surfaces (do not depend on DB/routes boot)
app.get("/health", (_req, res) => {
  const payload = healthPayload();
  res.status(payload.ok ? 200 : bootState.error ? 503 : 200).json(payload);
});

app.get("/", (req, res) => {
  if (req.accepts("html")) {
    return res.type("html").status(200).send(healthHtml());
  }
  const payload = healthPayload();
  return res.status(payload.ok ? 200 : bootState.error ? 503 : 200).json(payload);
});

// Hold /api until routes finish booting (or fail with a clear JSON error)
app.use("/api", async (req, res, next) => {
  try {
    await bootPromise;
  } catch {
    /* bootState.error set below */
  }
  if (bootState.error) {
    return res.status(503).json({
      success: false,
      message: "API failed to start",
      error: bootState.error,
      hint: "Check Vercel runtime logs and env vars (DATABASE_URL, JWT_SECRET, FRONTEND_URL).",
    });
  }
  return next();
});

async function bootApi() {
  try {
    // Use .js extensions so Node ESM resolves after Vercel compiles TS → JS.
    const [{ registerRoutes }, { convertTimestampsToPKT }] = await Promise.all([
      import("./registerRoutes.js"),
      import("./utils/timezone.js"),
    ]);

    app.use((req, res, next) => {
      const start = Date.now();
      const reqPath = req.path;
      let capturedJsonResponse: Record<string, any> | undefined;

      const originalResJson = res.json;
      res.json = function (bodyJson, ...args) {
        capturedJsonResponse = bodyJson;
        if (req.method === "GET" && bodyJson && typeof bodyJson === "object") {
          try {
            if (bodyJson.data) {
              bodyJson = {
                ...bodyJson,
                data: convertTimestampsToPKT(bodyJson.data),
              };
            } else if (Array.isArray(bodyJson)) {
              bodyJson = convertTimestampsToPKT(bodyJson);
            } else {
              bodyJson = convertTimestampsToPKT(bodyJson);
            }
          } catch (error) {
            console.error("Error converting timestamps to PKT:", error);
          }
        }
        return originalResJson.apply(res, [bodyJson, ...args]);
      };

      res.on("finish", () => {
        const duration = Date.now() - start;
        if (reqPath.startsWith("/api")) {
          let logLine = `${req.method} ${reqPath} ${res.statusCode} in ${duration}ms`;
          if (capturedJsonResponse) {
            logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
          }
          if (logLine.length > 80) logLine = logLine.slice(0, 79) + "…";
          console.log(logLine);
        }
      });

      next();
    });

    registerRoutes(app);

    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";
      res.status(status).json({ message });
    });

    bootState.ready = true;
    bootState.error = null;
    console.log("[boot] API routes registered");
  } catch (error) {
    bootState.ready = false;
    bootState.error =
      error instanceof Error ? error.message : String(error || "unknown boot error");
    console.error("[boot] API failed to start:", bootState.error);
    throw error;
  }
}

const bootPromise = bootApi().catch((error) => {
  // Keep process alive on Vercel so / and /health still respond
  console.error("[boot] swallowed boot failure:", error);
});

if (!isVercel) {
  void bootPromise.then(() => {
    const server = createServer(app);
    const port = parseInt(process.env.PORT || "5000", 10);
    server.listen(port, "0.0.0.0", () => {
      console.log(`Backend API serving on port ${port}`);
    });
  });
}

export default app;
