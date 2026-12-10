import { and, eq, inArray, or, sql } from "drizzle-orm";
import { db } from "../db";
import {
  constructionSites,
  siteSeniorEngineers,
  siteSupervisors,
} from "../shared/site-ops-schema";
import { users } from "../shared/schema";
import { isSiteOpsAdmin, mapProcureRoleToSiteOps } from "./middleware";

/** Coerce FE userId (uuid string or legacy number) to string. */
export function coerceUserId(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  const s = String(value).trim();
  // Reject smashed Number() placeholders (UUID → 0).
  if (!s || s === "0" || s === "null" || s === "undefined") return null;
  return s;
}

export function getUserIds(items: unknown = []): string[] {
  const list = Array.isArray(items) ? items : [];
  const ids = list
    .map((i: any) => coerceUserId(i?.userId ?? i?.ids ?? i?.id ?? i))
    .filter((id): id is string => Boolean(id));
  return [...new Set(ids)];
}

export function normalizePurchasers(items: unknown = []) {
  const list = Array.isArray(items) ? items : [];
  return list
    .map((item: any) => {
      const userId = coerceUserId(item?.userId ?? item?.ids ?? item?.id);
      if (!userId) return null;
      return {
        userId,
        status: String(item?.status || "active").toLowerCase(),
      };
    })
    .filter(Boolean) as Array<{
    userId: string;
    status: string;
  }>;
}

export function toDateOrNull(value: unknown): Date | null {
  if (!value) return null;
  const parsed = new Date(value as string | number | Date);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function wantsTruthyQuery(value: unknown): boolean {
  return ["1", "true", "yes"].includes(String(value || "").trim().toLowerCase());
}

export function mapUserRoleForFe(role: string | null | undefined): string {
  return mapProcureRoleToSiteOps(role);
}

export type AssigneeUser = {
  id: string;
  name: string;
  role: string;
  email?: string;
  status?: string;
};

export function shapeAssigneeRow(
  row: { id?: number; siteId?: number; userId: string; status?: string },
  user: AssigneeUser | undefined,
) {
  return {
    id: row.id,
    siteId: row.siteId,
    userId: row.userId,
    status: row.status,
    user: user
      ? {
          id: user.id,
          name: user.name,
          role: mapUserRoleForFe(user.role),
          email: user.email,
          status: user.status,
        }
      : null,
  };
}

export async function loadUsersByIds(ids: string[]) {
  if (!ids.length) return new Map<string, AssigneeUser>();
  const rows = await db
    .select({
      id: users.id,
      name: users.name,
      role: users.role,
      email: users.email,
      status: users.status,
    })
    .from(users)
    .where(inArray(users.id, ids));
  return new Map(rows.map((u) => [u.id, u]));
}

export async function hydrateSiteAssignees(siteIds: number[]) {
  if (!siteIds.length) {
    return {
      supervisors: [] as any[],
      purchasers: [] as any[],
      seniorEngineers: [] as any[],
    };
  }
  // Purchasers are company-scoped in Procure — never hydrate site purchaser assignees.
  const [supervisors, seniorEngineers] = await Promise.all([
    db.select().from(siteSupervisors).where(inArray(siteSupervisors.siteId, siteIds)),
    db
      .select()
      .from(siteSeniorEngineers)
      .where(inArray(siteSeniorEngineers.siteId, siteIds)),
  ]);
  const userIds = [
    ...supervisors.map((s) => s.userId),
    ...seniorEngineers.map((s) => s.userId),
  ];
  const userMap = await loadUsersByIds([...new Set(userIds)]);
  return {
    supervisors: supervisors.map((s) => shapeAssigneeRow(s, userMap.get(s.userId))),
    purchasers: [] as any[],
    seniorEngineers: seniorEngineers.map((s) =>
      shapeAssigneeRow(s, userMap.get(s.userId)),
    ),
  };
}

export async function attachAssigneesToSites<T extends { id: number }>(sites: T[]) {
  if (!sites.length) return sites as Array<T & {
    supervisors: any[];
    purchasers: any[];
    seniorEngineers: any[];
  }>;
  const all = await hydrateSiteAssignees(sites.map((s) => s.id));
  return sites.map((site) => ({
    ...site,
    supervisors: all.supervisors.filter((s) => s.siteId === site.id),
    purchasers: all.purchasers.filter((p) => p.siteId === site.id),
    seniorEngineers: all.seniorEngineers.filter((s) => s.siteId === site.id),
  }));
}

/** Sites a director (or assignee role) is linked to via membership tables. */
export async function getAssignedSiteIdsForUser(userId: string): Promise<number[]> {
  if (!userId) return [];
  // Purchasers are company-scoped — not site membership.
  const [sup, se] = await Promise.all([
    db
      .select({ siteId: siteSupervisors.siteId })
      .from(siteSupervisors)
      .where(eq(siteSupervisors.userId, userId)),
    db
      .select({ siteId: siteSeniorEngineers.siteId })
      .from(siteSeniorEngineers)
      .where(eq(siteSeniorEngineers.userId, userId)),
  ]);
  return [
    ...new Set([...sup.map((r) => r.siteId), ...se.map((r) => r.siteId)]),
  ];
}

export async function canUserAccessSite(opts: {
  userId: string;
  role: string;
  siteId: number;
}): Promise<boolean> {
  const { userId, role, siteId } = opts;
  if (!userId || !Number.isFinite(siteId)) return false;
  // Admin sees all sites. Accountant/qa/seller/purchaser keep broad site read for ops.
  // Purchasers are company+product scoped in Procure — not per-site membership.
  if (
    isSiteOpsAdmin(role) ||
    ["account", "qa", "seller", "purchaser"].includes(mapProcureRoleToSiteOps(role))
  ) {
    return true;
  }
  const r = mapProcureRoleToSiteOps(role);
  // Director only sees sites they own/are assigned to.
  if (r === "director") {
    const assigned = await getAssignedSiteIdsForUser(userId);
    return assigned.includes(siteId);
  }
  if (r === "supervisor") {
    const [row] = await db
      .select({ id: siteSupervisors.id })
      .from(siteSupervisors)
      .where(and(eq(siteSupervisors.siteId, siteId), eq(siteSupervisors.userId, userId)))
      .limit(1);
    return Boolean(row);
  }
  if (r === "sr_engineer" || r === "site_engineer") {
    const [row] = await db
      .select({ id: siteSeniorEngineers.id })
      .from(siteSeniorEngineers)
      .where(
        and(eq(siteSeniorEngineers.siteId, siteId), eq(siteSeniorEngineers.userId, userId)),
      )
      .limit(1);
    return Boolean(row);
  }
  return false;
}

export async function siteExists(siteId: number): Promise<boolean> {
  const [row] = await db
    .select({ id: constructionSites.id })
    .from(constructionSites)
    .where(eq(constructionSites.id, siteId))
    .limit(1);
  return Boolean(row);
}

export function normalizeDateOnly(input: unknown): Date | null {
  if (!input) {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  }
  const raw = String(input).trim();
  const ymd = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw);
  if (ymd) {
    return new Date(Date.UTC(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3])));
  }
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return null;
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function ilikeContains(column: any, value: string) {
  return sql`LOWER(${column}) LIKE ${"%" + value.toLowerCase() + "%"}`;
}

export function ilikeEquals(column: any, value: string) {
  return sql`LOWER(${column}) = ${value.toLowerCase()}`;
}

export { or, and, eq, inArray, sql };
