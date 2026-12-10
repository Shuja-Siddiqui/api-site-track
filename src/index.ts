import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load .env from project root (only when file exists; Vercel uses env vars from dashboard)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.join(__dirname, '..', '.env');
dotenv.config({ path: envPath });

import express, { type Request, Response, NextFunction } from "express";
import cors from "cors";
import { createServer } from "http";
import { registerRoutes } from "./routes";
import { convertTimestampsToPKT } from "./utils/timezone";

const app = express();

// CORS — set FRONTEND_URL to comma-separated origins (no trailing slash).
// Example: https://procure-accounting.vercel.app,https://site-track-acc.vercel.app,http://localhost:3000
const normalizeOrigin = (value: string) => value.trim().replace(/\/+$/, "");
const defaultDevOrigins = ["http://localhost:3000", "http://localhost:5173"];
const corsOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",")
      .map(normalizeOrigin)
      .filter(Boolean)
  : defaultDevOrigins;
const isAllowedVercelPreview = (origin: string) =>
  /^https:\/\/procure-accounting[a-z0-9-]*\.vercel\.app$/i.test(origin) ||
  /^https:\/\/site-track-acc[a-z0-9-]*\.vercel\.app$/i.test(origin);
const corsOptions = {
  origin: (origin: string | undefined, cb: (err: Error | null, allow?: boolean) => void) => {
    // Allow requests with no origin (Postman, server-to-server, same-origin)
    if (!origin) return cb(null, true);
    const normalized = normalizeOrigin(origin);
    if (corsOrigins.includes(normalized)) return cb(null, true);
    // Vercel preview / project deployments for known FE apps
    if (isAllowedVercelPreview(normalized)) {
      return cb(null, true);
    }
    // Without FRONTEND_URL, allow any origin only outside production
    const allowAny =
      !process.env.FRONTEND_URL && process.env.NODE_ENV !== "production";
    cb(null, allowAny);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  
  // Intercept res.json to convert timestamps for GET requests
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    
    if (req.method === 'GET' && bodyJson && typeof bodyJson === 'object') {
      try {
        if (bodyJson.data) {
          bodyJson = {
            ...bodyJson,
            data: convertTimestampsToPKT(bodyJson.data)
          };
        } else if (Array.isArray(bodyJson)) {
          bodyJson = convertTimestampsToPKT(bodyJson);
        } else {
          bodyJson = convertTimestampsToPKT(bodyJson);
        }
      } catch (error) {
        console.error('Error converting timestamps to PKT:', error);
      }
    }
    
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) logLine = logLine.slice(0, 79) + "…";
      console.log(logLine);
    }
  });

  next();
});

// Root/health - so opening the API URL returns JSON
app.get('/', (_req, res) => {
  res.json({ success: true, message: 'Procure Accounting API', version: '1.0' });
});

// Register all API routes (sync, no server creation)
registerRoutes(app);

// Error handler (must be after routes)
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  res.status(status).json({ message });
});

// Only start HTTP server when NOT on Vercel (serverless uses the exported app as handler)
const isVercel = process.env.VERCEL === '1';
if (!isVercel) {
  const server = createServer(app);
  const originalListen = server.listen.bind(server);
  server.listen = ((port?: number, hostname?: string, listeningListener?: () => void) => {
    const p = typeof port === 'number' ? port : undefined;
    const host = typeof hostname === 'string' ? hostname : "0.0.0.0";
    const cb = typeof hostname === 'function' ? hostname : listeningListener;
    return originalListen(p, host, cb);
  }) as typeof server.listen;
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen(port, () => {
    console.log(`Backend API serving on port ${port}`);
  });
}

export default app;

