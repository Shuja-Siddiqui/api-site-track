/**
 * Allowed browser origins for CORS.
 * Edit this file to add FE hosts — do not use FRONTEND_URL env for CORS.
 */
export const ALLOWED_ORIGINS = [
  "https://site-track-acc.vercel.app",
  "http://localhost:3000",
  "http://localhost:5173",
] as const;

/** Preview deployments of the FE project on Vercel */
export const VERCEL_PREVIEW_ORIGIN_RE =
  /^https:\/\/site-track-acc[a-z0-9-]*\.vercel\.app$/i;

export function normalizeOrigin(value: string): string {
  return value.trim().replace(/\/+$/, "");
}

export function isAllowedOrigin(origin: string | undefined): boolean {
  if (!origin) return true;
  const normalized = normalizeOrigin(origin);
  if ((ALLOWED_ORIGINS as readonly string[]).includes(normalized)) return true;
  return VERCEL_PREVIEW_ORIGIN_RE.test(normalized);
}
