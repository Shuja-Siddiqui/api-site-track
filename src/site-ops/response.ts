import type { Request, Response } from "express";

export type SiteOpsResponseBody = {
  data?: unknown;
  message?: string;
  status?: number;
  id?: unknown;
  error?: unknown;
  token?: string | null;
};

/**
 * Mirrors ST Response shape `{ data, message, status }` without re-signing JWT.
 * Procure uses refresh tokens — never overwrite the access token here.
 */
export function sendSiteOpsResponse(
  _req: Request,
  res: Response,
  { data, message, status, id, error }: SiteOpsResponseBody,
) {
  try {
    const obj: SiteOpsResponseBody = { data, message, status, id };
    if (!obj.status) obj.status = 200;
    if (!message && data === undefined && error === undefined) {
      return res.status(500).json({ message: "Data/Message is required", status: 500 });
    }
    if (error !== undefined) obj.error = error;
    // Explicitly do not attach a re-signed access token (ST did; Procure must not).
    return res.status(obj.status).json({ ...obj, token: null });
  } catch (err) {
    console.error("[site-ops] sendSiteOpsResponse", err);
    return res.status(500).json({ message: "Internal Server Error", status: 500 });
  }
}
