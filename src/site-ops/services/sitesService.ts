import { and, asc, count, desc, eq, inArray, sql } from "drizzle-orm";
import type { Request, Response } from "express";
import { db } from "../../db";
import { productsInventory, users } from "../../shared/schema";
import {
  constructionSites,
  materialTotals,
  plotSizes,
  sitePurchasers,
  siteSeniorEngineers,
  siteSupervisors,
  stageItems,
  stageMaterials,
  stages,
  extraMaterials,
  materialRequests,
} from "../../shared/site-ops-schema";
import { isSiteOpsAdmin, hasAnySiteOpsRole } from "../middleware";
import { sendSiteOpsResponse } from "../response";
import {
  attachAssigneesToSites,
  canUserAccessSite,
  coerceUserId,
  getAssignedSiteIdsForUser,
  getUserIds,
  ilikeEquals,
  toDateOrNull,
  wantsTruthyQuery,
} from "../utils";
import {
  createAccountReceivableForConstructionSite,
  resolveProcureNominalScopeForUsers,
} from "./procurePurchaserNominalScope";

const seedSiteStagesFromPlotSize = async (siteId: number, plotSizeName: string) => {
  const name = String(plotSizeName || "").trim();
  if (!Number.isFinite(siteId) || !name) return null;

  const [plotSize] = await db
    .select({ id: plotSizes.id, name: plotSizes.name })
    .from(plotSizes)
    .where(ilikeEquals(plotSizes.name, name))
    .limit(1);
  if (!plotSize) return null;

  const templateStages = await db
    .select()
    .from(stages)
    .where(eq(stages.plotSizeId, plotSize.id))
    .orderBy(asc(stages.id));
  if (!templateStages.length) return null;

  const [existing] = await db
    .select({ id: stageMaterials.id })
    .from(stageMaterials)
    .where(eq(stageMaterials.siteId, siteId))
    .limit(1);
  if (existing) return null;

  const stageData: Record<string, any> = {};
  const totalsMap: Record<string, any> = {};

  for (let stageIndex = 0; stageIndex < templateStages.length; stageIndex++) {
    const stage = templateStages[stageIndex];
    const items = await db
      .select({
        productId: stageItems.productId,
        qty: stageItems.qty,
        currentPrice: productsInventory.current_price,
      })
      .from(stageItems)
      .leftJoin(
        productsInventory,
        eq(stageItems.productId, productsInventory.id),
      )
      .where(eq(stageItems.stageId, stage.id))
      .orderBy(asc(stageItems.id));

    const mapped = items.map((item, itemIndex) => {
      const qty = Number(item.qty);
      const safeQty = Number.isFinite(qty) ? qty : 0;
      const productId = String(item.productId || "").trim();
      const rateRaw = Number(item.currentPrice);
      const rate = Number.isFinite(rateRaw) ? rateRaw : 0;
      const amount = Number((safeQty * rate).toFixed(6));
      if (productId) {
        if (!totalsMap[productId]) {
          totalsMap[productId] = {
            productId,
            quantity: 0,
            used_qty: 0,
            rate,
            purchase_qty: 0,
            amount: 0,
          };
        }
        totalsMap[productId].quantity = Number(
          (totalsMap[productId].quantity + safeQty).toFixed(6),
        );
        totalsMap[productId].amount = Number(
          (totalsMap[productId].amount + amount).toFixed(6),
        );
        if (!totalsMap[productId].rate) totalsMap[productId].rate = rate;
      }
      return {
        id: itemIndex + 1,
        productId,
        qty: safeQty,
        used_qty: 0,
        approved_qty: 0,
        reserved_qty: 0,
        remaining_material: safeQty,
        available_pool: safeQty,
        purchase_qty: 0,
        rate,
        amount,
      };
    });

    stageData[stage.name] = {
      stageNumber: stageIndex + 1,
      status: "Not Started",
      items: mapped,
      extraMaterial: [],
    };
  }

  await db.insert(stageMaterials).values({ siteId, data: stageData });

  const [existingTotal] = await db
    .select({ id: materialTotals.id })
    .from(materialTotals)
    .where(eq(materialTotals.siteId, siteId))
    .limit(1);
  if (existingTotal) {
    await db
      .update(materialTotals)
      .set({
        data: Object.values(totalsMap),
        file_name: `auto-${plotSize.name}`,
        updatedAt: new Date(),
      })
      .where(eq(materialTotals.siteId, siteId));
  } else {
    await db.insert(materialTotals).values({
      siteId,
      data: Object.values(totalsMap),
      file_name: `auto-${plotSize.name}`,
    });
  }

  const firstStageName = templateStages[0]?.name || null;
  if (firstStageName) {
    await db
      .update(constructionSites)
      .set({ currentStage: firstStageName, updated_at: new Date() })
      .where(eq(constructionSites.id, siteId));
  }

  return {
    plotSize: plotSize.name,
    stageCount: templateStages.length,
    currentStage: firstStageName,
  };
};

