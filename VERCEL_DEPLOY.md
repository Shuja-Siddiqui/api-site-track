# Deploying to Vercel

`npm run build` typechecks, then esbuild-bundles the app into `api/index.js` (CommonJS).  
That single file avoids Node ESM relative-import resolution failures on Vercel.

## Project settings

- Build command: `npm run build` (from `vercel.json`)
- Node: **26.x** (`package.json` → `engines.node`)
- Rewrites: all traffic → `/api` (the bundled function)

## Environment variables

- **`DATABASE_URL`** – Supabase transaction pooler (`:6543`, `pgbouncer=true`)
- **`FRONTEND_URL`** – FE origin only (not the API URL), no trailing slash  
  Example: `https://site-track-acc.vercel.app`
- **`JWT_SECRET`**, **`JWT_REFRESH_SECRET`**, **`SESSION_SECRET`**
- **`TZ`** – e.g. `Asia/Karachi`

Backend URL example: `https://api-site-track-lilac.vercel.app`

## Health checks

- `GET /` – HTML status page
- `GET /health` – JSON status

## Local

```bash
npm run dev
```
