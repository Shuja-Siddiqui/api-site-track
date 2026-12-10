# Deploying to Vercel

## Framework: Other (recommended for this repo)

Keep **Framework Preset = Other** (`"framework": null` in `vercel.json`).

Why not Express preset? This package is `"type": "module"` with TypeScript
extensionless imports (`./registerRoutes`, `./routes/accounts`, …). Vercel’s
Express preset compiles the entry (`src/index.ts` / `server.ts`) **without**
rewriting those imports, so the live function crashes with
`FUNCTION_INVOCATION_FAILED`.

This repo avoids that by:

1. Entry at **`src/main.ts`** (name avoids Express autodetection)
2. **`"framework": null`** + build → esbuild → **`api/index.js`** (one CJS file)
3. Rewrite all traffic to `/api`
4. **`api/index.js` is committed** — Vercel checks `functions` before `buildCommand`,
   so an empty/missing `api/` fails with `unused_function`
5. Build also creates an empty **`public/`** (`outputDirectory`) so Vercel does not
   fail with `STATIC_BUILD_NO_OUT_DIR` on this API-only project

### If you really want Framework = Express

Possible, but you must change the project so Vercel’s own bundler can load every
module. Either:

- switch the package to CommonJS (`"type": "commonjs"`), **or**
- add explicit `.js` extensions on **all** relative imports,

then:

- put the default-exported app back at `src/index.ts` (or `src/server.ts`)
- remove the `api/` rewrite approach and custom `build-vercel` path
- drop `"framework": null` / leave Framework = Express

Until those import/module fixes land, **Other + bundle is the working path**.

## Env vars (Production)

Upload these only (no `TZ`):

- `DATABASE_URL` – Supabase pooler (`:6543` + `pgbouncer=true`)
- `FRONTEND_URL` – **FE origin only**, e.g. `https://site-track-acc.vercel.app` (no trailing slash; not the API URL)
- `JWT_SECRET`, `JWT_REFRESH_SECRET`, `SESSION_SECRET`

### Do not set `TZ`

`TZ` is a [reserved Vercel env name](https://vercel.com/docs/environment-variables/reserved-environment-variables).
The dashboard correctly rejects `TZ=Asia/Karachi`.

PKT is applied in code (`process.env.TZ` in `src/main.ts` + `src/utils/timezone.ts`).
Keep `TZ=Asia/Karachi` in local `.env` only.

## After deploy

- `GET /` → HTML status page
- `GET /health` → JSON

## Local

```bash
npm run dev
```