function buildStatusCounts(rows: Array<{ status: string; cnt: number }>) {
  const counts = { all: 0, uploading: 0, inProgress: 0, completed: 0 };
  rows.forEach((row) => {
    const c = Number(row.cnt || 0);
    counts.all += c;
    const status = String(row.status || "").toLowerCase();
    if (status === "pending" || status === "data uploading") counts.uploading += c;
    else if (status === "in-progress" || status === "in progress") counts.inProgress += c;
    else if (status === "completed") counts.completed += c;
  });
  return counts;
}

async function filterSiteIdsForRole(userId: string, role: string): Promise<number[] | null> {
  // Admin (+ accountant/qa/seller/purchaser) see all sites for ops visibility.
  // Purchasers are company+product scoped in Procure — not assigned per site.
  if (
    isSiteOpsAdmin(role) ||
    ["account", "qa", "seller", "purchaser"].includes(role)
  ) {
    return null; // all sites
  }
  // Director: only owned/assigned sites.
  if (role === "director") {
    return getAssignedSiteIdsForUser(userId);
  }
  if (role === "supervisor") {
    const rows = await db
      .select({ siteId: siteSupervisors.siteId })
      .from(siteSupervisors)
      .where(eq(siteSupervisors.userId, userId));
    return rows.map((r) => r.siteId);
  }
  if (role === "sr_engineer" || role === "site_engineer") {
    const rows = await db
      .select({ siteId: siteSeniorEngineers.siteId })
      .from(siteSeniorEngineers)
      .where(eq(siteSeniorEngineers.userId, userId));
    return rows.map((r) => r.siteId);
  }
  return [];
}

