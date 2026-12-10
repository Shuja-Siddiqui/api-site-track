import type { NextFunction, Request, Response } from "express";
import { authenticateToken } from "../middleware/auth";

export type SiteOpsRole =
  | "admin"
  | "account"
  | "accountant"
  | "purchaser"
  | "seller"
  | "qa"
  | "supervisor"
  | "sr_engineer"
  | "director"
  | string;

export type SiteOpsUser = {
  id: string;
  role: SiteOpsRole;
  email: string;
  name?: string;
};

declare global {
  namespace Express {
    interface Request {
      siteOpsUser?: SiteOpsUser;
    }
  }
}

/**
 * Map stored roles → site-ops gate strings.
 * Procure `admin` is the global elevated role (legacy `super_admin` maps to admin).
 * `director` stays director — site-scoped, not global.
 */
export function mapProcureRoleToSiteOps(role: string | undefined | null): SiteOpsRole {
  const r = String(role || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_");
  if (r === "accountant" || r === "account") return "account";
  // Legacy ST elevated role → Procure admin
  if (r === "super_admin") return "admin";
  if (
    r === "admin" ||
    r === "director" ||
    r === "purchaser" ||
    r === "seller" ||
    r === "qa" ||
    r === "supervisor" ||
    r === "sr_engineer"
  ) {
    return r;
  }
  return r || "seller";
}

/** Global site-ops admin (all sites). Director is NOT global. */
export function isSiteOpsAdmin(role: string | undefined | null): boolean {
  return mapProcureRoleToSiteOps(role) === "admin";
}

export function hasAnySiteOpsRole(
  role: string | undefined | null,
  allowed: string[],
): boolean {
  const r = mapProcureRoleToSiteOps(role);
  const allowedLower = allowed.map((a) => a.toLowerCase());
  // admin satisfies any list that includes admin or legacy super_admin
  if (
    r === "admin" &&
    (allowedLower.includes("admin") || allowedLower.includes("super_admin"))
  ) {
    return true;
  }
  if (r === "account" && (allowedLower.includes("account") || allowedLower.includes("accountant"))) {
    return true;
  }
  return allowedLower.includes(r);
}

/**
 * Uses existing authenticateToken, then attaches req.siteOpsUser.
 */
export function siteOpsAuth(req: Request, res: Response, next: NextFunction) {
  authenticateToken(req, res, (err?: unknown) => {
    if (err) return next(err);
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }
    const mappedRole = mapProcureRoleToSiteOps(req.user.role);
    req.siteOpsUser = {
      id: String(req.user.userId),
      role: mappedRole,
      email: req.user.email,
    };
    (req as any).user = {
      ...req.user,
      id: String(req.user.userId),
      userId: String(req.user.userId),
      role: mappedRole,
      email: req.user.email,
    };
    next();
  });
}
