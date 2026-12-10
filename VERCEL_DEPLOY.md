# Deploying to Vercel

## Why we bundle

Vercel auto-detects Express from `src/index.ts` / `src/server.ts` and compiles those
files without fixing ESM extensionless imports, which causes
`FUNCTION_INVOCATION_FAILED`.

This repo:

1. Keeps the app entry at **`src/main.ts`** (name avoids Express autodetection)
2. Sets **`"framework": null`** in `vercel.json` (Other)
3. Runs **`npm run build`** → esbuild → **`api/index.js`** (single CJS bundle)
4. Rewrites all traffic to `/api`

## Env vars (Production)

- `DATABASE_URL` – Supabase pooler (`:6543` + `pgbouncer=true`)
- `FRONTEND_URL` – **FE origin only**, e.g. `https://site-track-acc.vercel.app` (no trailing slash; not the API URL)
- `JWT_SECRET`, `JWT_REFRESH_SECRET`, `SESSION_SECRET`
- `TZ=Asia/Karachi`

## After deploy

- `GET /` → HTML status page
- `GET /health` → JSON

## Local

```bash
npm run dev
```