export const sitesService = {
  getAssignableUsers: async (req: Request, res: Response) => {
    try {
      if (!hasAnySiteOpsRole(req.siteOpsUser?.role, ["admin", "super_admin", "director"])) {
        return sendSiteOpsResponse(req, res, {
          message: "Unauthorized to fetch site assignees",
          status: 403,
        });
      }

      const rows = await db
        .select({
          id: users.id,
          name: users.name,
          role: users.role,
          status: users.status,
          email: users.email,
          purchaser_all_products: users.purchaser_all_products,
          already_assigned: users.already_assigned,
          is_edit: users.is_edit,
        })
        .from(users)
        .where(eq(users.status, "active"))
        .orderBy(asc(users.name));

      const assignableRoles = new Set([
        "purchaser",
        "admin",
        "super_admin",
        "director",
        "accountant",
        "seller",
        "qa",
        "supervisor",
        "sr_engineer",
      ]);
      const assignable = rows.filter((u) =>
        assignableRoles.has(String(u.role).toLowerCase()),
      );

      const userIds = assignable.map((u) => u.id);
      // Product entitlement comes from Procure company/purchaser wall, not Tracking nominal lists.
      const procureScopeByUser = userIds.length
        ? await resolveProcureNominalScopeForUsers(userIds)
        : new Map();

      const [supCounts, seCounts] = await Promise.all([
        userIds.length
          ? db
              .select({
                userId: siteSupervisors.userId,
                cnt: count(),
              })
              .from(siteSupervisors)
              .where(inArray(siteSupervisors.userId, userIds))
              .groupBy(siteSupervisors.userId)
          : Promise.resolve([] as Array<{ userId: string; cnt: number }>),
        userIds.length
          ? db
              .select({
                userId: siteSeniorEngineers.userId,
                cnt: count(),
              })
              .from(siteSeniorEngineers)
              .where(inArray(siteSeniorEngineers.userId, userIds))
              .groupBy(siteSeniorEngineers.userId)
          : Promise.resolve([] as Array<{ userId: string; cnt: number }>),
      ]);

      const toMap = (rows: Array<{ userId: string; cnt: number }>) =>
        new Map(rows.map((r) => [r.userId, Number(r.cnt)]));
      const supMap = toMap(supCounts as any);
      const seMap = toMap(seCounts as any);

      const roleMap: Record<string, string> = {
        admin: "admin",
        super_admin: "super_admin",
        director: "director",
        accountant: "account",
        purchaser: "purchaser",
        seller: "seller",
        qa: "qa",
        supervisor: "supervisor",
        sr_engineer: "sr_engineer",
      };

      const allScopeIds = [
        ...new Set(
          [...procureScopeByUser.values()].flatMap((s) => s.productIds || []),
        ),
      ];
      const productNameRows = allScopeIds.length
        ? await db
            .select({ id: productsInventory.id, name: productsInventory.name })
            .from(productsInventory)
            .where(inArray(productsInventory.id, allScopeIds))
        : [];
      const productNameById = new Map(productNameRows.map((r) => [r.id, r.name]));

      return sendSiteOpsResponse(req, res, {
        message: "Site assignees fetched successfully",
        status: 200,
        data: assignable.map((u) => {
          const mappedRole = roleMap[String(u.role).toLowerCase()] || String(u.role).toLowerCase();
          const scope = procureScopeByUser.get(u.id) || {
            productIds: [] as string[],
            purchaserAllProducts: Boolean(u.purchaser_all_products),
          };
          let assignedSiteCount =
            (supMap.get(u.id) || 0) + (seMap.get(u.id) || 0);
          // Purchasers are not site-assigned; product scope is company-based.
          if (mappedRole === "purchaser") assignedSiteCount = 0;
          if (mappedRole === "supervisor") assignedSiteCount = supMap.get(u.id) || 0;
          if (mappedRole === "sr_engineer") assignedSiteCount = seMap.get(u.id) || 0;
          return {
            id: u.id,
            name: u.name,
            email: u.email,
            status: u.status,
            role: mappedRole,
            productIds: scope.productIds,
            productNames: scope.productIds
              .map((id: string) => productNameById.get(id))
              .filter(Boolean),
            assignedSiteCount,
            alreadyAssigned: assignedSiteCount > 0,
            purchaserAllProducts: Boolean(scope.purchaserAllProducts),
            isEdit: Boolean(u.is_edit),
          };
        }),
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch site assignees",
        status: 500,
        error: error.message,
      });
    }
  },

  create: async (req: Request, res: Response) => {
    try {
      const { name, address, client_name, city, province, plot_size, status } = req.body || {};
      let supervisorIds = getUserIds(req.body?.supervisors);
      let seniorEngineerIds = getUserIds(req.body?.seniorEngineers);
      // Purchasers are not site assignees (Procure: company + product scope across sites).

      const role = req.siteOpsUser?.role || "";
      if (!hasAnySiteOpsRole(role, ["admin", "super_admin", "director"])) {
        return sendSiteOpsResponse(req, res, {
          message: "Only admins or directors can create sites",
          status: 403,
        });
      }

      const hasNoAssignees =
        supervisorIds.length === 0 && seniorEngineerIds.length === 0;

      // Admin may create without assignees. Director must own the site (auto-linked below).
      if (hasNoAssignees && !isSiteOpsAdmin(role) && role !== "director") {
        return sendSiteOpsResponse(req, res, {
          message:
            "Assign at least one Supervisor or Senior Engineer. Only Admin can create a site without assignees.",
          status: 400,
        });
      }

      const candidateIds = [...new Set([...supervisorIds, ...seniorEngineerIds])];
      if (candidateIds.length > 0) {
        const existingUsers = await db
          .select({ id: users.id })
          .from(users)
          .where(inArray(users.id, candidateIds));
        const validIds = new Set(existingUsers.map((u) => u.id));
        supervisorIds = supervisorIds.filter((id) => validIds.has(id));
        seniorEngineerIds = seniorEngineerIds.filter((id) => validIds.has(id));
      }

      let resolvedPlotSize = String(plot_size || "").trim();
      const plotSizeIdRaw = req.body?.plotSizeId ?? req.body?.plot_size_id;
      if (plotSizeIdRaw != null && plotSizeIdRaw !== "") {
        const [byId] = await db
          .select({ name: plotSizes.name })
          .from(plotSizes)
          .where(eq(plotSizes.id, Number(plotSizeIdRaw)))
          .limit(1);
        if (byId?.name) resolvedPlotSize = byId.name;
      } else if (resolvedPlotSize) {
        const [byName] = await db
          .select({ name: plotSizes.name })
          .from(plotSizes)
          .where(ilikeEquals(plotSizes.name, resolvedPlotSize))
          .limit(1);
        if (byName?.name) resolvedPlotSize = byName.name;
      }

      const actorId = coerceUserId(req.siteOpsUser?.id);

      // Bridge: create Procure AR client so stock_destination=client purchases work unchanged.
      // Optional company_balances = per-company opening on that AR (Procure money layer).
      const companyBalancesRaw =
        req.body?.company_balances ??
        req.body?.companyBalances ??
        req.body?.ar_company_balances ??
        null;
      let accountReceivableId: string | null = null;
      let arInitialBalance: string | null = null;
      try {
        const ar = await createAccountReceivableForConstructionSite({
          name: String(name || client_name || "Construction site"),
          city: city || null,
          address: address || null,
          company_balances: Array.isArray(companyBalancesRaw)
            ? companyBalancesRaw
            : null,
        });
        accountReceivableId = ar.id;
        arInitialBalance = ar.initial_balance;
      } catch (arError) {
        console.error("[Sites.create] Failed to create linked account receivable:", arError);
        return sendSiteOpsResponse(req, res, {
          message: "Failed to create linked Procure client (account receivable) for site",
          status: 500,
          error: arError instanceof Error ? arError.message : String(arError),
        });
      }

      const [site] = await db
        .insert(constructionSites)
        .values({
          name,
          address,
          client_name,
          city,
          province,
          plot_size: resolvedPlotSize,
          status: status || "pending",
          locationUrl: req.body?.locationUrl ?? req.body?.location_url ?? null,
          coveredArea: req.body?.coveredArea ?? req.body?.covered_area ?? null,
          marketingPersonName:
            req.body?.marketingPersonName ?? req.body?.marketing_person_name ?? null,
          marketingPersonPhone:
            req.body?.marketingPersonPhone ?? req.body?.marketing_person_phone ?? null,
          startDate: toDateOrNull(req.body?.startDate ?? req.body?.start_date),
          endDate: toDateOrNull(req.body?.endDate ?? req.body?.end_date),
          updated_by: actorId,
          accountReceivableId,
        })
        .returning();

      if (supervisorIds.length) {
        await db.insert(siteSupervisors).values(
          supervisorIds.map((userId) => ({ siteId: site.id, userId })),
        );
      }
      // Clear any legacy site↔purchaser rows; purchasers are company-scoped.
      await db.delete(sitePurchasers).where(eq(sitePurchasers.siteId, site.id));
      if (seniorEngineerIds.length) {
        await db.insert(siteSeniorEngineers).values(
          seniorEngineerIds.map((userId) => ({ siteId: site.id, userId })),
        );
      }

      // Director owns sites they create — ensure membership so list/access scoping works.
      if (role === "director" && actorId && !seniorEngineerIds.includes(actorId)) {
        await db.insert(siteSeniorEngineers).values({ siteId: site.id, userId: actorId });
      }

      let seededStages = null;
      try {
        seededStages = await seedSiteStagesFromPlotSize(site.id, resolvedPlotSize);
      } catch (seedError) {
        console.error(
          `[Sites.create] Failed to seed stages for plot size "${resolvedPlotSize}":`,
          seedError,
        );
      }

      const [refreshed] = await attachAssigneesToSites([
        seededStages?.currentStage
          ? (
              await db
                .select()
                .from(constructionSites)
                .where(eq(constructionSites.id, site.id))
                .limit(1)
            )[0]
          : site,
      ]);

      console.log("[site-ops] skip chat group / push notification on site create", site.id);

      return sendSiteOpsResponse(req, res, {
        message: seededStages
          ? `Site created and ${seededStages.stageCount} plot-size stage(s) added automatically`
          : "Site created successfully",
        status: 201,
        data: {
          site: refreshed,
          groupId: null,
          seededStages,
          accountReceivableInitialBalance: arInitialBalance,
        },
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Something went wrong while creating site",
        status: 500,
        error: error.message,
      });
    }
  },

  getAll: async (req: Request, res: Response) => {
    try {
      const userId = String(req.siteOpsUser?.id || "");
      const userRole = String(req.siteOpsUser?.role || "");
      const allowedIds = await filterSiteIdsForRole(userId, userRole);

      const pageParam = req.query.page;
      const limitParam = req.query.limit;
      const usePagination = pageParam != null || limitParam != null;
      const includeAssignees = wantsTruthyQuery(
        req.query.includeAssignees || req.query.full,
      );
      const dashboardOnly = wantsTruthyQuery(req.query.dashboard || req.query.lite);

      const baseWhere =
        allowedIds === null
          ? undefined
          : allowedIds.length === 0
            ? sql`false`
            : inArray(constructionSites.id, allowedIds);

      if (!usePagination) {
        let q = db.select().from(constructionSites).$dynamic();
        if (baseWhere) q = q.where(baseWhere);
        const allSites = await q.orderBy(desc(constructionSites.created_at));
        const data = includeAssignees
          ? await attachAssigneesToSites(allSites)
          : dashboardOnly
            ? allSites.map((s) => ({
                id: s.id,
                name: s.name,
                client_name: s.client_name,
                status: s.status,
                created_at: s.created_at,
                currentStage: s.currentStage,
                startDate: s.startDate,
                endDate: s.endDate,
              }))
            : allSites.map((s) => ({
                id: s.id,
                name: s.name,
                client_name: s.client_name,
                city: s.city,
                province: s.province,
                plot_size: s.plot_size,
                status: s.status,
                created_at: s.created_at,
              }));
        return sendSiteOpsResponse(req, res, {
          message: "Sites fetched successfully",
          status: 200,
          data,
        });
      }

      const page = Math.max(1, parseInt(String(pageParam), 10) || 1);
      const limit = Math.min(150, Math.max(1, parseInt(String(limitParam), 10) || 10));
      const search = String(req.query.search || "").trim();
      const city = String(req.query.city || "").trim();
      const province = String(req.query.province || "").trim();
      const plotSize = String(req.query.plot_size || req.query.plotSize || "").trim();
      const statusRaw = String(req.query.status || "").trim().toLowerCase().replace(/_/g, "-");

      const conditions: any[] = [];
      if (baseWhere) conditions.push(baseWhere);
      if (search) {
        conditions.push(
          sql`(
            LOWER(${constructionSites.name}) LIKE ${"%" + search.toLowerCase() + "%"}
            OR LOWER(${constructionSites.client_name}) LIKE ${"%" + search.toLowerCase() + "%"}
            OR LOWER(${constructionSites.city}) LIKE ${"%" + search.toLowerCase() + "%"}
            OR LOWER(${constructionSites.province}) LIKE ${"%" + search.toLowerCase() + "%"}
            OR LOWER(${constructionSites.plot_size}) LIKE ${"%" + search.toLowerCase() + "%"}
          )`,
        );
      }
      if (city) conditions.push(ilikeEquals(constructionSites.city, city));
      if (province) conditions.push(ilikeEquals(constructionSites.province, province));
      if (plotSize) conditions.push(ilikeEquals(constructionSites.plot_size, plotSize));
      if (statusRaw === "data uploading" || statusRaw === "pending") {
        conditions.push(
          sql`LOWER(${constructionSites.status}) IN ('pending', 'data uploading')`,
        );
      } else if (statusRaw === "in-progress" || statusRaw === "in progress") {
        conditions.push(
          sql`LOWER(${constructionSites.status}) IN ('in-progress', 'in progress')`,
        );
      } else if (statusRaw === "completed") {
        conditions.push(ilikeEquals(constructionSites.status, "completed"));
      } else if (statusRaw) {
        conditions.push(eq(constructionSites.status, String(req.query.status).trim()));
      }

      const whereExpr = conditions.length ? and(...conditions) : undefined;

      const countQ = db.select({ cnt: count() }).from(constructionSites).$dynamic();
      const totalRow = whereExpr ? await countQ.where(whereExpr) : await countQ;
      const total = Number(totalRow[0]?.cnt || 0);

      // Rebuild without status for tab counts
      const tabConds: any[] = [];
      if (baseWhere) tabConds.push(baseWhere);
      if (search) {
        tabConds.push(
          sql`(
            LOWER(${constructionSites.name}) LIKE ${"%" + search.toLowerCase() + "%"}
            OR LOWER(${constructionSites.client_name}) LIKE ${"%" + search.toLowerCase() + "%"}
            OR LOWER(${constructionSites.city}) LIKE ${"%" + search.toLowerCase() + "%"}
            OR LOWER(${constructionSites.province}) LIKE ${"%" + search.toLowerCase() + "%"}
            OR LOWER(${constructionSites.plot_size}) LIKE ${"%" + search.toLowerCase() + "%"}
          )`,
        );
      }
      if (city) tabConds.push(ilikeEquals(constructionSites.city, city));
      if (province) tabConds.push(ilikeEquals(constructionSites.province, province));
      if (plotSize) tabConds.push(ilikeEquals(constructionSites.plot_size, plotSize));
      const tabWhere = tabConds.length ? and(...tabConds) : undefined;

      let statusGroupQ = db
        .select({ status: constructionSites.status, cnt: count() })
        .from(constructionSites)
        .$dynamic();
      if (tabWhere) statusGroupQ = statusGroupQ.where(tabWhere);
      const statusGroups = await statusGroupQ.groupBy(constructionSites.status);

      let filterQ = db
        .select({
          city: constructionSites.city,
          province: constructionSites.province,
          plot_size: constructionSites.plot_size,
        })
        .from(constructionSites)
        .$dynamic();
      if (baseWhere) filterQ = filterQ.where(baseWhere);
      const filterRows = await filterQ;

      const totalPages = Math.max(1, Math.ceil(total / limit) || 1);
      const safePage = Math.min(page, totalPages);
      const skip = (safePage - 1) * limit;

      let listQ = db.select().from(constructionSites).$dynamic();
      if (whereExpr) listQ = listQ.where(whereExpr);
      const sites = await listQ
        .orderBy(desc(constructionSites.created_at))
        .limit(limit)
        .offset(skip);

      const items = includeAssignees
        ? await attachAssigneesToSites(sites)
        : dashboardOnly
          ? sites.map((s) => ({
              id: s.id,
              name: s.name,
              client_name: s.client_name,
              status: s.status,
              created_at: s.created_at,
              currentStage: s.currentStage,
              startDate: s.startDate,
              endDate: s.endDate,
            }))
          : sites.map((s) => ({
              id: s.id,
              name: s.name,
              client_name: s.client_name,
              city: s.city,
              province: s.province,
              plot_size: s.plot_size,
              status: s.status,
              created_at: s.created_at,
            }));

      const uniqueSorted = (values: string[]) =>
        [...new Set(values.map((v) => String(v || "").trim()).filter(Boolean))].sort((a, b) =>
          a.localeCompare(b),
        );

      return sendSiteOpsResponse(req, res, {
        message: "Sites fetched successfully",
        status: 200,
        data: {
          items,
          pagination: {
            page: safePage,
            limit,
            total,
            totalPages,
            from: total === 0 ? 0 : skip + 1,
            to: Math.min(skip + sites.length, total),
          },
          statusCounts: buildStatusCounts(statusGroups as any),
          filterOptions: {
            cities: uniqueSorted(filterRows.map((row) => row.city)),
            provinces: uniqueSorted(filterRows.map((row) => row.province)),
            plotSizes: uniqueSorted(filterRows.map((row) => row.plot_size)),
          },
        },
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch sites",
        status: 500,
        error: error.message,
      });
    }
  },

  getById: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const lite = wantsTruthyQuery(req.query.lite || req.query.summary);
      const [site] = await db
        .select()
        .from(constructionSites)
        .where(eq(constructionSites.id, id))
        .limit(1);
      if (!site) {
        return sendSiteOpsResponse(req, res, { message: "Site not found", status: 404 });
      }
      const allowed = await canUserAccessSite({
        userId: String(req.siteOpsUser?.id || ""),
        role: String(req.siteOpsUser?.role || ""),
        siteId: id,
      });
      if (!allowed) {
        return sendSiteOpsResponse(req, res, {
          message: "You do not have access to this site",
          status: 403,
        });
      }
      if (lite) {
        return sendSiteOpsResponse(req, res, {
          message: "Site fetched successfully",
          status: 200,
          data: {
            id: site.id,
            name: site.name,
            client_name: site.client_name,
            status: site.status,
            currentStage: site.currentStage,
            startDate: site.startDate,
            endDate: site.endDate,
            city: site.city,
            province: site.province,
            plot_size: site.plot_size,
          },
        });
      }
      const [hydrated] = await attachAssigneesToSites([site]);
      return sendSiteOpsResponse(req, res, {
        message: "Site fetched successfully",
        status: 200,
        data: hydrated,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch site",
        status: 500,
        error: error.message,
      });
    }
  },

  update: async (req: Request, res: Response) => {
    try {
      const siteId = Number(req.params.id);
      const userId = String(req.siteOpsUser?.id || "");
      const userRole = String(req.siteOpsUser?.role || "");
      const [existingSite] = await db
        .select()
        .from(constructionSites)
        .where(eq(constructionSites.id, siteId))
        .limit(1);
      if (!existingSite) {
        return sendSiteOpsResponse(req, res, { message: "Site not found", status: 404 });
      }

      const canManageAssignees = hasAnySiteOpsRole(userRole, [
        "admin",
        "super_admin",
        "director",
      ]);

      if (!canManageAssignees) {
        const linked = await canUserAccessSite({ userId, role: userRole, siteId });
        if (!linked) {
          return sendSiteOpsResponse(req, res, {
            message: "Unauthorized to update this site",
            status: 403,
          });
        }
        const [updatedSite] = await db
          .update(constructionSites)
          .set({
            status: req.body?.status ?? existingSite.status,
            updated_by: userId,
            updated_at: new Date(),
          })
          .where(eq(constructionSites.id, siteId))
          .returning();
        const [hydrated] = await attachAssigneesToSites([updatedSite]);
        console.log("[site-ops] skip push notification on site status update", siteId);
        return sendSiteOpsResponse(req, res, {
          message: "Site status updated successfully",
          status: 200,
          data: hydrated,
        });
      }

      let supervisorIds = req.body?.supervisors ? getUserIds(req.body.supervisors) : null;
      let seniorEngineerIds = req.body?.seniorEngineers
        ? getUserIds(req.body.seniorEngineers)
        : null;

      const candidateIds = [
        ...new Set([...(supervisorIds || []), ...(seniorEngineerIds || [])]),
      ];
      if (candidateIds.length > 0) {
        const existingUsers = await db
          .select({ id: users.id })
          .from(users)
          .where(inArray(users.id, candidateIds));
        const validIds = new Set(existingUsers.map((u) => u.id));
        if (supervisorIds) supervisorIds = supervisorIds.filter((id) => validIds.has(id));
        if (seniorEngineerIds) {
          seniorEngineerIds = seniorEngineerIds.filter((id) => validIds.has(id));
        }
      }

      const [updatedSite] = await db
        .update(constructionSites)
        .set({
          name: req.body?.name ?? existingSite.name,
          address: req.body?.address ?? existingSite.address,
          client_name: req.body?.client_name ?? existingSite.client_name,
          city: req.body?.city ?? existingSite.city,
          province: req.body?.province ?? existingSite.province,
          plot_size: req.body?.plot_size ?? existingSite.plot_size,
          status: req.body?.status ?? existingSite.status,
          currentStage: req.body?.currentStage ?? existingSite.currentStage,
          locationUrl:
            req.body?.locationUrl ?? req.body?.location_url ?? existingSite.locationUrl,
          coveredArea:
            req.body?.coveredArea ?? req.body?.covered_area ?? existingSite.coveredArea,
          marketingPersonName:
            req.body?.marketingPersonName ??
            req.body?.marketing_person_name ??
            existingSite.marketingPersonName,
          marketingPersonPhone:
            req.body?.marketingPersonPhone ??
            req.body?.marketing_person_phone ??
            existingSite.marketingPersonPhone,
          startDate:
            req.body?.startDate !== undefined || req.body?.start_date !== undefined
              ? toDateOrNull(req.body?.startDate ?? req.body?.start_date)
              : existingSite.startDate,
          endDate:
            req.body?.endDate !== undefined || req.body?.end_date !== undefined
              ? toDateOrNull(req.body?.endDate ?? req.body?.end_date)
              : existingSite.endDate,
          updated_by: coerceUserId(req.body?.updated_by) ?? userId,
          updated_at: new Date(),
        })
        .where(eq(constructionSites.id, siteId))
        .returning();

      if (supervisorIds !== null) {
        await db.delete(siteSupervisors).where(eq(siteSupervisors.siteId, siteId));
        if (supervisorIds.length) {
          await db
            .insert(siteSupervisors)
            .values(supervisorIds.map((uid) => ({ siteId, userId: uid })));
        }
      }
      // Purchasers are company-scoped — drop legacy site membership on site edits.
      await db.delete(sitePurchasers).where(eq(sitePurchasers.siteId, siteId));
      if (seniorEngineerIds !== null) {
        await db.delete(siteSeniorEngineers).where(eq(siteSeniorEngineers.siteId, siteId));
        if (seniorEngineerIds.length) {
          await db
            .insert(siteSeniorEngineers)
            .values(seniorEngineerIds.map((uid) => ({ siteId, userId: uid })));
        }
      }

      console.log("[site-ops] skip push notification on site update", siteId);
      const [hydrated] = await attachAssigneesToSites([updatedSite]);
      return sendSiteOpsResponse(req, res, {
        message: "Site updated successfully",
        status: 200,
        data: hydrated,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to update site",
        status: 500,
        error: error.message,
      });
    }
  },

  updateCurrentStage: async (req: Request, res: Response) => {
    try {
      const siteId = Number(req.params.id);
      const userId = String(req.siteOpsUser?.id || "");
      const userRole = String(req.siteOpsUser?.role || "");
      const currentStage = req.body?.currentStage;

      if (currentStage === undefined || currentStage === null || currentStage === "") {
        return sendSiteOpsResponse(req, res, {
          message: "currentStage is required",
          status: 400,
        });
      }

      const [existingSite] = await db
        .select()
        .from(constructionSites)
        .where(eq(constructionSites.id, siteId))
        .limit(1);
      if (!existingSite) {
        return sendSiteOpsResponse(req, res, { message: "Site not found", status: 404 });
      }

      const isAdmin = isSiteOpsAdmin(userRole);
      let isAssignedSupervisor = false;
      if (userRole === "supervisor") {
        const [link] = await db
          .select({ id: siteSupervisors.id })
          .from(siteSupervisors)
          .where(
            and(eq(siteSupervisors.siteId, siteId), eq(siteSupervisors.userId, userId)),
          )
          .limit(1);
        isAssignedSupervisor = Boolean(link);
      }

      if (!isAdmin && !isAssignedSupervisor) {
        return sendSiteOpsResponse(req, res, {
          message: "Unauthorized to update current stage",
          status: 403,
        });
      }

      const [updatedSite] = await db
        .update(constructionSites)
        .set({
          currentStage,
          updated_by: userId,
          updated_at: new Date(),
        })
        .where(eq(constructionSites.id, siteId))
        .returning();

      console.log("[site-ops] skip push notification on current stage update", siteId);

      return sendSiteOpsResponse(req, res, {
        message: "Current stage updated successfully",
        status: 200,
        data: {
          id: updatedSite.id,
          currentStage: updatedSite.currentStage,
        },
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to update current stage",
        status: 500,
        error: error.message,
      });
    }
  },

  delete: async (req: Request, res: Response) => {
    try {
      const siteId = Number(req.params.id);
      const [site] = await db
        .select()
        .from(constructionSites)
        .where(eq(constructionSites.id, siteId))
        .limit(1);
      if (!site) {
        return sendSiteOpsResponse(req, res, { message: "Site not found", status: 404 });
      }

      await db.delete(extraMaterials).where(eq(extraMaterials.siteId, siteId));
      await db.delete(materialRequests).where(eq(materialRequests.siteId, siteId));
      await db.delete(constructionSites).where(eq(constructionSites.id, siteId));

      console.log("[site-ops] skip chat/push on site delete", siteId);

      return sendSiteOpsResponse(req, res, {
        message: "Site deleted successfully",
        status: 200,
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to delete site",
        status: 500,
        error: error.message,
      });
    }
  },

  getSitesWithOnlyName: async (req: Request, res: Response) => {
    try {
      const userId = String(req.siteOpsUser?.id || "");
      const userRole = String(req.siteOpsUser?.role || "");
      const allSites = await db
        .select()
        .from(constructionSites)
        .orderBy(desc(constructionSites.created_at));
      const hydrated = await attachAssigneesToSites(allSites);
      const filtered = hydrated.filter((site) => {
        if (userRole === "supervisor") {
          return site.supervisors.some((s: any) => s.userId === userId);
        }
        // Purchasers see all sites (company + product scope elsewhere).
        if (userRole === "purchaser") {
          return true;
        }
        if (userRole === "sr_engineer" || userRole === "site_engineer") {
          return site.seniorEngineers.some((p: any) => p.userId === userId);
        }
        return true;
      });
      return sendSiteOpsResponse(req, res, {
        message: "Sites fetched successfully",
        status: 200,
        data: filtered.map((s) => ({ id: s.id, name: s.name, status: s.status })),
      });
    } catch (error: any) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch sites",
        status: 500,
        error: error.message,
      });
    }
  },
};
