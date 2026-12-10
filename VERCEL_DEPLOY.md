# Deploying to Vercel

The API is built as a **single serverless function** by bundling the app into `api/index.js`.

## Before deployment (choose one)

### Option A – Build and commit the bundle (recommended)
```bash
npm run build
git add -f api/index.js
git commit -m "Build API bundle for Vercel"
git push
```
(`-f` is needed because `api/index.js` is in `.gitignore`.) Vercel will use the committed `api/index.js`; no change in project settings is needed.

### Option B – Let Vercel run the build
1. In Vercel: **Project → Settings → General → Build & Development Settings**.
2. Set **Build Command** to: `npm run build`.
3. Save and redeploy.

## Environment variables

In **Project → Settings → Environment Variables**, add at least:

- **`DATABASE_URL`** – PostgreSQL connection string (e.g. from Neon, Supabase, or Railway).

Optional:

- **`FRONTEND_URL`** – Allowed CORS origin(s), comma-separated.
  Example: `https://procure-accounting.vercel.app,https://site-track-acc.vercel.app,http://localhost:3000`
  Backend URL: `https://api-procure-accounting.vercel.app`

## Local production build

To build and run the API locally (not the serverless bundle):

```bash
npm run build:local
npm run start
```

Development (no build):

```bash
npm run dev
```
