# Deploying to Vercel

Vercel detects Express from `src/index.ts` (`export default app`). No `api/` serverless wrapper is needed.

## Project settings

- Framework: **Express** (see `vercel.json`)
- Root: this repo
- Node: **26.x** (`package.json` → `engines.node`)
- Build command: `npm run build` (typecheck only) or leave default

## Environment variables

In **Project → Settings → Environment Variables**, add:

- **`DATABASE_URL`** – Supabase transaction pooler (`:6543`, `pgbouncer=true`)
- **`FRONTEND_URL`** – CORS origins, comma-separated  
  Example: `https://site-track-acc.vercel.app,http://localhost:3000`
- **`JWT_SECRET`**, **`JWT_REFRESH_SECRET`**, **`SESSION_SECRET`**
- **`TZ`** – e.g. `Asia/Karachi`

Backend URL: `https://api-site-track.vercel.app`

## Local

```bash
npm run dev
```

Or production-style local bundle:

```bash
npm run build:local
npm run start
```
