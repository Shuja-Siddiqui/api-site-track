"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc25) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc25 = __getOwnPropDesc(from, key)) || desc25.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/shared/site-ops-schema.ts
var import_drizzle_orm, import_pg_core, bytea, stRequestStatusEnum, stStageNameEnum, constructionSites, plotSizes, stages, stageItems, siteSupervisors, sitePurchasers, siteSeniorEngineers, materialTotals, stageMaterials, extraMaterials, materialRequests, materialRequestFulfillments, requestImages, requestStages, dailyMaterialUpdates, dailyIssueUpdates, dailySiteProgressUpdates, dailyUpdatePhotos, contractorData, agreementData, constructionSitesRelations, plotSizesRelations, stagesRelations, stageItemsRelations, siteSupervisorsRelations, sitePurchasersRelations, siteSeniorEngineersRelations, materialRequestsRelations, materialRequestFulfillmentsRelations, requestStagesRelations;
var init_site_ops_schema = __esm({
  "src/shared/site-ops-schema.ts"() {
    "use strict";
    import_drizzle_orm = require("drizzle-orm");
    import_pg_core = require("drizzle-orm/pg-core");
    init_schema();
    bytea = (0, import_pg_core.customType)({
      dataType() {
        return "bytea";
      }
    });
    stRequestStatusEnum = (0, import_pg_core.pgEnum)("st_request_status", [
      "PENDING",
      "IN_PROGRESS",
      "APPROVED",
      "REJECTED",
      "COMPLETED",
      "CONFLICT"
    ]);
    stStageNameEnum = (0, import_pg_core.pgEnum)("st_stage_name", [
      "QA",
      "ACCOUNT",
      "PURCHASER",
      "SUPERVISOR",
      "RECEIVING",
      "PURCHASER_REISSUE",
      "RECEIVING_REISSUE"
    ]);
    constructionSites = (0, import_pg_core.pgTable)(
      "construction_sites",
      {
        id: (0, import_pg_core.serial)("id").primaryKey(),
        name: (0, import_pg_core.text)("name").notNull(),
        address: (0, import_pg_core.text)("address").notNull(),
        client_name: (0, import_pg_core.text)("client_name").notNull(),
        city: (0, import_pg_core.text)("city").notNull(),
        province: (0, import_pg_core.text)("province").notNull(),
        plot_size: (0, import_pg_core.text)("plot_size").notNull(),
        status: (0, import_pg_core.text)("status").notNull(),
        created_at: (0, import_pg_core.timestamp)("created_at", { withTimezone: true }).defaultNow().notNull(),
        updated_at: (0, import_pg_core.timestamp)("updated_at", { withTimezone: true }).defaultNow().notNull(),
        updated_by: (0, import_pg_core.varchar)("updated_by").references(() => users.id, { onDelete: "set null" }),
        currentStage: (0, import_pg_core.text)("current_stage").default("").notNull(),
        locationUrl: (0, import_pg_core.text)("location_url"),
        coveredArea: (0, import_pg_core.text)("covered_area"),
        marketingPersonName: (0, import_pg_core.text)("marketing_person_name"),
        marketingPersonPhone: (0, import_pg_core.text)("marketing_person_phone"),
        startDate: (0, import_pg_core.timestamp)("start_date", { withTimezone: true }),
        endDate: (0, import_pg_core.timestamp)("end_date", { withTimezone: true }),
        /** Optional Procure inventory SKU link (legacy site-level product). */
        productId: (0, import_pg_core.varchar)("product_id").references(() => productsInventory.id, {
          onDelete: "set null"
        }),
        /** Link to Procure client (AR) so purchase stock_destination=client works unchanged. */
        accountReceivableId: (0, import_pg_core.varchar)("account_receivable_id").references(
          () => accountReceivables.id,
          { onDelete: "set null" }
        )
      },
      (t) => ({
        productIdx: (0, import_pg_core.index)("construction_sites_product_id_idx").on(t.productId),
        arIdx: (0, import_pg_core.index)("construction_sites_account_receivable_id_idx").on(t.accountReceivableId)
      })
    );
    plotSizes = (0, import_pg_core.pgTable)("plot_sizes", {
      id: (0, import_pg_core.serial)("id").primaryKey(),
      name: (0, import_pg_core.text)("name").notNull().unique(),
      sortOrder: (0, import_pg_core.integer)("sort_order").default(0).notNull(),
      createdAt: (0, import_pg_core.timestamp)("created_at", { withTimezone: true }).defaultNow().notNull(),
      updatedAt: (0, import_pg_core.timestamp)("updated_at", { withTimezone: true }).defaultNow().notNull()
    });
    stages = (0, import_pg_core.pgTable)(
      "stages",
      {
        id: (0, import_pg_core.serial)("id").primaryKey(),
        name: (0, import_pg_core.text)("name").notNull(),
        plotSizeId: (0, import_pg_core.integer)("plot_size_id").references(() => plotSizes.id, {
          onDelete: "set null"
        }),
        createdAt: (0, import_pg_core.timestamp)("created_at", { withTimezone: true }).defaultNow().notNull(),
        updatedAt: (0, import_pg_core.timestamp)("updated_at", { withTimezone: true }).defaultNow().notNull()
      },
      (t) => ({
        namePlotUnique: (0, import_pg_core.uniqueIndex)("stages_name_plot_size_uidx").on(t.name, t.plotSizeId),
        plotSizeIdx: (0, import_pg_core.index)("stages_plot_size_id_idx").on(t.plotSizeId)
      })
    );
    stageItems = (0, import_pg_core.pgTable)("stage_items", {
      id: (0, import_pg_core.serial)("id").primaryKey(),
      stageId: (0, import_pg_core.integer)("stage_id").notNull().references(() => stages.id, { onDelete: "cascade" }),
      productId: (0, import_pg_core.varchar)("product_id").notNull().references(() => productsInventory.id, { onDelete: "cascade" }),
      qty: (0, import_pg_core.doublePrecision)("qty").default(0).notNull(),
      createdAt: (0, import_pg_core.timestamp)("created_at", { withTimezone: true }).defaultNow().notNull(),
      updatedAt: (0, import_pg_core.timestamp)("updated_at", { withTimezone: true }).defaultNow().notNull()
    });
    siteSupervisors = (0, import_pg_core.pgTable)(
      "site_supervisors",
      {
        id: (0, import_pg_core.serial)("id").primaryKey(),
        siteId: (0, import_pg_core.integer)("site_id").notNull().references(() => constructionSites.id, { onDelete: "cascade" }),
        userId: (0, import_pg_core.varchar)("user_id").notNull().references(() => users.id, { onDelete: "cascade" })
      },
      (t) => ({
        siteUserUnique: (0, import_pg_core.uniqueIndex)("site_supervisors_site_user_uidx").on(t.siteId, t.userId)
      })
    );
    sitePurchasers = (0, import_pg_core.pgTable)(
      "site_purchasers",
      {
        id: (0, import_pg_core.serial)("id").primaryKey(),
        siteId: (0, import_pg_core.integer)("site_id").notNull().references(() => constructionSites.id, { onDelete: "cascade" }),
        userId: (0, import_pg_core.varchar)("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
        status: (0, import_pg_core.text)("status").default("active").notNull()
      },
      (t) => ({
        siteUserUnique: (0, import_pg_core.uniqueIndex)("site_purchasers_site_user_uidx").on(t.siteId, t.userId)
      })
    );
    siteSeniorEngineers = (0, import_pg_core.pgTable)(
      "site_senior_engineers",
      {
        id: (0, import_pg_core.serial)("id").primaryKey(),
        siteId: (0, import_pg_core.integer)("site_id").notNull().references(() => constructionSites.id, { onDelete: "cascade" }),
        userId: (0, import_pg_core.varchar)("user_id").notNull().references(() => users.id, { onDelete: "cascade" })
      },
      (t) => ({
        siteUserUnique: (0, import_pg_core.uniqueIndex)("site_senior_engineers_site_user_uidx").on(t.siteId, t.userId)
      })
    );
    materialTotals = (0, import_pg_core.pgTable)("material_totals", {
      id: (0, import_pg_core.serial)("id").primaryKey(),
      data: (0, import_pg_core.jsonb)("data").notNull(),
      file_name: (0, import_pg_core.text)("file_name").default("File").notNull(),
      createdAt: (0, import_pg_core.timestamp)("created_at", { withTimezone: true }).defaultNow().notNull(),
      updatedAt: (0, import_pg_core.timestamp)("updated_at", { withTimezone: true }).defaultNow().notNull(),
      siteId: (0, import_pg_core.integer)("site_id").notNull().unique().references(() => constructionSites.id, { onDelete: "cascade" })
    });
    stageMaterials = (0, import_pg_core.pgTable)("stage_materials", {
      id: (0, import_pg_core.serial)("id").primaryKey(),
      data: (0, import_pg_core.jsonb)("data").notNull(),
      createdAt: (0, import_pg_core.timestamp)("created_at", { withTimezone: true }).defaultNow().notNull(),
      updatedAt: (0, import_pg_core.timestamp)("updated_at", { withTimezone: true }).defaultNow().notNull(),
      siteId: (0, import_pg_core.integer)("site_id").notNull().unique().references(() => constructionSites.id, { onDelete: "cascade" })
    });
    extraMaterials = (0, import_pg_core.pgTable)("extra_materials", {
      id: (0, import_pg_core.serial)("id").primaryKey(),
      siteId: (0, import_pg_core.integer)("site_id").notNull().references(() => constructionSites.id, { onDelete: "cascade" }),
      productId: (0, import_pg_core.varchar)("product_id").notNull().references(() => productsInventory.id),
      purchase_qty: (0, import_pg_core.doublePrecision)("purchase_qty").default(0).notNull(),
      rate: (0, import_pg_core.doublePrecision)("rate"),
      amount: (0, import_pg_core.doublePrecision)("amount"),
      createdAt: (0, import_pg_core.timestamp)("created_at", { withTimezone: true }).defaultNow().notNull(),
      updatedAt: (0, import_pg_core.timestamp)("updated_at", { withTimezone: true }).defaultNow().notNull()
    });
    materialRequests = (0, import_pg_core.pgTable)(
      "material_requests",
      {
        id: (0, import_pg_core.serial)("id").primaryKey(),
        siteRequestId: (0, import_pg_core.integer)("site_request_id").default(0).notNull(),
        qty: (0, import_pg_core.doublePrecision)("qty").notNull(),
        priority: (0, import_pg_core.text)("priority").default("medium").notNull(),
        releasedQty: (0, import_pg_core.doublePrecision)("released_qty"),
        receivedQty: (0, import_pg_core.doublePrecision)("received_qty").default(0),
        status: stRequestStatusEnum("status").default("PENDING").notNull(),
        siteId: (0, import_pg_core.integer)("site_id").notNull().references(() => constructionSites.id),
        stageName: stStageNameEnum("stage_name"),
        createdAt: (0, import_pg_core.timestamp)("created_at", { withTimezone: true }).defaultNow().notNull(),
        updatedAt: (0, import_pg_core.timestamp)("updated_at", { withTimezone: true }).defaultNow().notNull(),
        /** Fulfillment SKU (set on purchaser release). Nullable when asked by nominal only. */
        productId: (0, import_pg_core.varchar)("product_id").references(() => productsInventory.id),
        /** Generic ask (Cement). Purchaser releases any child inventory SKU. */
        nominalId: (0, import_pg_core.integer)("nominal_id").references(() => productNominals.id, {
          onDelete: "set null"
        }),
        /** Optional multi-SKU release: [{ productId, qty }]. */
        releaseAllocations: (0, import_pg_core.jsonb)("release_allocations"),
        steelItes: (0, import_pg_core.jsonb)("steel_ites"),
        sanitaryImage: (0, import_pg_core.jsonb)("sanitary_image"),
        stageWiseQty: (0, import_pg_core.jsonb)("stage_wise_qty"),
        /** Receiving-issue / reissue fields (ST FE expects these to round-trip). */
        reReleasedQty: (0, import_pg_core.doublePrecision)("re_released_qty"),
        reReceivedQty: (0, import_pg_core.doublePrecision)("re_received_qty"),
        receivedInGoodCondition: (0, import_pg_core.boolean)("received_in_good_condition"),
        receivingIssueReason: (0, import_pg_core.text)("receiving_issue_reason"),
        extraStageWiseQty: (0, import_pg_core.jsonb)("extra_stage_wise_qty")
      },
      (t) => ({
        siteCreatedIdx: (0, import_pg_core.index)("material_requests_site_created_idx").on(t.siteId, t.createdAt),
        siteStatusIdx: (0, import_pg_core.index)("material_requests_site_status_idx").on(t.siteId, t.status),
        siteStageIdx: (0, import_pg_core.index)("material_requests_site_stage_idx").on(t.siteId, t.stageName),
        productCreatedIdx: (0, import_pg_core.index)("material_requests_product_created_idx").on(t.productId, t.createdAt),
        nominalIdx: (0, import_pg_core.index)("material_requests_nominal_id_idx").on(t.nominalId)
      })
    );
    materialRequestFulfillments = (0, import_pg_core.pgTable)(
      "material_request_fulfillments",
      {
        id: (0, import_pg_core.serial)("id").primaryKey(),
        materialRequestId: (0, import_pg_core.integer)("material_request_id").notNull().references(() => materialRequests.id, { onDelete: "cascade" }),
        transactionId: (0, import_pg_core.varchar)("transaction_id").notNull().references(() => transactions.id, { onDelete: "restrict" }),
        saleTransactionId: (0, import_pg_core.varchar)("sale_transaction_id").references(
          () => transactions.id,
          { onDelete: "set null" }
        ),
        status: (0, import_pg_core.text)("status").default("posted").notNull(),
        note: (0, import_pg_core.text)("note"),
        createdBy: (0, import_pg_core.varchar)("created_by").references(() => users.id, {
          onDelete: "set null"
        }),
        createdAt: (0, import_pg_core.timestamp)("created_at", { withTimezone: true }).defaultNow().notNull(),
        updatedAt: (0, import_pg_core.timestamp)("updated_at", { withTimezone: true }).defaultNow().notNull()
      },
      (t) => ({
        txnUnique: (0, import_pg_core.uniqueIndex)("material_request_fulfillments_txn_uidx").on(
          t.transactionId
        ),
        mrIdx: (0, import_pg_core.index)("material_request_fulfillments_mr_idx").on(t.materialRequestId),
        saleTxnIdx: (0, import_pg_core.index)("material_request_fulfillments_sale_txn_idx").on(
          t.saleTransactionId
        )
      })
    );
    requestImages = (0, import_pg_core.pgTable)("request_images", {
      id: (0, import_pg_core.serial)("id").primaryKey(),
      fileName: (0, import_pg_core.text)("file_name").notNull(),
      mimeType: (0, import_pg_core.text)("mime_type").default("image/webp").notNull(),
      size: (0, import_pg_core.integer)("size").default(0).notNull(),
      data: bytea("data").notNull(),
      createdAt: (0, import_pg_core.timestamp)("created_at", { withTimezone: true }).defaultNow().notNull()
    });
    requestStages = (0, import_pg_core.pgTable)(
      "request_stages",
      {
        id: (0, import_pg_core.serial)("id").primaryKey(),
        requestId: (0, import_pg_core.integer)("request_id").notNull().references(() => materialRequests.id, { onDelete: "cascade" }),
        stageName: stStageNameEnum("stage_name").notNull(),
        status: (0, import_pg_core.text)("status").notNull(),
        comment: (0, import_pg_core.text)("comment"),
        userId: (0, import_pg_core.varchar)("user_id").notNull().references(() => users.id),
        receivedAt: (0, import_pg_core.timestamp)("received_at", { withTimezone: true }),
        forwardAt: (0, import_pg_core.timestamp)("forward_at", { withTimezone: true }),
        stageImageId: (0, import_pg_core.integer)("stage_image_id").references(() => requestImages.id)
      },
      (t) => ({
        requestStageUnique: (0, import_pg_core.uniqueIndex)("request_stages_request_stage_uidx").on(
          t.requestId,
          t.stageName
        ),
        requestIdx: (0, import_pg_core.index)("request_stages_request_id_idx").on(t.requestId)
      })
    );
    dailyMaterialUpdates = (0, import_pg_core.pgTable)(
      "daily_material_updates",
      {
        id: (0, import_pg_core.serial)("id").primaryKey(),
        siteId: (0, import_pg_core.integer)("site_id").notNull().references(() => constructionSites.id, { onDelete: "cascade" }),
        date: (0, import_pg_core.timestamp)("date", { withTimezone: true }).notNull(),
        updatedBy: (0, import_pg_core.varchar)("updated_by"),
        createdAt: (0, import_pg_core.timestamp)("created_at", { withTimezone: true }).defaultNow().notNull(),
        updatedAt: (0, import_pg_core.timestamp)("updated_at", { withTimezone: true }).defaultNow().notNull(),
        rows: (0, import_pg_core.jsonb)("rows").default([]).notNull(),
        createdBy: (0, import_pg_core.varchar)("created_by"),
        createdByName: (0, import_pg_core.text)("created_by_name"),
        updatedByName: (0, import_pg_core.text)("updated_by_name")
      },
      (t) => ({
        siteDateUnique: (0, import_pg_core.uniqueIndex)("daily_material_updates_site_date_uidx").on(t.siteId, t.date),
        siteDateIdx: (0, import_pg_core.index)("daily_material_updates_site_date_idx").on(t.siteId, t.date)
      })
    );
    dailyIssueUpdates = (0, import_pg_core.pgTable)(
      "daily_issue_updates",
      {
        id: (0, import_pg_core.serial)("id").primaryKey(),
        siteId: (0, import_pg_core.integer)("site_id").notNull().references(() => constructionSites.id, { onDelete: "cascade" }),
        date: (0, import_pg_core.timestamp)("date", { withTimezone: true }).notNull(),
        rows: (0, import_pg_core.jsonb)("rows").default([]).notNull(),
        createdBy: (0, import_pg_core.varchar)("created_by"),
        createdByName: (0, import_pg_core.text)("created_by_name"),
        updatedBy: (0, import_pg_core.varchar)("updated_by"),
        updatedByName: (0, import_pg_core.text)("updated_by_name"),
        createdAt: (0, import_pg_core.timestamp)("created_at", { withTimezone: true }).defaultNow().notNull(),
        updatedAt: (0, import_pg_core.timestamp)("updated_at", { withTimezone: true }).defaultNow().notNull()
      },
      (t) => ({
        siteDateUnique: (0, import_pg_core.uniqueIndex)("daily_issue_updates_site_date_uidx").on(t.siteId, t.date),
        siteDateIdx: (0, import_pg_core.index)("daily_issue_updates_site_date_idx").on(t.siteId, t.date)
      })
    );
    dailySiteProgressUpdates = (0, import_pg_core.pgTable)(
      "daily_site_progress_updates",
      {
        id: (0, import_pg_core.serial)("id").primaryKey(),
        siteId: (0, import_pg_core.integer)("site_id").notNull().references(() => constructionSites.id, { onDelete: "cascade" }),
        date: (0, import_pg_core.timestamp)("date", { withTimezone: true }).notNull(),
        stage: (0, import_pg_core.text)("stage").default("").notNull(),
        workSummary: (0, import_pg_core.text)("work_summary").default("").notNull(),
        createdBy: (0, import_pg_core.varchar)("created_by"),
        createdByName: (0, import_pg_core.text)("created_by_name"),
        updatedBy: (0, import_pg_core.varchar)("updated_by"),
        updatedByName: (0, import_pg_core.text)("updated_by_name"),
        createdAt: (0, import_pg_core.timestamp)("created_at", { withTimezone: true }).defaultNow().notNull(),
        updatedAt: (0, import_pg_core.timestamp)("updated_at", { withTimezone: true }).defaultNow().notNull()
      },
      (t) => ({
        siteDateUnique: (0, import_pg_core.uniqueIndex)("daily_site_progress_updates_site_date_uidx").on(
          t.siteId,
          t.date
        ),
        siteDateIdx: (0, import_pg_core.index)("daily_site_progress_updates_site_date_idx").on(t.siteId, t.date)
      })
    );
    dailyUpdatePhotos = (0, import_pg_core.pgTable)(
      "daily_update_photos",
      {
        id: (0, import_pg_core.serial)("id").primaryKey(),
        siteId: (0, import_pg_core.integer)("site_id").notNull().references(() => constructionSites.id, { onDelete: "cascade" }),
        date: (0, import_pg_core.timestamp)("date", { withTimezone: true }).notNull(),
        category: (0, import_pg_core.text)("category").default("site_progress").notNull(),
        caption: (0, import_pg_core.text)("caption"),
        issueId: (0, import_pg_core.text)("issue_id"),
        fileName: (0, import_pg_core.text)("file_name").notNull(),
        mimeType: (0, import_pg_core.text)("mime_type").default("image/webp").notNull(),
        size: (0, import_pg_core.integer)("size").default(0).notNull(),
        data: bytea("data").notNull(),
        uploadedBy: (0, import_pg_core.varchar)("uploaded_by"),
        uploadedByName: (0, import_pg_core.text)("uploaded_by_name"),
        createdAt: (0, import_pg_core.timestamp)("created_at", { withTimezone: true }).defaultNow().notNull()
      },
      (t) => ({
        siteDateIdx: (0, import_pg_core.index)("daily_update_photos_site_date_idx").on(t.siteId, t.date),
        siteDateCatIdx: (0, import_pg_core.index)("daily_update_photos_site_date_cat_idx").on(
          t.siteId,
          t.date,
          t.category
        ),
        issueIdx: (0, import_pg_core.index)("daily_update_photos_issue_id_idx").on(t.issueId)
      })
    );
    contractorData = (0, import_pg_core.pgTable)("contractor_data", {
      id: (0, import_pg_core.serial)("id").primaryKey(),
      data: (0, import_pg_core.jsonb)("data").notNull(),
      createdAt: (0, import_pg_core.timestamp)("created_at", { withTimezone: true }).defaultNow().notNull(),
      updatedAt: (0, import_pg_core.timestamp)("updated_at", { withTimezone: true }).defaultNow().notNull(),
      siteId: (0, import_pg_core.integer)("site_id").notNull().unique().references(() => constructionSites.id, { onDelete: "cascade" })
    });
    agreementData = (0, import_pg_core.pgTable)(
      "agreement_data",
      {
        id: (0, import_pg_core.serial)("id").primaryKey(),
        data: (0, import_pg_core.jsonb)("data").notNull(),
        createdAt: (0, import_pg_core.timestamp)("created_at", { withTimezone: true }).defaultNow().notNull(),
        updatedAt: (0, import_pg_core.timestamp)("updated_at", { withTimezone: true }).defaultNow().notNull(),
        siteId: (0, import_pg_core.integer)("site_id").notNull().references(() => constructionSites.id, { onDelete: "cascade" })
      },
      (t) => ({
        siteCreatedIdx: (0, import_pg_core.index)("agreement_data_site_created_idx").on(t.siteId, t.createdAt)
      })
    );
    constructionSitesRelations = (0, import_drizzle_orm.relations)(constructionSites, ({ one, many }) => ({
      updatedByUser: one(users, {
        fields: [constructionSites.updated_by],
        references: [users.id]
      }),
      product: one(productsInventory, {
        fields: [constructionSites.productId],
        references: [productsInventory.id]
      }),
      supervisors: many(siteSupervisors),
      purchasers: many(sitePurchasers),
      seniorEngineers: many(siteSeniorEngineers),
      materialTotal: many(materialTotals),
      stageMaterial: many(stageMaterials),
      extraMaterials: many(extraMaterials),
      requests: many(materialRequests),
      contractorData: many(contractorData),
      agreementData: many(agreementData),
      dailyMaterialUpdates: many(dailyMaterialUpdates),
      dailyIssueUpdates: many(dailyIssueUpdates),
      dailySiteProgressUpdates: many(dailySiteProgressUpdates),
      dailyUpdatePhotos: many(dailyUpdatePhotos)
    }));
    plotSizesRelations = (0, import_drizzle_orm.relations)(plotSizes, ({ many }) => ({
      stages: many(stages)
    }));
    stagesRelations = (0, import_drizzle_orm.relations)(stages, ({ one, many }) => ({
      plotSize: one(plotSizes, {
        fields: [stages.plotSizeId],
        references: [plotSizes.id]
      }),
      items: many(stageItems)
    }));
    stageItemsRelations = (0, import_drizzle_orm.relations)(stageItems, ({ one }) => ({
      stage: one(stages, {
        fields: [stageItems.stageId],
        references: [stages.id]
      }),
      product: one(productsInventory, {
        fields: [stageItems.productId],
        references: [productsInventory.id]
      })
    }));
    siteSupervisorsRelations = (0, import_drizzle_orm.relations)(siteSupervisors, ({ one }) => ({
      site: one(constructionSites, {
        fields: [siteSupervisors.siteId],
        references: [constructionSites.id]
      }),
      user: one(users, {
        fields: [siteSupervisors.userId],
        references: [users.id]
      })
    }));
    sitePurchasersRelations = (0, import_drizzle_orm.relations)(sitePurchasers, ({ one }) => ({
      site: one(constructionSites, {
        fields: [sitePurchasers.siteId],
        references: [constructionSites.id]
      }),
      user: one(users, {
        fields: [sitePurchasers.userId],
        references: [users.id]
      })
    }));
    siteSeniorEngineersRelations = (0, import_drizzle_orm.relations)(siteSeniorEngineers, ({ one }) => ({
      site: one(constructionSites, {
        fields: [siteSeniorEngineers.siteId],
        references: [constructionSites.id]
      }),
      user: one(users, {
        fields: [siteSeniorEngineers.userId],
        references: [users.id]
      })
    }));
    materialRequestsRelations = (0, import_drizzle_orm.relations)(materialRequests, ({ one, many }) => ({
      site: one(constructionSites, {
        fields: [materialRequests.siteId],
        references: [constructionSites.id]
      }),
      product: one(productsInventory, {
        fields: [materialRequests.productId],
        references: [productsInventory.id]
      }),
      stages: many(requestStages),
      fulfillments: many(materialRequestFulfillments)
    }));
    materialRequestFulfillmentsRelations = (0, import_drizzle_orm.relations)(
      materialRequestFulfillments,
      ({ one }) => ({
        request: one(materialRequests, {
          fields: [materialRequestFulfillments.materialRequestId],
          references: [materialRequests.id]
        }),
        transaction: one(transactions, {
          fields: [materialRequestFulfillments.transactionId],
          references: [transactions.id]
        }),
        saleTransaction: one(transactions, {
          fields: [materialRequestFulfillments.saleTransactionId],
          references: [transactions.id]
        }),
        createdByUser: one(users, {
          fields: [materialRequestFulfillments.createdBy],
          references: [users.id]
        })
      })
    );
    requestStagesRelations = (0, import_drizzle_orm.relations)(requestStages, ({ one }) => ({
      request: one(materialRequests, {
        fields: [requestStages.requestId],
        references: [materialRequests.id]
      }),
      user: one(users, {
        fields: [requestStages.userId],
        references: [users.id]
      }),
      stageImage: one(requestImages, {
        fields: [requestStages.stageImageId],
        references: [requestImages.id]
      })
    }));
  }
});

// src/shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  USER_ROLES: () => USER_ROLES,
  accountPayableDestinationBalances: () => accountPayableDestinationBalances,
  accountPayableDestinationBalancesRelations: () => accountPayableDestinationBalancesRelations,
  accountPayableProductionJunction: () => accountPayableProductionJunction,
  accountPayableProductionJunctionRelations: () => accountPayableProductionJunctionRelations,
  accountPayableStatusEnum: () => accountPayableStatusEnum,
  accountPayables: () => accountPayables,
  accountPayablesRelations: () => accountPayablesRelations,
  accountReceivableCompanyBalances: () => accountReceivableCompanyBalances,
  accountReceivableCompanyBalancesRelations: () => accountReceivableCompanyBalancesRelations,
  accountReceivableStatusEnum: () => accountReceivableStatusEnum,
  accountReceivables: () => accountReceivables,
  accountReceivablesRelations: () => accountReceivablesRelations,
  accountStatusEnum: () => accountStatusEnum,
  accountTypeEnum: () => accountTypeEnum,
  accounts: () => accounts,
  accountsRelations: () => accountsRelations,
  agencies: () => agencies,
  agenciesRelations: () => agenciesRelations,
  agencyStatusEnum: () => agencyStatusEnum,
  agreementData: () => agreementData,
  batchInventory: () => batchInventory,
  batchInventoryRelations: () => batchInventoryRelations,
  batchLocationEnum: () => batchLocationEnum,
  batchSaleJunction: () => batchSaleJunction,
  batchSaleJunctionRelations: () => batchSaleJunctionRelations,
  batchStatusEnum: () => batchStatusEnum,
  bytea: () => bytea,
  companies: () => companies,
  constructionCategoryEnum: () => constructionCategoryEnum,
  constructionSites: () => constructionSites,
  constructionSitesRelations: () => constructionSitesRelations,
  contractorData: () => contractorData,
  createPurchaserWithUserSchema: () => createPurchaserWithUserSchema,
  dailyIssueUpdates: () => dailyIssueUpdates,
  dailyMaterialUpdates: () => dailyMaterialUpdates,
  dailySiteProgressUpdates: () => dailySiteProgressUpdates,
  dailyUpdatePhotos: () => dailyUpdatePhotos,
  extraMaterials: () => extraMaterials,
  insertAccountPayableProductionJunctionSchema: () => insertAccountPayableProductionJunctionSchema,
  insertAccountPayableSchema: () => insertAccountPayableSchema,
  insertAccountReceivableSchema: () => insertAccountReceivableSchema,
  insertAccountSchema: () => insertAccountSchema,
  insertAgencySchema: () => insertAgencySchema,
  insertBatchInventorySchema: () => insertBatchInventorySchema,
  insertBatchSaleJunctionSchema: () => insertBatchSaleJunctionSchema,
  insertCompanySchema: () => insertCompanySchema,
  insertInvoiceProductJunctionSchema: () => insertInvoiceProductJunctionSchema,
  insertInvoiceSchema: () => insertInvoiceSchema,
  insertProductNominalSchema: () => insertProductNominalSchema,
  insertProductSchema: () => insertProductSchema,
  insertPurchaserAccountPayableJunctionSchema: () => insertPurchaserAccountPayableJunctionSchema,
  insertPurchaserSchema: () => insertPurchaserSchema,
  insertPurchasersProductJunctionSchema: () => insertPurchasersProductJunctionSchema,
  insertTransactionProductJunctionSchema: () => insertTransactionProductJunctionSchema,
  insertTransactionProductSaleJunctionSchema: () => insertTransactionProductSaleJunctionSchema,
  insertTransactionSchema: () => insertTransactionSchema,
  insertTransactionSchemaPartial: () => insertTransactionSchemaPartial,
  insertUserSchema: () => insertUserSchema,
  invoiceProductJunction: () => invoiceProductJunction,
  invoiceProductJunctionRelations: () => invoiceProductJunctionRelations,
  invoiceStatusEnum: () => invoiceStatusEnum,
  invoices: () => invoices,
  invoicesRelations: () => invoicesRelations,
  materialRequestFulfillments: () => materialRequestFulfillments,
  materialRequestFulfillmentsRelations: () => materialRequestFulfillmentsRelations,
  materialRequests: () => materialRequests,
  materialRequestsRelations: () => materialRequestsRelations,
  materialTotals: () => materialTotals,
  modeOfPaymentEnum: () => modeOfPaymentEnum,
  payableStatusEnum: () => payableStatusEnum,
  plotSizes: () => plotSizes,
  plotSizesRelations: () => plotSizesRelations,
  productNominals: () => productNominals,
  productsInventory: () => productsInventory,
  productsInventoryRelationsExtended: () => productsInventoryRelationsExtended,
  purchaserAccountPayableJunction: () => purchaserAccountPayableJunction,
  purchaserAccountPayableJunctionRelations: () => purchaserAccountPayableJunctionRelations,
  purchaserStatusEnum: () => purchaserStatusEnum,
  purchasers: () => purchasers,
  purchasersProductJunction: () => purchasersProductJunction,
  purchasersProductJunctionRelations: () => purchasersProductJunctionRelations,
  purchasersRelations: () => purchasersRelations,
  receivableStatusEnum: () => receivableStatusEnum,
  refreshTokens: () => refreshTokens,
  requestImages: () => requestImages,
  requestStages: () => requestStages,
  requestStagesRelations: () => requestStagesRelations,
  sitePurchasers: () => sitePurchasers,
  sitePurchasersRelations: () => sitePurchasersRelations,
  siteSeniorEngineers: () => siteSeniorEngineers,
  siteSeniorEngineersRelations: () => siteSeniorEngineersRelations,
  siteSupervisors: () => siteSupervisors,
  siteSupervisorsRelations: () => siteSupervisorsRelations,
  stRequestStatusEnum: () => stRequestStatusEnum,
  stStageNameEnum: () => stStageNameEnum,
  stageItems: () => stageItems,
  stageItemsRelations: () => stageItemsRelations,
  stageMaterials: () => stageMaterials,
  stages: () => stages,
  stagesRelations: () => stagesRelations,
  stockDestinationEnum: () => stockDestinationEnum,
  transactionProductJunction: () => transactionProductJunction,
  transactionProductJunctionRelations: () => transactionProductJunctionRelations,
  transactionProductSaleJunction: () => transactionProductSaleJunction,
  transactionTypeEnum: () => transactionTypeEnum,
  transactions: () => transactions,
  transactionsRelations: () => transactionsRelations,
  userRoleEnum: () => userRoleEnum,
  userStatusEnum: () => userStatusEnum,
  users: () => users
});
var import_drizzle_orm2, import_pg_core2, import_drizzle_zod, import_zod, import_drizzle_orm3, accountStatusEnum, accountTypeEnum, accountPayableStatusEnum, accountReceivableStatusEnum, purchaserStatusEnum, agencyStatusEnum, invoiceStatusEnum, constructionCategoryEnum, transactionTypeEnum, modeOfPaymentEnum, payableStatusEnum, receivableStatusEnum, userRoleEnum, USER_ROLES, userStatusEnum, stockDestinationEnum, batchLocationEnum, accounts, insertAccountSchema, users, refreshTokens, companies, normalizeUserRoleInput, insertUserSchema, insertCompanySchema, agencies, insertAgencySchema, productNominals, insertProductNominalSchema, productsInventory, insertProductSchema, accountPayables, accountPayableProductionJunction, insertAccountPayableSchema, insertAccountPayableProductionJunctionSchema, accountPayablesRelations, accountPayableProductionJunctionRelations, accountReceivables, accountReceivableCompanyBalances, accountPayableDestinationBalances, purchasers, purchasersProductJunction, invoices, invoiceProductJunction, purchaserAccountPayableJunction, transactions, batchStatusEnum, batchInventory, batchSaleJunction, transactionProductJunction, transactionProductSaleJunction, arCompanyBalanceEntrySchema, insertAccountReceivableSchema, insertPurchaserSchema, createPurchaserWithUserSchema, insertPurchasersProductJunctionSchema, insertInvoiceSchema, insertInvoiceProductJunctionSchema, insertPurchaserAccountPayableJunctionSchema, insertTransactionSchemaBase, insertTransactionSchema, insertTransactionSchemaPartial, insertBatchInventorySchema, insertBatchSaleJunctionSchema, insertTransactionProductJunctionSchema, insertTransactionProductSaleJunctionSchema, agenciesRelations, accountReceivablesRelations, accountReceivableCompanyBalancesRelations, accountPayableDestinationBalancesRelations, purchasersRelations, purchasersProductJunctionRelations, invoicesRelations, invoiceProductJunctionRelations, purchaserAccountPayableJunctionRelations, transactionsRelations, accountsRelations, productsInventoryRelationsExtended, batchInventoryRelations, batchSaleJunctionRelations, transactionProductJunctionRelations;
var init_schema = __esm({
  "src/shared/schema.ts"() {
    "use strict";
    import_drizzle_orm2 = require("drizzle-orm");
    import_pg_core2 = require("drizzle-orm/pg-core");
    import_drizzle_zod = require("drizzle-zod");
    import_zod = require("zod");
    import_drizzle_orm3 = require("drizzle-orm");
    init_site_ops_schema();
    accountStatusEnum = (0, import_pg_core2.pgEnum)("account_status", ["active", "inactive"]);
    accountTypeEnum = (0, import_pg_core2.pgEnum)("account_type", ["petty", "bank", "cash"]);
    accountPayableStatusEnum = (0, import_pg_core2.pgEnum)("account_payable_status", ["active", "inactive"]);
    accountReceivableStatusEnum = (0, import_pg_core2.pgEnum)("account_receivable_status", ["active", "inactive"]);
    purchaserStatusEnum = (0, import_pg_core2.pgEnum)("purchaser_status", ["active", "inactive"]);
    agencyStatusEnum = (0, import_pg_core2.pgEnum)("agency_status", ["active", "inactive"]);
    invoiceStatusEnum = (0, import_pg_core2.pgEnum)("invoice_status", ["pending", "paid", "cancelled"]);
    constructionCategoryEnum = (0, import_pg_core2.pgEnum)("construction_category", ["grey", "finishing", "both"]);
    transactionTypeEnum = (0, import_pg_core2.pgEnum)("transaction_type", [
      "deposit",
      "transfer",
      "transfer_out",
      "transfer_in",
      "purchase",
      "purchase_return",
      "sale",
      "sale_return",
      "advance_purchase_inventory",
      "advance_sale_payment",
      "advance_purchase_payment",
      "advance_sale_inventory",
      "asset_purchase",
      "loan",
      "loan_return",
      "other_expense",
      "lost_and_damage",
      "pay_able",
      "receive_able",
      "payable_advance",
      "receivable_advance",
      "pay_able_client",
      "receive_able_vendor",
      "payroll",
      "fixed_utility",
      "fixed_expense",
      "miscellaneous",
      "dispatch_freight_settlement",
      "dispatch_outbound_freight_settlement",
      "dispatch_return_freight_settlement",
      "dispatch_purchase",
      "dispatch_sale",
      "dispatch_purchase_return",
      "dispatch_sale_return",
      /** Stub purchase for MIG-OPEN batches — hidden from daily books / purchase lists */
      "migration_opening"
    ]);
    modeOfPaymentEnum = (0, import_pg_core2.pgEnum)("mode_of_payment", ["check", "cash", "bank_transfer", "pay_order"]);
    payableStatusEnum = (0, import_pg_core2.pgEnum)("payable_status", ["pending", "partial_pending", "paid"]);
    receivableStatusEnum = (0, import_pg_core2.pgEnum)("receivable_status", ["pending", "partial_pending", "paid"]);
    userRoleEnum = (0, import_pg_core2.pgEnum)("user_role", [
      "admin",
      "seller",
      "purchaser",
      "accountant",
      "super_admin",
      "director",
      "qa",
      "supervisor",
      "sr_engineer"
    ]);
    USER_ROLES = [
      "admin",
      "seller",
      "purchaser",
      "accountant",
      "super_admin",
      "director",
      "qa",
      "supervisor",
      "sr_engineer"
    ];
    userStatusEnum = (0, import_pg_core2.pgEnum)("user_status", ["active", "inactive"]);
    stockDestinationEnum = (0, import_pg_core2.pgEnum)("stock_destination", ["warehouse", "client"]);
    batchLocationEnum = (0, import_pg_core2.pgEnum)("batch_location", ["warehouse", "at_client"]);
    accounts = (0, import_pg_core2.pgTable)("accounts", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
      name: (0, import_pg_core2.varchar)("name", { length: 100 }).notNull(),
      account_number: (0, import_pg_core2.varchar)("account_number", { length: 50 }).notNull().unique(),
      handler: (0, import_pg_core2.varchar)("handler", { length: 100 }),
      account_type: accountTypeEnum("account_type").notNull(),
      balance: (0, import_pg_core2.real)("balance").default(0).notNull(),
      status: accountStatusEnum("status").default("active").notNull(),
      city: (0, import_pg_core2.varchar)("city", { length: 100 }),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
      updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
    });
    insertAccountSchema = (0, import_drizzle_zod.createInsertSchema)(accounts).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      name: import_zod.z.string().min(1, "Account name is required").max(100, "Name must be 100 characters or less"),
      account_number: import_zod.z.string().min(1, "Account number is required").max(50, "Account number must be 50 characters or less"),
      handler: import_zod.z.string().max(100, "Handler must be 100 characters or less").optional(),
      account_type: import_zod.z.enum(["petty", "bank", "cash"], { required_error: "Account type is required" }),
      balance: import_zod.z.number({ required_error: "Initial balance is required" }).min(0, "Balance must be non-negative"),
      status: import_zod.z.enum(["active", "inactive"]).default("active"),
      city: import_zod.z.string().min(1, "City is required").max(100, "City must be 100 characters or less")
    });
    users = (0, import_pg_core2.pgTable)("users", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
      name: (0, import_pg_core2.varchar)("name", { length: 150 }).notNull(),
      email: (0, import_pg_core2.varchar)("email", { length: 255 }).notNull().unique(),
      phone: (0, import_pg_core2.varchar)("phone", { length: 30 }),
      password: (0, import_pg_core2.text)("password").notNull(),
      role: userRoleEnum("role").default("accountant").notNull(),
      status: userStatusEnum("status").default("active").notNull(),
      /** Optional 1:1 link when role=purchaser (FK enforced in DB) */
      purchaser_id: (0, import_pg_core2.varchar)("purchaser_id").unique(),
      /** Site Tracking User fields (merged; phone ≈ ST `number`) */
      cnic: (0, import_pg_core2.varchar)("cnic", { length: 30 }).default("").notNull(),
      gender: (0, import_pg_core2.varchar)("gender", { length: 20 }).default("").notNull(),
      purchaser_all_products: (0, import_pg_core2.boolean)("purchaser_all_products").default(false).notNull(),
      already_assigned: (0, import_pg_core2.boolean)("already_assigned").default(false).notNull(),
      is_edit: (0, import_pg_core2.boolean)("is_edit").default(false).notNull(),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
      updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
    });
    refreshTokens = (0, import_pg_core2.pgTable)("refresh_tokens", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
      user_id: (0, import_pg_core2.varchar)("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
      token: (0, import_pg_core2.text)("token").notNull().unique(),
      expires_at: (0, import_pg_core2.timestamp)("expires_at").notNull(),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull()
    });
    companies = (0, import_pg_core2.pgTable)("companies", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
      company_name: (0, import_pg_core2.varchar)("company_name", { length: 200 }).notNull(),
      company_address: (0, import_pg_core2.text)("company_address"),
      city: (0, import_pg_core2.varchar)("city", { length: 100 }),
      tax_number: (0, import_pg_core2.varchar)("tax_number", { length: 50 }),
      /** Optional folder key under /images/{letterhead_key}/ for print letterheads */
      letterhead_key: (0, import_pg_core2.varchar)("letterhead_key", { length: 100 }),
      /** Optional link: many companies may share one purchaser; each company has at most one */
      purchaser_id: (0, import_pg_core2.varchar)("purchaser_id"),
      /** Optional link: many companies may share one accountant; each company has at most one */
      accountant_id: (0, import_pg_core2.varchar)("accountant_id"),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
      updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
    });
    normalizeUserRoleInput = (val) => {
      const r = String(val ?? "").trim().toLowerCase().replace(/\s+/g, "_");
      if (r === "account") return "accountant";
      if (r === "qs") return "qa";
      if (r === "super_admin") return "admin";
      if (r === "site_supervisor" || r === "site-supervisor") return "supervisor";
      if (r === "sr.engineer" || r === "srengineer" || r === "senior_engineer") return "sr_engineer";
      return r;
    };
    insertUserSchema = (0, import_drizzle_zod.createInsertSchema)(users).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      name: import_zod.z.string().min(1, "Name is required").max(150, "Name must be 150 characters or less"),
      email: import_zod.z.string().email("Invalid email format").min(1, "Email is required").max(255, "Email must be 255 characters or less"),
      phone: import_zod.z.string().max(30, "Phone number must be 30 characters or less").optional().or(import_zod.z.literal("")),
      password: import_zod.z.string().min(8, "Password must be at least 8 characters"),
      role: import_zod.z.preprocess(
        normalizeUserRoleInput,
        import_zod.z.enum([
          "admin",
          "seller",
          "purchaser",
          "accountant",
          "director",
          "qa",
          "supervisor",
          "sr_engineer"
        ]).default("accountant")
      ),
      status: import_zod.z.enum(["active", "inactive"]).default("active"),
      purchaser_id: import_zod.z.string().uuid("Invalid purchaser").optional().nullable().or(import_zod.z.literal("")),
      cnic: import_zod.z.string().max(30).optional().or(import_zod.z.literal("")),
      gender: import_zod.z.string().max(20).optional().or(import_zod.z.literal("")),
      purchaser_all_products: import_zod.z.boolean().optional(),
      already_assigned: import_zod.z.boolean().optional(),
      is_edit: import_zod.z.boolean().optional()
    });
    insertCompanySchema = (0, import_drizzle_zod.createInsertSchema)(companies).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      company_name: import_zod.z.string().min(1, "Company name is required").max(200),
      company_address: import_zod.z.string().optional().nullable().or(import_zod.z.literal("")),
      city: import_zod.z.string().max(100).optional().nullable().or(import_zod.z.literal("")),
      tax_number: import_zod.z.string().max(50).optional().nullable().or(import_zod.z.literal("")),
      letterhead_key: import_zod.z.string().max(100).optional().nullable().or(import_zod.z.literal("")),
      purchaser_id: import_zod.z.string().uuid("Invalid purchaser").optional().nullable().or(import_zod.z.literal("")),
      accountant_id: import_zod.z.string().uuid("Invalid accountant").optional().nullable().or(import_zod.z.literal(""))
    });
    agencies = (0, import_pg_core2.pgTable)("agencies", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
      agency_name: (0, import_pg_core2.varchar)("agency_name", { length: 200 }).notNull(),
      address: (0, import_pg_core2.text)("address"),
      city: (0, import_pg_core2.varchar)("city", { length: 100 }),
      phone: (0, import_pg_core2.varchar)("phone", { length: 30 }),
      status: agencyStatusEnum("status").default("active").notNull(),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
      updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
    });
    insertAgencySchema = (0, import_drizzle_zod.createInsertSchema)(agencies).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      agency_name: import_zod.z.string().min(1, "Agency name is required").max(200),
      address: import_zod.z.string().optional().nullable().or(import_zod.z.literal("")),
      city: import_zod.z.string().max(100).optional().nullable().or(import_zod.z.literal("")),
      phone: import_zod.z.string().max(30).optional().nullable().or(import_zod.z.literal("")),
      status: import_zod.z.enum(["active", "inactive"]).default("active")
    });
    productNominals = (0, import_pg_core2.pgTable)("product_nominals", {
      id: (0, import_pg_core2.serial)("id").primaryKey(),
      name: (0, import_pg_core2.text)("name").notNull(),
      unit: (0, import_pg_core2.text)("unit"),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
      updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
    });
    insertProductNominalSchema = import_zod.z.object({
      name: import_zod.z.string().min(1, "Name is required").max(150),
      unit: import_zod.z.string().max(50).optional().nullable()
    });
    productsInventory = (0, import_pg_core2.pgTable)("products_inventory", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
      name: (0, import_pg_core2.varchar)("name", { length: 150 }).notNull(),
      brand: (0, import_pg_core2.varchar)("brand", { length: 100 }),
      unit: (0, import_pg_core2.varchar)("unit", { length: 50 }),
      quantity: (0, import_pg_core2.real)("quantity").default(0).notNull(),
      current_price: (0, import_pg_core2.real)("current_price").default(0).notNull(),
      product_category: (0, import_pg_core2.varchar)("product_category", { length: 100 }),
      construction_category: constructionCategoryEnum("construction_category"),
      company_id: (0, import_pg_core2.varchar)("company_id").references(() => companies.id),
      company_name: (0, import_pg_core2.varchar)("company_name", { length: 200 }),
      /** Required parent generic material (site ask layer). */
      nominal_id: (0, import_pg_core2.integer)("nominal_id").references(() => productNominals.id, {
        onDelete: "set null"
      }),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
      updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
    });
    insertProductSchema = (0, import_drizzle_zod.createInsertSchema)(productsInventory).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      name: import_zod.z.string().min(1, "Product name is required").max(150, "Name must be 150 characters or less"),
      brand: import_zod.z.string().max(100, "Brand must be 100 characters or less").optional(),
      unit: import_zod.z.string().max(50, "Unit must be 50 characters or less").optional(),
      quantity: import_zod.z.number().min(0, "Quantity must be non-negative").default(0),
      current_price: import_zod.z.number().min(0, "Price must be non-negative").optional(),
      product_category: import_zod.z.string().max(100, "Product category must be 100 characters or less").optional(),
      construction_category: import_zod.z.enum(["grey", "finishing", "both"]).optional(),
      company_id: import_zod.z.string().optional(),
      company_name: import_zod.z.string().max(200, "Company name must be 200 characters or less").optional(),
      nominal_id: import_zod.z.number().int().positive({
        message: "Generic material (parent) is required"
      })
    });
    accountPayables = (0, import_pg_core2.pgTable)("account_payables", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
      ap_id: (0, import_pg_core2.varchar)("ap_id", { length: 20 }).notNull().unique(),
      name: (0, import_pg_core2.varchar)("name", { length: 150 }).notNull(),
      number: (0, import_pg_core2.varchar)("number", { length: 30 }),
      email: (0, import_pg_core2.varchar)("email", { length: 255 }),
      address: (0, import_pg_core2.text)("address"),
      city: (0, import_pg_core2.varchar)("city", { length: 100 }),
      status: accountPayableStatusEnum("status").default("active").notNull(),
      balance: (0, import_pg_core2.decimal)("balance", { precision: 15, scale: 2 }).default("0.00").notNull(),
      initial_balance: (0, import_pg_core2.decimal)("initial_balance", { precision: 15, scale: 2 }),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
      updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
    });
    accountPayableProductionJunction = (0, import_pg_core2.pgTable)("account_payable_production_junction", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
      account_payable_id: (0, import_pg_core2.varchar)("account_payable_id").notNull().references(() => accountPayables.id),
      product_id: (0, import_pg_core2.varchar)("product_id").notNull().references(() => productsInventory.id),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
      updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
    });
    insertAccountPayableSchema = (0, import_drizzle_zod.createInsertSchema)(accountPayables).omit({
      id: true,
      ap_id: true,
      balance: true,
      initial_balance: true,
      created_at: true,
      updated_at: true
    }).extend({
      name: import_zod.z.string().min(1, "Account Payable name is required").max(150, "Name must be 150 characters or less"),
      number: import_zod.z.string().max(30, "Contact number must be 30 characters or less").optional(),
      email: import_zod.z.string().email("Invalid email").max(255).optional().or(import_zod.z.literal("")),
      address: import_zod.z.string().optional(),
      city: import_zod.z.string().max(100, "City must be 100 characters or less").optional(),
      status: import_zod.z.enum(["active", "inactive"]).default("active"),
      initial_balance: import_zod.z.union([import_zod.z.string(), import_zod.z.number()]).optional().transform((val) => {
        if (val === void 0 || val === null || val === "") return void 0;
        return typeof val === "string" ? val : val.toString();
      })
    });
    insertAccountPayableProductionJunctionSchema = (0, import_drizzle_zod.createInsertSchema)(accountPayableProductionJunction).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      account_payable_id: import_zod.z.string().min(1, "Account Payable ID is required"),
      product_id: import_zod.z.string().min(1, "Product ID is required")
    });
    accountPayablesRelations = (0, import_drizzle_orm3.relations)(accountPayables, ({ many }) => ({
      accountPayableProductionJunction: many(accountPayableProductionJunction),
      purchaserAccountPayableJunction: many(purchaserAccountPayableJunction),
      transactions: many(transactions)
      // payables table removed - use transactions table instead
      // destinationBalances linked in accountPayableDestinationBalancesRelations below
    }));
    accountPayableProductionJunctionRelations = (0, import_drizzle_orm3.relations)(accountPayableProductionJunction, ({ one }) => ({
      accountPayable: one(accountPayables, {
        fields: [accountPayableProductionJunction.account_payable_id],
        references: [accountPayables.id]
      }),
      product: one(productsInventory, {
        fields: [accountPayableProductionJunction.product_id],
        references: [productsInventory.id]
      })
    }));
    accountReceivables = (0, import_pg_core2.pgTable)("account_receivables", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
      ar_id: (0, import_pg_core2.varchar)("ar_id", { length: 20 }).notNull().unique(),
      name: (0, import_pg_core2.varchar)("name", { length: 150 }).notNull(),
      number: (0, import_pg_core2.varchar)("number", { length: 30 }),
      cnic: (0, import_pg_core2.varchar)("cnic", { length: 25 }),
      city: (0, import_pg_core2.varchar)("city", { length: 100 }),
      address: (0, import_pg_core2.text)("address"),
      status: accountReceivableStatusEnum("status").default("active").notNull(),
      balance: (0, import_pg_core2.decimal)("balance", { precision: 15, scale: 2 }).default("0.00").notNull(),
      initial_balance: (0, import_pg_core2.decimal)("initial_balance", { precision: 15, scale: 2 }),
      construction_category: constructionCategoryEnum("construction_category"),
      agency_id: (0, import_pg_core2.varchar)("agency_id").references(() => agencies.id),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
      updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
    });
    accountReceivableCompanyBalances = (0, import_pg_core2.pgTable)(
      "account_receivable_company_balances",
      {
        id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
        account_receivable_id: (0, import_pg_core2.varchar)("account_receivable_id").notNull().references(() => accountReceivables.id, { onDelete: "cascade" }),
        company_id: (0, import_pg_core2.varchar)("company_id").notNull().references(() => companies.id),
        initial_balance: (0, import_pg_core2.decimal)("initial_balance", { precision: 15, scale: 2 }).default("0.00").notNull(),
        balance: (0, import_pg_core2.decimal)("balance", { precision: 15, scale: 2 }).default("0.00").notNull(),
        created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
        updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
      },
      (table) => ({
        arCompanyUnique: (0, import_pg_core2.uniqueIndex)("ar_company_balances_ar_company_uidx").on(
          table.account_receivable_id,
          table.company_id
        ),
        arIdIdx: (0, import_pg_core2.index)("ar_company_balances_ar_id_idx").on(table.account_receivable_id),
        companyIdIdx: (0, import_pg_core2.index)("ar_company_balances_company_id_idx").on(table.company_id)
      })
    );
    accountPayableDestinationBalances = (0, import_pg_core2.pgTable)(
      "account_payable_destination_balances",
      {
        id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
        account_payable_id: (0, import_pg_core2.varchar)("account_payable_id").notNull().references(() => accountPayables.id, { onDelete: "cascade" }),
        destination: (0, import_pg_core2.varchar)("destination", { length: 20 }).notNull(),
        account_receivable_id: (0, import_pg_core2.varchar)("account_receivable_id").references(
          () => accountReceivables.id,
          { onDelete: "cascade" }
        ),
        initial_balance: (0, import_pg_core2.decimal)("initial_balance", { precision: 15, scale: 2 }).default("0.00").notNull(),
        balance: (0, import_pg_core2.decimal)("balance", { precision: 15, scale: 2 }).default("0.00").notNull(),
        created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
        updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
      },
      (table) => ({
        apIdIdx: (0, import_pg_core2.index)("ap_dest_balances_ap_id_idx").on(table.account_payable_id),
        arIdIdx: (0, import_pg_core2.index)("ap_dest_balances_ar_id_idx").on(table.account_receivable_id)
      })
    );
    purchasers = (0, import_pg_core2.pgTable)("purchasers", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
      name: (0, import_pg_core2.varchar)("name", { length: 150 }).notNull(),
      number: (0, import_pg_core2.varchar)("number", { length: 30 }),
      cnic: (0, import_pg_core2.varchar)("cnic", { length: 25 }),
      city: (0, import_pg_core2.varchar)("city", { length: 100 }),
      status: purchaserStatusEnum("status").default("active").notNull(),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
      updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
    });
    purchasersProductJunction = (0, import_pg_core2.pgTable)("purchasers_product_junction", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
      purchaser_id: (0, import_pg_core2.varchar)("purchaser_id").notNull().references(() => purchasers.id),
      product_id: (0, import_pg_core2.varchar)("product_id").notNull().references(() => productsInventory.id),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
      updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
    });
    invoices = (0, import_pg_core2.pgTable)("invoices", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
      account_receivable_id: (0, import_pg_core2.varchar)("account_receivable_id").notNull().references(() => accountReceivables.id),
      invoice_number: (0, import_pg_core2.varchar)("invoice_number", { length: 50 }).notNull().unique(),
      total_amount: (0, import_pg_core2.decimal)("total_amount", { precision: 12, scale: 2 }).default("0.00").notNull(),
      status: invoiceStatusEnum("status").default("pending").notNull(),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
      updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
    });
    invoiceProductJunction = (0, import_pg_core2.pgTable)("invoice_product_junction", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
      invoice_id: (0, import_pg_core2.varchar)("invoice_id").notNull().references(() => invoices.id),
      product_id: (0, import_pg_core2.varchar)("product_id").notNull().references(() => productsInventory.id),
      units_of_product: (0, import_pg_core2.integer)("units_of_product").notNull(),
      amount_of_product: (0, import_pg_core2.decimal)("amount_of_product", { precision: 12, scale: 2 }).default("0.00").notNull(),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
      updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
    });
    purchaserAccountPayableJunction = (0, import_pg_core2.pgTable)("purchaser_account_payable_junction", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
      purchaser_id: (0, import_pg_core2.varchar)("purchaser_id").notNull().references(() => purchasers.id),
      account_payable_id: (0, import_pg_core2.varchar)("account_payable_id").notNull().references(() => accountPayables.id),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
      updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
    });
    transactions = (0, import_pg_core2.pgTable)("transactions", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
      /** Human-readable UID: txn-26oct2026-000000 (date rolls daily; seq per day). Filled by DB trigger. */
      txn_uid: (0, import_pg_core2.varchar)("txn_uid", { length: 32 }).notNull().default(""),
      type: transactionTypeEnum("type").notNull(),
      source_account_id: (0, import_pg_core2.varchar)("source_account_id").references(() => accounts.id),
      destination_account_id: (0, import_pg_core2.varchar)("destination_account_id").references(() => accounts.id),
      total_amount: (0, import_pg_core2.decimal)("total_amount", { precision: 15, scale: 2 }),
      opening_balance: (0, import_pg_core2.decimal)("opening_balance", { precision: 15, scale: 2 }),
      closing_balance: (0, import_pg_core2.decimal)("closing_balance", { precision: 15, scale: 2 }),
      description: (0, import_pg_core2.text)("description"),
      mode_of_payment: modeOfPaymentEnum("mode_of_payment"),
      paid_amount: (0, import_pg_core2.decimal)("paid_amount", { precision: 15, scale: 2 }),
      remaining_payment: (0, import_pg_core2.decimal)("remaining_payment", { precision: 15, scale: 2 }),
      date: (0, import_pg_core2.timestamp)("date"),
      // Logistics / freight tracking
      freight_amount: (0, import_pg_core2.decimal)("freight_amount", { precision: 15, scale: 2 }).default("0.00").notNull(),
      // When true, freight is considered fully paid and should NOT be added to AP/AR outstanding.
      freight_paid: (0, import_pg_core2.boolean)("freight_paid").default(false).notNull(),
      /**
       * Freight slice still unpaid on this bill (payment/receipt allocation).
       * Separate from freight_amount so TB can still count vendor freight via freight_paid=false.
       */
      freight_remaining: (0, import_pg_core2.decimal)("freight_remaining", { precision: 15, scale: 2 }).default("0.00").notNull(),
      /** Cash/bank account that paid freight when freight_paid is true */
      freight_source_account_id: (0, import_pg_core2.varchar)("freight_source_account_id").references(() => accounts.id),
      purchase_invoice_number: (0, import_pg_core2.varchar)("purchase_invoice_number", { length: 50 }),
      sale_invoice_number: (0, import_pg_core2.varchar)("sale_invoice_number", { length: 50 }),
      payment_invoice_number: (0, import_pg_core2.varchar)("payment_invoice_number", { length: 50 }),
      receipt_invoice_number: (0, import_pg_core2.varchar)("receipt_invoice_number", { length: 50 }),
      account_payable_id: (0, import_pg_core2.varchar)("account_payable_id").references(() => accountPayables.id),
      account_receivable_id: (0, import_pg_core2.varchar)("account_receivable_id").references(() => accountReceivables.id),
      purchaser_id: (0, import_pg_core2.varchar)("purchaser_id").references(() => purchasers.id),
      /** Company scope for purchases (purchaser may cover many companies) */
      company_id: (0, import_pg_core2.varchar)("company_id").references(() => companies.id),
      // Stock destination for purchase logistics: warehouse preserve vs dispatch to client
      stock_destination: stockDestinationEnum("stock_destination").notNull().default("warehouse"),
      profit_loss: (0, import_pg_core2.decimal)("profit_loss", { precision: 15, scale: 2 }),
      user_id: (0, import_pg_core2.varchar)("user_id").references(() => users.id),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
      updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
    }, (table) => ({
      txnUidUnique: (0, import_pg_core2.uniqueIndex)("transactions_txn_uid_unique").on(table.txn_uid),
      userIdIdx: (0, import_pg_core2.index)("transactions_user_id_idx").on(table.user_id),
      companyIdIdx: (0, import_pg_core2.index)("transactions_company_id_idx").on(table.company_id)
    }));
    batchStatusEnum = (0, import_pg_core2.pgEnum)("batch_status", ["active", "exhausted", "expired"]);
    batchInventory = (0, import_pg_core2.pgTable)("batch_inventory", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
      product_id: (0, import_pg_core2.varchar)("product_id").notNull().references(() => productsInventory.id, { onDelete: "cascade" }),
      batch_number: (0, import_pg_core2.varchar)("batch_number", { length: 100 }).notNull(),
      original_quantity: (0, import_pg_core2.decimal)("original_quantity", { precision: 15, scale: 2 }).notNull().default("0.00"),
      available_quantity: (0, import_pg_core2.decimal)("available_quantity", { precision: 15, scale: 2 }).notNull().default("0.00"),
      purchase_price_per_unit: (0, import_pg_core2.decimal)("purchase_price_per_unit", { precision: 15, scale: 2 }).notNull(),
      purchase_total_price: (0, import_pg_core2.decimal)("purchase_total_price", { precision: 15, scale: 2 }).notNull(),
      /** Line discount per unit (original = purchase_price_per_unit + discount_per_unit). */
      discount_per_unit: (0, import_pg_core2.decimal)("discount_per_unit", { precision: 15, scale: 2 }).default("0.00").notNull(),
      /** Purchase freight allocated to this batch, per unit. */
      freight_per_unit: (0, import_pg_core2.decimal)("freight_per_unit", { precision: 15, scale: 4 }).default("0.00").notNull(),
      /** Purchase freight allocated to this batch (total). */
      freight_amount: (0, import_pg_core2.decimal)("freight_amount", { precision: 15, scale: 2 }).default("0.00").notNull(),
      transaction_id: (0, import_pg_core2.varchar)("transaction_id").notNull().references(() => transactions.id),
      purchaser_id: (0, import_pg_core2.varchar)("purchaser_id").references(() => purchasers.id),
      purchase_date: (0, import_pg_core2.timestamp)("purchase_date").notNull(),
      status: batchStatusEnum("status").notNull().default("active"),
      location: batchLocationEnum("location").notNull().default("warehouse"),
      location_account_receivable_id: (0, import_pg_core2.varchar)("location_account_receivable_id").references(() => accountReceivables.id),
      unit: (0, import_pg_core2.varchar)("unit", { length: 50 }),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
      updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
    });
    batchSaleJunction = (0, import_pg_core2.pgTable)("batch_sale_junction", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
      transaction_product_junction_id: (0, import_pg_core2.varchar)("transaction_product_junction_id").notNull().references(() => transactionProductJunction.id, { onDelete: "cascade" }),
      batch_id: (0, import_pg_core2.varchar)("batch_id").notNull().references(() => batchInventory.id, { onDelete: "cascade" }),
      quantity_sold: (0, import_pg_core2.decimal)("quantity_sold", { precision: 15, scale: 2 }).notNull(),
      purchase_price_used: (0, import_pg_core2.decimal)("purchase_price_used", { precision: 15, scale: 2 }).notNull(),
      sale_price_per_unit: (0, import_pg_core2.decimal)("sale_price_per_unit", { precision: 15, scale: 2 }).notNull(),
      total_sale_amount: (0, import_pg_core2.decimal)("total_sale_amount", { precision: 15, scale: 2 }).notNull(),
      cogs_amount: (0, import_pg_core2.decimal)("cogs_amount", { precision: 15, scale: 2 }).notNull(),
      profit_amount: (0, import_pg_core2.decimal)("profit_amount", { precision: 15, scale: 2 }).notNull(),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
      updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
    });
    transactionProductJunction = (0, import_pg_core2.pgTable)("transaction_product_junction", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
      transaction_id: (0, import_pg_core2.varchar)("transaction_id").notNull().references(() => transactions.id),
      product_id: (0, import_pg_core2.varchar)("product_id").notNull().references(() => productsInventory.id),
      quantity: (0, import_pg_core2.decimal)("quantity", { precision: 15, scale: 2 }).notNull(),
      quantity_before: (0, import_pg_core2.decimal)("quantity_before", { precision: 15, scale: 2 }),
      quantity_after: (0, import_pg_core2.decimal)("quantity_after", { precision: 15, scale: 2 }),
      unit: (0, import_pg_core2.varchar)("unit", { length: 50 }),
      per_unit_rate: (0, import_pg_core2.decimal)("per_unit_rate", { precision: 15, scale: 2 }),
      unit_price: (0, import_pg_core2.decimal)("unit_price", { precision: 15, scale: 2 }),
      total_amount: (0, import_pg_core2.decimal)("total_amount", { precision: 15, scale: 2 }),
      batch_id: (0, import_pg_core2.varchar)("batch_id").references(() => batchInventory.id),
      notes: (0, import_pg_core2.text)("notes"),
      type: (0, import_pg_core2.varchar)("type", { length: 50 }),
      discount: (0, import_pg_core2.decimal)("discount", { precision: 15, scale: 2 }),
      discount_per_unit: (0, import_pg_core2.decimal)("discount_per_unit", { precision: 15, scale: 2 }),
      company_id: (0, import_pg_core2.varchar)("company_id").references(() => companies.id),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
      updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
    });
    transactionProductSaleJunction = (0, import_pg_core2.pgTable)("transaction_product_sale_junction", {
      id: (0, import_pg_core2.varchar)("id").primaryKey().default(import_drizzle_orm2.sql`gen_random_uuid()`),
      transaction_id: (0, import_pg_core2.varchar)("transaction_id").notNull().references(() => transactions.id),
      product_id: (0, import_pg_core2.varchar)("product_id").notNull().references(() => productsInventory.id),
      batch_id: (0, import_pg_core2.varchar)("batch_id").notNull().references(() => batchInventory.id),
      quantity: (0, import_pg_core2.decimal)("quantity", { precision: 15, scale: 2 }).notNull(),
      q_before: (0, import_pg_core2.decimal)("q_before", { precision: 15, scale: 2 }).notNull(),
      q_after: (0, import_pg_core2.decimal)("q_after", { precision: 15, scale: 2 }).notNull(),
      purchase_price: (0, import_pg_core2.decimal)("purchase_price", { precision: 15, scale: 2 }).notNull(),
      sale_price: (0, import_pg_core2.decimal)("sale_price", { precision: 15, scale: 2 }).notNull(),
      profit_loss: (0, import_pg_core2.decimal)("profit_loss", { precision: 15, scale: 2 }).notNull(),
      // Can be negative for losses
      type: (0, import_pg_core2.varchar)("type", { length: 50 }),
      transaction_product_id: (0, import_pg_core2.varchar)("transaction_product_id").notNull().references(() => transactionProductJunction.id),
      created_at: (0, import_pg_core2.timestamp)("created_at").defaultNow().notNull(),
      updated_at: (0, import_pg_core2.timestamp)("updated_at").defaultNow().notNull()
    });
    arCompanyBalanceEntrySchema = import_zod.z.object({
      company_id: import_zod.z.string().min(1, "Company is required"),
      initial_balance: import_zod.z.union([import_zod.z.string(), import_zod.z.number()]).transform((val) => {
        if (val === void 0 || val === null || val === "") return "0.00";
        return typeof val === "string" ? val : val.toString();
      })
    });
    insertAccountReceivableSchema = (0, import_drizzle_zod.createInsertSchema)(accountReceivables).omit({
      id: true,
      ar_id: true,
      balance: true,
      initial_balance: true,
      cnic: true,
      created_at: true,
      updated_at: true
    }).extend({
      name: import_zod.z.string().min(1, "Account Receivable name is required").max(150, "Name must be 150 characters or less"),
      number: import_zod.z.string().max(30, "Contact number must be 30 characters or less").optional(),
      city: import_zod.z.string().max(100, "City must be 100 characters or less").optional(),
      address: import_zod.z.string().optional(),
      status: import_zod.z.enum(["active", "inactive"]).default("active"),
      construction_category: import_zod.z.enum(["grey", "finishing", "both"]).optional(),
      /** Derived server-side from company_balances on create; kept for edit / legacy payloads */
      initial_balance: import_zod.z.union([import_zod.z.string(), import_zod.z.number()]).optional().transform((val) => {
        if (val === void 0 || val === null || val === "") return void 0;
        return typeof val === "string" ? val : val.toString();
      }),
      agency_id: import_zod.z.string().uuid("Invalid agency").optional().nullable().or(import_zod.z.literal("")),
      company_balances: import_zod.z.array(arCompanyBalanceEntrySchema).optional()
    });
    insertPurchaserSchema = (0, import_drizzle_zod.createInsertSchema)(purchasers).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      name: import_zod.z.string().min(1, "Purchaser name is required").max(150, "Name must be 150 characters or less"),
      number: import_zod.z.string().max(30, "Contact number must be 30 characters or less").optional(),
      cnic: import_zod.z.string().max(25, "CNIC must be 25 characters or less").optional(),
      city: import_zod.z.string().max(100, "City must be 100 characters or less").optional(),
      status: import_zod.z.enum(["active", "inactive"]).default("active")
    });
    createPurchaserWithUserSchema = insertPurchaserSchema.extend({
      email: import_zod.z.string().email("Invalid email format").max(255, "Email must be 255 characters or less").optional().or(import_zod.z.literal(""))
    });
    insertPurchasersProductJunctionSchema = (0, import_drizzle_zod.createInsertSchema)(purchasersProductJunction).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      purchaser_id: import_zod.z.string().min(1, "Purchaser ID is required"),
      product_id: import_zod.z.string().min(1, "Product ID is required")
    });
    insertInvoiceSchema = (0, import_drizzle_zod.createInsertSchema)(invoices).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      account_receivable_id: import_zod.z.string().min(1, "Account Receivable ID is required"),
      invoice_number: import_zod.z.string().min(1, "Invoice number is required").max(50, "Invoice number must be 50 characters or less"),
      total_amount: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format").optional(),
      status: import_zod.z.enum(["pending", "paid", "cancelled"]).default("pending")
    });
    insertInvoiceProductJunctionSchema = (0, import_drizzle_zod.createInsertSchema)(invoiceProductJunction).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      invoice_id: import_zod.z.string().min(1, "Invoice ID is required"),
      product_id: import_zod.z.string().min(1, "Product ID is required"),
      units_of_product: import_zod.z.number().int().min(1, "Units must be at least 1"),
      amount_of_product: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format").optional()
    });
    insertPurchaserAccountPayableJunctionSchema = (0, import_drizzle_zod.createInsertSchema)(purchaserAccountPayableJunction).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      purchaser_id: import_zod.z.string().min(1, "Purchaser ID is required"),
      account_payable_id: import_zod.z.string().min(1, "Account Payable ID is required")
    });
    insertTransactionSchemaBase = (0, import_drizzle_zod.createInsertSchema)(transactions).omit({
      id: true,
      txn_uid: true,
      created_at: true,
      updated_at: true
    }).extend({
      type: import_zod.z.enum([
        "deposit",
        "transfer",
        "purchase",
        "purchase_return",
        "sale",
        "sale_return",
        "advance_purchase_inventory",
        "advance_sale_payment",
        "advance_purchase_payment",
        "advance_sale_inventory",
        "asset_purchase",
        "loan",
        "loan_return",
        "other_expense",
        "lost_and_damage",
        "pay_able",
        "receive_able",
        "payable_advance",
        "receivable_advance",
        "pay_able_client",
        "receive_able_vendor",
        "payroll",
        "fixed_utility",
        "fixed_expense",
        "miscellaneous",
        "dispatch_freight_settlement",
        "dispatch_outbound_freight_settlement",
        "dispatch_return_freight_settlement",
        "dispatch_purchase",
        "dispatch_sale",
        "dispatch_purchase_return",
        "dispatch_sale_return",
        "migration_opening"
      ], { required_error: "Transaction type is required" }),
      source_account_id: import_zod.z.string().nullable().optional(),
      destination_account_id: import_zod.z.string().nullable().optional(),
      total_amount: import_zod.z.string().optional(),
      freight_amount: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid freight amount format").optional(),
      freight_paid: import_zod.z.boolean().optional(),
      freight_remaining: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid freight remaining format").optional(),
      freight_source_account_id: import_zod.z.string().nullable().optional(),
      opening_balance: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid opening balance format").optional(),
      closing_balance: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid closing balance format").optional(),
      description: import_zod.z.string().optional(),
      mode_of_payment: import_zod.z.enum(["check", "cash", "bank_transfer", "pay_order"]).optional(),
      paid_amount: import_zod.z.string().refine((val) => {
        if (!val || val.trim() === "") return true;
        return /^-?\d+(\.\d{1,2})?$/.test(val);
      }, "Invalid paid amount format").optional(),
      remaining_payment: import_zod.z.string().regex(/^-?\d+(\.\d{1,2})?$/, "Invalid remaining payment format").optional(),
      // Allow negative values for overpayments
      date: import_zod.z.string().refine((val) => {
        if (!val) return true;
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        const datetimeRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?$/;
        return dateRegex.test(val) || datetimeRegex.test(val) || !isNaN(Date.parse(val));
      }, "Invalid date format. Use YYYY-MM-DD or ISO datetime format").optional(),
      purchase_invoice_number: import_zod.z.string().max(50, "Purchase invoice number must be 50 characters or less").optional(),
      sale_invoice_number: import_zod.z.string().max(50, "Sale invoice number must be 50 characters or less").optional(),
      payment_invoice_number: import_zod.z.string().max(50, "Payment invoice number must be 50 characters or less").optional(),
      receipt_invoice_number: import_zod.z.string().max(50, "Receipt invoice number must be 50 characters or less").optional(),
      account_payable_id: import_zod.z.string().nullable().optional(),
      account_receivable_id: import_zod.z.string().nullable().optional(),
      purchaser_id: import_zod.z.string().nullable().optional(),
      company_id: import_zod.z.string().nullable().optional(),
      stock_destination: import_zod.z.enum(["warehouse", "client"]).optional(),
      profit_loss: import_zod.z.string().regex(/^-?\d+(\.\d{1,2})?$/, "Invalid profit/loss format").optional(),
      user_id: import_zod.z.string().nullable().optional()
    });
    insertTransactionSchema = insertTransactionSchemaBase.superRefine((data, ctx) => {
      const destination = data.stock_destination || "warehouse";
      if (destination === "client" && !data.account_receivable_id) {
        ctx.addIssue({
          code: import_zod.z.ZodIssueCode.custom,
          message: "Account receivable is required when stock destination is client",
          path: ["account_receivable_id"]
        });
      }
      if (data.total_amount && data.total_amount.trim() !== "") {
        if (data.type === "pay_able_client" || data.type === "receive_able_vendor") {
          if (!/^-?\d+(\.\d{1,2})?$/.test(data.total_amount)) {
            ctx.addIssue({
              code: import_zod.z.ZodIssueCode.custom,
              message: "Invalid total amount format",
              path: ["total_amount"]
            });
          }
        } else {
          if (!/^\d+(\.\d{1,2})?$/.test(data.total_amount)) {
            ctx.addIssue({
              code: import_zod.z.ZodIssueCode.custom,
              message: "Invalid total amount format",
              path: ["total_amount"]
            });
          }
        }
      }
    });
    insertTransactionSchemaPartial = insertTransactionSchemaBase.partial();
    insertBatchInventorySchema = (0, import_drizzle_zod.createInsertSchema)(batchInventory).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      product_id: import_zod.z.string().min(1, "Product ID is required"),
      batch_number: import_zod.z.string().min(1, "Batch number is required").max(100, "Batch number must be 100 characters or less"),
      original_quantity: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid original quantity format").optional(),
      available_quantity: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid available quantity format").optional(),
      purchase_price_per_unit: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid purchase price format"),
      purchase_total_price: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid total price format"),
      discount_per_unit: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid discount per unit format").optional(),
      freight_per_unit: import_zod.z.string().regex(/^\d+(\.\d{1,4})?$/, "Invalid freight per unit format").optional(),
      freight_amount: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid freight amount format").optional(),
      transaction_id: import_zod.z.string().min(1, "Transaction ID is required"),
      purchaser_id: import_zod.z.string().optional().nullable(),
      status: import_zod.z.enum(["active", "exhausted", "expired"]).optional(),
      location: import_zod.z.enum(["warehouse", "at_client"]).optional(),
      location_account_receivable_id: import_zod.z.string().optional().nullable(),
      unit: import_zod.z.string().max(50, "Unit must be 50 characters or less").optional(),
      purchase_date: import_zod.z.string().refine((val) => {
        if (!val) return true;
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        const datetimeRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?$/;
        return dateRegex.test(val) || datetimeRegex.test(val) || !isNaN(Date.parse(val));
      }, "Invalid date format").optional()
    });
    insertBatchSaleJunctionSchema = (0, import_drizzle_zod.createInsertSchema)(batchSaleJunction).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      transaction_product_junction_id: import_zod.z.string().min(1, "Transaction Product Junction ID is required"),
      batch_id: import_zod.z.string().min(1, "Batch ID is required"),
      quantity_sold: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid quantity sold format"),
      purchase_price_used: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid purchase price format"),
      sale_price_per_unit: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid sale price format"),
      total_sale_amount: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid total sale amount format"),
      cogs_amount: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid COGS amount format"),
      profit_amount: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid profit amount format")
    });
    insertTransactionProductJunctionSchema = (0, import_drizzle_zod.createInsertSchema)(transactionProductJunction).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      transaction_id: import_zod.z.string().min(1, "Transaction ID is required"),
      product_id: import_zod.z.string().min(1, "Product ID is required"),
      quantity: import_zod.z.string().regex(/^-?\d+(\.\d{1,2})?$/, "Invalid quantity format"),
      quantity_before: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid quantity before format").optional(),
      quantity_after: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid quantity after format").optional(),
      unit: import_zod.z.string().max(50, "Unit must be 50 characters or less").optional(),
      per_unit_rate: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid per unit rate format").optional(),
      unit_price: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid unit price format").optional(),
      total_amount: import_zod.z.string().regex(/^-?\d+(\.\d{1,2})?$/, "Invalid total amount format").optional(),
      batch_id: import_zod.z.string().optional(),
      notes: import_zod.z.string().optional(),
      type: import_zod.z.string().max(50, "Type must be 50 characters or less").optional(),
      discount: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid discount format").optional(),
      discount_per_unit: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid discount per unit format").optional(),
      company_id: import_zod.z.string().optional().nullable()
    });
    insertTransactionProductSaleJunctionSchema = (0, import_drizzle_zod.createInsertSchema)(transactionProductSaleJunction).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      transaction_id: import_zod.z.string().min(1, "Transaction ID is required"),
      product_id: import_zod.z.string().min(1, "Product ID is required"),
      batch_id: import_zod.z.string().min(1, "Batch ID is required"),
      quantity: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid quantity format"),
      q_before: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid quantity before format"),
      q_after: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid quantity after format"),
      purchase_price: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid purchase price format"),
      sale_price: import_zod.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid sale price format"),
      profit_loss: import_zod.z.string().regex(/^-?\d+(\.\d{1,2})?$/, "Invalid profit/loss format"),
      // Can be negative
      type: import_zod.z.string().max(50, "Type must be 50 characters or less").optional(),
      transaction_product_id: import_zod.z.string().min(1, "Transaction Product ID is required")
    });
    agenciesRelations = (0, import_drizzle_orm3.relations)(agencies, ({ many }) => ({
      accountReceivables: many(accountReceivables)
    }));
    accountReceivablesRelations = (0, import_drizzle_orm3.relations)(accountReceivables, ({ one, many }) => ({
      agency: one(agencies, {
        fields: [accountReceivables.agency_id],
        references: [agencies.id]
      }),
      invoices: many(invoices),
      transactions: many(transactions),
      companyBalances: many(accountReceivableCompanyBalances)
    }));
    accountReceivableCompanyBalancesRelations = (0, import_drizzle_orm3.relations)(
      accountReceivableCompanyBalances,
      ({ one }) => ({
        accountReceivable: one(accountReceivables, {
          fields: [accountReceivableCompanyBalances.account_receivable_id],
          references: [accountReceivables.id]
        }),
        company: one(companies, {
          fields: [accountReceivableCompanyBalances.company_id],
          references: [companies.id]
        })
      })
    );
    accountPayableDestinationBalancesRelations = (0, import_drizzle_orm3.relations)(
      accountPayableDestinationBalances,
      ({ one }) => ({
        accountPayable: one(accountPayables, {
          fields: [accountPayableDestinationBalances.account_payable_id],
          references: [accountPayables.id]
        }),
        accountReceivable: one(accountReceivables, {
          fields: [accountPayableDestinationBalances.account_receivable_id],
          references: [accountReceivables.id]
        })
      })
    );
    purchasersRelations = (0, import_drizzle_orm3.relations)(purchasers, ({ many }) => ({
      purchasersProductJunction: many(purchasersProductJunction),
      purchaserAccountPayableJunction: many(purchaserAccountPayableJunction),
      transactions: many(transactions)
    }));
    purchasersProductJunctionRelations = (0, import_drizzle_orm3.relations)(purchasersProductJunction, ({ one }) => ({
      purchaser: one(purchasers, {
        fields: [purchasersProductJunction.purchaser_id],
        references: [purchasers.id]
      }),
      product: one(productsInventory, {
        fields: [purchasersProductJunction.product_id],
        references: [productsInventory.id]
      })
    }));
    invoicesRelations = (0, import_drizzle_orm3.relations)(invoices, ({ one, many }) => ({
      accountReceivable: one(accountReceivables, {
        fields: [invoices.account_receivable_id],
        references: [accountReceivables.id]
      }),
      invoiceProductJunction: many(invoiceProductJunction)
    }));
    invoiceProductJunctionRelations = (0, import_drizzle_orm3.relations)(invoiceProductJunction, ({ one }) => ({
      invoice: one(invoices, {
        fields: [invoiceProductJunction.invoice_id],
        references: [invoices.id]
      }),
      product: one(productsInventory, {
        fields: [invoiceProductJunction.product_id],
        references: [productsInventory.id]
      })
    }));
    purchaserAccountPayableJunctionRelations = (0, import_drizzle_orm3.relations)(purchaserAccountPayableJunction, ({ one }) => ({
      purchaser: one(purchasers, {
        fields: [purchaserAccountPayableJunction.purchaser_id],
        references: [purchasers.id]
      }),
      accountPayable: one(accountPayables, {
        fields: [purchaserAccountPayableJunction.account_payable_id],
        references: [accountPayables.id]
      })
    }));
    transactionsRelations = (0, import_drizzle_orm3.relations)(transactions, ({ one, many }) => ({
      sourceAccount: one(accounts, {
        fields: [transactions.source_account_id],
        references: [accounts.id],
        relationName: "sourceAccount"
      }),
      destinationAccount: one(accounts, {
        fields: [transactions.destination_account_id],
        references: [accounts.id],
        relationName: "destinationAccount"
      }),
      accountPayable: one(accountPayables, {
        fields: [transactions.account_payable_id],
        references: [accountPayables.id]
      }),
      accountReceivable: one(accountReceivables, {
        fields: [transactions.account_receivable_id],
        references: [accountReceivables.id]
      }),
      purchaser: one(purchasers, {
        fields: [transactions.purchaser_id],
        references: [purchasers.id]
      }),
      company: one(companies, {
        fields: [transactions.company_id],
        references: [companies.id]
      }),
      user: one(users, {
        fields: [transactions.user_id],
        references: [users.id]
      }),
      transactionProductJunction: many(transactionProductJunction)
    }));
    accountsRelations = (0, import_drizzle_orm3.relations)(accounts, ({ many }) => ({
      sourceTransactions: many(transactions, { relationName: "sourceAccount" }),
      destinationTransactions: many(transactions, { relationName: "destinationAccount" })
    }));
    productsInventoryRelationsExtended = (0, import_drizzle_orm3.relations)(productsInventory, ({ many }) => ({
      accountPayableProductionJunction: many(accountPayableProductionJunction),
      purchasersProductJunction: many(purchasersProductJunction),
      invoiceProductJunction: many(invoiceProductJunction),
      transactionProductJunction: many(transactionProductJunction),
      batchInventory: many(batchInventory)
    }));
    batchInventoryRelations = (0, import_drizzle_orm3.relations)(batchInventory, ({ one, many }) => ({
      product: one(productsInventory, {
        fields: [batchInventory.product_id],
        references: [productsInventory.id]
      }),
      transaction: one(transactions, {
        fields: [batchInventory.transaction_id],
        references: [transactions.id]
      }),
      purchaser: one(purchasers, {
        fields: [batchInventory.purchaser_id],
        references: [purchasers.id]
      }),
      locationAccountReceivable: one(accountReceivables, {
        fields: [batchInventory.location_account_receivable_id],
        references: [accountReceivables.id]
      }),
      batchSaleJunctions: many(batchSaleJunction)
    }));
    batchSaleJunctionRelations = (0, import_drizzle_orm3.relations)(batchSaleJunction, ({ one }) => ({
      transactionProductJunction: one(transactionProductJunction, {
        fields: [batchSaleJunction.transaction_product_junction_id],
        references: [transactionProductJunction.id]
      }),
      batch: one(batchInventory, {
        fields: [batchSaleJunction.batch_id],
        references: [batchInventory.id]
      })
    }));
    transactionProductJunctionRelations = (0, import_drizzle_orm3.relations)(transactionProductJunction, ({ one, many }) => ({
      transaction: one(transactions, {
        fields: [transactionProductJunction.transaction_id],
        references: [transactions.id]
      }),
      product: one(productsInventory, {
        fields: [transactionProductJunction.product_id],
        references: [productsInventory.id]
      }),
      batchSaleJunctions: many(batchSaleJunction)
    }));
  }
});

// src/db.ts
async function insertWithDefaults(tableName, data) {
  const processedData = dbConfig.handleNullValues(tableName, { ...data });
  if (tableName === "transactions" && processedData.date) {
    if (typeof processedData.date === "string") {
      if (/^\d{4}-\d{2}-\d{2}$/.test(processedData.date)) {
        processedData.date = /* @__PURE__ */ new Date(processedData.date + "T00:00:00.000Z");
      } else {
        processedData.date = new Date(processedData.date);
      }
    }
  }
  if (tableName === "transactions") {
    delete processedData.txn_uid;
  }
  return processedData;
}
var import_dotenv, import_path, import_pg, import_node_postgres, getDatabaseUrl, DATABASE_URL, isVercel, parsedPoolMax, poolMax, pool, db, dbConfig;
var init_db = __esm({
  "src/db.ts"() {
    "use strict";
    import_dotenv = __toESM(require("dotenv"), 1);
    import_path = __toESM(require("path"), 1);
    import_pg = require("pg");
    import_node_postgres = require("drizzle-orm/node-postgres");
    init_schema();
    if (process.env.VERCEL !== "1") {
      import_dotenv.default.config({ path: import_path.default.join(process.cwd(), ".env") });
    }
    getDatabaseUrl = () => {
      const dbUrl = process.env.DATABASE_URL;
      if (!dbUrl) {
        if (process.env.VERCEL === "1") {
          console.error("\u274C DATABASE_URL is not set in Vercel Environment Variables.");
          return "postgresql://localhost:1/none";
        }
        console.error(`
\u274C DATABASE_URL is not set! Create a .env file with DATABASE_URL=postgresql://...
    `);
        process.exit(1);
      }
      return dbUrl;
    };
    DATABASE_URL = getDatabaseUrl();
    isVercel = process.env.VERCEL === "1";
    parsedPoolMax = Number(process.env.DB_POOL_MAX);
    poolMax = Number.isFinite(parsedPoolMax) && parsedPoolMax > 0 ? Math.floor(parsedPoolMax) : isVercel ? 3 : 10;
    pool = new import_pg.Pool({
      connectionString: DATABASE_URL,
      ssl: {
        rejectUnauthorized: false
        // This allows self-signed or expired certificates
      },
      max: poolMax,
      idleTimeoutMillis: isVercel ? 5e3 : 3e5,
      connectionTimeoutMillis: 1e4,
      keepAlive: !isVercel,
      keepAliveInitialDelayMillis: 1e4
    });
    pool.on("error", (err) => {
      console.error("Unexpected idle DB client error (pool will replace client):", err.message);
    });
    db = (0, import_node_postgres.drizzle)({ client: pool, schema: schema_exports });
    dbConfig = {
      // Ensure default values are applied
      applyDefaults: true,
      // Handle null values by applying defaults
      handleNullValues: (tableName, data) => {
        const defaults = {
          accounts: {
            balance: 0,
            status: "active",
            account_type: "petty",
            city: "Karachi",
            // Default to Karachi
            created_at: /* @__PURE__ */ new Date(),
            updated_at: /* @__PURE__ */ new Date()
          },
          products_inventory: {
            quantity: 0,
            current_price: 0,
            created_at: /* @__PURE__ */ new Date(),
            updated_at: /* @__PURE__ */ new Date()
          },
          inventory_history: {
            amount: "0.00",
            unit_rate: "0.00",
            created_at: /* @__PURE__ */ new Date()
          },
          account_payables: {
            status: "active",
            created_at: /* @__PURE__ */ new Date(),
            updated_at: /* @__PURE__ */ new Date()
          },
          account_receivables: {
            status: "active",
            created_at: /* @__PURE__ */ new Date(),
            updated_at: /* @__PURE__ */ new Date()
          },
          purchasers: {
            status: "active",
            created_at: /* @__PURE__ */ new Date(),
            updated_at: /* @__PURE__ */ new Date()
          },
          invoices: {
            total_amount: "0.00",
            status: "pending",
            created_at: /* @__PURE__ */ new Date(),
            updated_at: /* @__PURE__ */ new Date()
          },
          transactions: {
            total_amount: "0.00",
            opening_balance: "0.00",
            closing_balance: "0.00",
            paid_amount: "0.00",
            remaining_payment: "0.00",
            sale_profit: "0.00",
            created_at: /* @__PURE__ */ new Date(),
            updated_at: /* @__PURE__ */ new Date()
          },
          payables: {
            total_amount: "0.00",
            status: "pending",
            paid_amount: "0.00",
            remaining_payment: "0.00",
            created_at: /* @__PURE__ */ new Date(),
            updated_at: /* @__PURE__ */ new Date()
          },
          receivables: {
            total_amount: "0.00",
            paid_amount: "0.00",
            remaining_payment: "0.00",
            status: "pending",
            created_at: /* @__PURE__ */ new Date(),
            updated_at: /* @__PURE__ */ new Date()
          },
          users: {
            role: "accountant",
            status: "active",
            created_at: /* @__PURE__ */ new Date(),
            updated_at: /* @__PURE__ */ new Date()
          },
          batch_inventory: {
            quantity: "0.00",
            discount_per_unit: "0.00",
            freight_per_unit: "0.00",
            freight_amount: "0.00",
            created_at: /* @__PURE__ */ new Date(),
            updated_at: /* @__PURE__ */ new Date()
          },
          batch_sale_junction: {
            created_at: /* @__PURE__ */ new Date(),
            updated_at: /* @__PURE__ */ new Date()
          }
        };
        const tableDefaults = defaults[tableName] || {};
        Object.keys(tableDefaults).forEach((key) => {
          if (data[key] === null || data[key] === void 0) {
            data[key] = tableDefaults[key];
          }
        });
        const foreignKeyFields = [
          "account_payable_id",
          "account_receivable_id",
          "purchaser_id",
          "product_id",
          "source_account_id",
          "destination_account_id",
          "inventory_history_id",
          "transaction_id",
          "batch_id",
          "transaction_product_junction_id",
          "location_account_receivable_id",
          "company_id",
          "freight_source_account_id",
          "agency_id"
        ];
        foreignKeyFields.forEach((field) => {
          if (data[field] === "" || data[field] === void 0) {
            data[field] = null;
          }
        });
        return data;
      }
    };
  }
});

// src/utils/roleAccess.ts
function roleCanAccess(role, resource) {
  if (!role) return false;
  return ROLE_API[resource].includes(role);
}
function shouldMaskAccountBalances(role) {
  return role === "accountant";
}
function maskAccountRecord(account) {
  return {
    ...account,
    balance: null,
    initial_balance: null
  };
}
function maskAccountsList(accounts2) {
  return accounts2.map(maskAccountRecord);
}
function maskAccountStats(stats) {
  return {
    ...stats,
    totalBalance: null,
    balancesMasked: true
  };
}
var ROLE_API;
var init_roleAccess = __esm({
  "src/utils/roleAccess.ts"() {
    "use strict";
    ROLE_API = {
      accounts: ["admin", "accountant"],
      accounts_write: ["admin"],
      users: ["admin"],
      masters: ["admin", "accountant"],
      purchases: ["admin", "accountant", "purchaser"],
      sales: ["admin", "accountant", "seller"],
      payments: ["admin", "accountant", "purchaser"],
      receipts: ["admin", "accountant", "seller"],
      ledgers: ["admin", "accountant"],
      purchaser_site_ledger: ["admin", "accountant", "purchaser"],
      transactions: ["admin", "accountant", "purchaser", "seller"],
      products: ["admin", "accountant", "purchaser", "seller"]
    };
  }
});

// src/utils/jwt.ts
function generateAccessToken(payload) {
  return import_jsonwebtoken.default.sign(payload, JWT_SECRET, {
    expiresIn: "15m"
  });
}
function generateRefreshToken(payload) {
  return import_jsonwebtoken.default.sign(payload, JWT_REFRESH_SECRET, {
    expiresIn: "7d"
  });
}
function generateTokenPair(payload) {
  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload)
  };
}
function verifyAccessToken(token) {
  try {
    return import_jsonwebtoken.default.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}
function verifyRefreshToken(token) {
  try {
    return import_jsonwebtoken.default.verify(token, JWT_REFRESH_SECRET);
  } catch (error) {
    return null;
  }
}
function extractTokenFromHeader(authHeader) {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  return authHeader.substring(7);
}
var import_jsonwebtoken, JWT_SECRET, JWT_REFRESH_SECRET;
var init_jwt = __esm({
  "src/utils/jwt.ts"() {
    "use strict";
    import_jsonwebtoken = __toESM(require("jsonwebtoken"), 1);
    JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";
    JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "your-refresh-secret-key-change-in-production";
  }
});

// src/middleware/auth.ts
function authenticateToken(req, res, next) {
  const token = extractTokenFromHeader(req.headers.authorization);
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access token required"
    });
  }
  const payload = verifyAccessToken(token);
  if (!payload) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
  req.user = {
    userId: payload.userId,
    email: payload.email,
    role: payload.role
  };
  next();
}
function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: "Authentication required"
    });
  }
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required"
    });
  }
  next();
}
function requireRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Insufficient permissions"
      });
    }
    next();
  };
}
function requireResource(resource) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }
    if (!roleCanAccess(req.user.role, resource)) {
      return res.status(403).json({
        success: false,
        message: "Insufficient permissions for this resource"
      });
    }
    next();
  };
}
var init_auth = __esm({
  "src/middleware/auth.ts"() {
    "use strict";
    init_jwt();
    init_roleAccess();
  }
});

// src/services/batchInventoryService.ts
var batchInventoryService_exports = {};
__export(batchInventoryService_exports, {
  batchInventoryService: () => batchInventoryService
});
var import_drizzle_orm5, import_pg_core4, batchInventoryService;
var init_batchInventoryService = __esm({
  "src/services/batchInventoryService.ts"() {
    "use strict";
    init_schema();
    init_db();
    import_drizzle_orm5 = require("drizzle-orm");
    import_pg_core4 = require("drizzle-orm/pg-core");
    batchInventoryService = {
      // Create a new batch
      // Optional dbClient allows running inside an explicit transaction
      async createBatch(batchData, dbClient = db) {
        try {
          const processedBatch = await insertWithDefaults("batch_inventory", batchData);
          const [newBatch] = await dbClient.insert(batchInventory).values(processedBatch).returning();
          await this.updateProductQuantityFromBatches(newBatch.product_id, dbClient);
          return newBatch;
        } catch (error) {
          console.error("Error in createBatch service:", error);
          throw error;
        }
      },
      // Generate batch number for a product.
      // Optional dbClient — must use the open transaction on Vercel (pool max=1).
      async generateBatchNumber(productId, dbClient = db) {
        try {
          const [product] = await dbClient.select({ name: productsInventory.name }).from(productsInventory).where((0, import_drizzle_orm5.eq)(productsInventory.id, productId));
          if (!product) {
            throw new Error("Product not found");
          }
          const productCode = product.name.substring(0, 3).toUpperCase().replace(/\s/g, "");
          const existingBatches = await dbClient.select({ batch_number: batchInventory.batch_number }).from(batchInventory).where((0, import_drizzle_orm5.eq)(batchInventory.product_id, productId)).orderBy((0, import_drizzle_orm5.desc)(batchInventory.created_at));
          let maxNumber = 0;
          for (const batch of existingBatches) {
            const match = batch.batch_number.match(new RegExp(`^BATCH-${productCode}-(\\d+)$`));
            if (match) {
              const num = parseInt(match[1], 10);
              if (num > maxNumber) {
                maxNumber = num;
              }
            }
          }
          const nextNumber = maxNumber + 1;
          return `BATCH-${productCode}-${nextNumber.toString().padStart(3, "0")}`;
        } catch (error) {
          console.error("Error in generateBatchNumber service:", error);
          throw error;
        }
      },
      // Get all batches for a product
      async getBatchesByProduct(productId, includeExhausted = false) {
        try {
          const conditions = [(0, import_drizzle_orm5.eq)(batchInventory.product_id, productId)];
          if (!includeExhausted) {
            conditions.push(import_drizzle_orm5.sql`${batchInventory.available_quantity} > 0`);
          }
          const batches = await db.select({
            id: batchInventory.id,
            product_id: batchInventory.product_id,
            batch_number: batchInventory.batch_number,
            original_quantity: batchInventory.original_quantity,
            available_quantity: batchInventory.available_quantity,
            purchase_price_per_unit: batchInventory.purchase_price_per_unit,
            purchase_total_price: batchInventory.purchase_total_price,
            discount_per_unit: batchInventory.discount_per_unit,
            freight_per_unit: batchInventory.freight_per_unit,
            freight_amount: batchInventory.freight_amount,
            transaction_id: batchInventory.transaction_id,
            purchaser_id: batchInventory.purchaser_id,
            purchase_date: batchInventory.purchase_date,
            status: batchInventory.status,
            unit: batchInventory.unit,
            location: batchInventory.location,
            location_account_receivable_id: batchInventory.location_account_receivable_id,
            location_client_name: accountReceivables.name,
            created_at: batchInventory.created_at,
            updated_at: batchInventory.updated_at,
            product_name: productsInventory.name,
            // Fallback sources for pre-migration rows
            junction_discount: transactionProductJunction.discount,
            junction_discount_per_unit: transactionProductJunction.discount_per_unit,
            purchase_freight_amount: transactions.freight_amount
          }).from(batchInventory).leftJoin(productsInventory, (0, import_drizzle_orm5.eq)(batchInventory.product_id, productsInventory.id)).leftJoin(
            accountReceivables,
            (0, import_drizzle_orm5.eq)(batchInventory.location_account_receivable_id, accountReceivables.id)
          ).leftJoin(transactions, (0, import_drizzle_orm5.eq)(batchInventory.transaction_id, transactions.id)).leftJoin(
            transactionProductJunction,
            (0, import_drizzle_orm5.and)(
              (0, import_drizzle_orm5.eq)(batchInventory.id, transactionProductJunction.batch_id),
              (0, import_drizzle_orm5.or)(
                (0, import_drizzle_orm5.eq)(transactionProductJunction.type, "purchase"),
                (0, import_drizzle_orm5.eq)(transactionProductJunction.type, "advance_purchase_inventory"),
                (0, import_drizzle_orm5.eq)(transactionProductJunction.type, "dispatch_purchase"),
                import_drizzle_orm5.sql`${transactionProductJunction.type} IS NULL`
              )
            )
          ).where((0, import_drizzle_orm5.and)(...conditions)).orderBy((0, import_drizzle_orm5.asc)(batchInventory.purchase_price_per_unit), (0, import_drizzle_orm5.asc)(batchInventory.purchase_date));
          const purchaseIds = Array.from(
            new Set(batches.map((b) => b.transaction_id).filter(Boolean))
          );
          const purchaseQtyMap = /* @__PURE__ */ new Map();
          if (purchaseIds.length > 0) {
            const qtyRows = await db.select({
              transaction_id: batchInventory.transaction_id,
              total_qty: import_drizzle_orm5.sql`COALESCE(SUM(${batchInventory.original_quantity}::numeric), 0)`
            }).from(batchInventory).where((0, import_drizzle_orm5.inArray)(batchInventory.transaction_id, purchaseIds)).groupBy(batchInventory.transaction_id);
            for (const row of qtyRows) {
              purchaseQtyMap.set(row.transaction_id, Number(row.total_qty) || 0);
            }
          }
          return batches.map((b) => {
            const purchaseQty = purchaseQtyMap.get(b.transaction_id) || 0;
            const batchQty = Number(b.original_quantity ?? 0) || 0;
            const cost = Number(b.purchase_price_per_unit ?? 0) || 0;
            const productTotal = Number(b.purchase_total_price ?? 0) || 0;
            let discountPerUnit = Number(b.discount_per_unit ?? 0) || 0;
            if (discountPerUnit <= 0 && b.junction_discount_per_unit != null) {
              discountPerUnit = Number(b.junction_discount_per_unit) || 0;
            }
            let freightPerUnit = Number(b.freight_per_unit ?? 0) || 0;
            let freightForBatch = Number(b.freight_amount ?? 0) || 0;
            const txnFreight = Number(b.purchase_freight_amount ?? 0) || 0;
            if (freightPerUnit <= 0 && freightForBatch <= 0 && txnFreight > 0 && purchaseQty > 0) {
              freightPerUnit = txnFreight / purchaseQty;
              freightForBatch = txnFreight * (batchQty / purchaseQty);
            }
            return {
              ...b,
              discount: b.junction_discount,
              discount_per_unit: discountPerUnit.toFixed(2),
              purchase_total_qty: purchaseQty.toFixed(2),
              freight_per_unit: freightPerUnit.toFixed(4),
              freight_amount: freightForBatch.toFixed(2),
              cost_plus_freight_per_unit: (cost + freightPerUnit).toFixed(4),
              total_with_freight: (productTotal + freightForBatch).toFixed(2)
            };
          });
        } catch (error) {
          console.error("Error in getBatchesByProduct service:", error);
          throw error;
        }
      },
      // Get batches for a product with purchase transaction details (for purchase return)
      async getBatchesWithPurchaseDetails(productId) {
        try {
          const batches = await db.select({
            id: batchInventory.id,
            product_id: batchInventory.product_id,
            batch_number: batchInventory.batch_number,
            original_quantity: batchInventory.original_quantity,
            available_quantity: batchInventory.available_quantity,
            purchase_price_per_unit: batchInventory.purchase_price_per_unit,
            purchase_total_price: batchInventory.purchase_total_price,
            transaction_id: batchInventory.transaction_id,
            purchaser_id: batchInventory.purchaser_id,
            purchase_date: batchInventory.purchase_date,
            status: batchInventory.status,
            unit: batchInventory.unit,
            created_at: batchInventory.created_at,
            updated_at: batchInventory.updated_at,
            // Product details
            product_name: productsInventory.name,
            product_brand: productsInventory.brand,
            product_unit: productsInventory.unit,
            // Purchase transaction details
            purchase_transaction_date: transactions.date,
            purchase_invoice_number: transactions.purchase_invoice_number,
            account_payable_id: transactions.account_payable_id,
            company_id: transactions.company_id,
            purchase_freight_amount: transactions.freight_amount,
            purchase_freight_paid: transactions.freight_paid,
            // Account payable (vendor) details
            vendor_id: accountPayables.id,
            vendor_name: accountPayables.name,
            vendor_number: accountPayables.number,
            vendor_city: accountPayables.city,
            vendor_address: accountPayables.address,
            // Discount fields from transaction_product_junction
            discount: transactionProductJunction.discount,
            discount_per_unit: transactionProductJunction.discount_per_unit
          }).from(batchInventory).leftJoin(productsInventory, (0, import_drizzle_orm5.eq)(batchInventory.product_id, productsInventory.id)).leftJoin(transactions, (0, import_drizzle_orm5.eq)(batchInventory.transaction_id, transactions.id)).leftJoin(accountPayables, (0, import_drizzle_orm5.eq)(transactions.account_payable_id, accountPayables.id)).leftJoin(
            transactionProductJunction,
            (0, import_drizzle_orm5.and)(
              (0, import_drizzle_orm5.eq)(batchInventory.id, transactionProductJunction.batch_id),
              (0, import_drizzle_orm5.or)(
                (0, import_drizzle_orm5.eq)(transactionProductJunction.type, "purchase"),
                (0, import_drizzle_orm5.eq)(transactionProductJunction.type, "advance_purchase_inventory"),
                import_drizzle_orm5.sql`${transactionProductJunction.type} IS NULL`
              )
            )
          ).where(
            (0, import_drizzle_orm5.and)(
              (0, import_drizzle_orm5.eq)(batchInventory.product_id, productId),
              import_drizzle_orm5.sql`${batchInventory.available_quantity} > 0`,
              (0, import_drizzle_orm5.eq)(batchInventory.status, "active")
            )
          ).orderBy((0, import_drizzle_orm5.desc)(batchInventory.purchase_date));
          return batches;
        } catch (error) {
          console.error("Error in getBatchesWithPurchaseDetails service:", error);
          throw error;
        }
      },
      // Get batches with sale details for a product (for sale return)
      async getBatchesWithSaleDetails(productId) {
        try {
          const batches = await db.select({
            id: transactionProductSaleJunction.id,
            batch_id: transactionProductSaleJunction.batch_id,
            product_id: transactionProductSaleJunction.product_id,
            transaction_id: transactionProductSaleJunction.transaction_id,
            quantity_sold: transactionProductSaleJunction.quantity,
            sale_price: transactionProductSaleJunction.sale_price,
            purchase_price: transactionProductSaleJunction.purchase_price,
            profit_loss: transactionProductSaleJunction.profit_loss,
            // Batch details
            batch_number: batchInventory.batch_number,
            // Product details
            product_name: productsInventory.name,
            product_brand: productsInventory.brand,
            product_unit: productsInventory.unit,
            // Sale transaction details
            sale_date: transactions.date,
            sale_invoice_number: transactions.sale_invoice_number,
            account_receivable_id: transactions.account_receivable_id,
            // Account receivable (customer) details
            customer_id: accountReceivables.id,
            customer_name: accountReceivables.name,
            customer_number: accountReceivables.number,
            customer_city: accountReceivables.city,
            customer_address: accountReceivables.address,
            // Discount fields from transaction_product_junction
            discount: transactionProductJunction.discount,
            discount_per_unit: transactionProductJunction.discount_per_unit
          }).from(transactionProductSaleJunction).innerJoin(transactions, (0, import_drizzle_orm5.eq)(transactionProductSaleJunction.transaction_id, transactions.id)).leftJoin(batchInventory, (0, import_drizzle_orm5.eq)(transactionProductSaleJunction.batch_id, batchInventory.id)).leftJoin(productsInventory, (0, import_drizzle_orm5.eq)(transactionProductSaleJunction.product_id, productsInventory.id)).leftJoin(accountReceivables, (0, import_drizzle_orm5.eq)(transactions.account_receivable_id, accountReceivables.id)).leftJoin(transactionProductJunction, (0, import_drizzle_orm5.eq)(transactionProductSaleJunction.transaction_product_id, transactionProductJunction.id)).where(
            (0, import_drizzle_orm5.and)(
              (0, import_drizzle_orm5.eq)(transactionProductSaleJunction.product_id, productId),
              (0, import_drizzle_orm5.eq)(transactions.type, "sale")
            )
          ).orderBy((0, import_drizzle_orm5.desc)(transactions.date));
          return batches;
        } catch (error) {
          console.error("Error in getBatchesWithSaleDetails service:", error);
          throw error;
        }
      },
      // Get sale transaction by invoice number with all batches
      async getSaleByInvoiceNumber(invoiceNumber) {
        try {
          const [transaction] = await db.select({
            id: transactions.id,
            type: transactions.type,
            date: transactions.date,
            sale_invoice_number: transactions.sale_invoice_number,
            receipt_invoice_number: transactions.receipt_invoice_number,
            account_receivable_id: transactions.account_receivable_id,
            company_id: transactions.company_id,
            total_amount: transactions.total_amount,
            paid_amount: transactions.paid_amount,
            remaining_payment: transactions.remaining_payment,
            mode_of_payment: transactions.mode_of_payment,
            description: transactions.description,
            // Customer details
            customer_id: accountReceivables.id,
            customer_name: accountReceivables.name,
            customer_number: accountReceivables.number,
            customer_city: accountReceivables.city,
            customer_address: accountReceivables.address
          }).from(transactions).leftJoin(accountReceivables, (0, import_drizzle_orm5.eq)(transactions.account_receivable_id, accountReceivables.id)).where(
            (0, import_drizzle_orm5.and)(
              (0, import_drizzle_orm5.or)(
                (0, import_drizzle_orm5.eq)(transactions.sale_invoice_number, invoiceNumber),
                (0, import_drizzle_orm5.eq)(transactions.receipt_invoice_number, invoiceNumber)
              ),
              (0, import_drizzle_orm5.or)(
                (0, import_drizzle_orm5.eq)(transactions.type, "sale"),
                (0, import_drizzle_orm5.eq)(transactions.type, "advance_sale_inventory"),
                (0, import_drizzle_orm5.eq)(transactions.type, "advance_sale_payment")
              )
            )
          ).limit(1);
          if (!transaction) {
            return null;
          }
          const batches = await db.select({
            id: transactionProductSaleJunction.id,
            batch_id: transactionProductSaleJunction.batch_id,
            product_id: transactionProductSaleJunction.product_id,
            transaction_id: transactionProductSaleJunction.transaction_id,
            quantity_sold: transactionProductSaleJunction.quantity,
            sale_price: transactionProductSaleJunction.sale_price,
            purchase_price: transactionProductSaleJunction.purchase_price,
            profit_loss: transactionProductSaleJunction.profit_loss,
            // Batch details
            batch_number: batchInventory.batch_number,
            // Product details
            product_name: productsInventory.name,
            product_brand: productsInventory.brand,
            product_unit: productsInventory.unit,
            // Discount fields from transaction_product_junction
            discount: transactionProductJunction.discount,
            discount_per_unit: transactionProductJunction.discount_per_unit
          }).from(transactionProductSaleJunction).innerJoin(transactions, (0, import_drizzle_orm5.eq)(transactionProductSaleJunction.transaction_id, transactions.id)).leftJoin(batchInventory, (0, import_drizzle_orm5.eq)(transactionProductSaleJunction.batch_id, batchInventory.id)).leftJoin(productsInventory, (0, import_drizzle_orm5.eq)(transactionProductSaleJunction.product_id, productsInventory.id)).leftJoin(transactionProductJunction, (0, import_drizzle_orm5.eq)(transactionProductSaleJunction.transaction_product_id, transactionProductJunction.id)).where((0, import_drizzle_orm5.eq)(transactionProductSaleJunction.transaction_id, transaction.id)).orderBy((0, import_drizzle_orm5.asc)(productsInventory.name));
          return {
            transaction,
            batches
          };
        } catch (error) {
          console.error("Error in getSaleByInvoiceNumber service:", error);
          throw error;
        }
      },
      // Reduce batch quantity (for purchase return)
      async reduceBatchQuantity(batchId, returnQuantity, dbClient = db) {
        try {
          const [batch] = await dbClient.select().from(batchInventory).where((0, import_drizzle_orm5.eq)(batchInventory.id, batchId));
          if (!batch) {
            throw new Error(`Batch with ID ${batchId} not found`);
          }
          const currentAvailable = parseFloat(batch.available_quantity.toString());
          const returnQty = parseFloat(returnQuantity.toString());
          if (returnQty > currentAvailable) {
            throw new Error(`Return quantity (${returnQty}) cannot exceed available quantity (${currentAvailable})`);
          }
          const newAvailableQuantity = currentAvailable - returnQty;
          const newStatus = newAvailableQuantity <= 0 ? "exhausted" : "active";
          await dbClient.update(batchInventory).set({
            available_quantity: newAvailableQuantity.toFixed(2),
            status: newStatus,
            updated_at: import_drizzle_orm5.sql`now()`
          }).where((0, import_drizzle_orm5.eq)(batchInventory.id, batchId));
          await this.updateProductQuantityFromBatches(batch.product_id, dbClient);
        } catch (error) {
          console.error("Error in reduceBatchQuantity service:", error);
          throw error;
        }
      },
      // Increase batch quantity (for sale return - items coming back)
      async increaseBatchQuantity(batchId, returnQuantity, dbClient = db) {
        try {
          const [batch] = await dbClient.select().from(batchInventory).where((0, import_drizzle_orm5.eq)(batchInventory.id, batchId));
          if (!batch) {
            throw new Error(`Batch with ID ${batchId} not found`);
          }
          const currentAvailable = parseFloat(batch.available_quantity.toString());
          const returnQty = parseFloat(returnQuantity.toString());
          const newAvailableQuantity = currentAvailable + returnQty;
          const newStatus = newAvailableQuantity > 0 ? "active" : "exhausted";
          await dbClient.update(batchInventory).set({
            available_quantity: newAvailableQuantity.toFixed(2),
            status: newStatus,
            updated_at: import_drizzle_orm5.sql`now()`
          }).where((0, import_drizzle_orm5.eq)(batchInventory.id, batchId));
          await this.updateProductQuantityFromBatches(batch.product_id, dbClient);
        } catch (error) {
          console.error("Error in increaseBatchQuantity service:", error);
          throw error;
        }
      },
      /** Move an at_client (or any) batch back to warehouse and refresh warehouse product qty. */
      async moveBatchToWarehouse(batchId, dbClient = db) {
        try {
          const [batch] = await dbClient.select().from(batchInventory).where((0, import_drizzle_orm5.eq)(batchInventory.id, batchId));
          if (!batch) {
            throw new Error(`Batch with ID ${batchId} not found`);
          }
          const [updated] = await dbClient.update(batchInventory).set({
            location: "warehouse",
            location_account_receivable_id: null,
            updated_at: import_drizzle_orm5.sql`now()`
          }).where((0, import_drizzle_orm5.eq)(batchInventory.id, batchId)).returning();
          await this.updateProductQuantityFromBatches(batch.product_id, dbClient);
          return updated;
        } catch (error) {
          console.error("Error in moveBatchToWarehouse service:", error);
          throw error;
        }
      },
      /**
       * Move only `quantity` from an at_client batch to warehouse.
       * Partial returns leave the remainder at the client.
       * Returns the warehouse batch that holds the moved qty (same id if fully moved).
       */
      async moveBatchQuantityToWarehouse(batchId, quantity, dbClient = db) {
        try {
          const qty = parseFloat(String(quantity));
          if (!(qty > 0)) {
            throw new Error("Move quantity must be greater than 0");
          }
          const [batch] = await dbClient.select().from(batchInventory).where((0, import_drizzle_orm5.eq)(batchInventory.id, batchId));
          if (!batch) {
            throw new Error(`Batch with ID ${batchId} not found`);
          }
          if (batch.location === "warehouse") {
            return { sourceBatch: batch, warehouseBatch: batch };
          }
          const available = parseFloat(batch.available_quantity.toString());
          if (qty > available + 1e-5) {
            throw new Error(
              `Cannot move ${qty} from batch ${batch.batch_number}; available at client: ${available}`
            );
          }
          if (qty >= available - 1e-5) {
            const warehouseBatch2 = await this.moveBatchToWarehouse(batchId, dbClient);
            return { sourceBatch: warehouseBatch2, warehouseBatch: warehouseBatch2 };
          }
          const remain = available - qty;
          const unitPrice = parseFloat(batch.purchase_price_per_unit.toString());
          const discountPerUnit = parseFloat(String(batch.discount_per_unit ?? 0)) || 0;
          const freightPerUnit = parseFloat(String(batch.freight_per_unit ?? 0)) || 0;
          const movedFreightAmount = freightPerUnit * qty;
          const remainFreightAmount = freightPerUnit * remain;
          await dbClient.update(batchInventory).set({
            available_quantity: remain.toFixed(2),
            freight_amount: remainFreightAmount.toFixed(2),
            status: remain > 0 ? "active" : "exhausted",
            updated_at: import_drizzle_orm5.sql`now()`
          }).where((0, import_drizzle_orm5.eq)(batchInventory.id, batchId));
          let warehouseBatchNumber = `${batch.batch_number}-R`;
          const existingWithPrefix = await dbClient.select({ batch_number: batchInventory.batch_number }).from(batchInventory).where(import_drizzle_orm5.sql`${batchInventory.batch_number} LIKE ${`${batch.batch_number}-R%`}`);
          if (existingWithPrefix.length > 0) {
            warehouseBatchNumber = `${batch.batch_number}-R${existingWithPrefix.length + 1}`;
          }
          const processed = await insertWithDefaults("batch_inventory", {
            product_id: batch.product_id,
            batch_number: warehouseBatchNumber,
            original_quantity: qty.toFixed(2),
            available_quantity: qty.toFixed(2),
            purchase_price_per_unit: batch.purchase_price_per_unit,
            purchase_total_price: (unitPrice * qty).toFixed(2),
            discount_per_unit: discountPerUnit.toFixed(2),
            freight_per_unit: freightPerUnit.toFixed(4),
            freight_amount: movedFreightAmount.toFixed(2),
            transaction_id: batch.transaction_id,
            purchaser_id: batch.purchaser_id || void 0,
            purchase_date: batch.purchase_date,
            status: "active",
            location: "warehouse",
            location_account_receivable_id: null,
            unit: batch.unit || void 0
          });
          const [warehouseBatch] = await dbClient.insert(batchInventory).values(processed).returning();
          await this.updateProductQuantityFromBatches(batch.product_id, dbClient);
          const [sourceBatch] = await dbClient.select().from(batchInventory).where((0, import_drizzle_orm5.eq)(batchInventory.id, batchId));
          return { sourceBatch: sourceBatch || batch, warehouseBatch };
        } catch (error) {
          console.error("Error in moveBatchQuantityToWarehouse service:", error);
          throw error;
        }
      },
      /**
       * Batches / sold lines returnable for a client-dispatch return wizard.
       * Prefer sale_invoice_number (or sale_transaction_id) so the UI loads one invoice,
       * not every open line for a client.
       */
      async getClientDispatchReturnable(options) {
        try {
          const invoice = (options.saleInvoiceNumber || "").trim();
          let accountReceivableId = options.accountReceivableId || "";
          let saleTransactionId = options.saleTransactionId || "";
          let saleSummary = null;
          if (invoice || saleTransactionId) {
            const saleWhere = invoice ? (0, import_drizzle_orm5.and)(
              (0, import_drizzle_orm5.eq)(transactions.sale_invoice_number, invoice),
              (0, import_drizzle_orm5.inArray)(transactions.type, [
                "dispatch_sale",
                "advance_sale_inventory",
                "sale"
              ])
            ) : (0, import_drizzle_orm5.and)(
              (0, import_drizzle_orm5.eq)(transactions.id, saleTransactionId),
              (0, import_drizzle_orm5.inArray)(transactions.type, [
                "dispatch_sale",
                "advance_sale_inventory",
                "sale"
              ])
            );
            const [saleRow] = await db.select({
              id: transactions.id,
              type: transactions.type,
              date: transactions.date,
              sale_invoice_number: transactions.sale_invoice_number,
              total_amount: transactions.total_amount,
              account_receivable_id: transactions.account_receivable_id,
              company_id: transactions.company_id,
              customer_name: accountReceivables.name,
              customer_city: accountReceivables.city,
              customer_number: accountReceivables.number
            }).from(transactions).leftJoin(
              accountReceivables,
              (0, import_drizzle_orm5.eq)(transactions.account_receivable_id, accountReceivables.id)
            ).where(saleWhere).orderBy(
              // Prefer dedicated dispatch_sale when invoice collides with legacy types
              import_drizzle_orm5.sql`CASE WHEN ${transactions.type} = 'dispatch_sale' THEN 0 ELSE 1 END`,
              (0, import_drizzle_orm5.desc)(transactions.date)
            ).limit(1);
            if (!saleRow?.id || !saleRow.account_receivable_id) {
              return {
                consign: [],
                sold: [],
                sale: null,
                notFound: true
              };
            }
            accountReceivableId = saleRow.account_receivable_id;
            saleTransactionId = saleRow.id;
            saleSummary = {
              id: saleRow.id,
              type: saleRow.type,
              date: saleRow.date ? String(saleRow.date) : null,
              sale_invoice_number: saleRow.sale_invoice_number,
              total_amount: saleRow.total_amount ? String(saleRow.total_amount) : null,
              account_receivable_id: saleRow.account_receivable_id,
              company_id: saleRow.company_id || null,
              customer_name: saleRow.customer_name,
              customer_city: saleRow.customer_city,
              customer_number: saleRow.customer_number
            };
          }
          if (!accountReceivableId) {
            throw new Error(
              "account_receivable_id or sale_invoice_number is required"
            );
          }
          const consignBatches = await db.select({
            id: batchInventory.id,
            batch_id: batchInventory.id,
            product_id: batchInventory.product_id,
            batch_number: batchInventory.batch_number,
            available_quantity: batchInventory.available_quantity,
            original_quantity: batchInventory.original_quantity,
            purchase_price_per_unit: batchInventory.purchase_price_per_unit,
            status: batchInventory.status,
            location: batchInventory.location,
            location_account_receivable_id: batchInventory.location_account_receivable_id,
            purchase_transaction_id: batchInventory.transaction_id,
            purchase_date: batchInventory.purchase_date,
            unit: batchInventory.unit,
            product_name: productsInventory.name,
            product_brand: productsInventory.brand,
            product_unit: productsInventory.unit,
            purchase_invoice_number: transactions.purchase_invoice_number,
            account_payable_id: transactions.account_payable_id,
            vendor_id: accountPayables.id,
            vendor_name: accountPayables.name,
            vendor_number: accountPayables.number,
            kind: import_drizzle_orm5.sql`'consign'`.as("kind")
          }).from(batchInventory).leftJoin(productsInventory, (0, import_drizzle_orm5.eq)(batchInventory.product_id, productsInventory.id)).leftJoin(transactions, (0, import_drizzle_orm5.eq)(batchInventory.transaction_id, transactions.id)).leftJoin(accountPayables, (0, import_drizzle_orm5.eq)(transactions.account_payable_id, accountPayables.id)).where(
            (0, import_drizzle_orm5.and)(
              (0, import_drizzle_orm5.eq)(batchInventory.location, "at_client"),
              (0, import_drizzle_orm5.eq)(batchInventory.location_account_receivable_id, accountReceivableId),
              import_drizzle_orm5.sql`${batchInventory.available_quantity} > 0`
            )
          ).orderBy((0, import_drizzle_orm5.desc)(batchInventory.purchase_date));
          const purchaseTx = (0, import_pg_core4.alias)(transactions, "purchase_tx");
          const soldFilters = [
            // Client dispatch writes dispatch_sale; legacy unpaid path used advance_sale_inventory
            (0, import_drizzle_orm5.inArray)(transactions.type, [
              "sale",
              "advance_sale_inventory",
              "dispatch_sale"
            ]),
            (0, import_drizzle_orm5.eq)(transactions.account_receivable_id, accountReceivableId),
            (0, import_drizzle_orm5.or)(
              (0, import_drizzle_orm5.inArray)(transactionProductSaleJunction.type, [
                "sale",
                "advance_sale_inventory",
                "dispatch_sale"
              ]),
              import_drizzle_orm5.sql`${transactionProductSaleJunction.type} IS NULL`
            ),
            (0, import_drizzle_orm5.or)(
              (0, import_drizzle_orm5.eq)(batchInventory.location, "at_client"),
              (0, import_drizzle_orm5.eq)(batchInventory.location_account_receivable_id, accountReceivableId),
              (0, import_drizzle_orm5.eq)(purchaseTx.stock_destination, "client")
            )
          ];
          if (saleTransactionId) {
            soldFilters.push(
              (0, import_drizzle_orm5.eq)(transactionProductSaleJunction.transaction_id, saleTransactionId)
            );
          }
          const soldLines = await db.select({
            id: transactionProductSaleJunction.id,
            batch_id: transactionProductSaleJunction.batch_id,
            product_id: transactionProductSaleJunction.product_id,
            sale_transaction_id: transactionProductSaleJunction.transaction_id,
            quantity_sold: transactionProductSaleJunction.quantity,
            sale_price: transactionProductSaleJunction.sale_price,
            purchase_price: transactionProductSaleJunction.purchase_price,
            batch_number: batchInventory.batch_number,
            available_quantity: batchInventory.available_quantity,
            status: batchInventory.status,
            location: batchInventory.location,
            location_account_receivable_id: batchInventory.location_account_receivable_id,
            purchase_transaction_id: batchInventory.transaction_id,
            purchase_price_per_unit: batchInventory.purchase_price_per_unit,
            product_name: productsInventory.name,
            product_brand: productsInventory.brand,
            product_unit: productsInventory.unit,
            sale_invoice_number: transactions.sale_invoice_number,
            sale_date: transactions.date,
            account_payable_id: purchaseTx.account_payable_id,
            purchase_invoice_number: purchaseTx.purchase_invoice_number,
            purchase_freight_amount: purchaseTx.freight_amount,
            sale_freight_amount: transactions.freight_amount,
            vendor_id: accountPayables.id,
            vendor_name: accountPayables.name,
            vendor_number: accountPayables.number,
            kind: import_drizzle_orm5.sql`'sold'`.as("kind")
          }).from(transactionProductSaleJunction).innerJoin(transactions, (0, import_drizzle_orm5.eq)(transactionProductSaleJunction.transaction_id, transactions.id)).innerJoin(batchInventory, (0, import_drizzle_orm5.eq)(transactionProductSaleJunction.batch_id, batchInventory.id)).leftJoin(productsInventory, (0, import_drizzle_orm5.eq)(transactionProductSaleJunction.product_id, productsInventory.id)).leftJoin(purchaseTx, (0, import_drizzle_orm5.eq)(batchInventory.transaction_id, purchaseTx.id)).leftJoin(accountPayables, (0, import_drizzle_orm5.eq)(purchaseTx.account_payable_id, accountPayables.id)).where((0, import_drizzle_orm5.and)(...soldFilters)).orderBy((0, import_drizzle_orm5.desc)(transactions.date));
          const purchaseIds = Array.from(
            new Set(
              soldLines.map((l) => l.purchase_transaction_id).filter((id) => !!id)
            )
          );
          const purchaseQtyMap = /* @__PURE__ */ new Map();
          if (purchaseIds.length > 0) {
            const qtyRows = await db.select({
              transaction_id: transactionProductJunction.transaction_id,
              total_qty: import_drizzle_orm5.sql`COALESCE(SUM(${transactionProductJunction.quantity}::numeric), 0)`
            }).from(transactionProductJunction).where((0, import_drizzle_orm5.inArray)(transactionProductJunction.transaction_id, purchaseIds)).groupBy(transactionProductJunction.transaction_id);
            for (const row of qtyRows) {
              purchaseQtyMap.set(row.transaction_id, Number(row.total_qty) || 0);
            }
          }
          const soldWithRemaining = [];
          for (const line of soldLines) {
            const priorReturns = await db.select({
              returned: import_drizzle_orm5.sql`COALESCE(SUM(${transactionProductSaleJunction.quantity}::numeric), 0)`
            }).from(transactionProductSaleJunction).innerJoin(transactions, (0, import_drizzle_orm5.eq)(transactionProductSaleJunction.transaction_id, transactions.id)).where(
              (0, import_drizzle_orm5.and)(
                (0, import_drizzle_orm5.eq)(transactionProductSaleJunction.batch_id, line.batch_id),
                (0, import_drizzle_orm5.inArray)(transactions.type, ["sale_return", "dispatch_sale_return"]),
                (0, import_drizzle_orm5.eq)(transactions.account_receivable_id, accountReceivableId)
              )
            );
            const soldQty = parseFloat(String(line.quantity_sold || 0));
            const returnedQty = parseFloat(String(priorReturns[0]?.returned || 0));
            const remaining = Math.max(0, soldQty - returnedQty);
            if (remaining <= 0) continue;
            const purchaseQty = line.purchase_transaction_id ? purchaseQtyMap.get(line.purchase_transaction_id) || 0 : 0;
            const purchaseFreight = parseFloat(String(line.purchase_freight_amount || 0)) || 0;
            const freightPerUnit = purchaseFreight > 0 && purchaseQty > 0 ? purchaseFreight / purchaseQty : 0;
            soldWithRemaining.push({
              ...line,
              quantity_sold: soldQty.toFixed(2),
              quantity_returnable: remaining.toFixed(2),
              purchase_total_quantity: purchaseQty.toFixed(2),
              outbound_freight_per_unit: freightPerUnit.toFixed(4)
            });
          }
          return {
            consign: consignBatches,
            sold: soldWithRemaining,
            sale: saleSummary,
            account_receivable_id: accountReceivableId,
            notFound: false
          };
        } catch (error) {
          console.error("Error in getClientDispatchReturnable service:", error);
          throw error;
        }
      },
      /**
       * Sellable qty per product for Create Sale dropdown:
       * warehouse stock + at_client stock for the given AR (if provided).
       */
      async getSellableQuantities(options) {
        try {
          const conditions = [
            (0, import_drizzle_orm5.eq)(batchInventory.status, "active"),
            (0, import_drizzle_orm5.gt)(batchInventory.available_quantity, "0")
          ];
          if (options?.account_receivable_id) {
            conditions.push(
              (0, import_drizzle_orm5.or)(
                (0, import_drizzle_orm5.eq)(batchInventory.location, "warehouse"),
                (0, import_drizzle_orm5.and)(
                  (0, import_drizzle_orm5.eq)(batchInventory.location, "at_client"),
                  (0, import_drizzle_orm5.eq)(
                    batchInventory.location_account_receivable_id,
                    options.account_receivable_id
                  )
                )
              )
            );
          } else {
            conditions.push((0, import_drizzle_orm5.eq)(batchInventory.location, "warehouse"));
          }
          if (options?.company_id) {
            conditions.push((0, import_drizzle_orm5.eq)(productsInventory.company_id, options.company_id));
          }
          const rows = await db.select({
            product_id: batchInventory.product_id,
            available_quantity: import_drizzle_orm5.sql`COALESCE(SUM(${batchInventory.available_quantity}::numeric), 0)::text`
          }).from(batchInventory).innerJoin(
            productsInventory,
            (0, import_drizzle_orm5.eq)(batchInventory.product_id, productsInventory.id)
          ).where((0, import_drizzle_orm5.and)(...conditions)).groupBy(batchInventory.product_id);
          return rows.map((r) => ({
            product_id: r.product_id,
            available_quantity: Number(r.available_quantity || 0).toFixed(2)
          }));
        } catch (error) {
          console.error("Error in getSellableQuantities service:", error);
          throw error;
        }
      },
      // Get available batches (quantity > 0) sorted by lowest price first
      // location: 'warehouse' | 'at_client' | 'all' (default warehouse for backward-compatible auto-allocation)
      // Enriches with purchase freight meta for sale UI (cost + freight per unit).
      async getAvailableBatches(productId, options) {
        try {
          const locationFilter = options?.location ?? "warehouse";
          const conditions = [
            (0, import_drizzle_orm5.eq)(batchInventory.product_id, productId),
            (0, import_drizzle_orm5.gt)(batchInventory.available_quantity, "0"),
            (0, import_drizzle_orm5.eq)(batchInventory.status, "active")
          ];
          if (locationFilter === "warehouse") {
            conditions.push((0, import_drizzle_orm5.eq)(batchInventory.location, "warehouse"));
          } else if (locationFilter === "at_client") {
            conditions.push((0, import_drizzle_orm5.eq)(batchInventory.location, "at_client"));
            if (options?.account_receivable_id) {
              conditions.push((0, import_drizzle_orm5.eq)(batchInventory.location_account_receivable_id, options.account_receivable_id));
            }
          } else if (locationFilter === "all") {
            if (options?.account_receivable_id) {
              conditions.push(
                (0, import_drizzle_orm5.or)(
                  (0, import_drizzle_orm5.eq)(batchInventory.location, "warehouse"),
                  (0, import_drizzle_orm5.and)(
                    (0, import_drizzle_orm5.eq)(batchInventory.location, "at_client"),
                    (0, import_drizzle_orm5.eq)(batchInventory.location_account_receivable_id, options.account_receivable_id)
                  )
                )
              );
            } else {
              conditions.push((0, import_drizzle_orm5.eq)(batchInventory.location, "warehouse"));
            }
          }
          const batches = await db.select({
            id: batchInventory.id,
            product_id: batchInventory.product_id,
            batch_number: batchInventory.batch_number,
            original_quantity: batchInventory.original_quantity,
            available_quantity: batchInventory.available_quantity,
            purchase_price_per_unit: batchInventory.purchase_price_per_unit,
            purchase_total_price: batchInventory.purchase_total_price,
            discount_per_unit: batchInventory.discount_per_unit,
            freight_per_unit: batchInventory.freight_per_unit,
            freight_amount: batchInventory.freight_amount,
            transaction_id: batchInventory.transaction_id,
            purchaser_id: batchInventory.purchaser_id,
            purchase_date: batchInventory.purchase_date,
            status: batchInventory.status,
            location: batchInventory.location,
            location_account_receivable_id: batchInventory.location_account_receivable_id,
            unit: batchInventory.unit,
            created_at: batchInventory.created_at,
            updated_at: batchInventory.updated_at,
            purchase_freight_amount: transactions.freight_amount,
            purchase_freight_paid: transactions.freight_paid,
            purchase_freight_source_account_id: transactions.freight_source_account_id,
            purchase_stock_destination: transactions.stock_destination
          }).from(batchInventory).leftJoin(transactions, (0, import_drizzle_orm5.eq)(batchInventory.transaction_id, transactions.id)).where((0, import_drizzle_orm5.and)(...conditions)).orderBy(
            (0, import_drizzle_orm5.asc)(batchInventory.purchase_price_per_unit),
            (0, import_drizzle_orm5.asc)(batchInventory.purchase_date)
          );
          const purchaseIds = Array.from(
            new Set(batches.map((b) => b.transaction_id).filter(Boolean))
          );
          const purchaseQtyMap = /* @__PURE__ */ new Map();
          if (purchaseIds.length > 0) {
            const qtyRows = await db.select({
              transaction_id: batchInventory.transaction_id,
              total_qty: import_drizzle_orm5.sql`COALESCE(SUM(${batchInventory.original_quantity}::numeric), 0)`
            }).from(batchInventory).where((0, import_drizzle_orm5.inArray)(batchInventory.transaction_id, purchaseIds)).groupBy(batchInventory.transaction_id);
            for (const row of qtyRows) {
              purchaseQtyMap.set(row.transaction_id, Number(row.total_qty) || 0);
            }
          }
          return batches.map((b) => {
            const freightAmt = Number(b.purchase_freight_amount ?? 0) || 0;
            const purchaseQty = purchaseQtyMap.get(b.transaction_id) || 0;
            const clientPaidFreight = freightAmt > 0 && b.purchase_freight_paid === true && !b.purchase_freight_source_account_id;
            const billableFreight = freightAmt > 0 && !clientPaidFreight ? freightAmt : 0;
            let freightPerUnit = Number(b.freight_per_unit ?? 0) || 0;
            if (clientPaidFreight || billableFreight <= 0) {
              freightPerUnit = 0;
            } else if (freightPerUnit <= 0 && purchaseQty > 0) {
              freightPerUnit = billableFreight / purchaseQty;
            }
            const cost = Number(b.purchase_price_per_unit ?? 0) || 0;
            return {
              ...b,
              purchase_total_qty: purchaseQty.toFixed(2),
              freight_per_unit: freightPerUnit.toFixed(4),
              cost_plus_freight_per_unit: (cost + freightPerUnit).toFixed(4),
              billable_freight_to_client: billableFreight > 0
            };
          });
        } catch (error) {
          console.error("Error in getAvailableBatches service:", error);
          throw error;
        }
      },
      // Select batches for sale (lowest price first algorithm)
      async selectBatchesForSale(productId, quantity) {
        try {
          const availableBatches = await this.getAvailableBatches(productId);
          if (availableBatches.length === 0) {
            throw new Error(`No available batches found for product ${productId}`);
          }
          const totalAvailable = availableBatches.reduce((sum, batch) => {
            return sum + parseFloat(batch.available_quantity.toString());
          }, 0);
          if (totalAvailable < quantity) {
            throw new Error(`Insufficient inventory. Available: ${totalAvailable}, Required: ${quantity}`);
          }
          const allocation = [];
          let remainingQuantity = quantity;
          for (const batch of availableBatches) {
            if (remainingQuantity <= 0) break;
            const batchQuantity = parseFloat(batch.available_quantity.toString());
            const quantityToUse = Math.min(batchQuantity, remainingQuantity);
            allocation.push({
              batch,
              quantityToUse
            });
            remainingQuantity -= quantityToUse;
          }
          return allocation;
        } catch (error) {
          console.error("Error in selectBatchesForSale service:", error);
          throw error;
        }
      },
      // Update batch quantity
      // Optional dbClient allows running inside an explicit transaction
      async updateBatchQuantity(batchId, quantityChange, dbClient = db) {
        try {
          const [batch] = await dbClient.select().from(batchInventory).where((0, import_drizzle_orm5.eq)(batchInventory.id, batchId));
          if (!batch) {
            throw new Error("Batch not found");
          }
          const currentQuantity = parseFloat(batch.available_quantity.toString());
          const newQuantity = currentQuantity + quantityChange;
          if (newQuantity < 0) {
            throw new Error("Batch quantity cannot be negative");
          }
          const [updatedBatch] = await dbClient.update(batchInventory).set({
            available_quantity: newQuantity.toFixed(2),
            status: newQuantity === 0 ? "exhausted" : "active",
            updated_at: import_drizzle_orm5.sql`now()`
          }).where((0, import_drizzle_orm5.eq)(batchInventory.id, batchId)).returning();
          await this.updateProductQuantityFromBatches(batch.product_id, dbClient);
          return updatedBatch || null;
        } catch (error) {
          console.error("Error in updateBatchQuantity service:", error);
          throw error;
        }
      },
      // Update product warehouse quantity from sum of warehouse batches only
      // Optional dbClient allows running inside an explicit transaction
      async updateProductQuantityFromBatches(productId, dbClient = db) {
        try {
          const [result] = await dbClient.select({
            totalQuantity: import_drizzle_orm5.sql`COALESCE(SUM(${batchInventory.available_quantity}), 0)`
          }).from(batchInventory).where(
            (0, import_drizzle_orm5.and)(
              (0, import_drizzle_orm5.eq)(batchInventory.product_id, productId),
              (0, import_drizzle_orm5.eq)(batchInventory.location, "warehouse")
            )
          );
          const totalQuantity = result?.totalQuantity || 0;
          await dbClient.update(productsInventory).set({
            quantity: totalQuantity,
            updated_at: import_drizzle_orm5.sql`now()`
          }).where((0, import_drizzle_orm5.eq)(productsInventory.id, productId));
        } catch (error) {
          console.error("Error in updateProductQuantityFromBatches service:", error);
          throw error;
        }
      },
      // Calculate product value from batches
      async calculateProductValue(productId) {
        try {
          const [result] = await db.select({
            totalValue: import_drizzle_orm5.sql`COALESCE(SUM(${batchInventory.available_quantity} * ${batchInventory.purchase_price_per_unit}), 0)`
          }).from(batchInventory).where((0, import_drizzle_orm5.eq)(batchInventory.product_id, productId));
          return result?.totalValue || 0;
        } catch (error) {
          console.error("Error in calculateProductValue service:", error);
          throw error;
        }
      },
      // Get batch by ID
      async getBatchById(batchId) {
        try {
          const [batch] = await db.select().from(batchInventory).where((0, import_drizzle_orm5.eq)(batchInventory.id, batchId));
          return batch || null;
        } catch (error) {
          console.error("Error in getBatchById service:", error);
          throw error;
        }
      },
      // Get all batches with optional filtering
      async getAllBatches(filters) {
        try {
          if (filters?.company_ids && filters.company_ids.length === 0) {
            return [];
          }
          const conditions = [];
          if (filters?.productId) {
            conditions.push((0, import_drizzle_orm5.eq)(batchInventory.product_id, filters.productId));
          }
          if (filters?.transactionId) {
            conditions.push((0, import_drizzle_orm5.eq)(batchInventory.transaction_id, filters.transactionId));
          }
          if (!filters?.includeExhausted) {
            conditions.push(import_drizzle_orm5.sql`${batchInventory.available_quantity} > 0`);
          }
          if (filters?.company_ids && filters.company_ids.length > 0) {
            conditions.push((0, import_drizzle_orm5.inArray)(productsInventory.company_id, filters.company_ids));
          }
          if (filters?.purchaser_id) {
            conditions.push((0, import_drizzle_orm5.eq)(batchInventory.purchaser_id, filters.purchaser_id));
          }
          const batches = await db.select({
            id: batchInventory.id,
            product_id: batchInventory.product_id,
            batch_number: batchInventory.batch_number,
            original_quantity: batchInventory.original_quantity,
            available_quantity: batchInventory.available_quantity,
            purchase_price_per_unit: batchInventory.purchase_price_per_unit,
            purchase_total_price: batchInventory.purchase_total_price,
            transaction_id: batchInventory.transaction_id,
            purchaser_id: batchInventory.purchaser_id,
            purchase_date: batchInventory.purchase_date,
            created_at: batchInventory.created_at,
            updated_at: batchInventory.updated_at,
            product_name: productsInventory.name,
            product_brand: productsInventory.brand
          }).from(batchInventory).leftJoin(productsInventory, (0, import_drizzle_orm5.eq)(batchInventory.product_id, productsInventory.id)).where(conditions.length > 0 ? (0, import_drizzle_orm5.and)(...conditions) : void 0).orderBy((0, import_drizzle_orm5.desc)(batchInventory.created_at));
          return batches;
        } catch (error) {
          console.error("Error in getAllBatches service:", error);
          throw error;
        }
      }
    };
  }
});

// src/services/productNominalsService.ts
var productNominalsService_exports = {};
__export(productNominalsService_exports, {
  productNominalsService: () => productNominalsService
});
var import_drizzle_orm9, normalizeName, normalizeUnit, productNominalsService;
var init_productNominalsService = __esm({
  "src/services/productNominalsService.ts"() {
    "use strict";
    import_drizzle_orm9 = require("drizzle-orm");
    init_db();
    init_schema();
    normalizeName = (value) => String(value || "").trim();
    normalizeUnit = (value) => {
      const u = String(value || "").trim();
      return u || null;
    };
    productNominalsService = {
      async list(filters) {
        const conditions = [];
        if (filters?.search) {
          conditions.push((0, import_drizzle_orm9.ilike)(productNominals.name, `%${filters.search}%`));
        }
        let q = db.select().from(productNominals).$dynamic();
        if (conditions.length) q = q.where((0, import_drizzle_orm9.and)(...conditions));
        const rows = await q.orderBy((0, import_drizzle_orm9.asc)(productNominals.name));
        const ids = rows.map((r) => r.id);
        const skuCounts = ids.length === 0 ? [] : await db.select({
          nominal_id: productsInventory.nominal_id,
          count: (0, import_drizzle_orm9.count)()
        }).from(productsInventory).where((0, import_drizzle_orm9.inArray)(productsInventory.nominal_id, ids)).groupBy(productsInventory.nominal_id);
        const countMap = new Map(
          skuCounts.map((r) => [r.nominal_id, Number(r.count || 0)])
        );
        return rows.map((row) => ({
          ...row,
          skuCount: countMap.get(row.id) || 0
        }));
      },
      async getById(id) {
        const [row] = await db.select().from(productNominals).where((0, import_drizzle_orm9.eq)(productNominals.id, id)).limit(1);
        return row || null;
      },
      async getSkus(nominalId) {
        return db.select({
          id: productsInventory.id,
          name: productsInventory.name,
          brand: productsInventory.brand,
          unit: productsInventory.unit,
          quantity: productsInventory.quantity,
          current_price: productsInventory.current_price,
          company_id: productsInventory.company_id,
          company_name: productsInventory.company_name,
          product_category: productsInventory.product_category,
          nominal_id: productsInventory.nominal_id
        }).from(productsInventory).where((0, import_drizzle_orm9.eq)(productsInventory.nominal_id, nominalId)).orderBy((0, import_drizzle_orm9.asc)(productsInventory.name));
      },
      async create(data) {
        const name = normalizeName(data.name);
        if (!name) throw new Error("Name is required");
        const unit = normalizeUnit(data.unit);
        const existing = await db.select().from(productNominals).where(
          (0, import_drizzle_orm9.and)(
            import_drizzle_orm9.sql`lower(btrim(${productNominals.name})) = lower(${name})`,
            import_drizzle_orm9.sql`lower(btrim(coalesce(${productNominals.unit}, ''))) = lower(${unit || ""})`
          )
        ).limit(1);
        if (existing[0]) {
          return existing[0];
        }
        const [created] = await db.insert(productNominals).values({ name, unit }).returning();
        return created;
      },
      async update(id, data) {
        const patch = {
          updated_at: import_drizzle_orm9.sql`now()`
        };
        if (data.name !== void 0) {
          const name = normalizeName(data.name);
          if (!name) throw new Error("Name is required");
          patch.name = name;
        }
        if (data.unit !== void 0) {
          patch.unit = normalizeUnit(data.unit);
        }
        const [updated] = await db.update(productNominals).set(patch).where((0, import_drizzle_orm9.eq)(productNominals.id, id)).returning();
        return updated || null;
      },
      async remove(id) {
        await db.update(productsInventory).set({ nominal_id: null, updated_at: import_drizzle_orm9.sql`now()` }).where((0, import_drizzle_orm9.eq)(productsInventory.nominal_id, id));
        const result = await db.delete(productNominals).where((0, import_drizzle_orm9.eq)(productNominals.id, id));
        return (result.rowCount ?? 0) > 0;
      }
    };
  }
});

// src/site-ops/middleware.ts
function mapProcureRoleToSiteOps(role) {
  const r = String(role || "").trim().toLowerCase().replace(/\s+/g, "_");
  if (r === "accountant" || r === "account") return "account";
  if (r === "super_admin") return "admin";
  if (r === "admin" || r === "director" || r === "purchaser" || r === "seller" || r === "qa" || r === "supervisor" || r === "sr_engineer") {
    return r;
  }
  return r || "seller";
}
function isSiteOpsAdmin(role) {
  return mapProcureRoleToSiteOps(role) === "admin";
}
function hasAnySiteOpsRole(role, allowed) {
  const r = mapProcureRoleToSiteOps(role);
  const allowedLower = allowed.map((a) => a.toLowerCase());
  if (r === "admin" && (allowedLower.includes("admin") || allowedLower.includes("super_admin"))) {
    return true;
  }
  if (r === "account" && (allowedLower.includes("account") || allowedLower.includes("accountant"))) {
    return true;
  }
  return allowedLower.includes(r);
}
function siteOpsAuth(req, res, next) {
  authenticateToken(req, res, (err) => {
    if (err) return next(err);
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }
    const mappedRole = mapProcureRoleToSiteOps(req.user.role);
    req.siteOpsUser = {
      id: String(req.user.userId),
      role: mappedRole,
      email: req.user.email
    };
    req.user = {
      ...req.user,
      id: String(req.user.userId),
      userId: String(req.user.userId),
      role: mappedRole,
      email: req.user.email
    };
    next();
  });
}
var init_middleware = __esm({
  "src/site-ops/middleware.ts"() {
    "use strict";
    init_auth();
  }
});

// src/site-ops/response.ts
function sendSiteOpsResponse(_req, res, { data, message, status, id, error }) {
  try {
    const obj = { data, message, status, id };
    if (!obj.status) obj.status = 200;
    if (!message && data === void 0 && error === void 0) {
      return res.status(500).json({ message: "Data/Message is required", status: 500 });
    }
    if (error !== void 0) obj.error = error;
    return res.status(obj.status).json({ ...obj, token: null });
  } catch (err) {
    console.error("[site-ops] sendSiteOpsResponse", err);
    return res.status(500).json({ message: "Internal Server Error", status: 500 });
  }
}
var init_response = __esm({
  "src/site-ops/response.ts"() {
    "use strict";
  }
});

// src/site-ops/utils.ts
function coerceUserId(value) {
  if (value === null || value === void 0 || value === "") return null;
  const s = String(value).trim();
  if (!s || s === "0" || s === "null" || s === "undefined") return null;
  return s;
}
function getUserIds(items = []) {
  const list = Array.isArray(items) ? items : [];
  const ids = list.map((i) => coerceUserId(i?.userId ?? i?.ids ?? i?.id ?? i)).filter((id) => Boolean(id));
  return [...new Set(ids)];
}
function toDateOrNull(value) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}
function wantsTruthyQuery(value) {
  return ["1", "true", "yes"].includes(String(value || "").trim().toLowerCase());
}
function mapUserRoleForFe(role) {
  return mapProcureRoleToSiteOps(role);
}
function shapeAssigneeRow(row, user) {
  return {
    id: row.id,
    siteId: row.siteId,
    userId: row.userId,
    status: row.status,
    user: user ? {
      id: user.id,
      name: user.name,
      role: mapUserRoleForFe(user.role),
      email: user.email,
      status: user.status
    } : null
  };
}
async function loadUsersByIds(ids) {
  if (!ids.length) return /* @__PURE__ */ new Map();
  const rows = await db.select({
    id: users.id,
    name: users.name,
    role: users.role,
    email: users.email,
    status: users.status
  }).from(users).where((0, import_drizzle_orm25.inArray)(users.id, ids));
  return new Map(rows.map((u) => [u.id, u]));
}
async function hydrateSiteAssignees(siteIds) {
  if (!siteIds.length) {
    return {
      supervisors: [],
      purchasers: [],
      seniorEngineers: []
    };
  }
  const [supervisors, seniorEngineers] = await Promise.all([
    db.select().from(siteSupervisors).where((0, import_drizzle_orm25.inArray)(siteSupervisors.siteId, siteIds)),
    db.select().from(siteSeniorEngineers).where((0, import_drizzle_orm25.inArray)(siteSeniorEngineers.siteId, siteIds))
  ]);
  const userIds = [
    ...supervisors.map((s) => s.userId),
    ...seniorEngineers.map((s) => s.userId)
  ];
  const userMap = await loadUsersByIds([...new Set(userIds)]);
  return {
    supervisors: supervisors.map((s) => shapeAssigneeRow(s, userMap.get(s.userId))),
    purchasers: [],
    seniorEngineers: seniorEngineers.map(
      (s) => shapeAssigneeRow(s, userMap.get(s.userId))
    )
  };
}
async function attachAssigneesToSites(sites) {
  if (!sites.length) return sites;
  const all = await hydrateSiteAssignees(sites.map((s) => s.id));
  return sites.map((site) => ({
    ...site,
    supervisors: all.supervisors.filter((s) => s.siteId === site.id),
    purchasers: all.purchasers.filter((p) => p.siteId === site.id),
    seniorEngineers: all.seniorEngineers.filter((s) => s.siteId === site.id)
  }));
}
async function getAssignedSiteIdsForUser(userId) {
  if (!userId) return [];
  const [sup, se] = await Promise.all([
    db.select({ siteId: siteSupervisors.siteId }).from(siteSupervisors).where((0, import_drizzle_orm25.eq)(siteSupervisors.userId, userId)),
    db.select({ siteId: siteSeniorEngineers.siteId }).from(siteSeniorEngineers).where((0, import_drizzle_orm25.eq)(siteSeniorEngineers.userId, userId))
  ]);
  return [
    .../* @__PURE__ */ new Set([...sup.map((r) => r.siteId), ...se.map((r) => r.siteId)])
  ];
}
async function canUserAccessSite(opts) {
  const { userId, role, siteId } = opts;
  if (!userId || !Number.isFinite(siteId)) return false;
  if (isSiteOpsAdmin(role) || ["account", "qa", "seller", "purchaser"].includes(mapProcureRoleToSiteOps(role))) {
    return true;
  }
  const r = mapProcureRoleToSiteOps(role);
  if (r === "director") {
    const assigned = await getAssignedSiteIdsForUser(userId);
    return assigned.includes(siteId);
  }
  if (r === "supervisor") {
    const [row] = await db.select({ id: siteSupervisors.id }).from(siteSupervisors).where((0, import_drizzle_orm25.and)((0, import_drizzle_orm25.eq)(siteSupervisors.siteId, siteId), (0, import_drizzle_orm25.eq)(siteSupervisors.userId, userId))).limit(1);
    return Boolean(row);
  }
  if (r === "sr_engineer" || r === "site_engineer") {
    const [row] = await db.select({ id: siteSeniorEngineers.id }).from(siteSeniorEngineers).where(
      (0, import_drizzle_orm25.and)((0, import_drizzle_orm25.eq)(siteSeniorEngineers.siteId, siteId), (0, import_drizzle_orm25.eq)(siteSeniorEngineers.userId, userId))
    ).limit(1);
    return Boolean(row);
  }
  return false;
}
async function siteExists(siteId) {
  const [row] = await db.select({ id: constructionSites.id }).from(constructionSites).where((0, import_drizzle_orm25.eq)(constructionSites.id, siteId)).limit(1);
  return Boolean(row);
}
function normalizeDateOnly(input) {
  if (!input) {
    const now = /* @__PURE__ */ new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  }
  const raw = String(input).trim();
  const ymd = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw);
  if (ymd) {
    return new Date(Date.UTC(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3])));
  }
  const date2 = new Date(raw);
  if (Number.isNaN(date2.getTime())) return null;
  return new Date(Date.UTC(date2.getUTCFullYear(), date2.getUTCMonth(), date2.getUTCDate()));
}
function ilikeEquals(column, value) {
  return import_drizzle_orm25.sql`LOWER(${column}) = ${value.toLowerCase()}`;
}
var import_drizzle_orm25;
var init_utils = __esm({
  "src/site-ops/utils.ts"() {
    "use strict";
    import_drizzle_orm25 = require("drizzle-orm");
    init_db();
    init_site_ops_schema();
    init_schema();
    init_middleware();
  }
});

// src/site-ops/services/requestsService.ts
var requestsService_exports = {};
__export(requestsService_exports, {
  recalculateSiteStageUsage: () => recalculateSiteStageUsage,
  requestsService: () => requestsService
});
async function recalculateSiteStageUsage(siteId) {
  const [site] = await db.select({ currentStage: constructionSites.currentStage }).from(constructionSites).where((0, import_drizzle_orm28.eq)(constructionSites.id, siteId)).limit(1);
  const currentStage = site?.currentStage || null;
  const [stageMaterial] = await db.select().from(stageMaterials).where((0, import_drizzle_orm28.eq)(stageMaterials.siteId, siteId)).limit(1);
  if (!stageMaterial?.data) return;
  const stageData = JSON.parse(JSON.stringify(stageMaterial.data || {}));
  const materialStageKeys = Object.keys(stageData);
  const siteRequests = await db.select({
    productId: materialRequests.productId,
    qty: materialRequests.qty,
    releasedQty: materialRequests.releasedQty,
    receivedQty: materialRequests.receivedQty,
    stageName: materialRequests.stageName,
    stageWiseQty: materialRequests.stageWiseQty,
    status: materialRequests.status
  }).from(materialRequests).where(
    (0, import_drizzle_orm28.and)(
      (0, import_drizzle_orm28.eq)(materialRequests.siteId, siteId),
      (0, import_drizzle_orm28.inArray)(materialRequests.status, [
        "PENDING",
        "IN_PROGRESS",
        "APPROVED",
        "CONFLICT",
        "COMPLETED"
      ])
    )
  );
  const approvedByStageProduct = /* @__PURE__ */ new Map();
  const reservedByStageProduct = /* @__PURE__ */ new Map();
  siteRequests.forEach((req) => {
    if (isRequestQtyCommitted(req)) {
      accumulateStageProductQty(
        approvedByStageProduct,
        req,
        getApprovedQtyForRequest(req),
        materialStageKeys,
        currentStage
      );
      return;
    }
    if (isOpenRequestHoldStatus(req.status)) {
      accumulateStageProductQty(
        reservedByStageProduct,
        req,
        getHoldQtyForRequest(req),
        materialStageKeys,
        currentStage
      );
    }
  });
  Object.keys(stageData).forEach((stageKey) => {
    const section = stageData[stageKey];
    if (!section || !Array.isArray(section.items)) return;
    const normalizedStageKey = String(stageKey || "").toUpperCase();
    section.items = section.items.map((item) => {
      const totalQty = toFloat(item.qty) || 0;
      const mapKey = `${normalizedStageKey}::${item.productId}`;
      const usedQty = Number(approvedByStageProduct.get(mapKey) || 0);
      const remaining = Number(Math.max(totalQty - usedQty, 0).toFixed(6));
      const rawReserved = Number(reservedByStageProduct.get(mapKey) || 0);
      const reservedQty = Number(Math.min(Math.max(rawReserved, 0), remaining).toFixed(6));
      const availablePool = Number(Math.max(remaining - reservedQty, 0).toFixed(6));
      return {
        ...item,
        used_qty: usedQty,
        approved_qty: usedQty,
        reserved_qty: reservedQty,
        remaining_material: remaining,
        available_pool: availablePool
      };
    });
    stageData[stageKey] = section;
  });
  await db.update(stageMaterials).set({ data: stageData, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm28.eq)(stageMaterials.siteId, siteId));
  const totalsMap = /* @__PURE__ */ new Map();
  Object.values(stageData || {}).forEach((stage) => {
    (stage?.items || []).forEach((item) => {
      const productId = coerceInventoryProductId(item?.productId);
      if (!productId) return;
      const qty = toFloat(item?.qty) || 0;
      const usedQty = toFloat(item?.approved_qty ?? item?.used_qty) || 0;
      const reservedQty = toFloat(item?.reserved_qty) || 0;
      const purchaseQty = toFloat(item?.purchase_qty) || 0;
      const amount = toFloat(item?.amount) || 0;
      const rate = toFloat(item?.rate) || 0;
      const prev = totalsMap.get(productId) || {
        productId,
        quantity: 0,
        used_qty: 0,
        approved_qty: 0,
        reserved_qty: 0,
        purchase_qty: 0,
        amount: 0,
        rate: 0
      };
      totalsMap.set(productId, {
        ...prev,
        quantity: Number((prev.quantity + qty).toFixed(6)),
        used_qty: Number((prev.used_qty + usedQty).toFixed(6)),
        approved_qty: Number((prev.approved_qty + usedQty).toFixed(6)),
        reserved_qty: Number((prev.reserved_qty + reservedQty).toFixed(6)),
        purchase_qty: Number((prev.purchase_qty + purchaseQty).toFixed(6)),
        amount: Number((prev.amount + amount).toFixed(6)),
        rate: rate || prev.rate
      });
    });
  });
  const materialTotalData = Array.from(totalsMap.values()).map((row) => {
    const remaining = Number(
      Math.max((row.quantity || 0) - (row.used_qty || 0), 0).toFixed(6)
    );
    const reserved = Number(Math.min(row.reserved_qty || 0, remaining).toFixed(6));
    return {
      ...row,
      reserved_qty: reserved,
      remaining_material: remaining,
      available_pool: Number(Math.max(remaining - reserved, 0).toFixed(6))
    };
  });
  const [existingTotal] = await db.select({ id: materialTotals.id }).from(materialTotals).where((0, import_drizzle_orm28.eq)(materialTotals.siteId, siteId)).limit(1);
  if (existingTotal) {
    await db.update(materialTotals).set({ data: materialTotalData, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm28.eq)(materialTotals.siteId, siteId));
  } else {
    await db.insert(materialTotals).values({
      siteId,
      data: materialTotalData,
      file_name: "Auto Synced"
    });
  }
}
async function hydrateRequest(row) {
  const productId = coerceInventoryProductId(row.productId);
  const nominalId = Number(row.nominalId);
  const [[site], productRows, nominalRows, stages2, fulfillments] = await Promise.all([
    db.select({
      id: constructionSites.id,
      name: constructionSites.name,
      status: constructionSites.status,
      accountReceivableId: constructionSites.accountReceivableId
    }).from(constructionSites).where((0, import_drizzle_orm28.eq)(constructionSites.id, row.siteId)).limit(1),
    productId ? db.select({
      id: productsInventory.id,
      name: productsInventory.name,
      unit: productsInventory.unit,
      company_name: productsInventory.company_name,
      brand: productsInventory.brand,
      nominal_id: productsInventory.nominal_id
    }).from(productsInventory).where((0, import_drizzle_orm28.eq)(productsInventory.id, productId)).limit(1) : Promise.resolve([]),
    Number.isFinite(nominalId) && nominalId > 0 ? db.select({
      id: productNominals.id,
      name: productNominals.name,
      unit: productNominals.unit
    }).from(productNominals).where((0, import_drizzle_orm28.eq)(productNominals.id, nominalId)).limit(1) : Promise.resolve([]),
    db.select().from(requestStages).where((0, import_drizzle_orm28.eq)(requestStages.requestId, row.id)),
    loadFulfillmentsForRequest(row.id).catch(() => [])
  ]);
  const product = productRows[0] || null;
  const nominal = nominalRows[0] || null;
  const userIds = [...new Set(stages2.map((s) => s.userId))];
  const userRows = userIds.length ? await db.select({ id: users.id, name: users.name, role: users.role }).from(users).where((0, import_drizzle_orm28.inArray)(users.id, userIds)) : [];
  const userMap = new Map(userRows.map((u) => [u.id, u]));
  return {
    ...row,
    site: site ? {
      ...site,
      account_receivable_id: site.accountReceivableId ?? null
    } : null,
    product: product ? product : nominal ? {
      id: `nominal:${nominal.id}`,
      name: nominal.name,
      unit: nominal.unit || "",
      company_name: null,
      isNominal: true,
      nominal_id: nominal.id
    } : null,
    nominal: nominal || null,
    fulfillments: Array.isArray(fulfillments) ? fulfillments : [],
    stages: stages2.map((s) => ({
      ...s,
      user: userMap.get(s.userId) ? {
        id: userMap.get(s.userId).id,
        name: userMap.get(s.userId).name,
        role: String(userMap.get(s.userId).role).toLowerCase()
      } : null
    }))
  };
}
async function ensureSiteAccess(req, res, siteId) {
  const allowed = await canUserAccessSite({
    userId: String(req.siteOpsUser?.id || ""),
    role: String(req.siteOpsUser?.role || ""),
    siteId
  });
  if (!allowed) {
    sendSiteOpsResponse(req, res, {
      status: 403,
      message: "You do not have access to this site's material requests"
    });
    return false;
  }
  return true;
}
var import_drizzle_orm28, coerceInventoryProductId, STAGE_NAMES, toFloat, VALID_PRIORITIES, STEEL_SIZE_FACTOR, roundSteelQty, normalizeStatus, normalizeStageName, normalizeSteelItemsPayload, serializeSteelItems, normalizeStageStatus, toDate, stagePayloadToRows, deriveRequestStatus, serializeRequest, serializeDashboardRequest, getApprovedQtyForRequest, getHoldQtyForRequest, isOpenRequestHoldStatus, normalizeStageLabel, getStageWords, scoreStageMatch, resolveStageMaterialKey, accumulateStageProductQty, normalizeConstructionStageStatus, isConstructionStageCompleted, findCompletedStageInRequest, isRequestQtyCommitted, requestsService;
var init_requestsService = __esm({
  "src/site-ops/services/requestsService.ts"() {
    "use strict";
    import_drizzle_orm28 = require("drizzle-orm");
    init_db();
    init_schema();
    init_site_ops_schema();
    init_response();
    init_utils();
    init_fulfillmentService();
    coerceInventoryProductId = (value) => {
      const id = String(value ?? "").trim();
      return id || null;
    };
    STAGE_NAMES = [
      "QA",
      "ACCOUNT",
      "PURCHASER",
      "SUPERVISOR",
      "RECEIVING",
      "PURCHASER_REISSUE",
      "RECEIVING_REISSUE"
    ];
    toFloat = (v) => {
      if (v === null || v === void 0 || v === "") return null;
      const n = Number(v);
      return Number.isFinite(n) ? n : null;
    };
    VALID_PRIORITIES = ["low", "medium", "high"];
    STEEL_SIZE_FACTOR = {
      8: 1.2125,
      6: 0.6825,
      5: 0.47,
      4: 0.3,
      3: 0.175,
      2: 0.09
    };
    roundSteelQty = (value) => Number((Number(value || 0) + Number.EPSILON).toFixed(2));
    normalizeStatus = (status) => {
      if (!status) return "IN_PROGRESS";
      const value = String(status).toUpperCase().replace(/[\s-]+/g, "_");
      if (value === "PENDING") return "IN_PROGRESS";
      const allowed = [
        "PENDING",
        "IN_PROGRESS",
        "APPROVED",
        "REJECTED",
        "COMPLETED",
        "CONFLICT"
      ];
      return allowed.includes(value) ? value : "IN_PROGRESS";
    };
    normalizeStageName = (stageName) => {
      if (!stageName) return null;
      const value = String(stageName).toUpperCase();
      return STAGE_NAMES.includes(value) ? value : null;
    };
    normalizeSteelItemsPayload = (items = []) => (Array.isArray(items) ? items : []).map((item) => {
      const size = toFloat(item?.size ?? item?.steel_size ?? item?.steelSize);
      const length = toFloat(item?.length ?? item?.steel_length ?? item?.steelLength);
      const factor = size != null && STEEL_SIZE_FACTOR[size] || 0;
      const totalKg = size != null && length != null && size > 0 && length > 0 && factor > 0 ? roundSteelQty(factor * length) : null;
      return { size, length, totalKg };
    }).filter(
      (item) => item.size != null && item.length != null && item.totalKg != null && item.size > 0 && item.length > 0 && item.totalKg > 0
    );
    serializeSteelItems = (steelItes) => normalizeSteelItemsPayload(Array.isArray(steelItes) ? steelItes : []);
    normalizeStageStatus = (status) => {
      const value = String(status || "PENDING").toUpperCase();
      if (["APPROVED", "REJECTED", "PENDING", "CONFLICT", "ISSUE"].includes(value)) {
        return value;
      }
      return "PENDING";
    };
    toDate = (value) => {
      if (!value) return null;
      const d = new Date(value);
      return Number.isNaN(d.getTime()) ? null : d;
    };
    stagePayloadToRows = (requestId, payload = {}, currentUserId) => {
      const arrayRows = Array.isArray(payload.stages) ? payload.stages.map((item) => {
        const stageName = normalizeStageName(item?.stageName);
        const userId = coerceUserId(item?.userId ?? item?.user_id) || coerceUserId(currentUserId);
        if (!stageName || !userId) return null;
        return {
          requestId,
          stageName,
          status: normalizeStageStatus(item?.status),
          comment: item?.comment || null,
          userId,
          stageImageId: Number(item?.stageImageId ?? item?.stage_image_id ?? item?.imageId) || null,
          receivedAt: toDate(item?.receivedAt ?? item?.received_at),
          forwardAt: toDate(item?.forwardAt ?? item?.forward_at)
        };
      }).filter(Boolean) : [];
      const deduped = /* @__PURE__ */ new Map();
      arrayRows.forEach((row) => deduped.set(row.stageName, row));
      return Array.from(deduped.values());
    };
    deriveRequestStatus = (request, stages2 = []) => {
      if (stages2.some((s) => String(s.status || "").toUpperCase() === "CONFLICT")) return "CONFLICT";
      if (stages2.some((s) => String(s.status || "").toUpperCase() === "REJECTED")) return "REJECTED";
      if (stages2.some(
        (s) => String(s?.stageName || "").toUpperCase() === "RECEIVING_REISSUE" && String(s?.status || "").toUpperCase() === "APPROVED"
      )) {
        return "APPROVED";
      }
      if (stages2.some(
        (s) => String(s?.stageName || "").toUpperCase() === "RECEIVING" && String(s?.status || "").toUpperCase() === "APPROVED"
      )) {
        return "APPROVED";
      }
      const reReleasedQty = toFloat(request.reReleasedQty) ?? 0;
      const reReceivedQty = toFloat(request.reReceivedQty) ?? 0;
      if (reReleasedQty > 0 && reReceivedQty > 0 && reReceivedQty >= reReleasedQty) {
        return "APPROVED";
      }
      const releasedQty = toFloat(request.releasedQty) ?? 0;
      const receivedQty = toFloat(request.receivedQty) ?? 0;
      if (releasedQty > 0 && receivedQty > 0 && receivedQty >= releasedQty) return "APPROVED";
      return "IN_PROGRESS";
    };
    serializeRequest = (request) => {
      const stages2 = Array.isArray(request?.stages) ? request.stages : [];
      const steelItem = serializeSteelItems(request?.steelItes);
      const sanitaryImage = request?.sanitaryImage || null;
      const stageWiseQty = request?.stageWiseQty || null;
      const totalMaterial = toFloat(request?.qty) ?? 0;
      const releasedQty = toFloat(request?.releasedQty) ?? 0;
      const receivedQty = toFloat(request?.receivedQty) ?? 0;
      const reReleasedQty = toFloat(request?.reReleasedQty) ?? 0;
      const reReceivedQty = toFloat(request?.reReceivedQty) ?? 0;
      const usedMaterial = receivedQty > 0 ? receivedQty : releasedQty;
      const remainingMaterial = Number(Math.max(totalMaterial - usedMaterial, 0).toFixed(6));
      const raw = String(request?.status || "IN_PROGRESS").toLowerCase();
      const receivedInGoodCondition = request?.receivedInGoodCondition === null || request?.receivedInGoodCondition === void 0 ? null : Boolean(request.receivedInGoodCondition);
      const receivingIssueReason = String(request?.receivingIssueReason || "").trim();
      const extraStageWiseQty = request?.extraStageWiseQty || null;
      return {
        ...request,
        status: raw === "pending" ? "in_progress" : raw,
        total_material: totalMaterial,
        used_material: usedMaterial,
        remaining_material: remainingMaterial,
        totalMaterial,
        usedMaterial,
        remainingMaterial,
        released_qty: releasedQty,
        received_qty: receivedQty,
        reReleasedQty,
        reReceivedQty,
        re_released_qty: reReleasedQty,
        re_received_qty: reReceivedQty,
        receivedInGoodCondition,
        received_in_good_condition: receivedInGoodCondition,
        receivingIssueReason,
        receiving_issue_reason: receivingIssueReason,
        extraStageWiseQty,
        extra_stage_wise_qty: extraStageWiseQty,
        nominalId: request?.nominalId ?? null,
        nominal_id: request?.nominalId ?? null,
        releaseAllocations: request?.releaseAllocations || null,
        release_allocations: request?.releaseAllocations || null,
        steelItem,
        steel_items: steelItem,
        sanitaryImage,
        sanitary_image: sanitaryImage,
        stageWiseQty,
        stage_wise_qty: stageWiseQty,
        stages: stages2
      };
    };
    serializeDashboardRequest = (request) => {
      const raw = String(request?.status || "IN_PROGRESS").toLowerCase();
      return {
        id: request?.id,
        siteRequestId: request?.siteRequestId,
        siteId: request?.siteId,
        qty: request?.qty,
        status: raw === "pending" ? "in_progress" : raw,
        stageName: request?.stageName || null,
        stageWiseQty: request?.stageWiseQty || null,
        createdAt: request?.createdAt,
        updatedAt: request?.updatedAt,
        site: request?.site ? { id: request.site.id, name: request.site.name } : null,
        product: request?.product ? { id: request.product.id, name: request.product.name, unit: request.product.unit } : null
      };
    };
    getApprovedQtyForRequest = (request) => {
      const received = toFloat(request?.receivedQty);
      if (received && received > 0) return received;
      const released = toFloat(request?.releasedQty);
      if (released && released > 0) return released;
      return toFloat(request?.qty) || 0;
    };
    getHoldQtyForRequest = (request) => {
      const qty = toFloat(request?.qty);
      if (qty && qty > 0) return qty;
      const released = toFloat(request?.releasedQty);
      if (released && released > 0) return released;
      return 0;
    };
    isOpenRequestHoldStatus = (status) => {
      const value = String(status || "").toUpperCase();
      return value === "PENDING" || value === "IN_PROGRESS";
    };
    normalizeStageLabel = (value) => String(value || "").trim().toLowerCase().replace(/\s+/g, " ").replace(/\bgorund\b/g, "ground");
    getStageWords = (value) => normalizeStageLabel(value).split(/\s+/).filter(Boolean);
    scoreStageMatch = (requestStage, materialStage) => {
      const requestWords = getStageWords(requestStage);
      const materialWords = getStageWords(materialStage);
      if (!requestWords.length || !materialWords.length) return 0;
      const requestSet = new Set(requestWords);
      const shared = materialWords.filter((word) => requestSet.has(word)).length;
      const exactBonus = normalizeStageLabel(requestStage) === normalizeStageLabel(materialStage) ? 1 : 0;
      return shared / Math.max(requestWords.length, materialWords.length, 1) + exactBonus;
    };
    resolveStageMaterialKey = (requestStage, materialStageKeys) => {
      const trimmed = String(requestStage || "").trim();
      if (!trimmed || !materialStageKeys.length) return null;
      const exact = materialStageKeys.find(
        (key) => normalizeStageLabel(key) === normalizeStageLabel(trimmed)
      );
      if (exact) return exact;
      let bestKey = null;
      let bestScore = 0;
      materialStageKeys.forEach((key) => {
        const score = scoreStageMatch(trimmed, key);
        if (score > bestScore) {
          bestScore = score;
          bestKey = key;
        }
      });
      return bestScore >= 0.5 ? bestKey : null;
    };
    accumulateStageProductQty = (target, req, demandQty, materialStageKeys, currentStage) => {
      if (!Number.isFinite(demandQty) || demandQty <= 0 || !req?.productId) return;
      const stageWiseQty = req?.stageWiseQty && typeof req.stageWiseQty === "object" ? req.stageWiseQty : null;
      const stageEntries = stageWiseQty ? Object.entries(stageWiseQty).map(
        ([stage, qty]) => [resolveStageMaterialKey(stage, materialStageKeys), toFloat(qty) || 0]
      ).filter(([stage, qty]) => Boolean(stage) && qty > 0) : [];
      if (stageEntries.length > 0) {
        const stageWiseTotal = stageEntries.reduce((sum, [, qty]) => sum + qty, 0);
        const ratio = stageWiseTotal > 0 ? demandQty / stageWiseTotal : 1;
        stageEntries.forEach(([stage, qty]) => {
          const mapKey2 = `${String(stage).toUpperCase()}::${req.productId}`;
          const normalizedQty = Number((qty * ratio).toFixed(6));
          target.set(
            mapKey2,
            Number((Number(target.get(mapKey2) || 0) + normalizedQty).toFixed(6))
          );
        });
        return;
      }
      const resolvedStage = resolveStageMaterialKey(currentStage, materialStageKeys);
      const stageKey = resolvedStage ? String(resolvedStage).toUpperCase() : "";
      if (!stageKey) return;
      const mapKey = `${stageKey}::${req.productId}`;
      target.set(
        mapKey,
        Number((Number(target.get(mapKey) || 0) + demandQty).toFixed(6))
      );
    };
    normalizeConstructionStageStatus = (status) => {
      const raw = String(status || "").trim().toLowerCase();
      if (raw === "completed") return "completed";
      if (raw === "in progress" || raw === "in_progress") return "in_progress";
      if (raw === "not started" || raw === "not_started") return "not_started";
      return raw;
    };
    isConstructionStageCompleted = (section) => normalizeConstructionStageStatus(section?.status) === "completed";
    findCompletedStageInRequest = (stageMaterial, stageWiseQty) => {
      const stageData = stageMaterial?.data;
      if (!stageData || typeof stageData !== "object") return null;
      if (!stageWiseQty || typeof stageWiseQty !== "object") return null;
      const materialStageKeys = Object.keys(stageData);
      const completedKeys = new Set(
        Object.entries(stageData).filter(([, section]) => isConstructionStageCompleted(section)).map(([key]) => key)
      );
      for (const requestedStage of Object.keys(stageWiseQty)) {
        if (completedKeys.has(requestedStage)) return requestedStage;
        const resolved = resolveStageMaterialKey(requestedStage, materialStageKeys);
        if (resolved && completedKeys.has(resolved)) return resolved;
      }
      return null;
    };
    isRequestQtyCommitted = (request) => {
      const status = String(request?.status || "").toUpperCase();
      if (status === "REJECTED") return false;
      return status === "APPROVED" || status === "CONFLICT" || status === "COMPLETED";
    };
    requestsService = {
      uploadSanitaryImage: async (req, res) => {
        try {
          const body = req.body || {};
          const file = req.file || req.files?.image;
          let buffer = null;
          let mimeType = "image/webp";
          let fileNameIn = String(body.fileName || `sanitary-${Date.now()}.webp`);
          if (file?.buffer && Buffer.isBuffer(file.buffer)) {
            buffer = file.buffer;
            mimeType = String(file.mimetype || mimeType);
            if (file.originalname) fileNameIn = String(file.originalname);
          } else if (Array.isArray(file) && file[0]?.data) {
            buffer = Buffer.from(file[0].data);
            mimeType = String(file[0].mimetype || mimeType);
            if (file[0].name) fileNameIn = String(file[0].name);
          } else if (file?.data) {
            buffer = Buffer.from(file.data);
            mimeType = String(file.mimetype || mimeType);
            if (file.name) fileNameIn = String(file.name);
          } else {
            const base64 = body.data || body.base64 || body.image;
            if (!base64 || typeof base64 !== "string") {
              return sendSiteOpsResponse(req, res, {
                status: 400,
                message: "Image file is required"
              });
            }
            const raw = base64.includes(",") ? base64.split(",")[1] : base64;
            buffer = Buffer.from(raw, "base64");
          }
          if (!buffer?.length) {
            return sendSiteOpsResponse(req, res, {
              status: 400,
              message: "Invalid image data"
            });
          }
          if (mimeType && !String(mimeType).startsWith("image/") && mimeType !== "application/octet-stream") {
            return sendSiteOpsResponse(req, res, {
              status: 400,
              message: "Only image files are allowed"
            });
          }
          const storedName = fileNameIn.includes(".") ? fileNameIn.replace(/\.[^.]+$/, ".webp") : `${fileNameIn}.webp`;
          const [imageRow] = await db.insert(requestImages).values({
            fileName: storedName,
            mimeType: "image/webp",
            size: buffer.length,
            data: buffer
          }).returning();
          const fileUrl = `/api/v1/request/sanitary-image/${imageRow.id}`;
          return sendSiteOpsResponse(req, res, {
            status: 201,
            message: "Image uploaded successfully",
            data: {
              id: imageRow.id,
              fileName: imageRow.fileName,
              url: fileUrl,
              type: "image/webp",
              size: buffer.length
            }
          });
        } catch (error) {
          return sendSiteOpsResponse(req, res, {
            status: 500,
            message: "Failed to upload image",
            error: error.message
          });
        }
      },
      getSanitaryImage: async (req, res) => {
        try {
          const imageId = Number(req.params.id);
          if (!Number.isFinite(imageId)) {
            return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid image id" });
          }
          const [imageRow] = await db.select().from(requestImages).where((0, import_drizzle_orm28.eq)(requestImages.id, imageId)).limit(1);
          if (!imageRow?.data) {
            return sendSiteOpsResponse(req, res, { status: 404, message: "Image not found" });
          }
          res.setHeader("Content-Type", imageRow.mimeType || "image/webp");
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          return res.send(Buffer.from(imageRow.data));
        } catch (error) {
          return sendSiteOpsResponse(req, res, {
            status: 500,
            message: "Failed to retrieve image",
            error: error.message
          });
        }
      },
      createRequests: async (req, res) => {
        try {
          const body = req.body || {};
          const parsedSiteId = Number(body.siteId);
          const parsedProductId = coerceInventoryProductId(body.productId);
          const parsedNominalId = Number(body.nominalId ?? body.nominal_id);
          const hasNominal = Number.isFinite(parsedNominalId) && parsedNominalId > 0 ? parsedNominalId : null;
          const parsedQty = toFloat(body.qty);
          const normalizedPriority = String(body.priority || "medium").toLowerCase();
          if (!Number.isFinite(parsedSiteId) || !parsedProductId && !hasNominal) {
            return sendSiteOpsResponse(req, res, {
              status: 400,
              message: "Invalid siteId; provide productId or nominalId"
            });
          }
          if (!VALID_PRIORITIES.includes(normalizedPriority)) {
            return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid priority value" });
          }
          const [[siteExists2], productRows, nominalRows] = await Promise.all([
            db.select({ id: constructionSites.id }).from(constructionSites).where((0, import_drizzle_orm28.eq)(constructionSites.id, parsedSiteId)).limit(1),
            parsedProductId ? db.select({
              id: productsInventory.id,
              name: productsInventory.name,
              nominal_id: productsInventory.nominal_id
            }).from(productsInventory).where((0, import_drizzle_orm28.eq)(productsInventory.id, parsedProductId)).limit(1) : Promise.resolve([]),
            hasNominal ? db.select({
              id: productNominals.id,
              name: productNominals.name,
              unit: productNominals.unit
            }).from(productNominals).where((0, import_drizzle_orm28.eq)(productNominals.id, hasNominal)).limit(1) : Promise.resolve([])
          ]);
          const productExists = productRows[0] || null;
          const nominalExists = nominalRows[0] || null;
          if (!siteExists2) {
            return sendSiteOpsResponse(req, res, {
              status: 404,
              message: "Site not found"
            });
          }
          if (parsedProductId && !productExists) {
            return sendSiteOpsResponse(req, res, {
              status: 404,
              message: "Product not found"
            });
          }
          if (hasNominal && !nominalExists) {
            return sendSiteOpsResponse(req, res, {
              status: 404,
              message: "Product nominal not found"
            });
          }
          if (!await ensureSiteAccess(req, res, parsedSiteId)) return;
          const resolvedNominalId = hasNominal || (productExists?.nominal_id ? Number(productExists.nominal_id) : null);
          const requestStageWiseQty = body.stageWiseQty && typeof body.stageWiseQty === "object" ? body.stageWiseQty : body.stage_wise_qty && typeof body.stage_wise_qty === "object" ? body.stage_wise_qty : null;
          if (requestStageWiseQty && Object.keys(requestStageWiseQty).length > 0) {
            const [stageMaterial] = await db.select().from(stageMaterials).where((0, import_drizzle_orm28.eq)(stageMaterials.siteId, parsedSiteId)).limit(1);
            const blockedStage = findCompletedStageInRequest(stageMaterial, requestStageWiseQty);
            if (blockedStage) {
              return sendSiteOpsResponse(req, res, {
                status: 400,
                message: `Cannot create material requests for completed stage: ${blockedStage}`
              });
            }
          }
          const steelItemsInput = Array.isArray(body.steel_items) ? body.steel_items : Array.isArray(body.steelItems) ? body.steelItems : [];
          const normalizedSteelItems = normalizeSteelItemsPayload(steelItemsInput);
          const materialNameForType = String(
            productExists?.name || nominalExists?.name || ""
          ).toLowerCase();
          const isSteelProduct = materialNameForType.includes("steel");
          const isSanitaryProduct = materialNameForType.includes("sanitary");
          const incomingSanitaryImage = body.sanitary_image && typeof body.sanitary_image === "object" ? body.sanitary_image : body.sanitaryImage && typeof body.sanitaryImage === "object" ? body.sanitaryImage : null;
          const computedSteelItemsQty = normalizedSteelItems.reduce(
            (sum, item) => sum + (toFloat(item?.totalKg) || 0),
            0
          );
          const steelSizeValue = toFloat(body.steel_size ?? body.steelSize);
          const steelLengthValue = toFloat(body.steel_length ?? body.steelLength);
          const steelSizeFactor = steelSizeValue != null && STEEL_SIZE_FACTOR[steelSizeValue] || 0;
          const computedSteelQty = isSteelProduct && computedSteelItemsQty > 0 ? roundSteelQty(computedSteelItemsQty) : isSteelProduct && steelSizeValue != null && steelLengthValue != null && steelSizeFactor > 0 ? roundSteelQty(steelSizeFactor * steelLengthValue) : null;
          if (isSanitaryProduct && !incomingSanitaryImage) {
            return sendSiteOpsResponse(req, res, {
              status: 400,
              message: "Sanitary request requires an image"
            });
          }
          const finalQty = isSteelProduct ? computedSteelQty != null && computedSteelQty > 0 ? computedSteelQty : parsedQty : isSanitaryProduct ? parsedQty || 1 : parsedQty;
          if (!Number.isFinite(finalQty) || finalQty <= 0) {
            return sendSiteOpsResponse(req, res, {
              status: 400,
              message: "qty must be greater than 0"
            });
          }
          const actorId = coerceUserId(req.siteOpsUser?.id);
          if (!actorId) {
            return sendSiteOpsResponse(req, res, {
              status: 401,
              message: "Authenticated user required to create material request"
            });
          }
          const incomingStageRows = stagePayloadToRows(0, body, actorId);
          const primaryStageName = incomingStageRows[0]?.stageName || normalizeStageName(body.stageName);
          const created = await db.transaction(async (tx) => {
            const [lastRequest] = await tx.select({ siteRequestId: materialRequests.siteRequestId }).from(materialRequests).where((0, import_drizzle_orm28.eq)(materialRequests.siteId, parsedSiteId)).orderBy((0, import_drizzle_orm28.desc)(materialRequests.siteRequestId)).limit(1);
            const nextSiteRequestId = lastRequest ? lastRequest.siteRequestId + 1 : 1;
            const [createdRow] = await tx.insert(materialRequests).values({
              stageName: primaryStageName,
              siteRequestId: nextSiteRequestId,
              productId: parsedProductId || null,
              nominalId: Number.isFinite(resolvedNominalId) && resolvedNominalId > 0 ? resolvedNominalId : null,
              qty: finalQty,
              stageWiseQty: requestStageWiseQty,
              steelItes: normalizedSteelItems,
              sanitaryImage: incomingSanitaryImage,
              priority: normalizedPriority,
              releasedQty: toFloat(body.releasedQty ?? body.released_qty),
              receivedQty: toFloat(body.receivedQty ?? body.received_qty),
              status: normalizeStatus(body.status),
              siteId: parsedSiteId
            }).returning();
            const stageRows = incomingStageRows.map((row) => ({
              ...row,
              requestId: createdRow.id
            }));
            const safeStageRows = stageRows.length > 0 ? stageRows : [
              {
                requestId: createdRow.id,
                stageName: "SUPERVISOR",
                status: "PENDING",
                comment: null,
                userId: actorId,
                stageImageId: null,
                receivedAt: null,
                forwardAt: /* @__PURE__ */ new Date()
              }
            ];
            for (const row of safeStageRows) {
              await tx.insert(requestStages).values({
                requestId: row.requestId,
                stageName: row.stageName,
                status: row.status,
                comment: row.comment,
                userId: row.userId,
                stageImageId: row.stageImageId || null,
                receivedAt: row.receivedAt,
                forwardAt: row.forwardAt
              });
            }
            return createdRow;
          });
          const hydrated = await hydrateRequest(created);
          try {
            await recalculateSiteStageUsage(hydrated.siteId);
          } catch (recalcError) {
            console.error(
              `[Request.createRequest] recalculateSiteStageUsage failed for site ${hydrated.siteId}:`,
              recalcError
            );
          }
          return sendSiteOpsResponse(req, res, {
            status: 201,
            message: "Request created successfully",
            data: serializeRequest(hydrated)
          });
        } catch (error) {
          return sendSiteOpsResponse(req, res, {
            status: 400,
            message: "Failed to create request",
            error: error.message
          });
        }
      },
      getRequests: async (req, res) => {
        try {
          const dashboardOnly = wantsTruthyQuery(req.query.dashboard || req.query.lite);
          const limitParam = parseInt(String(req.query.limit), 10);
          const take = Number.isFinite(limitParam) ? Math.min(100, Math.max(1, limitParam)) : dashboardOnly ? 10 : void 0;
          let q = db.select().from(materialRequests).$dynamic();
          q = q.orderBy((0, import_drizzle_orm28.desc)(materialRequests.createdAt));
          if (take != null) q = q.limit(take);
          const rows = await q;
          const hydrated = await Promise.all(rows.map((r) => hydrateRequest(r)));
          return sendSiteOpsResponse(req, res, {
            status: 200,
            data: dashboardOnly ? hydrated.map(serializeDashboardRequest) : hydrated.map(serializeRequest)
          });
        } catch (error) {
          return sendSiteOpsResponse(req, res, {
            status: 500,
            message: "Could not retrieve requests",
            error: error.message
          });
        }
      },
      getRequestById: async (req, res) => {
        try {
          const id = Number(req.params.id);
          const siteIdFromQuery = req.query.siteId ? Number(req.query.siteId) : null;
          let row = null;
          if (Number.isFinite(siteIdFromQuery) && siteIdFromQuery > 0) {
            const rows = await db.select().from(materialRequests).where(
              (0, import_drizzle_orm28.and)(
                (0, import_drizzle_orm28.eq)(materialRequests.siteId, siteIdFromQuery),
                import_drizzle_orm28.sql`(${materialRequests.id} = ${id} OR ${materialRequests.siteRequestId} = ${id})`
              )
            ).limit(1);
            row = rows[0] || null;
          } else {
            const rows = await db.select().from(materialRequests).where((0, import_drizzle_orm28.eq)(materialRequests.id, id)).limit(1);
            row = rows[0] || null;
          }
          if (!row) {
            return sendSiteOpsResponse(req, res, { status: 404, message: "Request not found" });
          }
          if (Number.isFinite(siteIdFromQuery) && siteIdFromQuery > 0 && row.siteId !== siteIdFromQuery) {
            return sendSiteOpsResponse(req, res, {
              status: 403,
              message: "This material request does not belong to the requested site"
            });
          }
          if (!await ensureSiteAccess(req, res, row.siteId)) return;
          const hydrated = await hydrateRequest(row);
          return sendSiteOpsResponse(req, res, {
            status: 200,
            data: serializeRequest(hydrated)
          });
        } catch (error) {
          return sendSiteOpsResponse(req, res, {
            status: 500,
            message: "Error retrieving request",
            error: error.message
          });
        }
      },
      updateRequest: async (req, res) => {
        try {
          const requestId = Number(req.params.id);
          if (!Number.isFinite(requestId)) {
            return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid request id" });
          }
          const [existing] = await db.select().from(materialRequests).where((0, import_drizzle_orm28.eq)(materialRequests.id, requestId)).limit(1);
          if (!existing) {
            return sendSiteOpsResponse(req, res, { status: 404, message: "Request not found" });
          }
          if (!await ensureSiteAccess(req, res, existing.siteId)) return;
          const existingTotalMaterial = toFloat(existing.qty) ?? 0;
          const existingReleasedQty = toFloat(existing.releasedQty) ?? 0;
          const existingReceivedQty = toFloat(existing.receivedQty) ?? 0;
          const existingUsedMaterial = existingReceivedQty > 0 ? existingReceivedQty : existingReleasedQty;
          const existingRemainingMaterial = Number(
            Math.max(existingTotalMaterial - existingUsedMaterial, 0).toFixed(6)
          );
          const isFinalApprovedStatusLocked = existing.status === "APPROVED" && existingRemainingMaterial <= 0;
          const data = { updatedAt: /* @__PURE__ */ new Date() };
          const body = req.body || {};
          if (body.productId !== void 0) {
            const parsedProductId = coerceInventoryProductId(body.productId);
            if (!parsedProductId && body.productId !== null && body.productId !== "") {
              return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid productId" });
            }
            data.productId = parsedProductId;
          }
          if (body.nominalId !== void 0 || body.nominal_id !== void 0) {
            const raw = body.nominalId ?? body.nominal_id;
            const n = Number(raw);
            data.nominalId = raw === null || raw === "" || !Number.isFinite(n) || n <= 0 ? null : n;
          }
          if (body.releaseAllocations !== void 0 || body.release_allocations !== void 0) {
            const alloc = body.releaseAllocations ?? body.release_allocations;
            data.releaseAllocations = Array.isArray(alloc) ? alloc : null;
          }
          if (body.qty !== void 0) data.qty = toFloat(body.qty) ?? existing.qty;
          if (body.stageWiseQty !== void 0 || body.stage_wise_qty !== void 0) {
            data.stageWiseQty = body.stageWiseQty && typeof body.stageWiseQty === "object" ? body.stageWiseQty : body.stage_wise_qty && typeof body.stage_wise_qty === "object" ? body.stage_wise_qty : null;
          }
          if (body.steel_items !== void 0 || body.steelItems !== void 0) {
            const payloadSteelItems = Array.isArray(body.steel_items) ? body.steel_items : Array.isArray(body.steelItems) ? body.steelItems : [];
            data.steelItes = normalizeSteelItemsPayload(payloadSteelItems);
          }
          if (body.sanitary_image !== void 0 || body.sanitaryImage !== void 0) {
            data.sanitaryImage = body.sanitary_image && typeof body.sanitary_image === "object" ? body.sanitary_image : body.sanitaryImage && typeof body.sanitaryImage === "object" ? body.sanitaryImage : null;
          }
          if (body.releasedQty !== void 0 || body.released_qty !== void 0) {
            data.releasedQty = toFloat(body.releasedQty ?? body.released_qty);
          }
          if (body.receivedQty !== void 0 || body.received_qty !== void 0) {
            data.receivedQty = toFloat(body.receivedQty ?? body.received_qty);
          }
          if (body.reReleasedQty !== void 0 || body.re_released_qty !== void 0) {
            data.reReleasedQty = toFloat(body.reReleasedQty ?? body.re_released_qty);
          }
          if (body.reReceivedQty !== void 0 || body.re_received_qty !== void 0) {
            data.reReceivedQty = toFloat(body.reReceivedQty ?? body.re_received_qty);
          }
          if (body.receivedInGoodCondition !== void 0 || body.received_in_good_condition !== void 0) {
            const raw = body.receivedInGoodCondition ?? body.received_in_good_condition;
            data.receivedInGoodCondition = raw === null || raw === void 0 || raw === "" ? null : Boolean(raw);
          }
          if (body.receivingIssueReason !== void 0 || body.receiving_issue_reason !== void 0) {
            data.receivingIssueReason = String(
              body.receivingIssueReason ?? body.receiving_issue_reason ?? ""
            ).trim() || null;
          }
          if (body.extraStageWiseQty !== void 0 || body.extra_stage_wise_qty !== void 0) {
            const extra = body.extraStageWiseQty && typeof body.extraStageWiseQty === "object" ? body.extraStageWiseQty : body.extra_stage_wise_qty && typeof body.extra_stage_wise_qty === "object" ? body.extra_stage_wise_qty : null;
            data.extraStageWiseQty = extra;
          }
          if (body.status !== void 0) {
            const requestedStatus = normalizeStatus(body.status);
            if (isFinalApprovedStatusLocked && requestedStatus !== existing.status) {
              return sendSiteOpsResponse(req, res, {
                status: 400,
                message: "Status cannot be changed after request is approved and remaining material is zero"
              });
            }
            data.status = requestedStatus;
          }
          if (body.siteId !== void 0) {
            const parsedSiteId = Number(body.siteId);
            if (!Number.isFinite(parsedSiteId)) {
              return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid siteId" });
            }
            data.siteId = parsedSiteId;
          }
          if (body.stageName !== void 0) {
            const parsedStageName = normalizeStageName(body.stageName);
            if (parsedStageName) data.stageName = parsedStageName;
          }
          if (body.priority !== void 0) {
            const normalizedPriority = String(body.priority).toLowerCase();
            if (!VALID_PRIORITIES.includes(normalizedPriority)) {
              return sendSiteOpsResponse(req, res, {
                status: 400,
                message: "Invalid priority value"
              });
            }
            data.priority = normalizedPriority;
          }
          const actorId = String(req.siteOpsUser?.id || "");
          const stageRows = stagePayloadToRows(requestId, body, actorId);
          const receivedQtyForStage = toFloat(body.receivedQty ?? body.received_qty) ?? toFloat(existing.receivedQty) ?? 0;
          const releasedQtyForStage = toFloat(body.releasedQty ?? body.released_qty) ?? toFloat(existing.releasedQty) ?? 0;
          const shouldUpsertReceivingStage = receivedQtyForStage > 0 && releasedQtyForStage > 0 && receivedQtyForStage >= releasedQtyForStage;
          if (shouldUpsertReceivingStage) {
            const existingReceivingIndex = stageRows.findIndex(
              (row) => row.stageName === "RECEIVING"
            );
            if (existingReceivingIndex >= 0) {
              stageRows[existingReceivingIndex] = {
                ...stageRows[existingReceivingIndex],
                status: "APPROVED",
                receivedAt: stageRows[existingReceivingIndex].receivedAt || /* @__PURE__ */ new Date(),
                forwardAt: stageRows[existingReceivingIndex].forwardAt || /* @__PURE__ */ new Date()
              };
            } else {
              stageRows.push({
                requestId,
                stageName: "RECEIVING",
                status: "APPROVED",
                comment: null,
                userId: actorId,
                stageImageId: null,
                receivedAt: /* @__PURE__ */ new Date(),
                forwardAt: /* @__PURE__ */ new Date()
              });
            }
          }
          const dedupedStages = /* @__PURE__ */ new Map();
          stageRows.forEach((row) => {
            if (row?.stageName) dedupedStages.set(row.stageName, row);
          });
          const uniqueStageRows = Array.from(dedupedStages.values());
          const updated = await db.transaction(async (tx) => {
            await tx.update(materialRequests).set(data).where((0, import_drizzle_orm28.eq)(materialRequests.id, requestId));
            for (const row of uniqueStageRows) {
              const [existingStage] = await tx.select({ id: requestStages.id }).from(requestStages).where(
                (0, import_drizzle_orm28.and)(
                  (0, import_drizzle_orm28.eq)(requestStages.requestId, requestId),
                  (0, import_drizzle_orm28.eq)(requestStages.stageName, row.stageName)
                )
              ).limit(1);
              if (existingStage) {
                await tx.update(requestStages).set({
                  status: row.status,
                  comment: row.comment,
                  userId: row.userId,
                  stageImageId: row.stageImageId,
                  receivedAt: row.receivedAt,
                  forwardAt: row.forwardAt
                }).where((0, import_drizzle_orm28.eq)(requestStages.id, existingStage.id));
              } else {
                await tx.insert(requestStages).values(row);
              }
            }
            const [updatedRow] = await tx.select().from(materialRequests).where((0, import_drizzle_orm28.eq)(materialRequests.id, requestId)).limit(1);
            const stageSnapshot = await tx.select().from(requestStages).where((0, import_drizzle_orm28.eq)(requestStages.requestId, requestId));
            const derivedStatus = deriveRequestStatus(updatedRow, stageSnapshot);
            if (!isFinalApprovedStatusLocked && derivedStatus !== updatedRow.status) {
              await tx.update(materialRequests).set({ status: derivedStatus, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm28.eq)(materialRequests.id, requestId));
              return { ...updatedRow, status: derivedStatus };
            }
            if (isFinalApprovedStatusLocked) {
              return { ...updatedRow, status: existing.status };
            }
            return updatedRow;
          });
          const hydrated = await hydrateRequest(updated);
          try {
            await recalculateSiteStageUsage(hydrated.siteId);
          } catch (recalcError) {
            console.error(
              `[Request.updateRequest] recalculateSiteStageUsage failed for site ${hydrated.siteId}:`,
              recalcError
            );
          }
          return sendSiteOpsResponse(req, res, {
            status: 200,
            message: "Request updated",
            data: serializeRequest(hydrated)
          });
        } catch (error) {
          console.error("Request update failed:", error);
          return sendSiteOpsResponse(req, res, {
            status: 400,
            message: `Update failed: ${error.message}`
          });
        }
      },
      deleteRequest: async (req, res) => {
        try {
          const requestId = Number(req.params.id);
          if (!Number.isFinite(requestId) || requestId <= 0) {
            return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid request id" });
          }
          const [existing] = await db.select().from(materialRequests).where((0, import_drizzle_orm28.eq)(materialRequests.id, requestId)).limit(1);
          if (!existing) {
            return sendSiteOpsResponse(req, res, { status: 404, message: "Request not found" });
          }
          if (!await ensureSiteAccess(req, res, existing.siteId)) return;
          const siteId = existing.siteId;
          await db.delete(requestStages).where((0, import_drizzle_orm28.eq)(requestStages.requestId, requestId));
          await db.delete(materialRequests).where((0, import_drizzle_orm28.eq)(materialRequests.id, requestId));
          try {
            await recalculateSiteStageUsage(siteId);
          } catch (recalcError) {
            console.error(
              `[Request.deleteRequest] recalculateSiteStageUsage failed for site ${siteId}:`,
              recalcError
            );
          }
          return sendSiteOpsResponse(req, res, { status: 200, message: "Request deleted" });
        } catch (error) {
          return sendSiteOpsResponse(req, res, {
            status: 400,
            message: "Deletion failed",
            error: error.message
          });
        }
      },
      getRequestBySiteId: async (req, res) => {
        try {
          const siteId = Number(req.params.siteId);
          if (!Number.isFinite(siteId) || siteId <= 0) {
            return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid siteId" });
          }
          if (!await ensureSiteAccess(req, res, siteId)) return;
          const summary = wantsTruthyQuery(req.query.summary);
          const limitRaw = Number(req.query.limit);
          const take = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(Math.floor(limitRaw), 200) : void 0;
          let q = db.select().from(materialRequests).where((0, import_drizzle_orm28.eq)(materialRequests.siteId, siteId)).orderBy((0, import_drizzle_orm28.desc)(materialRequests.createdAt)).$dynamic();
          if (take != null) q = q.limit(take);
          const rows = await q;
          if (summary) {
            const productIds = [
              ...new Set(rows.map((r) => r.productId).filter(Boolean))
            ];
            const productRows = productIds.length ? await db.select({
              id: productsInventory.id,
              name: productsInventory.name,
              unit: productsInventory.unit
            }).from(productsInventory).where((0, import_drizzle_orm28.inArray)(productsInventory.id, productIds)) : [];
            const productMap = new Map(productRows.map((p) => [p.id, p]));
            return sendSiteOpsResponse(req, res, {
              status: 200,
              data: rows.map((request) => {
                const raw = String(request?.status || "IN_PROGRESS").toLowerCase();
                const product = request.productId ? productMap.get(request.productId) || null : null;
                return {
                  id: request.id,
                  siteRequestId: request.siteRequestId,
                  siteId: request.siteId,
                  productId: request.productId,
                  nominalId: request.nominalId ?? null,
                  nominal_id: request.nominalId ?? null,
                  qty: request.qty,
                  status: raw === "pending" ? "in_progress" : raw,
                  priority: request.priority,
                  stageName: request.stageName,
                  stageWiseQty: request.stageWiseQty,
                  stage_wise_qty: request.stageWiseQty,
                  createdAt: request.createdAt,
                  updatedAt: request.updatedAt,
                  product
                };
              })
            });
          }
          const hydrated = await Promise.all(rows.map((r) => hydrateRequest(r)));
          return sendSiteOpsResponse(req, res, {
            status: 200,
            data: hydrated.map(serializeRequest)
          });
        } catch (error) {
          return sendSiteOpsResponse(req, res, {
            status: 500,
            message: "Failed to fetch site requests",
            error: error.message
          });
        }
      },
      getRequestsByStageNameFromBody: async (req, res) => {
        try {
          const body = req.body || {};
          const stageName = normalizeStageName(body.stageName);
          const siteId = body.siteId != null ? Number(body.siteId) : null;
          if (Number.isFinite(siteId) && siteId > 0) {
            if (!await ensureSiteAccess(req, res, siteId)) return;
          }
          const pageParam = body.page ?? req.query?.page;
          const limitParam = body.limit ?? req.query?.limit;
          const usePagination = pageParam != null || limitParam != null;
          const statusFilterRaw = String(body.status || "").trim();
          const statusFilter = statusFilterRaw ? normalizeStatus(statusFilterRaw) : null;
          const priorityFilter = String(body.priority || "").trim().toLowerCase();
          const search = String(body.search || "").trim();
          const constructionStage = String(
            body.stageFilter || body.constructionStage || ""
          ).trim();
          const conditions = [];
          if (Number.isFinite(siteId) && siteId > 0) {
            conditions.push((0, import_drizzle_orm28.eq)(materialRequests.siteId, siteId));
          }
          if (stageName) {
            conditions.push(
              (0, import_drizzle_orm28.or)(
                (0, import_drizzle_orm28.eq)(materialRequests.stageName, stageName),
                import_drizzle_orm28.sql`EXISTS (
              SELECT 1 FROM request_stages rs
              WHERE rs.request_id = ${materialRequests.id}
                AND rs.stage_name = ${stageName}
            )`
              )
            );
          }
          if (priorityFilter && VALID_PRIORITIES.includes(priorityFilter)) {
            conditions.push((0, import_drizzle_orm28.eq)(materialRequests.priority, priorityFilter));
          }
          if (constructionStage) {
            conditions.push(
              import_drizzle_orm28.sql`${materialRequests.stageWiseQty} ? ${constructionStage}`
            );
          }
          if (search) {
            const searchNum = Number(search);
            const searchConds = [
              import_drizzle_orm28.sql`EXISTS (
            SELECT 1 FROM products_inventory p
            WHERE p.id = ${materialRequests.productId}
              AND p.name ILIKE ${`%${search}%`}
          )`,
              import_drizzle_orm28.sql`EXISTS (
            SELECT 1 FROM construction_sites s
            WHERE s.id = ${materialRequests.siteId}
              AND s.name ILIKE ${`%${search}%`}
          )`
            ];
            if (Number.isFinite(searchNum) && searchNum > 0) {
              searchConds.push((0, import_drizzle_orm28.eq)(materialRequests.siteRequestId, searchNum));
              searchConds.push((0, import_drizzle_orm28.eq)(materialRequests.id, searchNum));
            }
            conditions.push((0, import_drizzle_orm28.or)(...searchConds));
          }
          const tabWhere = conditions.length ? (0, import_drizzle_orm28.and)(...conditions) : void 0;
          const listConditions = [...conditions];
          if (statusFilter) {
            listConditions.push((0, import_drizzle_orm28.eq)(materialRequests.status, statusFilter));
          }
          const listWhere = listConditions.length ? (0, import_drizzle_orm28.and)(...listConditions) : void 0;
          if (!usePagination) {
            const rows = await db.select().from(materialRequests).where(listWhere).orderBy((0, import_drizzle_orm28.desc)(materialRequests.createdAt));
            const hydrated2 = await Promise.all(rows.map((r) => hydrateRequest(r)));
            return sendSiteOpsResponse(req, res, {
              status: 200,
              data: hydrated2.map(serializeRequest)
            });
          }
          const page = Math.max(1, parseInt(String(pageParam), 10) || 1);
          const limit = Math.min(100, Math.max(1, parseInt(String(limitParam), 10) || 10));
          const [totalRow] = await db.select({ value: (0, import_drizzle_orm28.count)() }).from(materialRequests).where(listWhere);
          const total = Number(totalRow?.value || 0);
          const totalPages = Math.max(1, Math.ceil(total / limit) || 1);
          const safePage = Math.min(page, totalPages);
          const skip = (safePage - 1) * limit;
          const pageRows = await db.select().from(materialRequests).where(listWhere).orderBy((0, import_drizzle_orm28.desc)(materialRequests.createdAt)).limit(limit).offset(skip);
          const statusGroups = await db.select({
            status: materialRequests.status,
            cnt: (0, import_drizzle_orm28.count)()
          }).from(materialRequests).where(tabWhere).groupBy(materialRequests.status);
          const statusCounts = {
            all: 0,
            pending: 0,
            in_progress: 0,
            approved: 0,
            rejected: 0,
            completed: 0,
            conflict: 0
          };
          statusGroups.forEach((row) => {
            const key = String(row.status || "").toLowerCase().replace(/\s+/g, "_");
            const c = Number(row.cnt || 0);
            statusCounts.all += c;
            if (Object.prototype.hasOwnProperty.call(statusCounts, key)) {
              statusCounts[key] = c;
            }
          });
          const hydrated = await Promise.all(pageRows.map((r) => hydrateRequest(r)));
          return sendSiteOpsResponse(req, res, {
            status: 200,
            message: "Requests fetched successfully",
            data: {
              items: hydrated.map(serializeRequest),
              pagination: {
                page: safePage,
                limit,
                total,
                totalPages,
                from: total === 0 ? 0 : skip + 1,
                to: Math.min(skip + pageRows.length, total)
              },
              statusCounts
            }
          });
        } catch (error) {
          return sendSiteOpsResponse(req, res, {
            status: 500,
            message: "Failed to fetch requests by stage",
            error: error.message
          });
        }
      },
      recalculateSiteUsage: async (req, res) => {
        try {
          const siteId = Number(req.params.siteId);
          if (!Number.isFinite(siteId) || siteId <= 0) {
            return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid siteId" });
          }
          if (!await ensureSiteAccess(req, res, siteId)) return;
          await recalculateSiteStageUsage(siteId);
          const [[stageMaterial], [materialTotal]] = await Promise.all([
            db.select().from(stageMaterials).where((0, import_drizzle_orm28.eq)(stageMaterials.siteId, siteId)).limit(1),
            db.select().from(materialTotals).where((0, import_drizzle_orm28.eq)(materialTotals.siteId, siteId)).limit(1)
          ]);
          return sendSiteOpsResponse(req, res, {
            status: 200,
            message: "Site material usage recalculated",
            data: {
              stageMaterial: stageMaterial || null,
              materialTotal: materialTotal || null
            }
          });
        } catch (error) {
          return sendSiteOpsResponse(req, res, {
            status: 500,
            message: "Failed to recalculate site material usage",
            error: error.message
          });
        }
      }
    };
  }
});

// src/site-ops/services/fulfillmentService.ts
async function ensureRequestAccess(req, res, requestId) {
  const [row] = await db.select({ id: materialRequests.id, siteId: materialRequests.siteId }).from(materialRequests).where((0, import_drizzle_orm29.eq)(materialRequests.id, requestId)).limit(1);
  if (!row) {
    sendSiteOpsResponse(req, res, { status: 404, message: "Request not found" });
    return null;
  }
  const allowed = await canUserAccessSite({
    userId: String(req.siteOpsUser?.id || ""),
    role: String(req.siteOpsUser?.role || ""),
    siteId: row.siteId
  });
  if (!allowed) {
    sendSiteOpsResponse(req, res, {
      status: 403,
      message: "You do not have access to this site's material requests"
    });
    return null;
  }
  return row;
}
async function loadFulfillmentsForRequest(requestId) {
  const rows = await db.select().from(materialRequestFulfillments).where((0, import_drizzle_orm29.eq)(materialRequestFulfillments.materialRequestId, requestId)).orderBy((0, import_drizzle_orm29.desc)(materialRequestFulfillments.createdAt));
  const txnIds = [
    ...new Set(
      rows.flatMap((r) => [r.transactionId, r.saleTransactionId]).filter(Boolean)
    )
  ];
  const txnRows = txnIds.length ? await db.select().from(transactions).where((0, import_drizzle_orm29.inArray)(transactions.id, txnIds)) : [];
  const txnMap = new Map(txnRows.map((t) => [t.id, t]));
  return rows.map(
    (r) => serializeFulfillment(
      r,
      txnMap.get(r.transactionId),
      r.saleTransactionId ? txnMap.get(r.saleTransactionId) : null
    )
  );
}
async function approveAccountStageForRequest(opts) {
  const { requestId, actorId, note, productId, deliveredQty } = opts;
  const stages2 = await db.select().from(requestStages).where((0, import_drizzle_orm29.eq)(requestStages.requestId, requestId));
  const [mr] = await db.select().from(materialRequests).where((0, import_drizzle_orm29.eq)(materialRequests.id, requestId)).limit(1);
  const account = stages2.find((s) => String(s.stageName).toUpperCase() === "ACCOUNT");
  const purchaser = stages2.find(
    (s) => String(s.stageName).toUpperCase() === "PURCHASER"
  );
  const receiving = stages2.find(
    (s) => String(s.stageName).toUpperCase() === "RECEIVING"
  );
  const now = /* @__PURE__ */ new Date();
  const delivered = deliveredQty != null && Number.isFinite(Number(deliveredQty)) ? Number(deliveredQty) : null;
  const purchaserNote = (delivered != null && delivered > 0 ? `Purchaser auto-approved via Direct Delivery (released qty ${delivered}). ${note}` : `Purchaser auto-approved via Direct Delivery. ${note}`).trim();
  if (account) {
    const alreadyApproved = String(account.status || "").toUpperCase() === "APPROVED";
    if (!alreadyApproved) {
      await db.update(requestStages).set({
        status: "APPROVED",
        comment: note,
        userId: actorId,
        forwardAt: now
      }).where((0, import_drizzle_orm29.eq)(requestStages.id, account.id));
    } else if (note && !String(account.comment || "").includes("Direct Delivery")) {
      await db.update(requestStages).set({
        comment: [account.comment, note].filter(Boolean).join("\n")
      }).where((0, import_drizzle_orm29.eq)(requestStages.id, account.id));
    }
  } else {
    await db.insert(requestStages).values({
      requestId,
      stageName: "ACCOUNT",
      status: "APPROVED",
      comment: note,
      userId: actorId,
      forwardAt: now,
      receivedAt: now
    });
  }
  if (purchaser) {
    const purchaserApproved = String(purchaser.status || "").toUpperCase() === "APPROVED";
    await db.update(requestStages).set({
      status: "APPROVED",
      comment: purchaserApproved ? [purchaser.comment, purchaserNote].filter(Boolean).join("\n") : purchaserNote,
      userId: actorId,
      forwardAt: now,
      receivedAt: purchaser.receivedAt || now
    }).where((0, import_drizzle_orm29.eq)(requestStages.id, purchaser.id));
  } else {
    await db.insert(requestStages).values({
      requestId,
      stageName: "PURCHASER",
      status: "APPROVED",
      comment: purchaserNote,
      userId: actorId,
      receivedAt: now,
      forwardAt: now
    });
  }
  if (receiving) {
    if (!receiving.receivedAt) {
      await db.update(requestStages).set({ receivedAt: now }).where((0, import_drizzle_orm29.eq)(requestStages.id, receiving.id));
    }
  } else {
    await db.insert(requestStages).values({
      requestId,
      stageName: "RECEIVING",
      status: "PENDING",
      comment: "",
      userId: actorId,
      receivedAt: now
    });
  }
  const requestedQty = Number(mr?.qty || 0);
  const currentReleased = Number(mr?.releasedQty || 0);
  const fromDelivery = delivered != null && Number.isFinite(delivered) && delivered > 0 ? delivered : null;
  const nextReleased = Math.max(
    currentReleased,
    fromDelivery != null ? fromDelivery : 0,
    Number.isFinite(requestedQty) && requestedQty > 0 && fromDelivery == null ? requestedQty : 0
  );
  const mrPatch = {
    status: "IN_PROGRESS",
    updatedAt: now
  };
  if (Number.isFinite(nextReleased) && nextReleased > 0) {
    mrPatch.releasedQty = nextReleased;
  }
  if (!mr?.productId && productId) {
    mrPatch.productId = String(productId);
  }
  await db.update(materialRequests).set(mrPatch).where((0, import_drizzle_orm29.eq)(materialRequests.id, requestId));
  return {
    releasedQty: nextReleased,
    productId: mrPatch.productId || mr?.productId || null,
    deliveredQty: fromDelivery
  };
}
var import_drizzle_orm29, serializeFulfillment, fulfillmentService;
var init_fulfillmentService = __esm({
  "src/site-ops/services/fulfillmentService.ts"() {
    "use strict";
    import_drizzle_orm29 = require("drizzle-orm");
    init_db();
    init_schema();
    init_site_ops_schema();
    init_response();
    init_utils();
    serializeFulfillment = (row, txn, saleTxn) => ({
      id: row.id,
      materialRequestId: row.materialRequestId,
      material_request_id: row.materialRequestId,
      transactionId: row.transactionId,
      transaction_id: row.transactionId,
      saleTransactionId: row.saleTransactionId ?? null,
      sale_transaction_id: row.saleTransactionId ?? null,
      status: row.status,
      note: row.note ?? null,
      createdBy: row.createdBy ?? null,
      created_by: row.createdBy ?? null,
      createdAt: row.createdAt,
      created_at: row.createdAt,
      transaction: txn ? {
        id: txn.id,
        txn_uid: txn.txn_uid,
        type: txn.type,
        total_amount: txn.total_amount,
        purchase_invoice_number: txn.purchase_invoice_number,
        date: txn.date,
        account_payable_id: txn.account_payable_id,
        account_receivable_id: txn.account_receivable_id,
        company_id: txn.company_id
      } : null,
      saleTransaction: saleTxn ? {
        id: saleTxn.id,
        txn_uid: saleTxn.txn_uid,
        type: saleTxn.type,
        total_amount: saleTxn.total_amount,
        sale_invoice_number: saleTxn.sale_invoice_number,
        date: saleTxn.date
      } : null
    });
    fulfillmentService = {
      listForRequest: async (req, res) => {
        try {
          const requestId = Number(req.params.id);
          if (!Number.isFinite(requestId) || requestId <= 0) {
            return sendSiteOpsResponse(req, res, {
              status: 400,
              message: "Invalid request id"
            });
          }
          if (!await ensureRequestAccess(req, res, requestId)) return;
          const data = await loadFulfillmentsForRequest(requestId);
          return sendSiteOpsResponse(req, res, { status: 200, data });
        } catch (error) {
          return sendSiteOpsResponse(req, res, {
            status: 500,
            message: "Failed to list fulfillments",
            error: error.message
          });
        }
      },
      /**
       * After Procure Direct Delivery is saved:
       * create fulfillment row + auto-approve ACCOUNT with delivery details.
       */
      completeFromDirectDelivery: async (req, res) => {
        try {
          const requestId = Number(req.params.id);
          const body = req.body || {};
          const transactionId = String(body.transactionId || body.transaction_id || "").trim();
          const saleTransactionId = String(
            body.saleTransactionId || body.sale_transaction_id || ""
          ).trim();
          const noteFromBody = String(body.note || "").trim();
          if (!Number.isFinite(requestId) || requestId <= 0 || !transactionId) {
            return sendSiteOpsResponse(req, res, {
              status: 400,
              message: "material request id and transactionId are required"
            });
          }
          if (!await ensureRequestAccess(req, res, requestId)) return;
          const actorId = coerceUserId(req.siteOpsUser?.id);
          if (!actorId) {
            return sendSiteOpsResponse(req, res, {
              status: 401,
              message: "Authenticated user required"
            });
          }
          const [purchaseTxn] = await db.select().from(transactions).where((0, import_drizzle_orm29.eq)(transactions.id, transactionId)).limit(1);
          if (!purchaseTxn) {
            return sendSiteOpsResponse(req, res, {
              status: 404,
              message: "Direct Delivery transaction not found"
            });
          }
          const txnType = String(purchaseTxn.type || "");
          if (txnType !== "dispatch_purchase" && !(txnType === "purchase" && String(purchaseTxn.stock_destination || "") === "client")) {
            return sendSiteOpsResponse(req, res, {
              status: 400,
              message: "Only Direct Delivery (dispatch) purchases can fulfill a material request"
            });
          }
          const [existing] = await db.select().from(materialRequestFulfillments).where((0, import_drizzle_orm29.eq)(materialRequestFulfillments.transactionId, transactionId)).limit(1);
          if (existing && existing.materialRequestId !== requestId) {
            return sendSiteOpsResponse(req, res, {
              status: 409,
              message: "This Direct Delivery is already linked to another request"
            });
          }
          const invoice = purchaseTxn.purchase_invoice_number || purchaseTxn.txn_uid || transactionId;
          const autoNote = noteFromBody || `Direct Delivery ${invoice} posted (txn ${purchaseTxn.txn_uid || transactionId})`;
          let fulfillmentRow = existing;
          if (!fulfillmentRow) {
            const [created] = await db.insert(materialRequestFulfillments).values({
              materialRequestId: requestId,
              transactionId,
              saleTransactionId: saleTransactionId || null,
              status: "posted",
              note: autoNote,
              createdBy: actorId
            }).returning();
            fulfillmentRow = created;
          } else {
            const [updated] = await db.update(materialRequestFulfillments).set({
              saleTransactionId: saleTransactionId || fulfillmentRow.saleTransactionId || null,
              status: "posted",
              note: autoNote,
              updatedAt: /* @__PURE__ */ new Date()
            }).where((0, import_drizzle_orm29.eq)(materialRequestFulfillments.id, fulfillmentRow.id)).returning();
            fulfillmentRow = updated;
          }
          const ddLines = await db.select({
            product_id: transactionProductJunction.product_id,
            quantity: transactionProductJunction.quantity
          }).from(transactionProductJunction).where((0, import_drizzle_orm29.eq)(transactionProductJunction.transaction_id, transactionId));
          const [mrBefore] = await db.select({
            productId: materialRequests.productId,
            qty: materialRequests.qty
          }).from(materialRequests).where((0, import_drizzle_orm29.eq)(materialRequests.id, requestId)).limit(1);
          let fulfilledProductId = mrBefore?.productId ? String(mrBefore.productId) : null;
          let deliveredQty = 0;
          for (const line of ddLines) {
            const q = Number(line.quantity || 0);
            if (!Number.isFinite(q) || q <= 0) continue;
            if (fulfilledProductId && String(line.product_id) === fulfilledProductId) {
              deliveredQty += q;
            } else if (!fulfilledProductId) {
              fulfilledProductId = String(line.product_id);
              deliveredQty += q;
            }
          }
          if ((!deliveredQty || deliveredQty <= 0) && ddLines.length > 0) {
            fulfilledProductId = String(ddLines[0].product_id);
            deliveredQty = ddLines.reduce(
              (sum, line) => sum + (Number(line.quantity || 0) || 0),
              0
            );
          }
          const approval = await approveAccountStageForRequest({
            requestId,
            actorId,
            note: autoNote,
            productId: fulfilledProductId,
            deliveredQty: deliveredQty > 0 ? deliveredQty : null
          });
          const fulfillments = await loadFulfillmentsForRequest(requestId);
          const [mr] = await db.select().from(materialRequests).where((0, import_drizzle_orm29.eq)(materialRequests.id, requestId)).limit(1);
          if (mr?.siteId) {
            try {
              const { recalculateSiteStageUsage: recalculateSiteStageUsage2 } = await Promise.resolve().then(() => (init_requestsService(), requestsService_exports));
              await recalculateSiteStageUsage2(Number(mr.siteId));
            } catch (recalcError) {
              console.error(
                `[fulfillment] recalculateSiteStageUsage failed for site ${mr.siteId}:`,
                recalcError
              );
            }
          }
          return sendSiteOpsResponse(req, res, {
            status: 200,
            message: "Direct Delivery linked; Account and Purchaser stages approved",
            data: {
              fulfillment: serializeFulfillment(
                fulfillmentRow,
                purchaseTxn,
                null
              ),
              fulfillments,
              requestId,
              material_request_id: requestId,
              accountApproved: true,
              purchaserApproved: true,
              releasedQty: approval?.releasedQty ?? mr?.releasedQty ?? null,
              deliveredQty: approval?.deliveredQty ?? deliveredQty ?? null,
              productId: approval?.productId ?? mr?.productId ?? null,
              requestStatus: mr?.status || null
            }
          });
        } catch (error) {
          console.error("[fulfillment] completeFromDirectDelivery failed:", error);
          return sendSiteOpsResponse(req, res, {
            status: 500,
            message: "Failed to link Direct Delivery",
            error: error.message
          });
        }
      },
      /** Prefill helpers for opening Direct Delivery from ACCOUNT step. */
      getDispatchContext: async (req, res) => {
        try {
          const requestId = Number(req.params.id);
          if (!Number.isFinite(requestId) || requestId <= 0) {
            return sendSiteOpsResponse(req, res, {
              status: 400,
              message: "Invalid request id"
            });
          }
          if (!await ensureRequestAccess(req, res, requestId)) return;
          const [mr] = await db.select().from(materialRequests).where((0, import_drizzle_orm29.eq)(materialRequests.id, requestId)).limit(1);
          if (!mr) {
            return sendSiteOpsResponse(req, res, {
              status: 404,
              message: "Request not found"
            });
          }
          const [site] = await db.select({
            id: constructionSites.id,
            name: constructionSites.name,
            accountReceivableId: constructionSites.accountReceivableId
          }).from(constructionSites).where((0, import_drizzle_orm29.eq)(constructionSites.id, mr.siteId)).limit(1);
          const fulfillments = await loadFulfillmentsForRequest(requestId);
          let materialName = null;
          const productId = mr.productId ? String(mr.productId) : null;
          const nominalId = mr.nominalId != null && Number.isFinite(Number(mr.nominalId)) ? Number(mr.nominalId) : null;
          const matchingProductIds = /* @__PURE__ */ new Set();
          const preferredCompanyIds = /* @__PURE__ */ new Set();
          if (productId) matchingProductIds.add(productId);
          const rememberSku = (row) => {
            if (row.id) matchingProductIds.add(String(row.id));
            if (row.company_id) preferredCompanyIds.add(String(row.company_id));
          };
          if (productId) {
            const [prod] = await db.select({
              id: productsInventory.id,
              name: productsInventory.name,
              brand: productsInventory.brand,
              nominal_id: productsInventory.nominal_id,
              company_id: productsInventory.company_id
            }).from(productsInventory).where((0, import_drizzle_orm29.eq)(productsInventory.id, productId)).limit(1);
            if (prod) {
              rememberSku(prod);
              if (prod.name) {
                materialName = prod.brand ? `${prod.brand} - ${prod.name}` : prod.name;
              }
            }
            if ((nominalId == null || nominalId <= 0) && prod?.nominal_id != null && Number(prod.nominal_id) > 0) {
              const inferredNominal = Number(prod.nominal_id);
              const siblings = await db.select({
                id: productsInventory.id,
                company_id: productsInventory.company_id,
                name: productsInventory.name,
                brand: productsInventory.brand
              }).from(productsInventory).where((0, import_drizzle_orm29.eq)(productsInventory.nominal_id, inferredNominal));
              for (const row of siblings) rememberSku(row);
            }
          }
          let materialUnit = null;
          if (nominalId != null && nominalId > 0) {
            const [nom] = await db.select({ name: productNominals.name, unit: productNominals.unit }).from(productNominals).where((0, import_drizzle_orm29.eq)(productNominals.id, nominalId)).limit(1);
            if (!materialName && nom?.name) materialName = nom.name;
            if (nom?.unit) materialUnit = nom.unit;
            const skus = await db.select({
              id: productsInventory.id,
              company_id: productsInventory.company_id,
              name: productsInventory.name,
              brand: productsInventory.brand
            }).from(productsInventory).where((0, import_drizzle_orm29.eq)(productsInventory.nominal_id, nominalId));
            for (const row of skus) rememberSku(row);
          }
          return sendSiteOpsResponse(req, res, {
            status: 200,
            data: {
              materialRequestId: mr.id,
              siteRequestId: mr.siteRequestId,
              siteId: mr.siteId,
              siteName: site?.name || null,
              accountReceivableId: site?.accountReceivableId || null,
              productId,
              nominalId,
              materialName,
              matchingProductIds: [...matchingProductIds],
              preferredCompanyIds: [...preferredCompanyIds],
              qty: mr.qty,
              unit: materialUnit,
              fulfillments,
              hasPostedFulfillment: fulfillments.some((f) => f.status === "posted")
            }
          });
        } catch (error) {
          return sendSiteOpsResponse(req, res, {
            status: 500,
            message: "Failed to load dispatch context",
            error: error.message
          });
        }
      }
    };
  }
});

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => main_default
});
module.exports = __toCommonJS(main_exports);
var import_dotenv2 = __toESM(require("dotenv"), 1);
var import_path3 = __toESM(require("path"), 1);
var import_express32 = __toESM(require("express"), 1);
var import_cors = __toESM(require("cors"), 1);
var import_http = require("http");

// src/routes/accounts.ts
var import_express = require("express");

// src/services/accountsService.ts
init_schema();
init_db();
var import_drizzle_orm4 = require("drizzle-orm");
var import_pg_core3 = require("drizzle-orm/pg-core");
var sourceAccounts = (0, import_pg_core3.alias)(accounts, "sourceAccounts");
var destAccounts = (0, import_pg_core3.alias)(accounts, "destAccounts");
var freightSourceAccounts = (0, import_pg_core3.alias)(accounts, "freightSourceAccounts");
var accountsService = {
  // Get all accounts with optional filtering and pagination
  async getAllAccounts(filters) {
    try {
      let accountsList = await db.select().from(accounts).orderBy((0, import_drizzle_orm4.desc)(accounts.created_at));
      if (filters?.search) {
        accountsList = accountsList.filter(
          (account) => account.name.toLowerCase().includes(filters.search.toLowerCase()) || account.account_number.toLowerCase().includes(filters.search.toLowerCase()) || account.handler && account.handler.toLowerCase().includes(filters.search.toLowerCase())
        );
      }
      if (filters?.status) {
        accountsList = accountsList.filter((account) => account.status === filters.status);
      }
      if (filters?.account_type) {
        accountsList = accountsList.filter((account) => account.account_type === filters.account_type);
      }
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        const startIndex = offset;
        const endIndex = offset + filters.limit;
        accountsList = accountsList.slice(startIndex, endIndex);
      }
      return accountsList;
    } catch (error) {
      console.error("Error in getAllAccounts service:", error);
      throw error;
    }
  },
  // Get account statistics
  async getAccountStats() {
    try {
      const [totalResult] = await db.select({ count: (0, import_drizzle_orm4.count)() }).from(accounts);
      const [activeResult] = await db.select({ count: (0, import_drizzle_orm4.count)() }).from(accounts).where((0, import_drizzle_orm4.eq)(accounts.status, "active"));
      const balanceResult = await db.select({
        totalBalance: import_drizzle_orm4.sql`SUM(${accounts.balance})`,
        averageBalance: import_drizzle_orm4.sql`AVG(${accounts.balance})`,
        maxBalance: import_drizzle_orm4.sql`MAX(${accounts.balance})`,
        minBalance: import_drizzle_orm4.sql`MIN(${accounts.balance})`
      }).from(accounts);
      const accountTypesResult = await db.select({
        account_type: accounts.account_type,
        count: (0, import_drizzle_orm4.count)()
      }).from(accounts).groupBy(accounts.account_type);
      return {
        totalAccounts: totalResult?.count || 0,
        activeAccounts: activeResult?.count || 0,
        inactiveAccounts: (totalResult?.count || 0) - (activeResult?.count || 0),
        totalBalance: balanceResult[0]?.totalBalance || 0,
        averageBalance: balanceResult[0]?.averageBalance || 0,
        maxBalance: balanceResult[0]?.maxBalance || 0,
        minBalance: balanceResult[0]?.minBalance || 0,
        accountTypes: accountTypesResult
      };
    } catch (error) {
      console.error("Error in getAccountStats service:", error);
      throw error;
    }
  },
  // Get account by ID
  async getAccountById(id) {
    try {
      const [account] = await db.select().from(accounts).where((0, import_drizzle_orm4.eq)(accounts.id, id));
      return account || null;
    } catch (error) {
      console.error("Error in getAccountById service:", error);
      throw error;
    }
  },
  // Create new account
  async createAccount(accountData) {
    try {
      const processedAccount = await insertWithDefaults("accounts", accountData);
      const [newAccount] = await db.insert(accounts).values(processedAccount).returning();
      return newAccount;
    } catch (error) {
      console.error("Error in createAccount service:", error);
      throw error;
    }
  },
  // Update account
  async updateAccount(id, accountData) {
    try {
      const [updatedAccount] = await db.update(accounts).set({
        ...accountData,
        updated_at: import_drizzle_orm4.sql`now()`
      }).where((0, import_drizzle_orm4.eq)(accounts.id, id)).returning();
      return updatedAccount || null;
    } catch (error) {
      console.error("Error in updateAccount service:", error);
      throw error;
    }
  },
  // Check if account has transactions
  async hasTransactions(accountId) {
    try {
      const [result] = await db.select({ count: (0, import_drizzle_orm4.count)() }).from(transactions).where(
        (0, import_drizzle_orm4.or)(
          (0, import_drizzle_orm4.eq)(transactions.source_account_id, accountId),
          (0, import_drizzle_orm4.eq)(transactions.destination_account_id, accountId),
          (0, import_drizzle_orm4.eq)(transactions.freight_source_account_id, accountId)
        )
      );
      return (result?.count ?? 0) > 0;
    } catch (error) {
      console.error("Error checking transactions:", error);
      return false;
    }
  },
  // Delete account (only if no transactions)
  async deleteAccount(id) {
    try {
      const hasTrans = await this.hasTransactions(id);
      if (hasTrans) {
        return {
          success: false,
          message: "Cannot delete account with existing transactions"
        };
      }
      const result = await db.delete(accounts).where((0, import_drizzle_orm4.eq)(accounts.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      return {
        success: deleted,
        message: deleted ? "Account deleted successfully" : "Account not found"
      };
    } catch (error) {
      console.error("Error in deleteAccount service:", error);
      throw error;
    }
  },
  // Get accounts by type
  async getAccountsByType(accountType) {
    try {
      const accountsList = await db.select().from(accounts).where((0, import_drizzle_orm4.eq)(accounts.account_type, accountType)).orderBy((0, import_drizzle_orm4.desc)(accounts.created_at));
      return accountsList;
    } catch (error) {
      console.error("Error in getAccountsByType service:", error);
      throw error;
    }
  },
  // Get accounts by status
  async getAccountsByStatus(status) {
    try {
      const accountsList = await db.select().from(accounts).where((0, import_drizzle_orm4.eq)(accounts.status, status)).orderBy((0, import_drizzle_orm4.desc)(accounts.created_at));
      return accountsList;
    } catch (error) {
      console.error("Error in getAccountsByStatus service:", error);
      throw error;
    }
  },
  // Search accounts
  async searchAccounts(searchTerm) {
    try {
      const accountsList = await db.select().from(accounts).where(
        (0, import_drizzle_orm4.or)(
          (0, import_drizzle_orm4.like)(accounts.name, `%${searchTerm}%`),
          (0, import_drizzle_orm4.like)(accounts.account_number, `%${searchTerm}%`),
          (0, import_drizzle_orm4.like)(accounts.handler, `%${searchTerm}%`)
        )
      ).orderBy((0, import_drizzle_orm4.desc)(accounts.created_at));
      return accountsList;
    } catch (error) {
      console.error("Error in searchAccounts service:", error);
      throw error;
    }
  },
  // Get account transactions
  async getAccountTransactions(accountId) {
    try {
      const conditions = [
        (0, import_drizzle_orm4.or)(
          (0, import_drizzle_orm4.eq)(transactions.source_account_id, accountId),
          (0, import_drizzle_orm4.eq)(transactions.destination_account_id, accountId),
          (0, import_drizzle_orm4.eq)(transactions.freight_source_account_id, accountId)
        )
      ];
      const allTransactions = await db.select({
        id: transactions.id,
        type: transactions.type,
        source_account_id: transactions.source_account_id,
        destination_account_id: transactions.destination_account_id,
        freight_source_account_id: transactions.freight_source_account_id,
        freight_amount: transactions.freight_amount,
        freight_paid: transactions.freight_paid,
        total_amount: transactions.total_amount,
        opening_balance: transactions.opening_balance,
        closing_balance: transactions.closing_balance,
        description: transactions.description,
        mode_of_payment: transactions.mode_of_payment,
        paid_amount: transactions.paid_amount,
        remaining_payment: transactions.remaining_payment,
        profit_loss: transactions.profit_loss,
        user_id: transactions.user_id,
        date: transactions.date,
        account_payable_id: transactions.account_payable_id,
        account_receivable_id: transactions.account_receivable_id,
        purchaser_id: transactions.purchaser_id,
        purchase_invoice_number: transactions.purchase_invoice_number,
        payment_invoice_number: transactions.payment_invoice_number,
        receipt_invoice_number: transactions.receipt_invoice_number,
        sale_invoice_number: transactions.sale_invoice_number,
        created_at: transactions.created_at,
        updated_at: transactions.updated_at,
        // Related account data
        source_account_name: sourceAccounts.name,
        source_account_number: sourceAccounts.account_number,
        source_account_type: sourceAccounts.account_type,
        destination_account_name: destAccounts.name,
        destination_account_number: destAccounts.account_number,
        destination_account_type: destAccounts.account_type,
        freight_source_account_name: freightSourceAccounts.name,
        freight_source_account_number: freightSourceAccounts.account_number,
        freight_source_account_type: freightSourceAccounts.account_type
      }).from(transactions).leftJoin(sourceAccounts, (0, import_drizzle_orm4.eq)(transactions.source_account_id, sourceAccounts.id)).leftJoin(destAccounts, (0, import_drizzle_orm4.eq)(transactions.destination_account_id, destAccounts.id)).leftJoin(
        freightSourceAccounts,
        (0, import_drizzle_orm4.eq)(transactions.freight_source_account_id, freightSourceAccounts.id)
      ).where((0, import_drizzle_orm4.and)(...conditions)).orderBy((0, import_drizzle_orm4.asc)(transactions.created_at), (0, import_drizzle_orm4.asc)(transactions.id));
      const filteredTransactions = allTransactions.filter((transaction) => {
        const isFreightSource = transaction.freight_paid === true && Number(transaction.freight_amount || 0) > 0 && transaction.freight_source_account_id === accountId;
        if (transaction.type === "transfer_in") {
          return transaction.destination_account_id === accountId || isFreightSource;
        }
        if (transaction.type === "transfer_out") {
          return transaction.source_account_id === accountId || isFreightSource;
        }
        return true;
      });
      const expanded = [];
      for (const tx of filteredTransactions) {
        const isPrimaryRole = tx.source_account_id === accountId || tx.destination_account_id === accountId;
        const freightAmt = Number(tx.freight_amount || 0) || 0;
        const isFreightRole = tx.freight_paid === true && freightAmt > 0 && tx.freight_source_account_id === accountId;
        const sameAccountFreight = isPrimaryRole && isFreightRole;
        const storedOpen = tx.opening_balance !== null && tx.opening_balance !== void 0 ? parseFloat(String(tx.opening_balance)) : null;
        const storedClose = tx.closing_balance !== null && tx.closing_balance !== void 0 ? parseFloat(String(tx.closing_balance)) : null;
        const goodsTotal = Number(tx.total_amount || 0) || 0;
        const paidTotal = Number(tx.paid_amount || 0) || 0;
        const invoice = tx.purchase_invoice_number || tx.sale_invoice_number || tx.payment_invoice_number || tx.receipt_invoice_number || null;
        const parentLabel = String(tx.type || "transaction").replace(/_/g, " ");
        const isSaleLike = tx.type === "sale" || tx.type === "advance_sale_inventory" || tx.type === "dispatch_sale";
        if (sameAccountFreight && isSaleLike && storedOpen !== null && !Number.isNaN(storedOpen) && storedClose !== null && !Number.isNaN(storedClose)) {
          const freightRecovered = Math.min(
            freightAmt,
            Math.max(0, paidTotal - goodsTotal)
          );
          const goodsCashIn = Math.min(paidTotal, goodsTotal);
          let cursor = storedOpen;
          const afterGoods = cursor + goodsCashIn;
          expanded.push({
            ...tx,
            row_kind: "primary",
            row_key: tx.id,
            paid_amount: goodsCashIn.toFixed(2),
            total_amount: goodsTotal.toFixed(2),
            description: tx.description?.trim() || (invoice ? `Sale goods received (${invoice})` : "Sale goods received"),
            opening_balance: cursor.toFixed(2),
            closing_balance: afterGoods.toFixed(2)
          });
          cursor = afterGoods;
          if (freightRecovered > 1e-3) {
            const afterRecovered = cursor + freightRecovered;
            expanded.push({
              ...tx,
              row_kind: "freight_recovered",
              row_key: `${tx.id}-freight-in`,
              parent_transaction_id: tx.id,
              type: "freight_recovered",
              paid_amount: freightRecovered.toFixed(2),
              total_amount: freightRecovered.toFixed(2),
              remaining_payment: "0.00",
              description: invoice ? `Freight recovered from client (${invoice})` : "Freight recovered from client",
              source_account_id: null,
              source_account_name: null,
              source_account_number: null,
              source_account_type: null,
              destination_account_id: accountId,
              destination_account_name: tx.destination_account_name || null,
              destination_account_number: tx.destination_account_number || null,
              destination_account_type: tx.destination_account_type || null,
              opening_balance: cursor.toFixed(2),
              closing_balance: afterRecovered.toFixed(2)
            });
            cursor = afterRecovered;
          }
          const afterFreightOut = cursor - freightAmt;
          expanded.push({
            ...tx,
            row_kind: "freight",
            row_key: `${tx.id}-freight`,
            parent_transaction_id: tx.id,
            type: "freight_paid",
            paid_amount: freightAmt.toFixed(2),
            total_amount: freightAmt.toFixed(2),
            remaining_payment: "0.00",
            description: invoice ? `Freight paid to transporter (${parentLabel} \xB7 ${invoice})` : `Freight paid to transporter (${parentLabel})`,
            source_account_id: accountId,
            source_account_name: tx.freight_source_account_name || null,
            source_account_number: tx.freight_source_account_number || null,
            source_account_type: tx.freight_source_account_type || null,
            destination_account_id: null,
            destination_account_name: null,
            destination_account_number: null,
            destination_account_type: null,
            opening_balance: cursor.toFixed(2),
            closing_balance: afterFreightOut.toFixed(2)
          });
          continue;
        }
        let primaryOpen = tx.opening_balance;
        let primaryClose = tx.closing_balance;
        let freightOpen = null;
        let freightClose = null;
        if (sameAccountFreight && storedOpen !== null && !Number.isNaN(storedOpen) && storedClose !== null && !Number.isNaN(storedClose)) {
          const afterGoods = storedClose + freightAmt;
          primaryOpen = storedOpen.toFixed(2);
          primaryClose = afterGoods.toFixed(2);
          freightOpen = afterGoods.toFixed(2);
          freightClose = storedClose.toFixed(2);
        } else if (!isPrimaryRole && isFreightRole) {
          freightOpen = tx.opening_balance;
          freightClose = tx.closing_balance;
        }
        if (isPrimaryRole) {
          expanded.push({
            ...tx,
            row_kind: "primary",
            row_key: tx.id,
            opening_balance: primaryOpen,
            closing_balance: primaryClose
          });
        }
        if (isFreightRole) {
          expanded.push({
            ...tx,
            row_kind: "freight",
            row_key: `${tx.id}-freight`,
            parent_transaction_id: tx.id,
            type: "freight_paid",
            paid_amount: freightAmt.toFixed(2),
            total_amount: freightAmt.toFixed(2),
            remaining_payment: "0.00",
            description: invoice ? `Freight paid to transporter (${parentLabel} \xB7 ${invoice})` : `Freight paid to transporter (${parentLabel})`,
            source_account_id: accountId,
            source_account_name: tx.freight_source_account_name || null,
            source_account_number: tx.freight_source_account_number || null,
            source_account_type: tx.freight_source_account_type || null,
            destination_account_id: null,
            destination_account_name: null,
            destination_account_number: null,
            destination_account_type: null,
            opening_balance: freightOpen,
            closing_balance: freightClose
          });
        }
      }
      return expanded;
    } catch (error) {
      console.error("Error in getAccountTransactions service:", error);
      throw error;
    }
  },
  // Get Trial Balance
  // Based on proper accounting principles: using ending balances and excluding transfers
  async getTrialBalance() {
    try {
      const allAccounts = await db.select({
        id: accounts.id,
        name: accounts.name,
        balance: accounts.balance
      }).from(accounts).where((0, import_drizzle_orm4.eq)(accounts.status, "active"));
      const capitalAccount = allAccounts.find(
        (acc) => acc.name.toLowerCase().includes("maknisa") || acc.name.toLowerCase().includes("bank-acc") || acc.name.toLowerCase().includes("capital")
      ) || allAccounts.find((acc) => parseFloat(String(acc.balance || 0)) > 0);
      const otherAccounts = allAccounts.filter(
        (acc) => acc.id !== capitalAccount?.id && parseFloat(String(acc.balance || 0)) > 0
      );
      const capitalAccountBalance = capitalAccount ? parseFloat(String(capitalAccount.balance || 0)) : 0;
      const otherAccountsTotal = otherAccounts.reduce((sum, acc) => sum + parseFloat(String(acc.balance || 0)), 0);
      const bankCashDebit = [
        ...capitalAccount && capitalAccountBalance > 0 ? [{
          id: capitalAccount.id,
          name: capitalAccount.name,
          balance: capitalAccountBalance,
          isCapitalAccount: true
        }] : [],
        ...otherAccounts.map((acc) => ({
          id: acc.id,
          name: acc.name,
          balance: parseFloat(String(acc.balance || 0)),
          isCapitalAccount: false
        }))
      ];
      const totalBankCashDebit = capitalAccountBalance + otherAccountsTotal;
      const accountReceivablesPositive = await db.select({
        id: accountReceivables.id,
        name: accountReceivables.name,
        balance: accountReceivables.balance
      }).from(accountReceivables).where((0, import_drizzle_orm4.and)(
        (0, import_drizzle_orm4.eq)(accountReceivables.status, "active"),
        (0, import_drizzle_orm4.gt)(import_drizzle_orm4.sql`CAST(${accountReceivables.balance} AS NUMERIC)`, 0)
      ));
      const totalARPositive = accountReceivablesPositive.reduce((sum, ar) => sum + parseFloat(String(ar.balance || 0)), 0);
      const accountPayablesNegative = await db.select({
        id: accountPayables.id,
        name: accountPayables.name,
        balance: accountPayables.balance
      }).from(accountPayables).where((0, import_drizzle_orm4.and)(
        (0, import_drizzle_orm4.eq)(accountPayables.status, "active"),
        (0, import_drizzle_orm4.lt)(import_drizzle_orm4.sql`CAST(${accountPayables.balance} AS NUMERIC)`, 0)
      ));
      const totalAdvanceToSuppliers = accountPayablesNegative.reduce(
        (sum, ap) => sum + Math.abs(parseFloat(String(ap.balance || 0))),
        0
      );
      const advanceToSuppliersList = accountPayablesNegative.map((ap) => ({
        id: ap.id,
        name: ap.name,
        balance: Math.abs(parseFloat(String(ap.balance || 0)))
      }));
      const purchases = await db.select({
        total: import_drizzle_orm4.sql`COALESCE(SUM(CAST(${transactions.total_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(
        (0, import_drizzle_orm4.inArray)(transactions.type, [
          "purchase",
          "advance_purchase_inventory",
          "dispatch_purchase"
        ])
      );
      const purchaseReturns = await db.select({
        total: import_drizzle_orm4.sql`COALESCE(SUM(CAST(${transactions.total_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(
        (0, import_drizzle_orm4.inArray)(transactions.type, ["purchase_return", "dispatch_purchase_return"])
      );
      const totalPurchases = parseFloat(String(purchases[0]?.total || 0));
      const totalPurchaseReturns = parseFloat(String(purchaseReturns[0]?.total || 0));
      const totalInventory = totalPurchases - totalPurchaseReturns;
      const payrollExpenses = await db.select({
        total: import_drizzle_orm4.sql`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`
      }).from(transactions).where((0, import_drizzle_orm4.eq)(transactions.type, "payroll"));
      const fixedUtilityExpenses = await db.select({
        total: import_drizzle_orm4.sql`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`
      }).from(transactions).where((0, import_drizzle_orm4.eq)(transactions.type, "fixed_utility"));
      const fixedExpenseExpenses = await db.select({
        total: import_drizzle_orm4.sql`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`
      }).from(transactions).where((0, import_drizzle_orm4.eq)(transactions.type, "fixed_expense"));
      const miscellaneousExpenses = await db.select({
        total: import_drizzle_orm4.sql`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`
      }).from(transactions).where((0, import_drizzle_orm4.eq)(transactions.type, "miscellaneous"));
      const otherExpenses = await db.select({
        total: import_drizzle_orm4.sql`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`
      }).from(transactions).where((0, import_drizzle_orm4.eq)(transactions.type, "other_expense"));
      const lostAndDamageExpenses = await db.select({
        total: import_drizzle_orm4.sql`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`
      }).from(transactions).where((0, import_drizzle_orm4.eq)(transactions.type, "lost_and_damage"));
      const freightPaidResult = await db.select({
        total: import_drizzle_orm4.sql`COALESCE(SUM(CAST(${transactions.freight_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(
        (0, import_drizzle_orm4.and)(
          import_drizzle_orm4.sql`COALESCE(${transactions.freight_amount}, 0) > 0`,
          import_drizzle_orm4.sql`(
              (
                ${transactions.freight_paid} = true
                AND ${transactions.freight_source_account_id} IS NOT NULL
              )
              OR (
                ${transactions.freight_paid} = false
                AND ${transactions.type} IN ('purchase', 'advance_purchase_inventory', 'dispatch_purchase')
              )
            )`
        )
      );
      const settlementFreightResult = await db.select({
        total: import_drizzle_orm4.sql`COALESCE(SUM(ABS(CAST(${transactions.profit_loss} AS NUMERIC))), 0)`
      }).from(transactions).where(
        (0, import_drizzle_orm4.and)(
          import_drizzle_orm4.sql`CAST(${transactions.profit_loss} AS NUMERIC) < 0`,
          import_drizzle_orm4.sql`${transactions.type} IN (
              'dispatch_return_freight_settlement',
              'dispatch_outbound_freight_settlement'
            )`
        )
      );
      const freightRecoveredResult = await db.select({
        total: import_drizzle_orm4.sql`COALESCE(SUM(CAST(${transactions.freight_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(
        (0, import_drizzle_orm4.and)(
          import_drizzle_orm4.sql`COALESCE(${transactions.freight_amount}, 0) > 0`,
          (0, import_drizzle_orm4.inArray)(transactions.type, [
            "sale",
            "advance_sale_inventory",
            "dispatch_sale"
          ]),
          import_drizzle_orm4.sql`(
              ${transactions.freight_paid} = false
              OR (
                ${transactions.freight_paid} = true
                AND ${transactions.freight_source_account_id} IS NOT NULL
              )
            )`
        )
      );
      const totalPayroll = parseFloat(String(payrollExpenses[0]?.total || 0));
      const totalFixedUtility = parseFloat(String(fixedUtilityExpenses[0]?.total || 0));
      const totalFixedExpense = parseFloat(String(fixedExpenseExpenses[0]?.total || 0));
      const totalMiscellaneous = parseFloat(String(miscellaneousExpenses[0]?.total || 0));
      const totalOtherExpense = parseFloat(String(otherExpenses[0]?.total || 0));
      const totalLostAndDamage = parseFloat(String(lostAndDamageExpenses[0]?.total || 0));
      const totalFreightPaidGross = parseFloat(String(freightPaidResult[0]?.total || 0)) + parseFloat(String(settlementFreightResult[0]?.total || 0));
      const totalFreightRecovered = parseFloat(
        String(freightRecoveredResult[0]?.total || 0)
      );
      const totalFreightPaid = Math.max(0, totalFreightPaidGross - totalFreightRecovered);
      const totalFreightBilledIncome = Math.max(
        0,
        totalFreightRecovered - totalFreightPaidGross
      );
      const totalExpenses = totalPayroll + totalFixedUtility + totalFixedExpense + totalMiscellaneous + totalOtherExpense + totalLostAndDamage + totalFreightPaid;
      const accountPayablesPositive = await db.select({
        id: accountPayables.id,
        name: accountPayables.name,
        balance: accountPayables.balance
      }).from(accountPayables).where((0, import_drizzle_orm4.and)(
        (0, import_drizzle_orm4.eq)(accountPayables.status, "active"),
        (0, import_drizzle_orm4.gt)(import_drizzle_orm4.sql`CAST(${accountPayables.balance} AS NUMERIC)`, 0)
      ));
      const totalAPPositive = accountPayablesPositive.reduce((sum, ap) => sum + parseFloat(String(ap.balance || 0)), 0);
      const accountReceivablesNegative = await db.select({
        id: accountReceivables.id,
        name: accountReceivables.name,
        balance: accountReceivables.balance
      }).from(accountReceivables).where((0, import_drizzle_orm4.and)(
        (0, import_drizzle_orm4.eq)(accountReceivables.status, "active"),
        (0, import_drizzle_orm4.lt)(import_drizzle_orm4.sql`CAST(${accountReceivables.balance} AS NUMERIC)`, 0)
      ));
      const totalARNegative = accountReceivablesNegative.reduce((sum, ar) => sum + Math.abs(parseFloat(String(ar.balance || 0))), 0);
      const deposits = await db.select({
        total: import_drizzle_orm4.sql`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`
      }).from(transactions).where((0, import_drizzle_orm4.eq)(transactions.type, "deposit"));
      const totalDeposits = parseFloat(String(deposits[0]?.total || 0));
      const sales = await db.select({
        total: import_drizzle_orm4.sql`COALESCE(SUM(CAST(${transactions.total_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(
        (0, import_drizzle_orm4.inArray)(transactions.type, [
          "sale",
          "advance_sale_inventory",
          "dispatch_sale"
        ])
      );
      const saleReturns = await db.select({
        total: import_drizzle_orm4.sql`COALESCE(SUM(CAST(${transactions.total_amount} AS NUMERIC)), 0)`
      }).from(transactions).where((0, import_drizzle_orm4.inArray)(transactions.type, ["sale_return", "dispatch_sale_return"]));
      const totalSales = parseFloat(String(sales[0]?.total || 0));
      const totalSaleReturns = parseFloat(String(saleReturns[0]?.total || 0));
      const netSales = totalSales - totalSaleReturns;
      const totalDebit = totalBankCashDebit + totalARPositive + totalAdvanceToSuppliers + totalInventory + totalExpenses;
      const totalCredit = totalAPPositive + totalARNegative + totalDeposits + netSales + totalFreightBilledIncome;
      const calculatedDifference = totalDebit - totalCredit;
      return {
        debit: {
          capitalAccount: capitalAccount && capitalAccountBalance > 0 ? {
            id: capitalAccount.id,
            name: capitalAccount.name,
            balance: capitalAccountBalance
          } : null,
          otherBankCashAccounts: otherAccounts.map((acc) => ({
            id: acc.id,
            name: acc.name,
            balance: parseFloat(String(acc.balance || 0))
          })),
          accountReceivablesPositive: accountReceivablesPositive.map((ar) => ({
            id: ar.id,
            name: ar.name,
            balance: parseFloat(String(ar.balance || 0))
          })),
          advanceToSuppliers: advanceToSuppliersList,
          inventory: totalInventory,
          payrollExpense: totalPayroll,
          fixedUtilityExpense: totalFixedUtility,
          fixedExpense: totalFixedExpense,
          miscellaneousExpense: totalMiscellaneous,
          otherExpense: totalOtherExpense,
          lostAndDamageExpense: totalLostAndDamage,
          freightPaid: totalFreightPaid,
          freightPaidGross: totalFreightPaidGross,
          freightRecovered: totalFreightRecovered,
          freightExpense: totalFreightPaid,
          // alias — net freight (after client reimbursement)
          expenses: totalExpenses,
          // Total for backward compatibility
          total: totalDebit
        },
        credit: {
          accountPayablesPositive: accountPayablesPositive.map((ap) => ({
            id: ap.id,
            name: ap.name,
            balance: parseFloat(String(ap.balance || 0))
          })),
          accountReceivablesNegative: accountReceivablesNegative.map((ar) => ({
            id: ar.id,
            name: ar.name,
            balance: Math.abs(parseFloat(String(ar.balance || 0)))
          })),
          capital: totalDeposits,
          salesRevenue: netSales,
          freightBilledIncome: totalFreightBilledIncome,
          total: totalCredit
        },
        difference: calculatedDifference,
        // Debug information to help identify discrepancies
        debug: {
          totalPurchases,
          totalPurchaseReturns,
          totalSales,
          totalSaleReturns,
          netSales,
          totalExpenses,
          totalFreightPaid,
          totalFreightPaidGross,
          totalFreightRecovered,
          totalFreightBilledIncome,
          breakdown: {
            debitComponents: {
              bankCash: totalBankCashDebit,
              arPositive: totalARPositive,
              advanceToSuppliers: totalAdvanceToSuppliers,
              inventory: totalInventory,
              payroll: totalPayroll,
              fixedUtility: totalFixedUtility,
              fixedExpense: totalFixedExpense,
              miscellaneous: totalMiscellaneous,
              otherExpense: totalOtherExpense,
              lostAndDamage: totalLostAndDamage,
              freightPaidGross: totalFreightPaidGross,
              freightRecovered: totalFreightRecovered,
              freightPaid: totalFreightPaid,
              totalExpenses
            },
            creditComponents: {
              apPositive: totalAPPositive,
              arNegative: totalARNegative,
              capital: totalDeposits,
              sales: netSales,
              freightBilledIncome: totalFreightBilledIncome
            }
          }
        }
      };
    } catch (error) {
      console.error("Error in getTrialBalance service:", error);
      throw error;
    }
  }
};

// src/controllers/accountsController.ts
init_schema();
var import_zod2 = require("zod");
init_roleAccess();
function maybeMaskAccount(req, account) {
  if (shouldMaskAccountBalances(req.user?.role)) {
    return maskAccountRecord(account);
  }
  return account;
}
var accountsController = {
  async getAllAccounts(req, res) {
    try {
      const accounts2 = await accountsService.getAllAccounts();
      const data = shouldMaskAccountBalances(req.user?.role) ? maskAccountsList(accounts2) : accounts2;
      res.json({
        success: true,
        data,
        count: data.length,
        balancesMasked: shouldMaskAccountBalances(req.user?.role) || void 0
      });
    } catch (error) {
      console.error("Error fetching accounts:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch accounts",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async getAccountStats(req, res) {
    try {
      const stats = await accountsService.getAccountStats();
      const data = shouldMaskAccountBalances(req.user?.role) ? maskAccountStats(stats) : stats;
      res.json({
        success: true,
        data
      });
    } catch (error) {
      console.error("Error fetching account stats:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch account statistics",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async getAccountById(req, res) {
    try {
      const { id } = req.params;
      const account = await accountsService.getAccountById(id);
      if (!account) {
        return res.status(404).json({
          success: false,
          message: "Account not found"
        });
      }
      res.json({
        success: true,
        data: maybeMaskAccount(req, account),
        balancesMasked: shouldMaskAccountBalances(req.user?.role) || void 0
      });
    } catch (error) {
      console.error("Error fetching account:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch account",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async createAccount(req, res) {
    try {
      const validatedData = insertAccountSchema.parse(req.body);
      const account = await accountsService.createAccount(validatedData);
      res.status(201).json({
        success: true,
        message: "Account created successfully",
        data: maybeMaskAccount(req, account)
      });
    } catch (error) {
      console.error("Error creating account:", error);
      if (error instanceof import_zod2.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      if (error instanceof Error && error.message.includes("unique")) {
        return res.status(409).json({
          success: false,
          message: "Account number already exists"
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to create account",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async updateAccount(req, res) {
    try {
      const { id } = req.params;
      const validatedData = insertAccountSchema.partial().parse(req.body);
      if (shouldMaskAccountBalances(req.user?.role) && "balance" in validatedData) {
        delete validatedData.balance;
        delete validatedData.initial_balance;
      }
      const account = await accountsService.updateAccount(id, validatedData);
      if (!account) {
        return res.status(404).json({
          success: false,
          message: "Account not found"
        });
      }
      res.json({
        success: true,
        message: "Account updated successfully",
        data: maybeMaskAccount(req, account)
      });
    } catch (error) {
      console.error("Error updating account:", error);
      if (error instanceof import_zod2.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      if (error instanceof Error && error.message.includes("unique")) {
        return res.status(409).json({
          success: false,
          message: "Account number already exists"
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to update account",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async getAccountTransactions(req, res) {
    try {
      const { id } = req.params;
      const transactions2 = await accountsService.getAccountTransactions(id);
      res.json({
        success: true,
        data: transactions2,
        count: transactions2.length
      });
    } catch (error) {
      console.error("Error fetching account transactions:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch account transactions",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async deleteAccount(req, res) {
    try {
      const { id } = req.params;
      const result = await accountsService.deleteAccount(id);
      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: result.message
        });
      }
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error deleting account:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete account",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async getTrialBalance(req, res) {
    try {
      if (shouldMaskAccountBalances(req.user?.role)) {
        return res.status(403).json({
          success: false,
          message: "Account balances are not available for your role"
        });
      }
      const trialBalance = await accountsService.getTrialBalance();
      res.json({
        success: true,
        data: trialBalance
      });
    } catch (error) {
      console.error("Error fetching trial balance:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch trial balance",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }
};

// src/middleware/validation.ts
init_schema();
var import_zod3 = require("zod");
var validateAccount = (req, res, next) => {
  try {
    if (req.method === "POST") {
      insertAccountSchema.parse(req.body);
    } else if (req.method === "PUT") {
      insertAccountSchema.partial().parse(req.body);
    }
    next();
  } catch (error) {
    if (error instanceof import_zod3.z.ZodError) {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: error.errors.map((err) => ({
          field: err.path.join("."),
          message: err.message,
          code: err.code
        }))
      });
    }
    res.status(400).json({
      success: false,
      message: "Invalid request data"
    });
  }
};
var createValidationMiddleware = (schema) => {
  return (req, res, next) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof import_zod3.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors.map((err) => ({
            field: err.path.join("."),
            message: err.message,
            code: err.code
          }))
        });
      }
      res.status(400).json({
        success: false,
        message: "Invalid request data"
      });
    }
  };
};
var validateTransaction = (req, res, next) => {
  try {
    if (req.method === "POST") {
      insertTransactionSchema.parse(req.body);
    } else if (req.method === "PUT") {
      insertTransactionSchemaPartial.parse(req.body);
    }
    next();
  } catch (error) {
    if (error instanceof import_zod3.z.ZodError) {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: error.errors.map((err) => ({
          field: err.path.join("."),
          message: err.message,
          code: err.code
        }))
      });
    }
    res.status(400).json({
      success: false,
      message: "Invalid request data"
    });
  }
};
function normalizeUserPayload(body) {
  const next = { ...body };
  if (next.phone == null && next.number != null) next.phone = next.number;
  if (next.purchaser_all_products == null && next.purchaserAllProducts != null) {
    next.purchaser_all_products = next.purchaserAllProducts;
  }
  if (next.already_assigned == null && next.alreadyAssigned != null) {
    next.already_assigned = next.alreadyAssigned;
  }
  if (next.is_edit == null && next.isEdit != null) {
    next.is_edit = next.isEdit;
  }
  return next;
}
var validateUser = (req, res, next) => {
  try {
    const body = normalizeUserPayload(req.body || {});
    req.body = body;
    if (req.method === "POST") {
      insertUserSchema.parse(body);
    } else if (req.method === "PUT") {
      const updateSchema = insertUserSchema.partial().extend({
        password: import_zod3.z.string().min(8, "Password must be at least 8 characters").optional().or(import_zod3.z.literal(""))
      });
      updateSchema.parse(body);
    }
    next();
  } catch (error) {
    if (error instanceof import_zod3.z.ZodError) {
      return res.status(400).json({
        success: false,
        message: "Validation error",
        errors: error.errors.map((err) => ({
          field: err.path.join("."),
          message: err.message,
          code: err.code
        }))
      });
    }
    res.status(400).json({
      success: false,
      message: "Invalid request data"
    });
  }
};

// src/routes/accounts.ts
init_auth();
var router = (0, import_express.Router)();
router.use(authenticateToken);
router.use(requireResource("accounts"));
router.get("/", accountsController.getAllAccounts);
router.get("/stats", accountsController.getAccountStats);
router.get("/trial-balance", requireRoles("admin"), accountsController.getTrialBalance);
router.get("/:id", accountsController.getAccountById);
router.get("/:id/transactions", accountsController.getAccountTransactions);
router.post("/", requireResource("accounts_write"), validateAccount, accountsController.createAccount);
router.put("/:id", requireResource("accounts_write"), validateAccount, accountsController.updateAccount);
router.delete("/:id", requireResource("accounts_write"), accountsController.deleteAccount);
var accounts_default = router;

// src/routes/products.ts
var import_express2 = require("express");

// src/services/productsService.ts
init_schema();
init_db();
var import_drizzle_orm6 = require("drizzle-orm");
init_batchInventoryService();
var productsService = {
  // Get all products with optional filtering and pagination
  async getAllProducts(filters) {
    try {
      const conditions = [];
      if (filters?.search) {
        const searchPattern = `%${filters.search}%`;
        conditions.push(
          (0, import_drizzle_orm6.or)(
            (0, import_drizzle_orm6.ilike)(productsInventory.name, searchPattern),
            (0, import_drizzle_orm6.ilike)(productsInventory.brand, searchPattern),
            (0, import_drizzle_orm6.ilike)(productsInventory.product_category, searchPattern),
            (0, import_drizzle_orm6.ilike)(productsInventory.company_name, searchPattern)
          )
        );
      }
      if (filters?.company_id) {
        conditions.push((0, import_drizzle_orm6.eq)(productsInventory.company_id, filters.company_id));
      } else if (filters?.company_ids) {
        if (filters.company_ids.length === 0) {
          return { data: [], totalCount: 0 };
        }
        conditions.push((0, import_drizzle_orm6.inArray)(productsInventory.company_id, filters.company_ids));
      }
      if (filters?.construction_category) {
        conditions.push(
          (0, import_drizzle_orm6.eq)(
            productsInventory.construction_category,
            filters.construction_category
          )
        );
      }
      if (filters?.available_only) {
        conditions.push((0, import_drizzle_orm6.gt)(productsInventory.quantity, 0));
      }
      let query = db.select({
        id: productsInventory.id,
        name: productsInventory.name,
        brand: productsInventory.brand,
        unit: productsInventory.unit,
        quantity: productsInventory.quantity,
        current_price: productsInventory.current_price,
        product_category: productsInventory.product_category,
        construction_category: productsInventory.construction_category,
        company_id: productsInventory.company_id,
        company_name: productsInventory.company_name,
        nominal_id: productsInventory.nominal_id,
        created_at: productsInventory.created_at,
        updated_at: productsInventory.updated_at,
        nominal_name: productNominals.name,
        nominal_unit: productNominals.unit
      }).from(productsInventory).leftJoin(
        productNominals,
        (0, import_drizzle_orm6.eq)(productsInventory.nominal_id, productNominals.id)
      ).$dynamic();
      if (conditions.length > 0) {
        query = query.where((0, import_drizzle_orm6.and)(...conditions));
      }
      query = query.orderBy((0, import_drizzle_orm6.desc)(productsInventory.created_at));
      let countQuery = db.select({ count: (0, import_drizzle_orm6.count)() }).from(productsInventory).$dynamic();
      if (conditions.length > 0) {
        countQuery = countQuery.where((0, import_drizzle_orm6.and)(...conditions));
      }
      const [totalCountResult] = await countQuery;
      const totalCount = totalCountResult?.count || 0;
      if (filters?.page && filters?.limit) {
        const page = typeof filters.page === "string" ? parseInt(filters.page, 10) : Number(filters.page);
        const limit = typeof filters.limit === "string" ? parseInt(filters.limit, 10) : Number(filters.limit);
        if (!isNaN(page) && !isNaN(limit) && page > 0 && limit > 0) {
          const offset = (page - 1) * limit;
          query = query.limit(limit).offset(offset);
        }
      }
      const productsList = await query;
      return {
        data: productsList,
        totalCount
      };
    } catch (error) {
      console.error("Error in getAllProducts service:", error);
      throw error;
    }
  },
  // Get product statistics
  async getProductStats() {
    try {
      const [totalResult] = await db.select({ count: (0, import_drizzle_orm6.count)() }).from(productsInventory);
      const { batchInventory: batchInventory3 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const [valueResult] = await db.select({
        totalValue: import_drizzle_orm6.sql`COALESCE(SUM(${batchInventory3.available_quantity} * ${batchInventory3.purchase_price_per_unit}), 0)`
      }).from(batchInventory3);
      const quantityResult = await db.select({
        totalQuantity: import_drizzle_orm6.sql`SUM(${productsInventory.quantity})`,
        averageQuantity: import_drizzle_orm6.sql`AVG(${productsInventory.quantity})`
      }).from(productsInventory);
      const categoriesResult = await db.select({
        product_category: productsInventory.product_category,
        count: (0, import_drizzle_orm6.count)()
      }).from(productsInventory).groupBy(productsInventory.product_category);
      const constructionCategoriesResult = await db.select({
        construction_category: productsInventory.construction_category,
        count: (0, import_drizzle_orm6.count)()
      }).from(productsInventory).groupBy(productsInventory.construction_category);
      return {
        totalProducts: totalResult?.count || 0,
        totalValue: valueResult?.totalValue || 0,
        totalQuantity: quantityResult[0]?.totalQuantity || 0,
        averageQuantity: quantityResult[0]?.averageQuantity || 0,
        productCategories: categoriesResult,
        constructionCategories: constructionCategoriesResult
      };
    } catch (error) {
      console.error("Error in getProductStats service:", error);
      throw error;
    }
  },
  // Get product by ID
  async getProductById(id) {
    try {
      const [product] = await db.select().from(productsInventory).where((0, import_drizzle_orm6.eq)(productsInventory.id, id));
      if (product) {
        await batchInventoryService.updateProductQuantityFromBatches(id);
        const [updatedProduct] = await db.select({
          id: productsInventory.id,
          name: productsInventory.name,
          brand: productsInventory.brand,
          unit: productsInventory.unit,
          quantity: productsInventory.quantity,
          current_price: productsInventory.current_price,
          product_category: productsInventory.product_category,
          construction_category: productsInventory.construction_category,
          company_id: productsInventory.company_id,
          company_name: productsInventory.company_name,
          nominal_id: productsInventory.nominal_id,
          created_at: productsInventory.created_at,
          updated_at: productsInventory.updated_at,
          nominal_name: productNominals.name,
          nominal_unit: productNominals.unit
        }).from(productsInventory).leftJoin(
          productNominals,
          (0, import_drizzle_orm6.eq)(productsInventory.nominal_id, productNominals.id)
        ).where((0, import_drizzle_orm6.eq)(productsInventory.id, id));
        return updatedProduct || null;
      }
      return null;
    } catch (error) {
      console.error("Error in getProductById service:", error);
      throw error;
    }
  },
  // Create new product
  async createProduct(productData) {
    try {
      const nominalId = Number(productData.nominal_id);
      if (!Number.isFinite(nominalId) || nominalId <= 0) {
        throw new Error("Generic material (parent) is required");
      }
      const payload = {
        ...productData,
        nominal_id: nominalId
      };
      const processedProduct = await insertWithDefaults("products_inventory", payload);
      const [newProduct] = await db.insert(productsInventory).values(processedProduct).returning();
      return newProduct;
    } catch (error) {
      console.error("Error in createProduct service:", error);
      throw error;
    }
  },
  // Update product
  async updateProduct(id, productData) {
    try {
      const patch = {
        ...productData,
        updated_at: import_drizzle_orm6.sql`now()`
      };
      if ("nominal_id" in productData) {
        const nominalId = Number(productData.nominal_id);
        if (!Number.isFinite(nominalId) || nominalId <= 0) {
          throw new Error("Generic material (parent) is required");
        }
        patch.nominal_id = nominalId;
      }
      const [updatedProduct] = await db.update(productsInventory).set(patch).where((0, import_drizzle_orm6.eq)(productsInventory.id, id)).returning();
      return updatedProduct || null;
    } catch (error) {
      console.error("Error in updateProduct service:", error);
      throw error;
    }
  },
  // Delete product
  async deleteProduct(id) {
    try {
      const result = await db.delete(productsInventory).where((0, import_drizzle_orm6.eq)(productsInventory.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      return {
        success: deleted,
        message: deleted ? "Product deleted successfully" : "Product not found"
      };
    } catch (error) {
      console.error("Error in deleteProduct service:", error);
      throw error;
    }
  },
  // Get products by category
  async getProductsByCategory(category) {
    try {
      const productsList = await db.select().from(productsInventory).where((0, import_drizzle_orm6.eq)(productsInventory.product_category, category)).orderBy((0, import_drizzle_orm6.desc)(productsInventory.created_at));
      return productsList;
    } catch (error) {
      console.error("Error in getProductsByCategory service:", error);
      throw error;
    }
  },
  // Get products by construction category
  async getProductsByConstructionCategory(category) {
    try {
      const productsList = await db.select().from(productsInventory).where(
        (0, import_drizzle_orm6.eq)(
          productsInventory.construction_category,
          category
        )
      ).orderBy((0, import_drizzle_orm6.desc)(productsInventory.created_at));
      return productsList;
    } catch (error) {
      console.error("Error in getProductsByConstructionCategory service:", error);
      throw error;
    }
  },
  // Search products
  async searchProducts(searchTerm) {
    try {
      const productsList = await db.select().from(productsInventory).where(
        (0, import_drizzle_orm6.or)(
          (0, import_drizzle_orm6.like)(productsInventory.name, `%${searchTerm}%`),
          (0, import_drizzle_orm6.like)(productsInventory.brand, `%${searchTerm}%`),
          (0, import_drizzle_orm6.like)(productsInventory.product_category, `%${searchTerm}%`)
        )
      ).orderBy((0, import_drizzle_orm6.desc)(productsInventory.created_at));
      return productsList;
    } catch (error) {
      console.error("Error in searchProducts service:", error);
      throw error;
    }
  },
  // Get inventory history for a product (using transaction_product_junction)
  async getProductInventoryHistory(productId) {
    try {
      const { transactionProductJunction: transactionProductJunction2, transactions: transactions2 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const history = await db.select({
        id: transactionProductJunction2.id,
        product_id: transactionProductJunction2.product_id,
        transaction_id: transactionProductJunction2.transaction_id,
        batch_id: transactionProductJunction2.batch_id,
        type: transactionProductJunction2.type,
        quantity: transactionProductJunction2.quantity,
        quantity_before: transactionProductJunction2.quantity_before,
        quantity_after: transactionProductJunction2.quantity_after,
        unit_price: transactionProductJunction2.unit_price,
        per_unit_rate: transactionProductJunction2.per_unit_rate,
        total_amount: transactionProductJunction2.total_amount,
        notes: transactionProductJunction2.notes,
        discount: transactionProductJunction2.discount,
        discount_per_unit: transactionProductJunction2.discount_per_unit,
        created_at: transactionProductJunction2.created_at,
        updated_at: transactionProductJunction2.updated_at,
        // Transaction details
        transaction_type: transactions2.type,
        transaction_date: transactions2.date,
        freight_amount: transactions2.freight_amount,
        freight_paid: transactions2.freight_paid,
        stock_destination: transactions2.stock_destination
      }).from(transactionProductJunction2).leftJoin(transactions2, (0, import_drizzle_orm6.eq)(transactionProductJunction2.transaction_id, transactions2.id)).where((0, import_drizzle_orm6.eq)(transactionProductJunction2.product_id, productId)).orderBy((0, import_drizzle_orm6.desc)(transactionProductJunction2.created_at));
      const purchaseTxnIds = [
        ...new Set(
          history.filter((row) => (row.type === "purchase" || row.type === "dispatch_purchase") && row.transaction_id).map((row) => row.transaction_id)
        )
      ];
      const purchaseQtyByTxn = /* @__PURE__ */ new Map();
      if (purchaseTxnIds.length > 0) {
        const qtyRows = await db.select({
          transaction_id: transactionProductJunction2.transaction_id,
          total_qty: import_drizzle_orm6.sql`coalesce(sum(abs(${transactionProductJunction2.quantity}::numeric)), 0)`
        }).from(transactionProductJunction2).where(
          (0, import_drizzle_orm6.and)(
            (0, import_drizzle_orm6.inArray)(transactionProductJunction2.transaction_id, purchaseTxnIds),
            (0, import_drizzle_orm6.inArray)(transactionProductJunction2.type, ["purchase", "dispatch_purchase"])
          )
        ).groupBy(transactionProductJunction2.transaction_id);
        for (const row of qtyRows) {
          if (row.transaction_id) {
            purchaseQtyByTxn.set(row.transaction_id, Number(row.total_qty) || 0);
          }
        }
      }
      const enriched = history.map((row) => {
        const unitPrice = parseFloat(String(row.unit_price ?? row.per_unit_rate ?? 0)) || 0;
        const lineQty = Math.abs(parseFloat(String(row.quantity ?? 0)) || 0);
        const lineTotal = parseFloat(String(row.total_amount ?? 0)) || unitPrice * lineQty;
        const freightAmount = parseFloat(String(row.freight_amount ?? 0)) || 0;
        let freightPerUnit = 0;
        let freightForLine = 0;
        if ((row.type === "purchase" || row.type === "dispatch_purchase") && freightAmount > 0 && row.transaction_id) {
          const txnPurchaseQty = purchaseQtyByTxn.get(row.transaction_id) || 0;
          if (txnPurchaseQty > 0) {
            freightPerUnit = freightAmount / txnPurchaseQty;
            freightForLine = freightPerUnit * lineQty;
          } else if (lineQty > 0) {
            freightPerUnit = freightAmount / lineQty;
            freightForLine = freightAmount;
          }
        }
        const unitWithFreight = unitPrice + freightPerUnit;
        const totalWithFreight = lineTotal + freightForLine;
        const round2 = (n) => Math.round(n * 100) / 100;
        return {
          ...row,
          freight_per_unit: round2(freightPerUnit).toFixed(2),
          unit_with_freight: round2(unitWithFreight).toFixed(2),
          freight_for_line: round2(freightForLine).toFixed(2),
          total_with_freight: round2(totalWithFreight).toFixed(2)
        };
      });
      const dispatchRank = (type) => {
        const t = String(type || "").toLowerCase();
        if (t.includes("sale") && !t.includes("return")) return 0;
        if (t.includes("purchase") && !t.includes("return")) return 1;
        if (t.includes("return")) return 2;
        return 3;
      };
      const isClientDispatchRow = (row) => row.stock_destination === "client" || String(row.type || "").toLowerCase().startsWith("dispatch_");
      enriched.sort((a, b) => {
        const ta = new Date(a.created_at).getTime() || 0;
        const tb = new Date(b.created_at).getTime() || 0;
        const sameMoment = Math.abs(ta - tb) <= 12e4;
        if (sameMoment && isClientDispatchRow(a) && isClientDispatchRow(b)) {
          const ra = dispatchRank(a.type);
          const rb = dispatchRank(b.type);
          if (ra !== rb) return ra - rb;
        }
        return tb - ta;
      });
      return enriched;
    } catch (error) {
      console.error("Error in getProductInventoryHistory service:", error);
      throw error;
    }
  }
};

// src/controllers/productsController.ts
init_schema();
var import_zod4 = require("zod");

// src/utils/purchaserScope.ts
var import_drizzle_orm8 = require("drizzle-orm");
init_db();
init_schema();

// src/services/companiesService.ts
init_schema();
init_db();
var import_drizzle_orm7 = require("drizzle-orm");
function normalizeCompanyPayload(data) {
  const normalized = { ...data };
  for (const key of [
    "company_address",
    "city",
    "tax_number",
    "letterhead_key",
    "purchaser_id",
    "accountant_id"
  ]) {
    if (normalized[key] === "") {
      normalized[key] = null;
    }
  }
  return normalized;
}
var companiesService = {
  async getAllCompanies(filters) {
    try {
      let query = db.select().from(companies).orderBy(companies.company_name).$dynamic();
      const conditions = [];
      if (filters?.search?.trim()) {
        const pattern = `%${filters.search.trim()}%`;
        conditions.push(
          (0, import_drizzle_orm7.or)(
            (0, import_drizzle_orm7.ilike)(companies.company_name, pattern),
            (0, import_drizzle_orm7.ilike)(companies.city, pattern),
            (0, import_drizzle_orm7.ilike)(companies.tax_number, pattern)
          )
        );
      }
      if (filters?.city) {
        conditions.push((0, import_drizzle_orm7.eq)(companies.city, filters.city));
      }
      if (filters?.purchaser_id) {
        conditions.push((0, import_drizzle_orm7.eq)(companies.purchaser_id, filters.purchaser_id));
      }
      if (filters?.accountant_id) {
        conditions.push((0, import_drizzle_orm7.eq)(companies.accountant_id, filters.accountant_id));
      }
      if (filters?.company_ids) {
        if (filters.company_ids.length === 0) {
          return [];
        }
        conditions.push((0, import_drizzle_orm7.inArray)(companies.id, filters.company_ids));
      }
      if (conditions.length === 1) {
        query = query.where(conditions[0]);
      } else if (conditions.length > 1) {
        query = query.where((0, import_drizzle_orm7.and)(...conditions));
      }
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        query = query.limit(filters.limit).offset(offset);
      }
      return await query;
    } catch (error) {
      console.error("Error in getAllCompanies service:", error);
      throw error;
    }
  },
  async getCompanyById(id) {
    try {
      const [company] = await db.select().from(companies).where((0, import_drizzle_orm7.eq)(companies.id, id));
      return company || null;
    } catch (error) {
      console.error("Error in getCompanyById service:", error);
      throw error;
    }
  },
  async getCompanyByPurchaserId(purchaserId) {
    try {
      const [company] = await db.select().from(companies).where((0, import_drizzle_orm7.eq)(companies.purchaser_id, purchaserId));
      return company || null;
    } catch (error) {
      console.error("Error in getCompanyByPurchaserId service:", error);
      throw error;
    }
  },
  async getCompaniesByPurchaserId(purchaserId) {
    try {
      return await db.select().from(companies).where((0, import_drizzle_orm7.eq)(companies.purchaser_id, purchaserId)).orderBy(companies.company_name);
    } catch (error) {
      console.error("Error in getCompaniesByPurchaserId service:", error);
      throw error;
    }
  },
  async getCompaniesByAccountantId(accountantId) {
    try {
      return await db.select().from(companies).where((0, import_drizzle_orm7.eq)(companies.accountant_id, accountantId)).orderBy(companies.company_name);
    } catch (error) {
      console.error("Error in getCompaniesByAccountantId service:", error);
      throw error;
    }
  },
  async getAccessibleCompanyIdsForAccountant(accountantId) {
    const rows = await this.getCompaniesByAccountantId(accountantId);
    return rows.map((c) => c.id);
  },
  async getAccessibleCompanyIdsForPurchaser(purchaserId) {
    const rows = await this.getCompaniesByPurchaserId(purchaserId);
    return rows.map((c) => c.id);
  },
  /** Remove all purchaser↔product links for products belonging to this company. */
  async clearCompanyProductPurchaserLinks(companyId) {
    const companyProducts = await db.select({ id: productsInventory.id }).from(productsInventory).where((0, import_drizzle_orm7.eq)(productsInventory.company_id, companyId));
    const productIds = companyProducts.map((p) => p.id);
    if (productIds.length === 0) return 0;
    await db.delete(purchasersProductJunction).where((0, import_drizzle_orm7.inArray)(purchasersProductJunction.product_id, productIds));
    return productIds.length;
  },
  async getCompanyStats() {
    try {
      const [totalCompanies] = await db.select({ count: (0, import_drizzle_orm7.count)() }).from(companies);
      const [withPurchaser] = await db.select({ count: (0, import_drizzle_orm7.count)() }).from(companies).where((0, import_drizzle_orm7.isNotNull)(companies.purchaser_id));
      const [withAccountant] = await db.select({ count: (0, import_drizzle_orm7.count)() }).from(companies).where((0, import_drizzle_orm7.isNotNull)(companies.accountant_id));
      const cityBreakdown = await db.select({
        city: companies.city,
        count: (0, import_drizzle_orm7.count)(companies.id)
      }).from(companies).where(import_drizzle_orm7.sql`${companies.city} IS NOT NULL`).groupBy(companies.city).orderBy((0, import_drizzle_orm7.desc)((0, import_drizzle_orm7.count)(companies.id)));
      return {
        totalCompanies: totalCompanies?.count || 0,
        withPurchaser: withPurchaser?.count || 0,
        withAccountant: withAccountant?.count || 0,
        cityBreakdown
      };
    } catch (error) {
      console.error("Error in getCompanyStats service:", error);
      throw error;
    }
  },
  async assertPurchaserExists(purchaserId) {
    if (!purchaserId) return;
    const [purchaser] = await db.select({ id: purchasers.id }).from(purchasers).where((0, import_drizzle_orm7.eq)(purchasers.id, purchaserId));
    if (!purchaser) {
      throw new Error("Purchaser not found");
    }
  },
  async assertAccountantExists(accountantId) {
    if (!accountantId) return;
    const [user] = await db.select({ id: users.id, role: users.role }).from(users).where((0, import_drizzle_orm7.eq)(users.id, accountantId));
    if (!user) {
      throw new Error("Accountant user not found");
    }
    if (user.role !== "accountant") {
      throw new Error("Selected user is not an accountant");
    }
  },
  /**
   * Link every product of this company to the given purchaser (1 product → 1 purchaser).
   * Clears other purchaser links on those products; no-op when purchaserId is empty.
   */
  async syncCompanyProductsToPurchaser(companyId, purchaserId) {
    if (!purchaserId) return 0;
    const companyProducts = await db.select({ id: productsInventory.id }).from(productsInventory).where((0, import_drizzle_orm7.eq)(productsInventory.company_id, companyId));
    const productIds = companyProducts.map((p) => p.id);
    if (productIds.length === 0) return 0;
    await db.delete(purchasersProductJunction).where(
      (0, import_drizzle_orm7.and)(
        (0, import_drizzle_orm7.inArray)(purchasersProductJunction.product_id, productIds),
        (0, import_drizzle_orm7.ne)(purchasersProductJunction.purchaser_id, purchaserId)
      )
    );
    const existing = await db.select({ product_id: purchasersProductJunction.product_id }).from(purchasersProductJunction).where(
      (0, import_drizzle_orm7.and)(
        (0, import_drizzle_orm7.eq)(purchasersProductJunction.purchaser_id, purchaserId),
        (0, import_drizzle_orm7.inArray)(purchasersProductJunction.product_id, productIds)
      )
    );
    const alreadyLinked = new Set(existing.map((r) => r.product_id));
    const toInsert = productIds.filter((id) => !alreadyLinked.has(id)).map((product_id) => ({
      purchaser_id: purchaserId,
      product_id
    }));
    if (toInsert.length > 0) {
      await db.insert(purchasersProductJunction).values(toInsert);
    }
    return productIds.length;
  },
  async createCompany(companyData) {
    try {
      const processed = normalizeCompanyPayload(companyData);
      await this.assertPurchaserExists(processed.purchaser_id);
      await this.assertAccountantExists(processed.accountant_id);
      const [newCompany] = await db.insert(companies).values(processed).returning();
      const linkedProducts = await this.syncCompanyProductsToPurchaser(
        newCompany.id,
        processed.purchaser_id
      );
      return { company: newCompany, linkedProducts };
    } catch (error) {
      console.error("Error in createCompany service:", error);
      throw error;
    }
  },
  async updateCompany(id, companyData) {
    try {
      const processed = normalizeCompanyPayload(companyData);
      if ("purchaser_id" in processed) {
        await this.assertPurchaserExists(processed.purchaser_id);
      }
      if ("accountant_id" in processed) {
        await this.assertAccountantExists(processed.accountant_id);
      }
      const [updatedCompany] = await db.update(companies).set({ ...processed, updated_at: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm7.eq)(companies.id, id)).returning();
      if (!updatedCompany) return null;
      if (processed.company_name) {
        await db.update(productsInventory).set({ company_name: processed.company_name, updated_at: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm7.eq)(productsInventory.company_id, id));
      }
      let linkedProducts = 0;
      if ("purchaser_id" in processed) {
        linkedProducts = updatedCompany.purchaser_id ? await this.syncCompanyProductsToPurchaser(id, updatedCompany.purchaser_id) : await this.clearCompanyProductPurchaserLinks(id);
      }
      return { company: updatedCompany, linkedProducts };
    } catch (error) {
      console.error("Error in updateCompany service:", error);
      throw error;
    }
  },
  async deleteCompany(id) {
    try {
      const [linkedProduct] = await db.select({ id: productsInventory.id }).from(productsInventory).where((0, import_drizzle_orm7.eq)(productsInventory.company_id, id)).limit(1);
      if (linkedProduct) {
        return {
          success: false,
          message: "Cannot delete company while products are linked to it. Reassign or remove those products first."
        };
      }
      const result = await db.delete(companies).where((0, import_drizzle_orm7.eq)(companies.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      return {
        success: deleted,
        message: deleted ? "Company deleted successfully" : "Company not found"
      };
    } catch (error) {
      console.error("Error in deleteCompany service:", error);
      throw error;
    }
  }
};

// src/utils/accountantScope.ts
async function getAccountantScope(user) {
  if (!user || user.role !== "accountant") {
    return { scoped: false, companyIds: null };
  }
  const companyIds = await companiesService.getAccessibleCompanyIdsForAccountant(user.userId);
  if (companyIds.length === 0) {
    return { scoped: false, companyIds: null };
  }
  return { scoped: true, companyIds };
}
function mergeCompanyScopeFilters(filters, scope) {
  if (!scope.scoped) {
    return filters;
  }
  const requested = typeof filters.company_id === "string" && filters.company_id.trim() ? filters.company_id.trim() : null;
  if (requested) {
    if (!scope.companyIds.includes(requested)) {
      return { ...filters, company_id: void 0, company_ids: [] };
    }
    return { ...filters, company_ids: void 0 };
  }
  return { ...filters, company_ids: scope.companyIds };
}

// src/utils/purchaserScope.ts
async function getPurchaserScope(user) {
  if (!user || user.role !== "purchaser") {
    return { scoped: false, companyIds: null, purchaserId: null };
  }
  const [row] = await db.select({ purchaser_id: users.purchaser_id }).from(users).where((0, import_drizzle_orm8.eq)(users.id, user.userId)).limit(1);
  const purchaserId = row?.purchaser_id?.trim() || null;
  if (!purchaserId) {
    return { scoped: true, companyIds: [], purchaserId: "" };
  }
  const companyIds = await companiesService.getAccessibleCompanyIdsForPurchaser(purchaserId);
  return { scoped: true, companyIds, purchaserId };
}
async function getRoleCompanyScope(user) {
  const accountant = await getAccountantScope(user);
  if (accountant.scoped) {
    return { ...accountant, kind: "accountant", purchaserId: null };
  }
  if (user?.role === "purchaser") {
    const purchaser = await getPurchaserScope(user);
    return { ...purchaser, kind: "purchaser" };
  }
  return { scoped: false, companyIds: null, kind: "none", purchaserId: null };
}
function mergePurchaserScopeFilters(filters, scope) {
  const withCompany = mergeCompanyScopeFilters(filters, scope);
  const purchaserId = "purchaserId" in scope && scope.scoped && scope.purchaserId ? scope.purchaserId : null;
  if (purchaserId) {
    return { ...withCompany, purchaser_id: purchaserId };
  }
  return withCompany;
}

// src/controllers/productsController.ts
var productsController = {
  // Get all products
  async getAllProducts(req, res) {
    try {
      const scope = await getRoleCompanyScope(req.user);
      const filters = mergePurchaserScopeFilters(
        {
          ...req.query,
          page: req.query.page ? parseInt(req.query.page) : void 0,
          limit: req.query.limit ? parseInt(req.query.limit) : void 0,
          available_only: String(req.query.available_only) === "true"
        },
        scope
      );
      const result = await productsService.getAllProducts(filters);
      res.json({
        success: true,
        data: result.data,
        count: result.data.length,
        totalCount: result.totalCount
      });
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch products",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get product statistics
  async getProductStats(req, res) {
    try {
      const stats = await productsService.getProductStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error("Error fetching product stats:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch product statistics",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get product by ID
  async getProductById(req, res) {
    try {
      const { id } = req.params;
      const product = await productsService.getProductById(id);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found"
        });
      }
      const scope = await getRoleCompanyScope(req.user);
      if (scope.scoped && product.company_id && !scope.companyIds.includes(product.company_id)) {
        return res.status(404).json({
          success: false,
          message: "Product not found"
        });
      }
      if (scope.scoped && scope.kind === "purchaser" && !product.company_id) {
        return res.status(404).json({
          success: false,
          message: "Product not found"
        });
      }
      res.json({
        success: true,
        data: product
      });
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch product",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Create new product
  async createProduct(req, res) {
    try {
      const scope = await getRoleCompanyScope(req.user);
      const validatedData = insertProductSchema.parse(req.body);
      if (scope.kind === "purchaser" && scope.scoped) {
        const companyId = validatedData.company_id?.trim() || "";
        if (!companyId || !scope.companyIds.includes(companyId)) {
          return res.status(403).json({
            success: false,
            message: "Company is outside purchaser scope"
          });
        }
      }
      const product = await productsService.createProduct(validatedData);
      res.status(201).json({
        success: true,
        message: "Product created successfully",
        data: product
      });
    } catch (error) {
      console.error("Error creating product:", error);
      if (error instanceof import_zod4.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to create product",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Update product
  async updateProduct(req, res) {
    try {
      const { id } = req.params;
      const scope = await getRoleCompanyScope(req.user);
      if (scope.scoped) {
        const existing = await productsService.getProductById(id);
        if (!existing) {
          return res.status(404).json({
            success: false,
            message: "Product not found"
          });
        }
        if (!existing.company_id || !scope.companyIds.includes(existing.company_id)) {
          return res.status(404).json({
            success: false,
            message: "Product not found"
          });
        }
      }
      const validatedData = insertProductSchema.partial().parse(req.body);
      if (scope.kind === "purchaser" && scope.scoped && validatedData.company_id && !scope.companyIds.includes(validatedData.company_id)) {
        return res.status(403).json({
          success: false,
          message: "Company is outside purchaser scope"
        });
      }
      const product = await productsService.updateProduct(id, validatedData);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found"
        });
      }
      res.json({
        success: true,
        message: "Product updated successfully",
        data: product
      });
    } catch (error) {
      console.error("Error updating product:", error);
      if (error instanceof import_zod4.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to update product",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Delete product
  async deleteProduct(req, res) {
    try {
      const { id } = req.params;
      const result = await productsService.deleteProduct(id);
      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.message
        });
      }
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete product",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get product inventory history
  async getProductInventoryHistory(req, res) {
    try {
      const { id } = req.params;
      const history = await productsService.getProductInventoryHistory(id);
      res.json({
        success: true,
        data: history,
        count: history.length
      });
    } catch (error) {
      console.error("Error fetching product inventory history:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch inventory history",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }
};

// src/routes/products.ts
init_schema();
init_auth();
var router2 = (0, import_express2.Router)();
router2.use(authenticateToken);
router2.get("/", productsController.getAllProducts);
router2.get("/stats", productsController.getProductStats);
router2.get("/:id", productsController.getProductById);
router2.get("/:id/inventory-history", productsController.getProductInventoryHistory);
router2.post("/", createValidationMiddleware(insertProductSchema), productsController.createProduct);
router2.put("/:id", createValidationMiddleware(insertProductSchema.partial()), productsController.updateProduct);
router2.delete("/:id", productsController.deleteProduct);
var products_default = router2;

// src/routes/product-nominals.ts
var import_express3 = require("express");

// src/controllers/productNominalsController.ts
init_schema();
init_productNominalsService();
var productNominalsController = {
  async list(req, res) {
    try {
      const data = await productNominalsService.list({
        search: String(req.query.search || "")
      });
      res.json({ success: true, data, count: data.length });
    } catch (error) {
      console.error("Error listing product nominals:", error);
      res.status(500).json({
        success: false,
        message: "Failed to list product nominals",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async getById(req, res) {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ success: false, message: "Invalid id" });
      }
      const row = await productNominalsService.getById(id);
      if (!row) {
        return res.status(404).json({ success: false, message: "Not found" });
      }
      const skus = await productNominalsService.getSkus(id);
      res.json({ success: true, data: { ...row, skus } });
    } catch (error) {
      console.error("Error fetching product nominal:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch product nominal",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async getSkus(req, res) {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ success: false, message: "Invalid id" });
      }
      const data = await productNominalsService.getSkus(id);
      res.json({ success: true, data, count: data.length });
    } catch (error) {
      console.error("Error fetching nominal SKUs:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch SKUs for nominal",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async create(req, res) {
    try {
      const parsed = insertProductNominalSchema.parse(req.body || {});
      const data = await productNominalsService.create(parsed);
      res.status(201).json({ success: true, data });
    } catch (error) {
      const message = error?.message || "Failed to create product nominal";
      const status = message.includes("required") ? 400 : 500;
      res.status(status).json({
        success: false,
        message,
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async update(req, res) {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ success: false, message: "Invalid id" });
      }
      const parsed = insertProductNominalSchema.partial().parse(req.body || {});
      const data = await productNominalsService.update(id, parsed);
      if (!data) {
        return res.status(404).json({ success: false, message: "Not found" });
      }
      res.json({ success: true, data });
    } catch (error) {
      const message = error?.message || "Failed to update product nominal";
      const status = message.includes("required") ? 400 : 500;
      res.status(status).json({
        success: false,
        message,
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async remove(req, res) {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id) || id <= 0) {
        return res.status(400).json({ success: false, message: "Invalid id" });
      }
      const ok = await productNominalsService.remove(id);
      if (!ok) {
        return res.status(404).json({ success: false, message: "Not found" });
      }
      res.json({ success: true, message: "Deleted" });
    } catch (error) {
      console.error("Error deleting product nominal:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete product nominal",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }
};

// src/routes/product-nominals.ts
init_auth();
var router3 = (0, import_express3.Router)();
router3.use(authenticateToken);
router3.get("/", productNominalsController.list);
router3.post("/", productNominalsController.create);
router3.get("/:id/skus", productNominalsController.getSkus);
router3.get("/:id", productNominalsController.getById);
router3.put("/:id", productNominalsController.update);
router3.delete("/:id", productNominalsController.remove);
var product_nominals_default = router3;

// src/routes/account-payables.ts
var import_express4 = require("express");

// src/services/accountPayablesService.ts
init_schema();
init_db();
var import_drizzle_orm10 = require("drizzle-orm");
function parseMoney(value) {
  if (value === null || value === void 0 || value === "") return 0;
  const n = parseFloat(String(value));
  return Number.isFinite(n) ? n : 0;
}
async function adjustApDestinationBalance(params) {
  const dbCtx = params.tx || db;
  const delta = Math.round(params.delta * 100) / 100;
  const arId = params.destination === "site" ? String(params.accountReceivableId || "").trim() || null : null;
  if (params.destination === "site" && !arId) {
    throw new Error("accountReceivableId is required for site destination balance");
  }
  const where = params.destination === "warehouse" ? (0, import_drizzle_orm10.and)(
    (0, import_drizzle_orm10.eq)(accountPayableDestinationBalances.account_payable_id, params.accountPayableId),
    (0, import_drizzle_orm10.eq)(accountPayableDestinationBalances.destination, "warehouse"),
    (0, import_drizzle_orm10.isNull)(accountPayableDestinationBalances.account_receivable_id)
  ) : (0, import_drizzle_orm10.and)(
    (0, import_drizzle_orm10.eq)(accountPayableDestinationBalances.account_payable_id, params.accountPayableId),
    (0, import_drizzle_orm10.eq)(accountPayableDestinationBalances.destination, "site"),
    (0, import_drizzle_orm10.eq)(accountPayableDestinationBalances.account_receivable_id, arId)
  );
  const [existing] = await dbCtx.select().from(accountPayableDestinationBalances).where(where).limit(1);
  if (existing) {
    const next = Math.round((parseMoney(existing.balance) + delta) * 100) / 100;
    const [updated] = await dbCtx.update(accountPayableDestinationBalances).set({
      balance: next.toFixed(2),
      updated_at: import_drizzle_orm10.sql`now()`
    }).where((0, import_drizzle_orm10.eq)(accountPayableDestinationBalances.id, existing.id)).returning();
    return updated;
  }
  const [created] = await dbCtx.insert(accountPayableDestinationBalances).values({
    account_payable_id: params.accountPayableId,
    destination: params.destination,
    account_receivable_id: arId,
    initial_balance: "0.00",
    balance: delta.toFixed(2)
  }).returning();
  return created;
}
async function getApDestinationBalance(params) {
  const arId = params.destination === "site" ? String(params.accountReceivableId || "").trim() || null : null;
  const where = params.destination === "warehouse" ? (0, import_drizzle_orm10.and)(
    (0, import_drizzle_orm10.eq)(accountPayableDestinationBalances.account_payable_id, params.accountPayableId),
    (0, import_drizzle_orm10.eq)(accountPayableDestinationBalances.destination, "warehouse"),
    (0, import_drizzle_orm10.isNull)(accountPayableDestinationBalances.account_receivable_id)
  ) : (0, import_drizzle_orm10.and)(
    (0, import_drizzle_orm10.eq)(accountPayableDestinationBalances.account_payable_id, params.accountPayableId),
    (0, import_drizzle_orm10.eq)(accountPayableDestinationBalances.destination, "site"),
    (0, import_drizzle_orm10.eq)(accountPayableDestinationBalances.account_receivable_id, arId)
  );
  const [row] = await db.select().from(accountPayableDestinationBalances).where(where).limit(1);
  return row || null;
}
var accountPayablesService = {
  // Get all account payables with optional filtering and pagination
  async getAllAccountPayables(filters) {
    try {
      if (filters?.company_ids && filters.company_ids.length === 0) {
        return [];
      }
      let accountPayablesList = await db.select().from(accountPayables).orderBy((0, import_drizzle_orm10.desc)(accountPayables.created_at));
      if (filters?.company_ids && filters.company_ids.length > 0) {
        const viaProducts = await db.selectDistinct({ id: accountPayableProductionJunction.account_payable_id }).from(accountPayableProductionJunction).innerJoin(
          productsInventory,
          (0, import_drizzle_orm10.eq)(accountPayableProductionJunction.product_id, productsInventory.id)
        ).where((0, import_drizzle_orm10.inArray)(productsInventory.company_id, filters.company_ids));
        const viaTx = await db.selectDistinct({ id: transactions.account_payable_id }).from(transactions).where(
          (0, import_drizzle_orm10.and)(
            (0, import_drizzle_orm10.inArray)(transactions.company_id, filters.company_ids),
            import_drizzle_orm10.sql`${transactions.account_payable_id} IS NOT NULL`
          )
        );
        const allowed = new Set(
          [...viaProducts, ...viaTx].map((r) => r.id).filter((id) => Boolean(id))
        );
        accountPayablesList = accountPayablesList.filter((ap) => allowed.has(ap.id));
      }
      if (filters?.search) {
        accountPayablesList = accountPayablesList.filter(
          (accountPayable) => accountPayable.name.toLowerCase().includes(filters.search.toLowerCase()) || accountPayable.number?.toLowerCase().includes(filters.search.toLowerCase()) || accountPayable.address?.toLowerCase().includes(filters.search.toLowerCase()) || accountPayable.city?.toLowerCase().includes(filters.search.toLowerCase())
        );
      }
      if (filters?.city) {
        accountPayablesList = accountPayablesList.filter((accountPayable) => accountPayable.city === filters.city);
      }
      if (filters?.status) {
        accountPayablesList = accountPayablesList.filter((accountPayable) => accountPayable.status === filters.status);
      }
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        const startIndex = offset;
        const endIndex = offset + filters.limit;
        accountPayablesList = accountPayablesList.slice(startIndex, endIndex);
      }
      return accountPayablesList;
    } catch (error) {
      console.error("Error in getAllAccountPayables service:", error);
      throw error;
    }
  },
  // Get account payable statistics
  async getAccountPayableStats() {
    try {
      const [totalResult] = await db.select({ count: (0, import_drizzle_orm10.count)() }).from(accountPayables);
      const statusResult = await db.select({
        status: accountPayables.status,
        count: (0, import_drizzle_orm10.count)()
      }).from(accountPayables).groupBy(accountPayables.status);
      const cityResult = await db.select({
        city: accountPayables.city,
        count: (0, import_drizzle_orm10.count)()
      }).from(accountPayables).groupBy(accountPayables.city);
      return {
        totalAccountPayables: totalResult?.count || 0,
        statusBreakdown: statusResult,
        cityBreakdown: cityResult
      };
    } catch (error) {
      console.error("Error in getAccountPayableStats service:", error);
      throw error;
    }
  },
  // Get account payable by ID
  async getAccountPayableById(id) {
    try {
      const [accountPayable] = await db.select().from(accountPayables).where((0, import_drizzle_orm10.eq)(accountPayables.id, id));
      return accountPayable || null;
    } catch (error) {
      console.error("Error in getAccountPayableById service:", error);
      throw error;
    }
  },
  // Create new account payable
  async createAccountPayable(accountPayableData) {
    try {
      const processedAccountPayable = await insertWithDefaults("account_payables", accountPayableData);
      const [lastAccountPayable] = await db.select({ ap_id: accountPayables.ap_id }).from(accountPayables).orderBy((0, import_drizzle_orm10.desc)(accountPayables.created_at), (0, import_drizzle_orm10.desc)(accountPayables.id)).limit(1);
      let nextNumber = 1;
      if (lastAccountPayable?.ap_id) {
        const match = lastAccountPayable.ap_id.match(/^AP_(\d+)$/);
        if (match) {
          nextNumber = parseInt(match[1], 10) + 1;
        }
      }
      const nextApId = `AP_${nextNumber.toString().padStart(5, "0")}`;
      const initialBalance = accountPayableData.initial_balance;
      const balanceValue = initialBalance !== void 0 && initialBalance !== null && initialBalance !== "" ? initialBalance.toString() : "0.00";
      const [newAccountPayable] = await db.insert(accountPayables).values({
        ...processedAccountPayable,
        ap_id: nextApId,
        balance: balanceValue,
        initial_balance: initialBalance !== void 0 && initialBalance !== null && initialBalance !== "" ? initialBalance.toString() : null
      }).returning();
      return newAccountPayable;
    } catch (error) {
      console.error("Error in createAccountPayable service:", error);
      throw error;
    }
  },
  // Update account payable
  async updateAccountPayable(id, accountPayableData) {
    try {
      const [updatedAccountPayable] = await db.update(accountPayables).set({
        ...accountPayableData,
        updated_at: import_drizzle_orm10.sql`now()`
      }).where((0, import_drizzle_orm10.eq)(accountPayables.id, id)).returning();
      return updatedAccountPayable || null;
    } catch (error) {
      console.error("Error in updateAccountPayable service:", error);
      throw error;
    }
  },
  // Recalculate and update balance for a specific account payable from transactions table
  // Formula: SUM(remaining from purchases + advances) - SUM(paid_amount from payments) - SUM(total_amount from returns) + SUM(paid_amount from receive_able_vendor)
  // Note: receive_able_vendor has DEBIT = -(paid_amount), so we add paid_amount to balance
  async recalculateAccountPayableBalance(accountPayableId) {
    const [result] = await db.select({
      totalRemaining: import_drizzle_orm10.sql`
          COALESCE(
            SUM(CASE 
              WHEN ${transactions.type} IN ('purchase', 'payable_advance', 'dispatch_purchase') 
              THEN COALESCE(${transactions.remaining_payment}, 0) 
              ELSE 0 
            END) - 
            SUM(CASE 
              WHEN ${transactions.type} = 'pay_able' 
              THEN COALESCE(${transactions.paid_amount}, 0) 
              ELSE 0 
            END) -
            SUM(CASE 
              WHEN ${transactions.type} IN ('purchase_return', 'dispatch_purchase_return') 
              THEN COALESCE(${transactions.total_amount}, 0) 
              ELSE 0 
            END) +
            SUM(CASE 
              WHEN ${transactions.type} = 'receive_able_vendor' 
              THEN COALESCE(${transactions.paid_amount}, 0) 
              ELSE 0 
            END),
            0
          )
        `
    }).from(transactions).where((0, import_drizzle_orm10.eq)(transactions.account_payable_id, accountPayableId));
    const balance = parseFloat(result?.totalRemaining?.toString() || "0");
    await db.update(accountPayables).set({
      balance: balance.toFixed(2),
      updated_at: import_drizzle_orm10.sql`now()`
    }).where((0, import_drizzle_orm10.eq)(accountPayables.id, accountPayableId));
  },
  // Delete account payable
  async deleteAccountPayable(id) {
    try {
      const result = await db.delete(accountPayables).where((0, import_drizzle_orm10.eq)(accountPayables.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      return {
        success: deleted,
        message: deleted ? "Account Payable deleted successfully" : "Account Payable not found"
      };
    } catch (error) {
      console.error("Error in deleteAccountPayable service:", error);
      throw error;
    }
  },
  // Get account payables by city
  async getAccountPayablesByCity(city) {
    try {
      const accountPayablesList = await db.select().from(accountPayables).where((0, import_drizzle_orm10.eq)(accountPayables.city, city)).orderBy((0, import_drizzle_orm10.desc)(accountPayables.created_at));
      return accountPayablesList;
    } catch (error) {
      console.error("Error in getAccountPayablesByCity service:", error);
      throw error;
    }
  },
  // Get account payables by status
  async getAccountPayablesByStatus(status) {
    try {
      const accountPayablesList = await db.select().from(accountPayables).where((0, import_drizzle_orm10.eq)(accountPayables.status, status)).orderBy((0, import_drizzle_orm10.desc)(accountPayables.created_at));
      return accountPayablesList;
    } catch (error) {
      console.error("Error in getAccountPayablesByStatus service:", error);
      throw error;
    }
  },
  // Search account payables
  async searchAccountPayables(searchTerm) {
    try {
      const accountPayablesList = await db.select().from(accountPayables).where(
        (0, import_drizzle_orm10.or)(
          (0, import_drizzle_orm10.like)(accountPayables.name, `%${searchTerm}%`),
          (0, import_drizzle_orm10.like)(accountPayables.number, `%${searchTerm}%`),
          (0, import_drizzle_orm10.like)(accountPayables.address, `%${searchTerm}%`),
          (0, import_drizzle_orm10.like)(accountPayables.city, `%${searchTerm}%`)
        )
      ).orderBy((0, import_drizzle_orm10.desc)(accountPayables.created_at));
      return accountPayablesList;
    } catch (error) {
      console.error("Error in searchAccountPayables service:", error);
      throw error;
    }
  },
  /**
   * Payment destination buckets for a vendor (stored balances).
   * Optional companyIds scopes site/warehouse visibility via open purchase txs.
   */
  async getPaymentBuckets(accountPayableId, companyIds) {
    const ap = await this.getAccountPayableById(accountPayableId);
    if (!ap) {
      throw new Error("Account Payable not found");
    }
    const rows = await db.select({
      destination: accountPayableDestinationBalances.destination,
      account_receivable_id: accountPayableDestinationBalances.account_receivable_id,
      balance: accountPayableDestinationBalances.balance,
      ar_name: accountReceivables.name
    }).from(accountPayableDestinationBalances).leftJoin(
      accountReceivables,
      (0, import_drizzle_orm10.eq)(accountPayableDestinationBalances.account_receivable_id, accountReceivables.id)
    ).where((0, import_drizzle_orm10.eq)(accountPayableDestinationBalances.account_payable_id, accountPayableId));
    let allowedArIds = null;
    let allowWarehouse = true;
    if (companyIds && companyIds.length === 0) {
      return {
        total: 0,
        warehouse: { balance: 0 },
        sites: []
      };
    }
    if (companyIds && companyIds.length > 0) {
      const purchaseTypes = [
        "purchase",
        "advance_purchase_inventory",
        "dispatch_purchase"
      ];
      const allPurchases = await db.select({
        account_receivable_id: transactions.account_receivable_id,
        stock_destination: transactions.stock_destination,
        company_id: transactions.company_id
      }).from(transactions).where(
        (0, import_drizzle_orm10.and)(
          (0, import_drizzle_orm10.eq)(transactions.account_payable_id, accountPayableId),
          (0, import_drizzle_orm10.inArray)(transactions.type, [...purchaseTypes])
        )
      );
      if (allPurchases.length === 0) {
        allowedArIds = null;
        allowWarehouse = true;
      } else {
        const scoped = allPurchases.filter(
          (r) => !r.company_id || companyIds.includes(String(r.company_id))
        );
        allowedArIds = new Set(
          scoped.map((r) => r.account_receivable_id).filter((id) => !!id)
        );
        allowWarehouse = scoped.some(
          (r) => !r.stock_destination || r.stock_destination === "warehouse"
        );
      }
    }
    let warehouseBalance = 0;
    const sites = [];
    for (const row of rows) {
      const bal = parseMoney(row.balance);
      if (row.destination === "warehouse") {
        if (allowWarehouse) warehouseBalance = bal;
        continue;
      }
      if (!row.account_receivable_id) continue;
      if (allowedArIds && !allowedArIds.has(row.account_receivable_id)) continue;
      sites.push({
        account_receivable_id: row.account_receivable_id,
        name: row.ar_name || "Unknown site",
        balance: bal
      });
    }
    sites.sort((a, b) => a.name.localeCompare(b.name));
    return {
      total: parseMoney(ap.balance),
      warehouse: { balance: warehouseBalance },
      sites
    };
  }
};

// src/services/accountPayableProductsService.ts
init_schema();
init_db();
var import_drizzle_orm11 = require("drizzle-orm");
var accountPayableProductsService = {
  // Get all account payable-product relationships with account payable and product details
  async getAllAccountPayableProducts(filters) {
    try {
      let query = db.select({
        id: accountPayableProductionJunction.id,
        account_payable_id: accountPayableProductionJunction.account_payable_id,
        product_id: accountPayableProductionJunction.product_id,
        created_at: accountPayableProductionJunction.created_at,
        updated_at: accountPayableProductionJunction.updated_at,
        accountPayable: {
          id: accountPayables.id,
          name: accountPayables.name,
          status: accountPayables.status,
          city: accountPayables.city
        },
        product: {
          id: productsInventory.id,
          name: productsInventory.name,
          brand: productsInventory.brand,
          unit: productsInventory.unit,
          current_price: productsInventory.current_price,
          construction_category: productsInventory.construction_category
        }
      }).from(accountPayableProductionJunction).leftJoin(accountPayables, (0, import_drizzle_orm11.eq)(accountPayableProductionJunction.account_payable_id, accountPayables.id)).leftJoin(productsInventory, (0, import_drizzle_orm11.eq)(accountPayableProductionJunction.product_id, productsInventory.id)).orderBy((0, import_drizzle_orm11.desc)(accountPayableProductionJunction.created_at)).$dynamic();
      if (filters?.accountPayableId) {
        query = query.where((0, import_drizzle_orm11.eq)(accountPayableProductionJunction.account_payable_id, filters.accountPayableId));
      }
      if (filters?.productId) {
        query = query.where((0, import_drizzle_orm11.eq)(accountPayableProductionJunction.product_id, filters.productId));
      }
      const relationships = await query;
      return relationships;
    } catch (error) {
      console.error("Error in getAllAccountPayableProducts service:", error);
      throw error;
    }
  },
  // Get products by account payable ID (optional company filter = vendor ∩ company)
  async getProductsByAccountPayable(accountPayableId, companyId) {
    try {
      const conditions = [
        (0, import_drizzle_orm11.eq)(accountPayableProductionJunction.account_payable_id, accountPayableId)
      ];
      if (companyId) {
        conditions.push((0, import_drizzle_orm11.eq)(productsInventory.company_id, companyId));
      }
      const products = await db.select({
        id: productsInventory.id,
        name: productsInventory.name,
        brand: productsInventory.brand,
        unit: productsInventory.unit,
        current_price: productsInventory.current_price,
        construction_category: productsInventory.construction_category,
        company_id: productsInventory.company_id,
        company_name: productsInventory.company_name,
        nominal_id: productsInventory.nominal_id,
        created_at: productsInventory.created_at,
        updated_at: productsInventory.updated_at,
        junction_id: accountPayableProductionJunction.id,
        junction_created_at: accountPayableProductionJunction.created_at
      }).from(accountPayableProductionJunction).leftJoin(productsInventory, (0, import_drizzle_orm11.eq)(accountPayableProductionJunction.product_id, productsInventory.id)).where((0, import_drizzle_orm11.and)(...conditions)).orderBy((0, import_drizzle_orm11.desc)(accountPayableProductionJunction.created_at));
      return products;
    } catch (error) {
      console.error("Error in getProductsByAccountPayable service:", error);
      throw error;
    }
  },
  // Get account payables by product ID
  async getAccountPayablesByProduct(productId) {
    try {
      const accountPayablesList = await db.select({
        id: accountPayables.id,
        name: accountPayables.name,
        number: accountPayables.number,
        address: accountPayables.address,
        city: accountPayables.city,
        status: accountPayables.status,
        created_at: accountPayables.created_at,
        updated_at: accountPayables.updated_at,
        junction_id: accountPayableProductionJunction.id,
        junction_created_at: accountPayableProductionJunction.created_at
      }).from(accountPayableProductionJunction).leftJoin(accountPayables, (0, import_drizzle_orm11.eq)(accountPayableProductionJunction.account_payable_id, accountPayables.id)).where((0, import_drizzle_orm11.eq)(accountPayableProductionJunction.product_id, productId)).orderBy((0, import_drizzle_orm11.desc)(accountPayableProductionJunction.created_at));
      return accountPayablesList;
    } catch (error) {
      console.error("Error in getAccountPayablesByProduct service:", error);
      throw error;
    }
  },
  // Get account payable-product statistics
  async getAccountPayableProductStats() {
    try {
      const [totalRelationships] = await db.select({ count: (0, import_drizzle_orm11.count)() }).from(accountPayableProductionJunction);
      const accountPayableStats = await db.select({
        account_payable_id: accountPayableProductionJunction.account_payable_id,
        account_payable_name: accountPayables.name,
        product_count: (0, import_drizzle_orm11.count)(accountPayableProductionJunction.product_id)
      }).from(accountPayableProductionJunction).leftJoin(accountPayables, (0, import_drizzle_orm11.eq)(accountPayableProductionJunction.account_payable_id, accountPayables.id)).groupBy(accountPayableProductionJunction.account_payable_id, accountPayables.name).orderBy((0, import_drizzle_orm11.desc)((0, import_drizzle_orm11.count)(accountPayableProductionJunction.product_id)));
      const productStats = await db.select({
        product_id: accountPayableProductionJunction.product_id,
        product_name: productsInventory.name,
        account_payable_count: (0, import_drizzle_orm11.count)(accountPayableProductionJunction.account_payable_id)
      }).from(accountPayableProductionJunction).leftJoin(productsInventory, (0, import_drizzle_orm11.eq)(accountPayableProductionJunction.product_id, productsInventory.id)).groupBy(accountPayableProductionJunction.product_id, productsInventory.name).orderBy((0, import_drizzle_orm11.desc)((0, import_drizzle_orm11.count)(accountPayableProductionJunction.account_payable_id)));
      return {
        totalRelationships: totalRelationships?.count || 0,
        accountPayableStats,
        productStats
      };
    } catch (error) {
      console.error("Error in getAccountPayableProductStats service:", error);
      throw error;
    }
  },
  // Create account payable-product relationship
  async createAccountPayableProduct(relationshipData) {
    try {
      const processedRelationship = await insertWithDefaults("account_payable_production_junction", relationshipData);
      const [newRelationship] = await db.insert(accountPayableProductionJunction).values(processedRelationship).returning();
      return newRelationship;
    } catch (error) {
      console.error("Error in createAccountPayableProduct service:", error);
      throw error;
    }
  },
  // Delete account payable-product relationship by ID
  async deleteAccountPayableProduct(id) {
    try {
      const result = await db.delete(accountPayableProductionJunction).where((0, import_drizzle_orm11.eq)(accountPayableProductionJunction.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      return {
        success: deleted,
        message: deleted ? "Account Payable-product relationship deleted successfully" : "Relationship not found"
      };
    } catch (error) {
      console.error("Error in deleteAccountPayableProduct service:", error);
      throw error;
    }
  },
  // Delete account payable-product relationship by account payable and product IDs
  async deleteAccountPayableProductByIds(accountPayableId, productId) {
    try {
      const result = await db.delete(accountPayableProductionJunction).where(
        (0, import_drizzle_orm11.and)(
          (0, import_drizzle_orm11.eq)(accountPayableProductionJunction.account_payable_id, accountPayableId),
          (0, import_drizzle_orm11.eq)(accountPayableProductionJunction.product_id, productId)
        )
      );
      const deleted = (result.rowCount ?? 0) > 0;
      return {
        success: deleted,
        message: deleted ? "Account Payable-product relationship deleted successfully" : "Relationship not found"
      };
    } catch (error) {
      console.error("Error in deleteAccountPayableProductByIds service:", error);
      throw error;
    }
  },
  // Check if account payable-product relationship exists
  async relationshipExists(accountPayableId, productId) {
    try {
      const [relationship] = await db.select({ id: accountPayableProductionJunction.id }).from(accountPayableProductionJunction).where(
        (0, import_drizzle_orm11.and)(
          (0, import_drizzle_orm11.eq)(accountPayableProductionJunction.account_payable_id, accountPayableId),
          (0, import_drizzle_orm11.eq)(accountPayableProductionJunction.product_id, productId)
        )
      );
      return !!relationship;
    } catch (error) {
      console.error("Error in relationshipExists service:", error);
      throw error;
    }
  },
  // Get account payables by multiple product IDs
  async getAccountPayablesByProductIds(productIds) {
    try {
      if (productIds.length === 0) {
        return [];
      }
      const accountPayables2 = await db.selectDistinct({
        id: accountPayables.id,
        ap_id: accountPayables.ap_id,
        name: accountPayables.name,
        number: accountPayables.number,
        address: accountPayables.address,
        city: accountPayables.city,
        status: accountPayables.status,
        balance: accountPayables.balance,
        initial_balance: accountPayables.initial_balance,
        created_at: accountPayables.created_at,
        updated_at: accountPayables.updated_at
      }).from(accountPayableProductionJunction).innerJoin(
        accountPayables,
        (0, import_drizzle_orm11.eq)(
          accountPayableProductionJunction.account_payable_id,
          accountPayables.id
        )
      ).where((0, import_drizzle_orm11.inArray)(accountPayableProductionJunction.product_id, productIds)).orderBy(accountPayables.name);
      return accountPayables2;
    } catch (error) {
      console.error("Error in getAccountPayablesByProductIds service:", error);
      throw error;
    }
  }
};

// src/services/purchaserAccountPayablesService.ts
init_schema();
init_db();
var import_drizzle_orm12 = require("drizzle-orm");
var purchaserAccountPayablesService = {
  // Get all purchaser-account payable relationships with purchaser and account payable details
  async getAllPurchaserAccountPayables(filters) {
    try {
      let query = db.select({
        id: purchaserAccountPayableJunction.id,
        purchaser_id: purchaserAccountPayableJunction.purchaser_id,
        account_payable_id: purchaserAccountPayableJunction.account_payable_id,
        created_at: purchaserAccountPayableJunction.created_at,
        updated_at: purchaserAccountPayableJunction.updated_at,
        purchaser: {
          id: purchasers.id,
          name: purchasers.name,
          status: purchasers.status,
          city: purchasers.city
        },
        accountPayable: {
          id: accountPayables.id,
          name: accountPayables.name,
          status: accountPayables.status,
          city: accountPayables.city
        }
      }).from(purchaserAccountPayableJunction).leftJoin(purchasers, (0, import_drizzle_orm12.eq)(purchaserAccountPayableJunction.purchaser_id, purchasers.id)).leftJoin(accountPayables, (0, import_drizzle_orm12.eq)(purchaserAccountPayableJunction.account_payable_id, accountPayables.id)).orderBy((0, import_drizzle_orm12.desc)(purchaserAccountPayableJunction.created_at)).$dynamic();
      if (filters?.purchaserId) {
        query = query.where((0, import_drizzle_orm12.eq)(purchaserAccountPayableJunction.purchaser_id, filters.purchaserId));
      }
      if (filters?.accountPayableId) {
        query = query.where((0, import_drizzle_orm12.eq)(purchaserAccountPayableJunction.account_payable_id, filters.accountPayableId));
      }
      const relationships = await query;
      return relationships;
    } catch (error) {
      console.error("Error in getAllPurchaserAccountPayables service:", error);
      throw error;
    }
  },
  // Get account payables by purchaser ID
  async getAccountPayablesByPurchaser(purchaserId) {
    try {
      const accountPayables2 = await db.select({
        id: accountPayables.id,
        name: accountPayables.name,
        number: accountPayables.number,
        address: accountPayables.address,
        city: accountPayables.city,
        status: accountPayables.status,
        created_at: accountPayables.created_at,
        updated_at: accountPayables.updated_at,
        junction_id: purchaserAccountPayableJunction.id,
        junction_created_at: purchaserAccountPayableJunction.created_at
      }).from(purchaserAccountPayableJunction).leftJoin(accountPayables, (0, import_drizzle_orm12.eq)(purchaserAccountPayableJunction.account_payable_id, accountPayables.id)).where((0, import_drizzle_orm12.eq)(purchaserAccountPayableJunction.purchaser_id, purchaserId)).orderBy((0, import_drizzle_orm12.desc)(purchaserAccountPayableJunction.created_at));
      return accountPayables2;
    } catch (error) {
      console.error("Error in getAccountPayablesByPurchaser service:", error);
      throw error;
    }
  },
  // Get purchasers by account payable ID
  async getPurchasersByAccountPayable(accountPayableId) {
    try {
      const purchasers3 = await db.select({
        id: purchasers.id,
        name: purchasers.name,
        number: purchasers.number,
        cnic: purchasers.cnic,
        city: purchasers.city,
        status: purchasers.status,
        created_at: purchasers.created_at,
        updated_at: purchasers.updated_at,
        junction_id: purchaserAccountPayableJunction.id,
        junction_created_at: purchaserAccountPayableJunction.created_at
      }).from(purchaserAccountPayableJunction).leftJoin(purchasers, (0, import_drizzle_orm12.eq)(purchaserAccountPayableJunction.purchaser_id, purchasers.id)).where((0, import_drizzle_orm12.eq)(purchaserAccountPayableJunction.account_payable_id, accountPayableId)).orderBy((0, import_drizzle_orm12.desc)(purchaserAccountPayableJunction.created_at));
      return purchasers3;
    } catch (error) {
      console.error("Error in getPurchasersByAccountPayable service:", error);
      throw error;
    }
  },
  // Get purchaser-account payable statistics
  async getPurchaserAccountPayableStats() {
    try {
      const [totalRelationships] = await db.select({ count: (0, import_drizzle_orm12.count)() }).from(purchaserAccountPayableJunction);
      const purchaserStats = await db.select({
        purchaser_id: purchaserAccountPayableJunction.purchaser_id,
        purchaser_name: purchasers.name,
        account_payable_count: (0, import_drizzle_orm12.count)(purchaserAccountPayableJunction.account_payable_id)
      }).from(purchaserAccountPayableJunction).leftJoin(purchasers, (0, import_drizzle_orm12.eq)(purchaserAccountPayableJunction.purchaser_id, purchasers.id)).groupBy(purchaserAccountPayableJunction.purchaser_id, purchasers.name).orderBy((0, import_drizzle_orm12.desc)((0, import_drizzle_orm12.count)(purchaserAccountPayableJunction.account_payable_id)));
      const accountPayableStats = await db.select({
        account_payable_id: purchaserAccountPayableJunction.account_payable_id,
        account_payable_name: accountPayables.name,
        purchaser_count: (0, import_drizzle_orm12.count)(purchaserAccountPayableJunction.purchaser_id)
      }).from(purchaserAccountPayableJunction).leftJoin(accountPayables, (0, import_drizzle_orm12.eq)(purchaserAccountPayableJunction.account_payable_id, accountPayables.id)).groupBy(purchaserAccountPayableJunction.account_payable_id, accountPayables.name).orderBy((0, import_drizzle_orm12.desc)((0, import_drizzle_orm12.count)(purchaserAccountPayableJunction.purchaser_id)));
      return {
        totalRelationships: totalRelationships?.count || 0,
        purchaserStats,
        accountPayableStats
      };
    } catch (error) {
      console.error("Error in getPurchaserAccountPayableStats service:", error);
      throw error;
    }
  },
  // Create purchaser-account payable relationship
  async createPurchaserAccountPayable(relationshipData) {
    try {
      const processedRelationship = await insertWithDefaults("purchaser_account_payable_junction", relationshipData);
      const [newRelationship] = await db.insert(purchaserAccountPayableJunction).values(processedRelationship).returning();
      return newRelationship;
    } catch (error) {
      console.error("Error in createPurchaserAccountPayable service:", error);
      throw error;
    }
  },
  // Delete purchaser-account payable relationship by ID
  async deletePurchaserAccountPayable(id) {
    try {
      const result = await db.delete(purchaserAccountPayableJunction).where((0, import_drizzle_orm12.eq)(purchaserAccountPayableJunction.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      return {
        success: deleted,
        message: deleted ? "Purchaser-account payable relationship deleted successfully" : "Relationship not found"
      };
    } catch (error) {
      console.error("Error in deletePurchaserAccountPayable service:", error);
      throw error;
    }
  },
  // Delete purchaser-account payable relationship by purchaser and account payable IDs
  async deletePurchaserAccountPayableByIds(purchaserId, accountPayableId) {
    try {
      const result = await db.delete(purchaserAccountPayableJunction).where(
        (0, import_drizzle_orm12.and)(
          (0, import_drizzle_orm12.eq)(purchaserAccountPayableJunction.purchaser_id, purchaserId),
          (0, import_drizzle_orm12.eq)(purchaserAccountPayableJunction.account_payable_id, accountPayableId)
        )
      );
      const deleted = (result.rowCount ?? 0) > 0;
      return {
        success: deleted,
        message: deleted ? "Purchaser-account payable relationship deleted successfully" : "Relationship not found"
      };
    } catch (error) {
      console.error("Error in deletePurchaserAccountPayableByIds service:", error);
      throw error;
    }
  },
  // Check if purchaser-account payable relationship exists
  async relationshipExists(purchaserId, accountPayableId) {
    try {
      const [relationship] = await db.select({ id: purchaserAccountPayableJunction.id }).from(purchaserAccountPayableJunction).where(
        (0, import_drizzle_orm12.and)(
          (0, import_drizzle_orm12.eq)(purchaserAccountPayableJunction.purchaser_id, purchaserId),
          (0, import_drizzle_orm12.eq)(purchaserAccountPayableJunction.account_payable_id, accountPayableId)
        )
      );
      return !!relationship;
    } catch (error) {
      console.error("Error in relationshipExists service:", error);
      throw error;
    }
  }
};

// src/controllers/accountPayablesController.ts
init_schema();
var import_zod5 = require("zod");
var accountPayablesController = {
  // Get all accountPayables
  async getAllAccountPayables(req, res) {
    try {
      const scope = await getAccountantScope(req.user);
      const filters = mergeCompanyScopeFilters({ ...req.query }, scope);
      const accountPayables2 = await accountPayablesService.getAllAccountPayables(filters);
      res.json({
        success: true,
        data: accountPayables2,
        count: accountPayables2.length
      });
    } catch (error) {
      console.error("Error fetching accountPayables:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch accountPayables",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get accountPayable statistics
  async getAccountPayableStats(req, res) {
    try {
      const stats = await accountPayablesService.getAccountPayableStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error("Error fetching accountPayable stats:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch accountPayable statistics",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get accountPayable by ID
  async getAccountPayableById(req, res) {
    try {
      const { id } = req.params;
      const accountPayable = await accountPayablesService.getAccountPayableById(id);
      if (!accountPayable) {
        return res.status(404).json({
          success: false,
          message: "AccountPayable not found"
        });
      }
      res.json({
        success: true,
        data: accountPayable
      });
    } catch (error) {
      console.error("Error fetching accountPayable:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch accountPayable",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  /** Warehouse + AR site payable buckets for Create Payment */
  async getPaymentBuckets(req, res) {
    try {
      const { id } = req.params;
      const scope = await getAccountantScope(req.user);
      const companyIds = scope.scoped ? scope.companyIds : null;
      const data = await accountPayablesService.getPaymentBuckets(id, companyIds);
      res.json({ success: true, data });
    } catch (error) {
      console.error("Error fetching AP payment buckets:", error);
      const message = error instanceof Error ? error.message : "Unknown error";
      const status = message === "Account Payable not found" ? 404 : 500;
      res.status(status).json({
        success: false,
        message: status === 404 ? message : "Failed to fetch payment buckets",
        error: message
      });
    }
  },
  // Create new accountPayable
  async createAccountPayable(req, res) {
    try {
      const validatedData = insertAccountPayableSchema.parse(req.body);
      const accountPayable = await accountPayablesService.createAccountPayable(validatedData);
      res.status(201).json({
        success: true,
        message: "AccountPayable created successfully",
        data: accountPayable
      });
    } catch (error) {
      console.error("Error creating accountPayable:", error);
      if (error instanceof import_zod5.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to create accountPayable",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Update accountPayable
  async updateAccountPayable(req, res) {
    try {
      const { id } = req.params;
      const validatedData = insertAccountPayableSchema.partial().parse(req.body);
      const accountPayable = await accountPayablesService.updateAccountPayable(id, validatedData);
      if (!accountPayable) {
        return res.status(404).json({
          success: false,
          message: "AccountPayable not found"
        });
      }
      res.json({
        success: true,
        message: "AccountPayable updated successfully",
        data: accountPayable
      });
    } catch (error) {
      console.error("Error updating accountPayable:", error);
      if (error instanceof import_zod5.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to update accountPayable",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Delete accountPayable
  async deleteAccountPayable(req, res) {
    try {
      const { id } = req.params;
      const result = await accountPayablesService.deleteAccountPayable(id);
      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.message
        });
      }
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error deleting accountPayable:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete accountPayable",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get products linked to an account payable (optional ?company_id= for vendor ∩ company)
  async getProductsForAccountPayable(req, res) {
    try {
      const { id } = req.params;
      const companyId = typeof req.query.company_id === "string" && req.query.company_id.trim() ? req.query.company_id.trim() : void 0;
      const products = await accountPayableProductsService.getProductsByAccountPayable(
        id,
        companyId
      );
      res.json({
        success: true,
        data: products,
        count: products.length
      });
    } catch (error) {
      console.error("Error fetching products for account payable:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch products for account payable",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get purchasers linked to an account payable
  async getPurchasersForAccountPayable(req, res) {
    try {
      const { id } = req.params;
      const purchasers3 = await purchaserAccountPayablesService.getPurchasersByAccountPayable(id);
      res.json({
        success: true,
        data: purchasers3,
        count: purchasers3.length
      });
    } catch (error) {
      console.error("Error fetching purchasers for account payable:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch purchasers for account payable",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }
};

// src/routes/account-payables.ts
init_schema();
init_auth();
var router4 = (0, import_express4.Router)();
router4.use(authenticateToken);
router4.get("/", accountPayablesController.getAllAccountPayables);
router4.get("/stats", accountPayablesController.getAccountPayableStats);
router4.get("/:id/products", accountPayablesController.getProductsForAccountPayable);
router4.get("/:id/purchasers", accountPayablesController.getPurchasersForAccountPayable);
router4.get("/:id/payment-buckets", accountPayablesController.getPaymentBuckets);
router4.get("/:id", accountPayablesController.getAccountPayableById);
router4.post("/", createValidationMiddleware(insertAccountPayableSchema), accountPayablesController.createAccountPayable);
router4.put("/:id", createValidationMiddleware(insertAccountPayableSchema.partial()), accountPayablesController.updateAccountPayable);
router4.delete("/:id", accountPayablesController.deleteAccountPayable);
var account_payables_default = router4;

// src/routes/batch-inventory.ts
var import_express5 = require("express");

// src/controllers/batchInventoryController.ts
init_batchInventoryService();
var batchInventoryController = {
  // Get all batches with optional filtering
  async getAllBatches(req, res) {
    try {
      const { productId, transactionId, includeExhausted } = req.query;
      const scope = await getRoleCompanyScope(req.user);
      const filters = {
        productId,
        transactionId,
        includeExhausted: includeExhausted === "true",
        company_ids: scope.scoped ? scope.companyIds : void 0,
        purchaser_id: scope.kind === "purchaser" && scope.purchaserId ? scope.purchaserId : void 0
      };
      const batches = await batchInventoryService.getAllBatches(filters);
      res.status(200).json({
        success: true,
        data: batches
      });
    } catch (error) {
      console.error("Error in getAllBatches controller:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch batches",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get batch by ID
  async getBatchById(req, res) {
    try {
      const { id } = req.params;
      const batch = await batchInventoryService.getBatchById(id);
      if (!batch) {
        return res.status(404).json({
          success: false,
          message: "Batch not found"
        });
      }
      res.status(200).json({
        success: true,
        data: batch
      });
    } catch (error) {
      console.error("Error in getBatchById controller:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch batch",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get batches by product ID
  async getBatchesByProduct(req, res) {
    try {
      const { productId } = req.params;
      const { includeExhausted } = req.query;
      const batches = await batchInventoryService.getBatchesByProduct(
        productId,
        includeExhausted === "true"
      );
      res.status(200).json({
        success: true,
        data: batches
      });
    } catch (error) {
      console.error("Error in getBatchesByProduct controller:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch batches for product",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get available batches for a product (quantity > 0)
  async getAvailableBatches(req, res) {
    try {
      const { productId } = req.params;
      const location = req.query.location || "warehouse";
      const accountReceivableId = req.query.account_receivable_id;
      const validLocations = ["warehouse", "at_client", "all"];
      if (!validLocations.includes(location)) {
        return res.status(400).json({
          success: false,
          message: "Invalid location filter. Use warehouse, at_client, or all"
        });
      }
      if (location === "at_client" && !accountReceivableId) {
        return res.status(400).json({
          success: false,
          message: "account_receivable_id is required when location=at_client"
        });
      }
      const batches = await batchInventoryService.getAvailableBatches(productId, {
        location,
        account_receivable_id: accountReceivableId
      });
      res.status(200).json({
        success: true,
        data: batches
      });
    } catch (error) {
      console.error("Error in getAvailableBatches controller:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch available batches",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Calculate product value from batches
  async getProductValue(req, res) {
    try {
      const { productId } = req.params;
      const value = await batchInventoryService.calculateProductValue(productId);
      res.status(200).json({
        success: true,
        data: {
          productId,
          totalValue: value
        }
      });
    } catch (error) {
      console.error("Error in getProductValue controller:", error);
      res.status(500).json({
        success: false,
        message: "Failed to calculate product value",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Sellable qty per product (warehouse + at_client for AR) for Create Sale dropdown
  async getSellableQuantities(req, res) {
    try {
      const accountReceivableId = req.query.account_receivable_id;
      const companyId = req.query.company_id;
      const rows = await batchInventoryService.getSellableQuantities({
        account_receivable_id: accountReceivableId,
        company_id: companyId
      });
      res.status(200).json({
        success: true,
        data: rows
      });
    } catch (error) {
      console.error("Error in getSellableQuantities controller:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch sellable quantities",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }
};

// src/routes/batch-inventory.ts
init_auth();
var router5 = (0, import_express5.Router)();
router5.use(authenticateToken);
router5.get("/", batchInventoryController.getAllBatches);
router5.get("/sellable-quantities", batchInventoryController.getSellableQuantities);
router5.get("/product/:productId/available", batchInventoryController.getAvailableBatches);
router5.get("/product/:productId/value", batchInventoryController.getProductValue);
router5.get("/product/:productId", batchInventoryController.getBatchesByProduct);
router5.get("/:id", batchInventoryController.getBatchById);
var batch_inventory_default = router5;

// src/routes/account-payable-products.ts
var import_express6 = require("express");

// src/controllers/accountPayableProductsController.ts
init_schema();
var import_zod6 = require("zod");
var accountPayableProductsController = {
  // Get all account-payable-product relationships
  async getAllAccountPayableProducts(req, res) {
    try {
      const relationships = await accountPayableProductsService.getAllAccountPayableProducts(req.query);
      res.json({
        success: true,
        data: relationships,
        count: relationships.length
      });
    } catch (error) {
      console.error("Error fetching account-payable-product relationships:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch account-payable-product relationships",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get products by account payable ID (optional ?company_id=)
  async getProductsByAccountPayable(req, res) {
    try {
      const { accountPayableId } = req.params;
      const companyId = typeof req.query.company_id === "string" && req.query.company_id.trim() ? req.query.company_id.trim() : void 0;
      const products = await accountPayableProductsService.getProductsByAccountPayable(
        accountPayableId,
        companyId
      );
      res.json({
        success: true,
        data: products,
        count: products.length
      });
    } catch (error) {
      console.error("Error fetching products for account payable:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch products for account payable",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get accountPayables by product ID
  async getAccountPayablesByProduct(req, res) {
    try {
      const { productId } = req.params;
      const accountPayables2 = await accountPayableProductsService.getAccountPayablesByProduct(productId);
      res.json({
        success: true,
        data: accountPayables2,
        count: accountPayables2.length
      });
    } catch (error) {
      console.error("Error fetching accountPayables for product:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch accountPayables for product",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get account-payable-product statistics
  async getAccountPayableProductStats(req, res) {
    try {
      const stats = await accountPayableProductsService.getAccountPayableProductStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error("Error fetching account-payable-product stats:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch account-payable-product statistics",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Create account-payable-product relationship
  async createAccountPayableProduct(req, res) {
    try {
      const validatedData = insertAccountPayableProductionJunctionSchema.parse(req.body);
      const relationship = await accountPayableProductsService.createAccountPayableProduct(validatedData);
      res.status(201).json({
        success: true,
        message: "Account payable-product relationship created successfully",
        data: relationship
      });
    } catch (error) {
      console.error("Error creating account-payable-product relationship:", error);
      if (error instanceof import_zod6.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to create account-payable-product relationship",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Delete account-payable-product relationship by ID
  async deleteAccountPayableProduct(req, res) {
    try {
      const { id } = req.params;
      const result = await accountPayableProductsService.deleteAccountPayableProduct(id);
      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.message
        });
      }
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error deleting account-payable-product relationship:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete account-payable-product relationship",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Delete account-payable-product relationship by account payable and product IDs
  async deleteAccountPayableProductByIds(req, res) {
    try {
      const { accountPayableId, productId } = req.params;
      const result = await accountPayableProductsService.deleteAccountPayableProductByIds(accountPayableId, productId);
      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.message
        });
      }
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error deleting account-payable-product relationship:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete account-payable-product relationship",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get accountPayables by multiple product IDs
  async getAccountPayablesByProductIds(req, res) {
    try {
      const { productIds } = req.body;
      if (!Array.isArray(productIds)) {
        return res.status(400).json({
          success: false,
          message: "productIds must be an array"
        });
      }
      const accountPayables2 = await accountPayableProductsService.getAccountPayablesByProductIds(productIds);
      res.json({
        success: true,
        data: accountPayables2,
        count: accountPayables2.length
      });
    } catch (error) {
      console.error("Error fetching accountPayables by product IDs:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch accountPayables by product IDs",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }
};

// src/routes/account-payable-products.ts
init_schema();
init_auth();
var router6 = (0, import_express6.Router)();
router6.use(authenticateToken);
router6.get("/", accountPayableProductsController.getAllAccountPayableProducts);
router6.get("/account-payable/:accountPayableId", accountPayableProductsController.getProductsByAccountPayable);
router6.get("/product/:productId", accountPayableProductsController.getAccountPayablesByProduct);
router6.get("/stats", accountPayableProductsController.getAccountPayableProductStats);
router6.post("/", createValidationMiddleware(insertAccountPayableProductionJunctionSchema), accountPayableProductsController.createAccountPayableProduct);
router6.post("/account-payables-by-products", accountPayableProductsController.getAccountPayablesByProductIds);
router6.delete("/:id", accountPayableProductsController.deleteAccountPayableProduct);
router6.delete("/account-payable/:accountPayableId/product/:productId", accountPayableProductsController.deleteAccountPayableProductByIds);
var account_payable_products_default = router6;

// src/routes/account-receivables.ts
var import_express7 = require("express");

// src/services/accountReceivablesService.ts
init_schema();
init_db();
var import_drizzle_orm13 = require("drizzle-orm");
function normalizeAgencyId(data) {
  if (data.agency_id === "") {
    return { ...data, agency_id: null };
  }
  return data;
}
function parseMoney2(value) {
  if (value === null || value === void 0 || value === "") return 0;
  const n = parseFloat(String(value));
  return Number.isFinite(n) ? n : 0;
}
async function adjustArCompanyBalance(params) {
  const dbCtx = params.tx || db;
  const delta = Math.round(params.delta * 100) / 100;
  const [existing] = await dbCtx.select().from(accountReceivableCompanyBalances).where(
    (0, import_drizzle_orm13.and)(
      (0, import_drizzle_orm13.eq)(accountReceivableCompanyBalances.account_receivable_id, params.accountReceivableId),
      (0, import_drizzle_orm13.eq)(accountReceivableCompanyBalances.company_id, params.companyId)
    )
  ).limit(1);
  if (existing) {
    const next = Math.round((parseMoney2(existing.balance) + delta) * 100) / 100;
    const [updated] = await dbCtx.update(accountReceivableCompanyBalances).set({
      balance: next.toFixed(2),
      updated_at: import_drizzle_orm13.sql`now()`
    }).where((0, import_drizzle_orm13.eq)(accountReceivableCompanyBalances.id, existing.id)).returning();
    return updated;
  }
  const [created] = await dbCtx.insert(accountReceivableCompanyBalances).values({
    account_receivable_id: params.accountReceivableId,
    company_id: params.companyId,
    initial_balance: "0.00",
    balance: delta.toFixed(2)
  }).returning();
  return created;
}
async function getArCompanyBalance(accountReceivableId, companyId) {
  const [row] = await db.select().from(accountReceivableCompanyBalances).where(
    (0, import_drizzle_orm13.and)(
      (0, import_drizzle_orm13.eq)(accountReceivableCompanyBalances.account_receivable_id, accountReceivableId),
      (0, import_drizzle_orm13.eq)(accountReceivableCompanyBalances.company_id, companyId)
    )
  ).limit(1);
  return row || null;
}
async function listArCompanyBalances(accountReceivableId) {
  return db.select({
    id: accountReceivableCompanyBalances.id,
    account_receivable_id: accountReceivableCompanyBalances.account_receivable_id,
    company_id: accountReceivableCompanyBalances.company_id,
    company_name: companies.company_name,
    initial_balance: accountReceivableCompanyBalances.initial_balance,
    balance: accountReceivableCompanyBalances.balance,
    created_at: accountReceivableCompanyBalances.created_at,
    updated_at: accountReceivableCompanyBalances.updated_at
  }).from(accountReceivableCompanyBalances).leftJoin(companies, (0, import_drizzle_orm13.eq)(accountReceivableCompanyBalances.company_id, companies.id)).where((0, import_drizzle_orm13.eq)(accountReceivableCompanyBalances.account_receivable_id, accountReceivableId)).orderBy(companies.company_name);
}
var accountReceivablesService = {
  // Get all account receivables with filtering and pagination
  async getAllAccountReceivables(filters) {
    try {
      if (filters?.company_ids && filters.company_ids.length === 0) {
        return [];
      }
      let query = db.select({
        id: accountReceivables.id,
        ar_id: accountReceivables.ar_id,
        name: accountReceivables.name,
        number: accountReceivables.number,
        cnic: accountReceivables.cnic,
        city: accountReceivables.city,
        address: accountReceivables.address,
        status: accountReceivables.status,
        balance: accountReceivables.balance,
        initial_balance: accountReceivables.initial_balance,
        construction_category: accountReceivables.construction_category,
        agency_id: accountReceivables.agency_id,
        agency_name: agencies.agency_name,
        created_at: accountReceivables.created_at,
        updated_at: accountReceivables.updated_at
      }).from(accountReceivables).leftJoin(agencies, (0, import_drizzle_orm13.eq)(accountReceivables.agency_id, agencies.id)).orderBy((0, import_drizzle_orm13.desc)(accountReceivables.created_at)).$dynamic();
      if (filters?.search) {
        query = query.where(
          (0, import_drizzle_orm13.or)(
            (0, import_drizzle_orm13.like)(accountReceivables.name, `%${filters.search}%`),
            (0, import_drizzle_orm13.like)(accountReceivables.number, `%${filters.search}%`),
            (0, import_drizzle_orm13.like)(accountReceivables.cnic, `%${filters.search}%`),
            (0, import_drizzle_orm13.like)(accountReceivables.city, `%${filters.search}%`)
          )
        );
      }
      if (filters?.status) {
        query = query.where((0, import_drizzle_orm13.eq)(accountReceivables.status, filters.status));
      }
      if (filters?.city) {
        query = query.where((0, import_drizzle_orm13.eq)(accountReceivables.city, filters.city));
      }
      if (filters?.construction_category) {
        query = query.where(
          (0, import_drizzle_orm13.eq)(
            accountReceivables.construction_category,
            filters.construction_category
          )
        );
      }
      if (filters?.agency_id) {
        query = query.where((0, import_drizzle_orm13.eq)(accountReceivables.agency_id, filters.agency_id));
      }
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        query = query.limit(filters.limit).offset(offset);
      }
      let accountReceivablesList = await query;
      if (filters?.company_ids && filters.company_ids.length > 0) {
        const viaBalances = await db.selectDistinct({ id: accountReceivableCompanyBalances.account_receivable_id }).from(accountReceivableCompanyBalances).where((0, import_drizzle_orm13.inArray)(accountReceivableCompanyBalances.company_id, filters.company_ids));
        const viaTx = await db.selectDistinct({ id: transactions.account_receivable_id }).from(transactions).where(
          (0, import_drizzle_orm13.and)(
            (0, import_drizzle_orm13.inArray)(transactions.company_id, filters.company_ids),
            import_drizzle_orm13.sql`${transactions.account_receivable_id} IS NOT NULL`
          )
        );
        const allowed = new Set(
          [...viaBalances, ...viaTx].map((r) => r.id).filter((id) => Boolean(id))
        );
        accountReceivablesList = accountReceivablesList.filter((ar) => allowed.has(ar.id));
      }
      return accountReceivablesList;
    } catch (error) {
      console.error("Error in getAllAccountReceivables service:", error);
      throw error;
    }
  },
  // Get account receivable by ID
  async getAccountReceivableById(id) {
    try {
      const [accountReceivable] = await db.select({
        id: accountReceivables.id,
        ar_id: accountReceivables.ar_id,
        name: accountReceivables.name,
        number: accountReceivables.number,
        cnic: accountReceivables.cnic,
        city: accountReceivables.city,
        address: accountReceivables.address,
        status: accountReceivables.status,
        balance: accountReceivables.balance,
        initial_balance: accountReceivables.initial_balance,
        construction_category: accountReceivables.construction_category,
        agency_id: accountReceivables.agency_id,
        agency_name: agencies.agency_name,
        created_at: accountReceivables.created_at,
        updated_at: accountReceivables.updated_at
      }).from(accountReceivables).leftJoin(agencies, (0, import_drizzle_orm13.eq)(accountReceivables.agency_id, agencies.id)).where((0, import_drizzle_orm13.eq)(accountReceivables.id, id));
      return accountReceivable || null;
    } catch (error) {
      console.error("Error in getAccountReceivableById service:", error);
      throw error;
    }
  },
  // Get account receivable statistics
  async getAccountReceivableStats() {
    try {
      const [totalAccountReceivables] = await db.select({ count: (0, import_drizzle_orm13.count)() }).from(accountReceivables);
      const statusBreakdown = await db.select({
        status: accountReceivables.status,
        count: (0, import_drizzle_orm13.count)(accountReceivables.id)
      }).from(accountReceivables).groupBy(accountReceivables.status);
      const cityBreakdown = await db.select({
        city: accountReceivables.city,
        count: (0, import_drizzle_orm13.count)(accountReceivables.id)
      }).from(accountReceivables).where(import_drizzle_orm13.sql`${accountReceivables.city} IS NOT NULL`).groupBy(accountReceivables.city).orderBy((0, import_drizzle_orm13.desc)((0, import_drizzle_orm13.count)(accountReceivables.id)));
      const constructionCategoryBreakdown = await db.select({
        construction_category: accountReceivables.construction_category,
        count: (0, import_drizzle_orm13.count)(accountReceivables.id)
      }).from(accountReceivables).where(import_drizzle_orm13.sql`${accountReceivables.construction_category} IS NOT NULL`).groupBy(accountReceivables.construction_category).orderBy((0, import_drizzle_orm13.desc)((0, import_drizzle_orm13.count)(accountReceivables.id)));
      return {
        totalAccountReceivables: totalAccountReceivables?.count || 0,
        statusBreakdown,
        cityBreakdown,
        constructionCategoryBreakdown
      };
    } catch (error) {
      console.error("Error in getAccountReceivableStats service:", error);
      throw error;
    }
  },
  // Create new account receivable
  async createAccountReceivable(accountReceivableData) {
    try {
      const companyBalancesInput = accountReceivableData.company_balances;
      if (!Array.isArray(companyBalancesInput) || companyBalancesInput.length === 0) {
        throw new Error("At least one company initial balance is required");
      }
      const seen = /* @__PURE__ */ new Set();
      for (const row of companyBalancesInput) {
        const cid = String(row.company_id || "").trim();
        if (!cid) throw new Error("Company is required for each opening balance row");
        if (seen.has(cid)) throw new Error("Duplicate company in opening balances");
        seen.add(cid);
      }
      const companyIds = [...seen];
      const existingCompanies = await db.select({ id: companies.id }).from(companies).where((0, import_drizzle_orm13.inArray)(companies.id, companyIds));
      if (existingCompanies.length !== companyIds.length) {
        throw new Error("One or more companies were not found");
      }
      const sumInitial = companyBalancesInput.reduce(
        (acc, row) => acc + parseMoney2(row.initial_balance),
        0
      );
      const balanceValue = (Math.round(sumInitial * 100) / 100).toFixed(2);
      const {
        company_balances: _cb,
        initial_balance: _ib,
        ...arFields
      } = accountReceivableData;
      const processedAccountReceivable = await insertWithDefaults(
        "account_receivables",
        normalizeAgencyId(arFields)
      );
      delete processedAccountReceivable.company_balances;
      delete processedAccountReceivable.initial_balance;
      const [lastAccountReceivable] = await db.select({ ar_id: accountReceivables.ar_id }).from(accountReceivables).orderBy((0, import_drizzle_orm13.desc)(accountReceivables.created_at), (0, import_drizzle_orm13.desc)(accountReceivables.id)).limit(1);
      let nextNumber = 1;
      if (lastAccountReceivable?.ar_id) {
        const numericPart = lastAccountReceivable.ar_id.replace(/\D/g, "");
        if (numericPart) {
          nextNumber = parseInt(numericPart, 10) + 1;
        }
      }
      const nextArId = nextNumber.toString().padStart(7, "0");
      const newAccountReceivable = await db.transaction(async (tx) => {
        const [created] = await tx.insert(accountReceivables).values({
          ...processedAccountReceivable,
          ar_id: nextArId,
          balance: balanceValue,
          initial_balance: balanceValue
        }).returning();
        await tx.insert(accountReceivableCompanyBalances).values(
          companyBalancesInput.map((row) => {
            const amount = parseMoney2(row.initial_balance).toFixed(2);
            return {
              account_receivable_id: created.id,
              company_id: String(row.company_id).trim(),
              initial_balance: amount,
              balance: amount
            };
          })
        );
        return created;
      });
      return newAccountReceivable;
    } catch (error) {
      console.error("Error in createAccountReceivable service:", error);
      throw error;
    }
  },
  // Update account receivable
  async updateAccountReceivable(id, accountReceivableData) {
    try {
      const {
        company_balances: _cb,
        initial_balance: _ib,
        ...safeFields
      } = accountReceivableData;
      const processedAccountReceivable = await insertWithDefaults(
        "account_receivables",
        normalizeAgencyId(safeFields)
      );
      delete processedAccountReceivable.company_balances;
      delete processedAccountReceivable.initial_balance;
      delete processedAccountReceivable.balance;
      const [updatedAccountReceivable] = await db.update(accountReceivables).set({ ...processedAccountReceivable, updated_at: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm13.eq)(accountReceivables.id, id)).returning();
      return updatedAccountReceivable || null;
    } catch (error) {
      console.error("Error in updateAccountReceivable service:", error);
      throw error;
    }
  },
  // Recalculate and update balance for a specific account receivable from transactions table
  // Formula: SUM(remaining from sales + advances) - SUM(paid_amount from receipts)
  async recalculateAccountReceivableBalance(accountReceivableId) {
    const [result] = await db.select({
      totalRemaining: import_drizzle_orm13.sql`
          COALESCE(
            SUM(CASE 
              WHEN ${transactions.type} IN ('sale', 'receivable_advance', 'dispatch_sale') 
              THEN COALESCE(${transactions.remaining_payment}, 0) 
              ELSE 0 
            END) - 
            SUM(CASE 
              WHEN ${transactions.type} = 'receive_able' 
              THEN COALESCE(${transactions.paid_amount}, 0) 
              ELSE 0 
            END),
            0
          )
        `
    }).from(transactions).where((0, import_drizzle_orm13.eq)(transactions.account_receivable_id, accountReceivableId));
    const balance = parseFloat(result?.totalRemaining?.toString() || "0");
    await db.update(accountReceivables).set({
      balance: balance.toFixed(2),
      updated_at: import_drizzle_orm13.sql`now()`
    }).where((0, import_drizzle_orm13.eq)(accountReceivables.id, accountReceivableId));
  },
  // Delete account receivable
  async deleteAccountReceivable(id) {
    try {
      const result = await db.delete(accountReceivables).where((0, import_drizzle_orm13.eq)(accountReceivables.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      return {
        success: deleted,
        message: deleted ? "Account Receivable deleted successfully" : "Account Receivable not found"
      };
    } catch (error) {
      console.error("Error in deleteAccountReceivable service:", error);
      throw error;
    }
  },
  /**
   * Stock in/out history for this AR (client site), from product junction rows
   * on transactions tagged to the receivable (dispatch purchases, sales, returns).
   */
  async getInventoryHistory(accountReceivableId) {
    try {
      const history = await db.select({
        id: transactionProductJunction.id,
        product_id: transactionProductJunction.product_id,
        product_name: productsInventory.name,
        transaction_id: transactionProductJunction.transaction_id,
        batch_id: transactionProductJunction.batch_id,
        type: transactionProductJunction.type,
        quantity: transactionProductJunction.quantity,
        quantity_before: transactionProductJunction.quantity_before,
        quantity_after: transactionProductJunction.quantity_after,
        unit_price: transactionProductJunction.unit_price,
        per_unit_rate: transactionProductJunction.per_unit_rate,
        total_amount: transactionProductJunction.total_amount,
        notes: transactionProductJunction.notes,
        discount: transactionProductJunction.discount,
        discount_per_unit: transactionProductJunction.discount_per_unit,
        created_at: transactionProductJunction.created_at,
        updated_at: transactionProductJunction.updated_at,
        transaction_type: transactions.type,
        transaction_date: transactions.date,
        freight_amount: transactions.freight_amount,
        freight_paid: transactions.freight_paid,
        stock_destination: transactions.stock_destination
      }).from(transactionProductJunction).innerJoin(
        transactions,
        (0, import_drizzle_orm13.eq)(transactionProductJunction.transaction_id, transactions.id)
      ).leftJoin(
        productsInventory,
        (0, import_drizzle_orm13.eq)(transactionProductJunction.product_id, productsInventory.id)
      ).where((0, import_drizzle_orm13.eq)(transactions.account_receivable_id, accountReceivableId)).orderBy((0, import_drizzle_orm13.desc)(transactionProductJunction.created_at));
      const purchaseTxnIds = [
        ...new Set(
          history.filter((row) => (row.type === "purchase" || row.type === "dispatch_purchase") && row.transaction_id).map((row) => row.transaction_id)
        )
      ];
      const purchaseQtyByTxn = /* @__PURE__ */ new Map();
      if (purchaseTxnIds.length > 0) {
        const qtyRows = await db.select({
          transaction_id: transactionProductJunction.transaction_id,
          total_qty: import_drizzle_orm13.sql`coalesce(sum(abs(${transactionProductJunction.quantity}::numeric)), 0)`
        }).from(transactionProductJunction).where(
          (0, import_drizzle_orm13.and)(
            (0, import_drizzle_orm13.inArray)(transactionProductJunction.transaction_id, purchaseTxnIds),
            (0, import_drizzle_orm13.inArray)(transactionProductJunction.type, ["purchase", "dispatch_purchase"])
          )
        ).groupBy(transactionProductJunction.transaction_id);
        for (const row of qtyRows) {
          if (row.transaction_id) {
            purchaseQtyByTxn.set(row.transaction_id, Number(row.total_qty) || 0);
          }
        }
      }
      const round2 = (n) => Math.round(n * 100) / 100;
      return history.map((row) => {
        const unitPrice = parseFloat(String(row.unit_price ?? row.per_unit_rate ?? 0)) || 0;
        const lineQty = Math.abs(parseFloat(String(row.quantity ?? 0)) || 0);
        const lineTotal = parseFloat(String(row.total_amount ?? 0)) || unitPrice * lineQty;
        const freightAmount = parseFloat(String(row.freight_amount ?? 0)) || 0;
        let freightPerUnit = 0;
        let freightForLine = 0;
        if ((row.type === "purchase" || row.type === "dispatch_purchase") && freightAmount > 0 && row.transaction_id) {
          const txnPurchaseQty = purchaseQtyByTxn.get(row.transaction_id) || 0;
          if (txnPurchaseQty > 0) {
            freightPerUnit = freightAmount / txnPurchaseQty;
            freightForLine = freightPerUnit * lineQty;
          } else if (lineQty > 0) {
            freightPerUnit = freightAmount / lineQty;
            freightForLine = freightAmount;
          }
        }
        return {
          ...row,
          freight_per_unit: round2(freightPerUnit).toFixed(2),
          unit_with_freight: round2(unitPrice + freightPerUnit).toFixed(2),
          freight_for_line: round2(freightForLine).toFixed(2),
          total_with_freight: round2(lineTotal + freightForLine).toFixed(2)
        };
      });
    } catch (error) {
      console.error("Error in getInventoryHistory (AR) service:", error);
      throw error;
    }
  }
};

// src/controllers/accountReceivablesController.ts
init_schema();
var import_zod7 = require("zod");
var accountReceivablesController = {
  // AR masters are global for accountants. Ledgers / P&L / txs stay company-scoped via transactions.company_id.
  async getAllAccountReceivables(req, res) {
    try {
      const accountReceivables2 = await accountReceivablesService.getAllAccountReceivables(
        req.query
      );
      res.json({
        success: true,
        data: accountReceivables2,
        count: accountReceivables2.length
      });
    } catch (error) {
      console.error("Error fetching account receivables:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch account receivables",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get account receivable by ID
  async getAccountReceivableById(req, res) {
    try {
      const { id } = req.params;
      const accountReceivable = await accountReceivablesService.getAccountReceivableById(id);
      if (!accountReceivable) {
        return res.status(404).json({
          success: false,
          message: "Account Receivable not found"
        });
      }
      res.json({
        success: true,
        data: accountReceivable
      });
    } catch (error) {
      console.error("Error fetching account receivable:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch account receivable",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get account receivable statistics
  async getAccountReceivableStats(req, res) {
    try {
      const stats = await accountReceivablesService.getAccountReceivableStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error("Error fetching account receivable stats:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch account receivable statistics",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Create new account receivable
  async createAccountReceivable(req, res) {
    try {
      const validatedData = insertAccountReceivableSchema.parse(req.body);
      const accountReceivable = await accountReceivablesService.createAccountReceivable(validatedData);
      res.status(201).json({
        success: true,
        message: "Account Receivable created successfully",
        data: accountReceivable
      });
    } catch (error) {
      console.error("Error creating account receivable:", error);
      if (error instanceof import_zod7.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      const message = error instanceof Error ? error.message : "Unknown error";
      const isClientError = /company|opening balance|duplicate/i.test(message);
      res.status(isClientError ? 400 : 500).json({
        success: false,
        message: isClientError ? message : "Failed to create account receivable",
        error: message
      });
    }
  },
  // Update account receivable
  async updateAccountReceivable(req, res) {
    try {
      const { id } = req.params;
      const validatedData = insertAccountReceivableSchema.partial().parse(req.body);
      const accountReceivable = await accountReceivablesService.updateAccountReceivable(id, validatedData);
      if (!accountReceivable) {
        return res.status(404).json({
          success: false,
          message: "Account Receivable not found"
        });
      }
      res.json({
        success: true,
        message: "Account Receivable updated successfully",
        data: accountReceivable
      });
    } catch (error) {
      console.error("Error updating account receivable:", error);
      if (error instanceof import_zod7.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to update account receivable",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Delete account receivable
  async deleteAccountReceivable(req, res) {
    try {
      const { id } = req.params;
      const result = await accountReceivablesService.deleteAccountReceivable(id);
      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.message
        });
      }
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error deleting account receivable:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete account receivable",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async getInventoryHistory(req, res) {
    try {
      const { id } = req.params;
      const accountReceivable = await accountReceivablesService.getAccountReceivableById(id);
      if (!accountReceivable) {
        return res.status(404).json({
          success: false,
          message: "Account Receivable not found"
        });
      }
      const history = await accountReceivablesService.getInventoryHistory(id);
      res.json({
        success: true,
        data: history,
        count: history.length
      });
    } catch (error) {
      console.error("Error fetching AR inventory history:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch inventory history",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async getCompanyBalances(req, res) {
    try {
      const { id } = req.params;
      const accountReceivable = await accountReceivablesService.getAccountReceivableById(id);
      if (!accountReceivable) {
        return res.status(404).json({
          success: false,
          message: "Account Receivable not found"
        });
      }
      const scope = await getAccountantScope(req.user);
      const companyId = req.query.company_id;
      if (companyId) {
        if (scope.scoped && !scope.companyIds.includes(companyId)) {
          return res.json({ success: true, data: null });
        }
        const row = await getArCompanyBalance(id, companyId);
        return res.json({
          success: true,
          data: row
        });
      }
      let rows = await listArCompanyBalances(id);
      if (scope.scoped) {
        rows = rows.filter((r) => scope.companyIds.includes(r.company_id));
      }
      res.json({
        success: true,
        data: rows,
        count: rows.length
      });
    } catch (error) {
      console.error("Error fetching AR company balances:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch company balances",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }
};

// src/routes/account-receivables.ts
init_schema();
init_auth();
var router7 = (0, import_express7.Router)();
router7.use(authenticateToken);
router7.get("/", accountReceivablesController.getAllAccountReceivables);
router7.get("/stats", accountReceivablesController.getAccountReceivableStats);
router7.get("/:id/inventory-history", accountReceivablesController.getInventoryHistory);
router7.get("/:id/company-balances", accountReceivablesController.getCompanyBalances);
router7.get("/:id", accountReceivablesController.getAccountReceivableById);
router7.post("/", createValidationMiddleware(insertAccountReceivableSchema), accountReceivablesController.createAccountReceivable);
router7.put("/:id", createValidationMiddleware(insertAccountReceivableSchema.partial()), accountReceivablesController.updateAccountReceivable);
router7.delete("/:id", accountReceivablesController.deleteAccountReceivable);
var account_receivables_default = router7;

// src/routes/purchasers.ts
var import_express8 = require("express");

// src/services/purchasersService.ts
init_schema();
init_db();
var import_drizzle_orm14 = require("drizzle-orm");
var import_crypto = require("crypto");

// src/utils/password.ts
var import_bcryptjs = __toESM(require("bcryptjs"), 1);
var SALT_ROUNDS = 10;
async function hashPassword(password) {
  return import_bcryptjs.default.hash(password, SALT_ROUNDS);
}
async function comparePassword(password, hash) {
  return import_bcryptjs.default.compare(password, hash);
}

// src/services/purchasersService.ts
var purchaserWithCompanySelect = {
  id: purchasers.id,
  name: purchasers.name,
  number: purchasers.number,
  cnic: purchasers.cnic,
  city: purchasers.city,
  status: purchasers.status,
  created_at: purchasers.created_at,
  updated_at: purchasers.updated_at,
  company_id: companies.id,
  company_name: companies.company_name
};
function aggregatePurchaserCompanies(rows) {
  const byId = /* @__PURE__ */ new Map();
  for (const row of rows) {
    const existing = byId.get(row.id);
    if (!existing) {
      const companyIds = row.company_id ? [row.company_id] : [];
      const companyNames = row.company_name ? [row.company_name] : [];
      byId.set(row.id, {
        ...row,
        company_ids: companyIds,
        company_names: companyNames,
        company_id: companyIds[0] ?? null,
        company_name: companyNames.join(", ") || null
      });
      continue;
    }
    if (row.company_id && !existing.company_ids.includes(row.company_id)) {
      existing.company_ids.push(row.company_id);
      if (row.company_name) existing.company_names.push(row.company_name);
      existing.company_name = existing.company_names.join(", ") || null;
    }
  }
  return Array.from(byId.values());
}
var purchasersService = {
  // Get all purchasers with filtering and pagination
  async getAllPurchasers(filters) {
    try {
      let query = db.select(purchaserWithCompanySelect).from(purchasers).leftJoin(companies, (0, import_drizzle_orm14.eq)(companies.purchaser_id, purchasers.id)).orderBy((0, import_drizzle_orm14.desc)(purchasers.created_at)).$dynamic();
      if (filters?.search) {
        query = query.where(
          (0, import_drizzle_orm14.or)(
            (0, import_drizzle_orm14.like)(purchasers.name, `%${filters.search}%`),
            (0, import_drizzle_orm14.like)(purchasers.number, `%${filters.search}%`),
            (0, import_drizzle_orm14.like)(purchasers.cnic, `%${filters.search}%`),
            (0, import_drizzle_orm14.like)(purchasers.city, `%${filters.search}%`)
          )
        );
      }
      if (filters?.status) {
        query = query.where((0, import_drizzle_orm14.eq)(purchasers.status, filters.status));
      }
      if (filters?.city) {
        query = query.where((0, import_drizzle_orm14.eq)(purchasers.city, filters.city));
      }
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        query = query.limit(filters.limit).offset(offset);
      }
      const purchasersList = await query;
      return aggregatePurchaserCompanies(purchasersList);
    } catch (error) {
      console.error("Error in getAllPurchasers service:", error);
      throw error;
    }
  },
  // Get purchaser by ID
  async getPurchaserById(id) {
    try {
      const rows = await db.select(purchaserWithCompanySelect).from(purchasers).leftJoin(companies, (0, import_drizzle_orm14.eq)(companies.purchaser_id, purchasers.id)).where((0, import_drizzle_orm14.eq)(purchasers.id, id));
      const [purchaser] = aggregatePurchaserCompanies(rows);
      return purchaser || null;
    } catch (error) {
      console.error("Error in getPurchaserById service:", error);
      throw error;
    }
  },
  // Get purchaser statistics
  async getPurchaserStats() {
    try {
      const [totalPurchasers] = await db.select({ count: (0, import_drizzle_orm14.count)() }).from(purchasers);
      const statusBreakdown = await db.select({
        status: purchasers.status,
        count: (0, import_drizzle_orm14.count)(purchasers.id)
      }).from(purchasers).groupBy(purchasers.status);
      const cityBreakdown = await db.select({
        city: purchasers.city,
        count: (0, import_drizzle_orm14.count)(purchasers.id)
      }).from(purchasers).where(import_drizzle_orm14.sql`${purchasers.city} IS NOT NULL`).groupBy(purchasers.city).orderBy((0, import_drizzle_orm14.desc)((0, import_drizzle_orm14.count)(purchasers.id)));
      return {
        totalPurchasers: totalPurchasers?.count || 0,
        statusBreakdown,
        cityBreakdown
      };
    } catch (error) {
      console.error("Error in getPurchaserStats service:", error);
      throw error;
    }
  },
  // Create new purchaser; optionally create linked login user (role=purchaser)
  async createPurchaser(purchaserData, options) {
    try {
      const email = (options?.email || "").trim();
      return await db.transaction(async (tx) => {
        const processedPurchaser = await insertWithDefaults("purchasers", purchaserData);
        const [newPurchaser] = await tx.insert(purchasers).values(processedPurchaser).returning();
        if (!email) {
          return { purchaser: newPurchaser, userCreated: false };
        }
        const [existingUser] = await tx.select({ id: users.id }).from(users).where((0, import_drizzle_orm14.eq)(users.email, email)).limit(1);
        if (existingUser) {
          const err = new Error("A user with this email already exists");
          err.statusCode = 409;
          err.code = "EMAIL_EXISTS";
          throw err;
        }
        const tempPassword = (0, import_crypto.randomBytes)(24).toString("base64url");
        const hashedPassword = await hashPassword(tempPassword);
        await tx.insert(users).values({
          name: newPurchaser.name,
          email,
          phone: newPurchaser.number || null,
          password: hashedPassword,
          role: "purchaser",
          status: newPurchaser.status === "inactive" ? "inactive" : "active",
          purchaser_id: newPurchaser.id
        });
        return { purchaser: newPurchaser, userCreated: true };
      });
    } catch (error) {
      console.error("Error in createPurchaser service:", error);
      throw error;
    }
  },
  // Update purchaser
  async updatePurchaser(id, purchaserData) {
    try {
      const processedPurchaser = await insertWithDefaults("purchasers", purchaserData);
      const [updatedPurchaser] = await db.update(purchasers).set({ ...processedPurchaser, updated_at: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm14.eq)(purchasers.id, id)).returning();
      return updatedPurchaser || null;
    } catch (error) {
      console.error("Error in updatePurchaser service:", error);
      throw error;
    }
  },
  // Delete purchaser
  async deletePurchaser(id) {
    try {
      const [existing] = await db.select({ id: purchasers.id, name: purchasers.name }).from(purchasers).where((0, import_drizzle_orm14.eq)(purchasers.id, id)).limit(1);
      if (!existing) {
        return { success: false, message: "Purchaser not found" };
      }
      const [txCount] = await db.select({ n: (0, import_drizzle_orm14.count)() }).from(transactions).where((0, import_drizzle_orm14.eq)(transactions.purchaser_id, id));
      const [batchCount] = await db.select({ n: (0, import_drizzle_orm14.count)() }).from(batchInventory).where((0, import_drizzle_orm14.eq)(batchInventory.purchaser_id, id));
      const txs = Number(txCount?.n ?? 0);
      const batches = Number(batchCount?.n ?? 0);
      if (txs > 0 || batches > 0) {
        const bits = [
          txs > 0 ? `${txs} transaction(s)` : null,
          batches > 0 ? `${batches} batch(es)` : null
        ].filter(Boolean);
        const err = new Error(
          `Cannot delete "${existing.name}" \u2014 linked to ${bits.join(" and ")}. Unlink or keep as inactive instead.`
        );
        err.statusCode = 409;
        throw err;
      }
      await db.delete(purchasersProductJunction).where((0, import_drizzle_orm14.eq)(purchasersProductJunction.purchaser_id, id));
      await db.delete(purchaserAccountPayableJunction).where((0, import_drizzle_orm14.eq)(purchaserAccountPayableJunction.purchaser_id, id));
      const linkedUsers = await db.select({ id: users.id }).from(users).where((0, import_drizzle_orm14.eq)(users.purchaser_id, id));
      if (linkedUsers.length > 0) {
        await db.delete(users).where((0, import_drizzle_orm14.eq)(users.purchaser_id, id));
      }
      const result = await db.delete(purchasers).where((0, import_drizzle_orm14.eq)(purchasers.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      const removedLogins = linkedUsers.length;
      return {
        success: deleted,
        message: deleted ? removedLogins > 0 ? "Purchaser and linked login user deleted successfully" : "Purchaser deleted successfully" : "Purchaser not found"
      };
    } catch (error) {
      console.error("Error in deletePurchaser service:", error);
      throw error;
    }
  }
};

// src/controllers/purchasersController.ts
init_schema();
var import_zod8 = require("zod");
var purchasersController = {
  // Get all purchasers
  async getAllPurchasers(req, res) {
    try {
      const purchasers3 = await purchasersService.getAllPurchasers(req.query);
      res.json({
        success: true,
        data: purchasers3,
        count: purchasers3.length
      });
    } catch (error) {
      console.error("Error fetching purchasers:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch purchasers",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get purchaser by ID
  async getPurchaserById(req, res) {
    try {
      const { id } = req.params;
      const purchaser = await purchasersService.getPurchaserById(id);
      if (!purchaser) {
        return res.status(404).json({
          success: false,
          message: "Purchaser not found"
        });
      }
      res.json({
        success: true,
        data: purchaser
      });
    } catch (error) {
      console.error("Error fetching purchaser:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch purchaser",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get purchaser statistics
  async getPurchaserStats(req, res) {
    try {
      const stats = await purchasersService.getPurchaserStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error("Error fetching purchaser stats:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch purchaser statistics",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Create new purchaser (optional email → linked purchaser-role user)
  async createPurchaser(req, res) {
    try {
      const validatedData = createPurchaserWithUserSchema.parse(req.body);
      const { email, ...purchaserFields } = validatedData;
      const result = await purchasersService.createPurchaser(purchaserFields, { email });
      res.status(201).json({
        success: true,
        message: result.userCreated ? "Purchaser created. Login user created \u2014 set password in User Management." : "Purchaser created successfully",
        data: result.purchaser,
        userCreated: result.userCreated
      });
    } catch (error) {
      console.error("Error creating purchaser:", error);
      if (error instanceof import_zod8.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      const statusCode = typeof error === "object" && error && "statusCode" in error ? Number(error.statusCode) || 500 : 500;
      if (statusCode === 409) {
        return res.status(409).json({
          success: false,
          message: error instanceof Error ? error.message : "Conflict"
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to create purchaser",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Update purchaser
  async updatePurchaser(req, res) {
    try {
      const { id } = req.params;
      const validatedData = insertPurchaserSchema.partial().parse(req.body);
      const purchaser = await purchasersService.updatePurchaser(id, validatedData);
      if (!purchaser) {
        return res.status(404).json({
          success: false,
          message: "Purchaser not found"
        });
      }
      res.json({
        success: true,
        message: "Purchaser updated successfully",
        data: purchaser
      });
    } catch (error) {
      console.error("Error updating purchaser:", error);
      if (error instanceof import_zod8.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to update purchaser",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Delete purchaser
  async deletePurchaser(req, res) {
    try {
      const { id } = req.params;
      const result = await purchasersService.deletePurchaser(id);
      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.message
        });
      }
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error deleting purchaser:", error);
      const statusCode = error && typeof error === "object" && "statusCode" in error ? Number(error.statusCode) || 500 : 500;
      const detail = error instanceof Error ? error.message : "Unknown error";
      res.status(statusCode).json({
        success: false,
        message: statusCode === 409 ? detail : "Failed to delete purchaser",
        error: detail
      });
    }
  }
};

// src/routes/purchasers.ts
init_schema();
init_auth();
var router8 = (0, import_express8.Router)();
router8.use(authenticateToken);
router8.get("/", purchasersController.getAllPurchasers);
router8.get("/stats", purchasersController.getPurchaserStats);
router8.get("/:id", purchasersController.getPurchaserById);
router8.post("/", createValidationMiddleware(insertPurchaserSchema), purchasersController.createPurchaser);
router8.put("/:id", createValidationMiddleware(insertPurchaserSchema.partial()), purchasersController.updatePurchaser);
router8.delete("/:id", purchasersController.deletePurchaser);
var purchasers_default = router8;

// src/routes/purchaser-products.ts
var import_express9 = require("express");

// src/services/purchaserProductsService.ts
init_schema();
init_db();
var import_drizzle_orm15 = require("drizzle-orm");
var purchaserProductsService = {
  // Get all purchaser-product relationships with purchaser and product details
  async getAllPurchaserProducts(filters) {
    try {
      let query = db.select({
        id: purchasersProductJunction.id,
        purchaser_id: purchasersProductJunction.purchaser_id,
        product_id: purchasersProductJunction.product_id,
        created_at: purchasersProductJunction.created_at,
        updated_at: purchasersProductJunction.updated_at,
        purchaser: {
          id: purchasers.id,
          name: purchasers.name,
          status: purchasers.status,
          city: purchasers.city
        },
        product: {
          id: productsInventory.id,
          name: productsInventory.name,
          brand: productsInventory.brand,
          unit: productsInventory.unit,
          current_price: productsInventory.current_price,
          construction_category: productsInventory.construction_category
        }
      }).from(purchasersProductJunction).leftJoin(purchasers, (0, import_drizzle_orm15.eq)(purchasersProductJunction.purchaser_id, purchasers.id)).leftJoin(productsInventory, (0, import_drizzle_orm15.eq)(purchasersProductJunction.product_id, productsInventory.id)).orderBy((0, import_drizzle_orm15.desc)(purchasersProductJunction.created_at)).$dynamic();
      if (filters?.purchaserId) {
        query = query.where((0, import_drizzle_orm15.eq)(purchasersProductJunction.purchaser_id, filters.purchaserId));
      }
      if (filters?.productId) {
        query = query.where((0, import_drizzle_orm15.eq)(purchasersProductJunction.product_id, filters.productId));
      }
      const relationships = await query;
      return relationships;
    } catch (error) {
      console.error("Error in getAllPurchaserProducts service:", error);
      throw error;
    }
  },
  // Get products by purchaser ID
  async getProductsByPurchaser(purchaserId) {
    try {
      const products = await db.select({
        id: productsInventory.id,
        name: productsInventory.name,
        brand: productsInventory.brand,
        unit: productsInventory.unit,
        current_price: productsInventory.current_price,
        construction_category: productsInventory.construction_category,
        created_at: productsInventory.created_at,
        updated_at: productsInventory.updated_at,
        junction_id: purchasersProductJunction.id,
        junction_created_at: purchasersProductJunction.created_at
      }).from(purchasersProductJunction).leftJoin(productsInventory, (0, import_drizzle_orm15.eq)(purchasersProductJunction.product_id, productsInventory.id)).where((0, import_drizzle_orm15.eq)(purchasersProductJunction.purchaser_id, purchaserId)).orderBy((0, import_drizzle_orm15.desc)(purchasersProductJunction.created_at));
      return products;
    } catch (error) {
      console.error("Error in getProductsByPurchaser service:", error);
      throw error;
    }
  },
  // Get purchasers by product ID
  async getPurchasersByProduct(productId) {
    try {
      const purchasersList = await db.select({
        id: purchasers.id,
        name: purchasers.name,
        number: purchasers.number,
        cnic: purchasers.cnic,
        city: purchasers.city,
        status: purchasers.status,
        created_at: purchasers.created_at,
        updated_at: purchasers.updated_at,
        junction_id: purchasersProductJunction.id,
        junction_created_at: purchasersProductJunction.created_at
      }).from(purchasersProductJunction).leftJoin(purchasers, (0, import_drizzle_orm15.eq)(purchasersProductJunction.purchaser_id, purchasers.id)).where((0, import_drizzle_orm15.eq)(purchasersProductJunction.product_id, productId)).orderBy((0, import_drizzle_orm15.desc)(purchasersProductJunction.created_at));
      return purchasersList;
    } catch (error) {
      console.error("Error in getPurchasersByProduct service:", error);
      throw error;
    }
  },
  // Get purchasers by multiple product IDs (distinct purchasers)
  async getPurchasersByProductIds(productIds) {
    try {
      if (!productIds || productIds.length === 0) {
        return [];
      }
      const purchasersList = await db.select({
        id: purchasers.id,
        name: purchasers.name,
        number: purchasers.number,
        cnic: purchasers.cnic,
        city: purchasers.city,
        status: purchasers.status,
        created_at: purchasers.created_at,
        updated_at: purchasers.updated_at
      }).from(purchasersProductJunction).leftJoin(purchasers, (0, import_drizzle_orm15.eq)(purchasersProductJunction.purchaser_id, purchasers.id)).where((0, import_drizzle_orm15.inArray)(purchasersProductJunction.product_id, productIds)).orderBy(purchasers.name);
      const uniquePurchasers = purchasersList.reduce((acc, purchaser) => {
        if (purchaser.id && !acc.find((p) => p.id === purchaser.id)) {
          acc.push(purchaser);
        }
        return acc;
      }, []);
      return uniquePurchasers;
    } catch (error) {
      console.error("Error in getPurchasersByProductIds service:", error);
      throw error;
    }
  },
  // Get purchaser-product statistics
  async getPurchaserProductStats() {
    try {
      const [totalRelationships] = await db.select({ count: (0, import_drizzle_orm15.count)() }).from(purchasersProductJunction);
      const purchaserStats = await db.select({
        purchaser_id: purchasersProductJunction.purchaser_id,
        purchaser_name: purchasers.name,
        product_count: (0, import_drizzle_orm15.count)(purchasersProductJunction.product_id)
      }).from(purchasersProductJunction).leftJoin(purchasers, (0, import_drizzle_orm15.eq)(purchasersProductJunction.purchaser_id, purchasers.id)).groupBy(purchasersProductJunction.purchaser_id, purchasers.name).orderBy((0, import_drizzle_orm15.desc)((0, import_drizzle_orm15.count)(purchasersProductJunction.product_id)));
      const productStats = await db.select({
        product_id: purchasersProductJunction.product_id,
        product_name: productsInventory.name,
        purchaser_count: (0, import_drizzle_orm15.count)(purchasersProductJunction.purchaser_id)
      }).from(purchasersProductJunction).leftJoin(productsInventory, (0, import_drizzle_orm15.eq)(purchasersProductJunction.product_id, productsInventory.id)).groupBy(purchasersProductJunction.product_id, productsInventory.name).orderBy((0, import_drizzle_orm15.desc)((0, import_drizzle_orm15.count)(purchasersProductJunction.purchaser_id)));
      return {
        totalRelationships: totalRelationships?.count || 0,
        purchaserStats,
        productStats
      };
    } catch (error) {
      console.error("Error in getPurchaserProductStats service:", error);
      throw error;
    }
  },
  // Create purchaser-product relationship
  async createPurchaserProduct(relationshipData) {
    try {
      await db.delete(purchasersProductJunction).where((0, import_drizzle_orm15.eq)(purchasersProductJunction.product_id, relationshipData.product_id));
      const processedRelationship = await insertWithDefaults("purchasers_product_junction", relationshipData);
      const [newRelationship] = await db.insert(purchasersProductJunction).values(processedRelationship).returning();
      return newRelationship;
    } catch (error) {
      console.error("Error in createPurchaserProduct service:", error);
      throw error;
    }
  },
  // Delete purchaser-product relationship by ID
  async deletePurchaserProduct(id) {
    try {
      const result = await db.delete(purchasersProductJunction).where((0, import_drizzle_orm15.eq)(purchasersProductJunction.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      return {
        success: deleted,
        message: deleted ? "Purchaser-product relationship deleted successfully" : "Relationship not found"
      };
    } catch (error) {
      console.error("Error in deletePurchaserProduct service:", error);
      throw error;
    }
  },
  // Delete purchaser-product relationship by purchaser and product IDs
  async deletePurchaserProductByIds(purchaserId, productId) {
    try {
      const result = await db.delete(purchasersProductJunction).where(
        (0, import_drizzle_orm15.and)(
          (0, import_drizzle_orm15.eq)(purchasersProductJunction.purchaser_id, purchaserId),
          (0, import_drizzle_orm15.eq)(purchasersProductJunction.product_id, productId)
        )
      );
      const deleted = (result.rowCount ?? 0) > 0;
      return {
        success: deleted,
        message: deleted ? "Purchaser-product relationship deleted successfully" : "Relationship not found"
      };
    } catch (error) {
      console.error("Error in deletePurchaserProductByIds service:", error);
      throw error;
    }
  },
  // Check if purchaser-product relationship exists
  async relationshipExists(purchaserId, productId) {
    try {
      const [relationship] = await db.select({ id: purchasersProductJunction.id }).from(purchasersProductJunction).where(
        (0, import_drizzle_orm15.and)(
          (0, import_drizzle_orm15.eq)(purchasersProductJunction.purchaser_id, purchaserId),
          (0, import_drizzle_orm15.eq)(purchasersProductJunction.product_id, productId)
        )
      );
      return !!relationship;
    } catch (error) {
      console.error("Error in relationshipExists service:", error);
      throw error;
    }
  }
};

// src/controllers/purchaserProductsController.ts
init_schema();
var import_zod9 = require("zod");
var purchaserProductsController = {
  // Get all purchaser-product relationships
  async getAllPurchaserProducts(req, res) {
    try {
      const scope = await getRoleCompanyScope(req.user);
      const filters = { ...req.query };
      if (scope.kind === "purchaser" && scope.scoped) {
        if (!scope.purchaserId) {
          return res.json({ success: true, data: [], count: 0 });
        }
        filters.purchaserId = scope.purchaserId;
      }
      const relationships = await purchaserProductsService.getAllPurchaserProducts(filters);
      res.json({
        success: true,
        data: relationships,
        count: relationships.length
      });
    } catch (error) {
      console.error("Error fetching purchaser-product relationships:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch purchaser-product relationships",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get products by purchaser ID
  async getProductsByPurchaser(req, res) {
    try {
      let { purchaserId } = req.params;
      const scope = await getRoleCompanyScope(req.user);
      if (scope.kind === "purchaser" && scope.scoped) {
        if (!scope.purchaserId) {
          return res.json({ success: true, data: [], count: 0 });
        }
        if (purchaserId !== scope.purchaserId) {
          return res.status(403).json({
            success: false,
            message: "Cannot access another purchaser products"
          });
        }
        purchaserId = scope.purchaserId;
      }
      const products = await purchaserProductsService.getProductsByPurchaser(purchaserId);
      res.json({
        success: true,
        data: products,
        count: products.length
      });
    } catch (error) {
      console.error("Error fetching products for purchaser:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch products for purchaser",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get purchasers by product ID
  async getPurchasersByProduct(req, res) {
    try {
      const { productId } = req.params;
      const purchasers3 = await purchaserProductsService.getPurchasersByProduct(productId);
      res.json({
        success: true,
        data: purchasers3,
        count: purchasers3.length
      });
    } catch (error) {
      console.error("Error fetching purchasers for product:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch purchasers for product",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get purchasers by multiple product IDs
  async getPurchasersByProductIds(req, res) {
    try {
      const { productIds } = req.body;
      if (!Array.isArray(productIds) || productIds.length === 0) {
        return res.json({
          success: true,
          data: [],
          count: 0
        });
      }
      const purchasers3 = await purchaserProductsService.getPurchasersByProductIds(productIds);
      res.json({
        success: true,
        data: purchasers3,
        count: purchasers3.length
      });
    } catch (error) {
      console.error("Error fetching purchasers for products:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch purchasers for products",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get purchaser-product statistics
  async getPurchaserProductStats(req, res) {
    try {
      const stats = await purchaserProductsService.getPurchaserProductStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error("Error fetching purchaser-product stats:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch purchaser-product statistics",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Create purchaser-product relationship
  async createPurchaserProduct(req, res) {
    try {
      const scope = await getRoleCompanyScope(req.user);
      let body = { ...req.body };
      if (scope.kind === "purchaser" && scope.scoped) {
        if (!scope.purchaserId || scope.companyIds.length === 0) {
          return res.status(403).json({
            success: false,
            message: "No companies assigned to this purchaser"
          });
        }
        body.purchaser_id = scope.purchaserId;
        const product = await productsService.getProductById(String(body.product_id || ""));
        if (!product?.company_id || !scope.companyIds.includes(product.company_id)) {
          return res.status(403).json({
            success: false,
            message: "Product is outside purchaser scope"
          });
        }
      }
      const validatedData = insertPurchasersProductJunctionSchema.parse(body);
      const relationship = await purchaserProductsService.createPurchaserProduct(validatedData);
      res.status(201).json({
        success: true,
        message: "Purchaser-product relationship created successfully",
        data: relationship
      });
    } catch (error) {
      console.error("Error creating purchaser-product relationship:", error);
      if (error instanceof import_zod9.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to create purchaser-product relationship",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Delete purchaser-product relationship by ID
  async deletePurchaserProduct(req, res) {
    try {
      const { id } = req.params;
      const result = await purchaserProductsService.deletePurchaserProduct(id);
      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.message
        });
      }
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error deleting purchaser-product relationship:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete purchaser-product relationship",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Delete purchaser-product relationship by purchaser and product IDs
  async deletePurchaserProductByIds(req, res) {
    try {
      const { purchaserId, productId } = req.params;
      const result = await purchaserProductsService.deletePurchaserProductByIds(purchaserId, productId);
      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.message
        });
      }
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error deleting purchaser-product relationship:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete purchaser-product relationship",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }
};

// src/routes/purchaser-products.ts
init_schema();
init_auth();
var router9 = (0, import_express9.Router)();
router9.use(authenticateToken);
router9.get("/", purchaserProductsController.getAllPurchaserProducts);
router9.get("/purchaser/:purchaserId", purchaserProductsController.getProductsByPurchaser);
router9.get("/product/:productId", purchaserProductsController.getPurchasersByProduct);
router9.post("/purchasers-by-products", purchaserProductsController.getPurchasersByProductIds);
router9.get("/stats", purchaserProductsController.getPurchaserProductStats);
router9.post("/", createValidationMiddleware(insertPurchasersProductJunctionSchema), purchaserProductsController.createPurchaserProduct);
router9.delete("/:id", purchaserProductsController.deletePurchaserProduct);
router9.delete("/purchaser/:purchaserId/product/:productId", purchaserProductsController.deletePurchaserProductByIds);
var purchaser_products_default = router9;

// src/routes/purchaser-account-payables.ts
var import_express10 = require("express");

// src/controllers/purchaserAccountPayablesController.ts
init_schema();
var import_zod10 = require("zod");
var purchaserAccountPayablesController = {
  // Get all purchaser-account-payable relationships
  async getAllPurchaserAccountPayables(req, res) {
    try {
      const relationships = await purchaserAccountPayablesService.getAllPurchaserAccountPayables(req.query);
      res.json({
        success: true,
        data: relationships,
        count: relationships.length
      });
    } catch (error) {
      console.error("Error fetching purchaser-account-payable relationships:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch purchaser-account-payable relationships",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get accountPayables by purchaser ID
  async getAccountPayablesByPurchaser(req, res) {
    try {
      const { purchaserId } = req.params;
      const accountPayables2 = await purchaserAccountPayablesService.getAccountPayablesByPurchaser(purchaserId);
      res.json({
        success: true,
        data: accountPayables2,
        count: accountPayables2.length
      });
    } catch (error) {
      console.error("Error fetching accountPayables for purchaser:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch accountPayables for purchaser",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get purchasers by account payable ID
  async getPurchasersByAccountPayable(req, res) {
    try {
      const { accountPayableId } = req.params;
      const purchasers3 = await purchaserAccountPayablesService.getPurchasersByAccountPayable(accountPayableId);
      res.json({
        success: true,
        data: purchasers3,
        count: purchasers3.length
      });
    } catch (error) {
      console.error("Error fetching purchasers for account payable:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch purchasers for account payable",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get purchaser-account-payable statistics
  async getPurchaserAccountPayableStats(req, res) {
    try {
      const stats = await purchaserAccountPayablesService.getPurchaserAccountPayableStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error("Error fetching purchaser-account-payable stats:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch purchaser-account-payable statistics",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Create purchaser-account-payable relationship
  async createPurchaserAccountPayable(req, res) {
    try {
      const validatedData = insertPurchaserAccountPayableJunctionSchema.parse(req.body);
      const relationship = await purchaserAccountPayablesService.createPurchaserAccountPayable(validatedData);
      res.status(201).json({
        success: true,
        message: "Purchaser-account payable relationship created successfully",
        data: relationship
      });
    } catch (error) {
      console.error("Error creating purchaser-account-payable relationship:", error);
      if (error instanceof import_zod10.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to create purchaser-account-payable relationship",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Delete purchaser-account-payable relationship by ID
  async deletePurchaserAccountPayable(req, res) {
    try {
      const { id } = req.params;
      const result = await purchaserAccountPayablesService.deletePurchaserAccountPayable(id);
      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.message
        });
      }
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error deleting purchaser-account-payable relationship:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete purchaser-account-payable relationship",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Delete purchaser-account-payable relationship by purchaser and account payable IDs
  async deletePurchaserAccountPayableByIds(req, res) {
    try {
      const { purchaserId, accountPayableId } = req.params;
      const result = await purchaserAccountPayablesService.deletePurchaserAccountPayableByIds(purchaserId, accountPayableId);
      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.message
        });
      }
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error deleting purchaser-account-payable relationship:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete purchaser-account-payable relationship",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }
};

// src/routes/purchaser-account-payables.ts
init_schema();
init_auth();
var router10 = (0, import_express10.Router)();
router10.use(authenticateToken);
router10.get("/", purchaserAccountPayablesController.getAllPurchaserAccountPayables);
router10.get("/purchaser/:purchaserId", purchaserAccountPayablesController.getAccountPayablesByPurchaser);
router10.get("/account-payable/:accountPayableId", purchaserAccountPayablesController.getPurchasersByAccountPayable);
router10.get("/stats", purchaserAccountPayablesController.getPurchaserAccountPayableStats);
router10.post("/", createValidationMiddleware(insertPurchaserAccountPayableJunctionSchema), purchaserAccountPayablesController.createPurchaserAccountPayable);
router10.delete("/:id", purchaserAccountPayablesController.deletePurchaserAccountPayable);
router10.delete("/purchaser/:purchaserId/account-payable/:accountPayableId", purchaserAccountPayablesController.deletePurchaserAccountPayableByIds);
var purchaser_account_payables_default = router10;

// src/routes/invoices.ts
var import_express11 = require("express");

// src/services/invoicesService.ts
init_schema();
init_db();
var import_drizzle_orm16 = require("drizzle-orm");
var invoicesService = {
  // Get all invoices with filtering and pagination
  async getAllInvoices(filters) {
    try {
      let query = db.select({
        id: invoices.id,
        account_receivable_id: invoices.account_receivable_id,
        invoice_number: invoices.invoice_number,
        total_amount: invoices.total_amount,
        status: invoices.status,
        created_at: invoices.created_at,
        updated_at: invoices.updated_at,
        accountReceivable: {
          id: accountReceivables.id,
          name: accountReceivables.name,
          number: accountReceivables.number,
          city: accountReceivables.city
        }
      }).from(invoices).leftJoin(accountReceivables, (0, import_drizzle_orm16.eq)(invoices.account_receivable_id, accountReceivables.id)).orderBy((0, import_drizzle_orm16.desc)(invoices.created_at)).$dynamic();
      if (filters?.search) {
        query = query.where(
          (0, import_drizzle_orm16.or)(
            (0, import_drizzle_orm16.like)(invoices.invoice_number, `%${filters.search}%`),
            (0, import_drizzle_orm16.like)(accountReceivables.name, `%${filters.search}%`),
            (0, import_drizzle_orm16.like)(accountReceivables.number, `%${filters.search}%`)
          )
        );
      }
      if (filters?.status) {
        query = query.where(
          (0, import_drizzle_orm16.eq)(invoices.status, filters.status)
        );
      }
      if (filters?.account_receivable_id) {
        query = query.where((0, import_drizzle_orm16.eq)(invoices.account_receivable_id, filters.account_receivable_id));
      }
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        query = query.limit(filters.limit).offset(offset);
      }
      const invoicesList = await query;
      return invoicesList;
    } catch (error) {
      console.error("Error in getAllInvoices service:", error);
      throw error;
    }
  },
  // Get invoice by ID with client and products
  async getInvoiceById(id) {
    try {
      const [invoice] = await db.select({
        id: invoices.id,
        account_receivable_id: invoices.account_receivable_id,
        invoice_number: invoices.invoice_number,
        total_amount: invoices.total_amount,
        status: invoices.status,
        created_at: invoices.created_at,
        updated_at: invoices.updated_at,
        accountReceivable: {
          id: accountReceivables.id,
          name: accountReceivables.name,
          number: accountReceivables.number,
          cnic: accountReceivables.cnic,
          city: accountReceivables.city,
          address: accountReceivables.address,
          status: accountReceivables.status
        }
      }).from(invoices).leftJoin(accountReceivables, (0, import_drizzle_orm16.eq)(invoices.account_receivable_id, accountReceivables.id)).where((0, import_drizzle_orm16.eq)(invoices.id, id));
      if (!invoice) {
        return null;
      }
      const invoiceProducts = await db.select({
        id: invoiceProductJunction.id,
        product_id: invoiceProductJunction.product_id,
        units_of_product: invoiceProductJunction.units_of_product,
        amount_of_product: invoiceProductJunction.amount_of_product,
        created_at: invoiceProductJunction.created_at,
        product: {
          id: productsInventory.id,
          name: productsInventory.name,
          brand: productsInventory.brand,
          unit: productsInventory.unit,
          current_price: productsInventory.current_price,
          construction_category: productsInventory.construction_category
        }
      }).from(invoiceProductJunction).leftJoin(productsInventory, (0, import_drizzle_orm16.eq)(invoiceProductJunction.product_id, productsInventory.id)).where((0, import_drizzle_orm16.eq)(invoiceProductJunction.invoice_id, id)).orderBy((0, import_drizzle_orm16.desc)(invoiceProductJunction.created_at));
      return {
        ...invoice,
        products: invoiceProducts
      };
    } catch (error) {
      console.error("Error in getInvoiceById service:", error);
      throw error;
    }
  },
  // Get invoice statistics
  async getInvoiceStats() {
    try {
      const [totalInvoices] = await db.select({ count: (0, import_drizzle_orm16.count)() }).from(invoices);
      const statusBreakdown = await db.select({
        status: invoices.status,
        count: (0, import_drizzle_orm16.count)(invoices.id)
      }).from(invoices).groupBy(invoices.status);
      const totalAmount = await db.select({
        total: import_drizzle_orm16.sql`COALESCE(SUM(${invoices.total_amount}), 0)`
      }).from(invoices);
      const accountReceivableBreakdown = await db.select({
        account_receivable_id: invoices.account_receivable_id,
        account_receivable_name: accountReceivables.name,
        invoice_count: (0, import_drizzle_orm16.count)(invoices.id),
        total_amount: import_drizzle_orm16.sql`COALESCE(SUM(${invoices.total_amount}), 0)`
      }).from(invoices).leftJoin(accountReceivables, (0, import_drizzle_orm16.eq)(invoices.account_receivable_id, accountReceivables.id)).groupBy(invoices.account_receivable_id, accountReceivables.name).orderBy((0, import_drizzle_orm16.desc)((0, import_drizzle_orm16.count)(invoices.id)));
      return {
        totalInvoices: totalInvoices?.count || 0,
        totalAmount: totalAmount[0]?.total || 0,
        statusBreakdown,
        accountReceivableBreakdown
      };
    } catch (error) {
      console.error("Error in getInvoiceStats service:", error);
      throw error;
    }
  },
  // Create new invoice
  async createInvoice(invoiceData) {
    try {
      const processedInvoice = await insertWithDefaults("invoices", invoiceData);
      const [newInvoice] = await db.insert(invoices).values(processedInvoice).returning();
      return newInvoice;
    } catch (error) {
      console.error("Error in createInvoice service:", error);
      throw error;
    }
  },
  // Update invoice
  async updateInvoice(id, invoiceData) {
    try {
      const processedInvoice = await insertWithDefaults("invoices", invoiceData);
      const [updatedInvoice] = await db.update(invoices).set({ ...processedInvoice, updated_at: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm16.eq)(invoices.id, id)).returning();
      return updatedInvoice || null;
    } catch (error) {
      console.error("Error in updateInvoice service:", error);
      throw error;
    }
  },
  // Delete invoice
  async deleteInvoice(id) {
    try {
      await db.delete(invoiceProductJunction).where((0, import_drizzle_orm16.eq)(invoiceProductJunction.invoice_id, id));
      const result = await db.delete(invoices).where((0, import_drizzle_orm16.eq)(invoices.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      return {
        success: deleted,
        message: deleted ? "Invoice deleted successfully" : "Invoice not found"
      };
    } catch (error) {
      console.error("Error in deleteInvoice service:", error);
      throw error;
    }
  }
};

// src/controllers/invoicesController.ts
init_schema();
var import_zod11 = require("zod");
var invoicesController = {
  // Get all invoices
  async getAllInvoices(req, res) {
    try {
      const invoices2 = await invoicesService.getAllInvoices(req.query);
      res.json({
        success: true,
        data: invoices2,
        count: invoices2.length
      });
    } catch (error) {
      console.error("Error fetching invoices:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch invoices",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get invoice by ID
  async getInvoiceById(req, res) {
    try {
      const { id } = req.params;
      const invoice = await invoicesService.getInvoiceById(id);
      if (!invoice) {
        return res.status(404).json({
          success: false,
          message: "Invoice not found"
        });
      }
      res.json({
        success: true,
        data: invoice
      });
    } catch (error) {
      console.error("Error fetching invoice:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch invoice",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get invoice statistics
  async getInvoiceStats(req, res) {
    try {
      const stats = await invoicesService.getInvoiceStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error("Error fetching invoice stats:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch invoice statistics",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Create new invoice
  async createInvoice(req, res) {
    try {
      const validatedData = insertInvoiceSchema.parse(req.body);
      const invoice = await invoicesService.createInvoice(validatedData);
      res.status(201).json({
        success: true,
        message: "Invoice created successfully",
        data: invoice
      });
    } catch (error) {
      console.error("Error creating invoice:", error);
      if (error instanceof import_zod11.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to create invoice",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Update invoice
  async updateInvoice(req, res) {
    try {
      const { id } = req.params;
      const validatedData = insertInvoiceSchema.partial().parse(req.body);
      const invoice = await invoicesService.updateInvoice(id, validatedData);
      if (!invoice) {
        return res.status(404).json({
          success: false,
          message: "Invoice not found"
        });
      }
      res.json({
        success: true,
        message: "Invoice updated successfully",
        data: invoice
      });
    } catch (error) {
      console.error("Error updating invoice:", error);
      if (error instanceof import_zod11.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to update invoice",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Delete invoice
  async deleteInvoice(req, res) {
    try {
      const { id } = req.params;
      const result = await invoicesService.deleteInvoice(id);
      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.message
        });
      }
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error deleting invoice:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete invoice",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }
};

// src/routes/invoices.ts
init_schema();
init_auth();
var router11 = (0, import_express11.Router)();
router11.use(authenticateToken);
router11.get("/", invoicesController.getAllInvoices);
router11.get("/stats", invoicesController.getInvoiceStats);
router11.get("/:id", invoicesController.getInvoiceById);
router11.post("/", createValidationMiddleware(insertInvoiceSchema), invoicesController.createInvoice);
router11.put("/:id", createValidationMiddleware(insertInvoiceSchema.partial()), invoicesController.updateInvoice);
router11.delete("/:id", invoicesController.deleteInvoice);
var invoices_default = router11;

// src/routes/invoice-products.ts
var import_express12 = require("express");

// src/services/invoiceProductsService.ts
init_schema();
init_db();
var import_drizzle_orm17 = require("drizzle-orm");
var invoiceProductsService = {
  // Get all invoice-product relationships with invoice and product details
  async getAllInvoiceProducts(filters) {
    try {
      let query = db.select({
        id: invoiceProductJunction.id,
        invoice_id: invoiceProductJunction.invoice_id,
        product_id: invoiceProductJunction.product_id,
        units_of_product: invoiceProductJunction.units_of_product,
        amount_of_product: invoiceProductJunction.amount_of_product,
        created_at: invoiceProductJunction.created_at,
        updated_at: invoiceProductJunction.updated_at,
        invoice: {
          id: invoices.id,
          invoice_number: invoices.invoice_number,
          total_amount: invoices.total_amount,
          status: invoices.status,
          accountReceivable: {
            id: accountReceivables.id,
            name: accountReceivables.name
          }
        },
        product: {
          id: productsInventory.id,
          name: productsInventory.name,
          brand: productsInventory.brand,
          unit: productsInventory.unit,
          current_price: productsInventory.current_price,
          construction_category: productsInventory.construction_category
        }
      }).from(invoiceProductJunction).leftJoin(invoices, (0, import_drizzle_orm17.eq)(invoiceProductJunction.invoice_id, invoices.id)).leftJoin(accountReceivables, (0, import_drizzle_orm17.eq)(invoices.account_receivable_id, accountReceivables.id)).leftJoin(productsInventory, (0, import_drizzle_orm17.eq)(invoiceProductJunction.product_id, productsInventory.id)).orderBy((0, import_drizzle_orm17.desc)(invoiceProductJunction.created_at)).$dynamic();
      if (filters?.invoiceId) {
        query = query.where((0, import_drizzle_orm17.eq)(invoiceProductJunction.invoice_id, filters.invoiceId));
      }
      if (filters?.productId) {
        query = query.where((0, import_drizzle_orm17.eq)(invoiceProductJunction.product_id, filters.productId));
      }
      const relationships = await query;
      return relationships;
    } catch (error) {
      console.error("Error in getAllInvoiceProducts service:", error);
      throw error;
    }
  },
  // Get products by invoice ID
  async getProductsByInvoice(invoiceId) {
    try {
      const products = await db.select({
        id: productsInventory.id,
        name: productsInventory.name,
        brand: productsInventory.brand,
        unit: productsInventory.unit,
        current_price: productsInventory.current_price,
        construction_category: productsInventory.construction_category,
        created_at: productsInventory.created_at,
        updated_at: productsInventory.updated_at,
        junction_id: invoiceProductJunction.id,
        units_of_product: invoiceProductJunction.units_of_product,
        amount_of_product: invoiceProductJunction.amount_of_product,
        junction_created_at: invoiceProductJunction.created_at
      }).from(invoiceProductJunction).leftJoin(productsInventory, (0, import_drizzle_orm17.eq)(invoiceProductJunction.product_id, productsInventory.id)).where((0, import_drizzle_orm17.eq)(invoiceProductJunction.invoice_id, invoiceId)).orderBy((0, import_drizzle_orm17.desc)(invoiceProductJunction.created_at));
      return products;
    } catch (error) {
      console.error("Error in getProductsByInvoice service:", error);
      throw error;
    }
  },
  // Get invoice-product statistics
  async getInvoiceProductStats() {
    try {
      const [totalRelationships] = await db.select({ count: (0, import_drizzle_orm17.count)() }).from(invoiceProductJunction);
      const invoiceStats = await db.select({
        invoice_id: invoiceProductJunction.invoice_id,
        invoice_number: invoices.invoice_number,
        product_count: (0, import_drizzle_orm17.count)(invoiceProductJunction.product_id),
        total_amount: import_drizzle_orm17.sql`COALESCE(SUM(${invoiceProductJunction.amount_of_product}), 0)`
      }).from(invoiceProductJunction).leftJoin(invoices, (0, import_drizzle_orm17.eq)(invoiceProductJunction.invoice_id, invoices.id)).groupBy(invoiceProductJunction.invoice_id, invoices.invoice_number).orderBy((0, import_drizzle_orm17.desc)((0, import_drizzle_orm17.count)(invoiceProductJunction.product_id)));
      const productStats = await db.select({
        product_id: invoiceProductJunction.product_id,
        product_name: productsInventory.name,
        invoice_count: (0, import_drizzle_orm17.count)(invoiceProductJunction.invoice_id),
        total_units: import_drizzle_orm17.sql`COALESCE(SUM(${invoiceProductJunction.units_of_product}), 0)`,
        total_amount: import_drizzle_orm17.sql`COALESCE(SUM(${invoiceProductJunction.amount_of_product}), 0)`
      }).from(invoiceProductJunction).leftJoin(productsInventory, (0, import_drizzle_orm17.eq)(invoiceProductJunction.product_id, productsInventory.id)).groupBy(invoiceProductJunction.product_id, productsInventory.name).orderBy((0, import_drizzle_orm17.desc)((0, import_drizzle_orm17.count)(invoiceProductJunction.invoice_id)));
      return {
        totalRelationships: totalRelationships?.count || 0,
        invoiceStats,
        productStats
      };
    } catch (error) {
      console.error("Error in getInvoiceProductStats service:", error);
      throw error;
    }
  },
  // Create invoice-product relationship
  async createInvoiceProduct(relationshipData) {
    try {
      const processedRelationship = await insertWithDefaults("invoice_product_junction", relationshipData);
      const [newRelationship] = await db.insert(invoiceProductJunction).values(processedRelationship).returning();
      return newRelationship;
    } catch (error) {
      console.error("Error in createInvoiceProduct service:", error);
      throw error;
    }
  },
  // Update invoice-product relationship
  async updateInvoiceProduct(id, relationshipData) {
    try {
      const processedRelationship = await insertWithDefaults("invoice_product_junction", relationshipData);
      const [updatedRelationship] = await db.update(invoiceProductJunction).set({ ...processedRelationship, updated_at: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm17.eq)(invoiceProductJunction.id, id)).returning();
      return updatedRelationship || null;
    } catch (error) {
      console.error("Error in updateInvoiceProduct service:", error);
      throw error;
    }
  },
  // Delete invoice-product relationship by ID
  async deleteInvoiceProduct(id) {
    try {
      const result = await db.delete(invoiceProductJunction).where((0, import_drizzle_orm17.eq)(invoiceProductJunction.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      return {
        success: deleted,
        message: deleted ? "Invoice product relationship deleted successfully" : "Relationship not found"
      };
    } catch (error) {
      console.error("Error in deleteInvoiceProduct service:", error);
      throw error;
    }
  },
  // Delete invoice-product relationship by invoice and product IDs
  async deleteInvoiceProductByIds(invoiceId, productId) {
    try {
      const result = await db.delete(invoiceProductJunction).where(
        (0, import_drizzle_orm17.and)(
          (0, import_drizzle_orm17.eq)(invoiceProductJunction.invoice_id, invoiceId),
          (0, import_drizzle_orm17.eq)(invoiceProductJunction.product_id, productId)
        )
      );
      const deleted = (result.rowCount ?? 0) > 0;
      return {
        success: deleted,
        message: deleted ? "Invoice product relationship deleted successfully" : "Relationship not found"
      };
    } catch (error) {
      console.error("Error in deleteInvoiceProductByIds service:", error);
      throw error;
    }
  },
  // Check if invoice-product relationship exists
  async relationshipExists(invoiceId, productId) {
    try {
      const [relationship] = await db.select({ id: invoiceProductJunction.id }).from(invoiceProductJunction).where(
        (0, import_drizzle_orm17.and)(
          (0, import_drizzle_orm17.eq)(invoiceProductJunction.invoice_id, invoiceId),
          (0, import_drizzle_orm17.eq)(invoiceProductJunction.product_id, productId)
        )
      );
      return !!relationship;
    } catch (error) {
      console.error("Error in relationshipExists service:", error);
      throw error;
    }
  }
};

// src/controllers/invoiceProductsController.ts
init_schema();
var import_zod12 = require("zod");
var invoiceProductsController = {
  // Get all invoice-product relationships
  async getAllInvoiceProducts(req, res) {
    try {
      const relationships = await invoiceProductsService.getAllInvoiceProducts(req.query);
      res.json({
        success: true,
        data: relationships,
        count: relationships.length
      });
    } catch (error) {
      console.error("Error fetching invoice products:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch invoice products",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get products by invoice ID
  async getProductsByInvoice(req, res) {
    try {
      const { invoiceId } = req.params;
      const products = await invoiceProductsService.getProductsByInvoice(invoiceId);
      res.json({
        success: true,
        data: products
      });
    } catch (error) {
      console.error("Error fetching products for invoice:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch products for invoice",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get invoice-product statistics
  async getInvoiceProductStats(req, res) {
    try {
      const stats = await invoiceProductsService.getInvoiceProductStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error("Error fetching invoice product stats:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch invoice product statistics",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Create invoice-product relationship
  async createInvoiceProduct(req, res) {
    try {
      const validatedData = insertInvoiceProductJunctionSchema.parse(req.body);
      const relationship = await invoiceProductsService.createInvoiceProduct(validatedData);
      res.status(201).json({
        success: true,
        message: "Invoice product relationship created successfully",
        data: relationship
      });
    } catch (error) {
      console.error("Error creating invoice product:", error);
      if (error instanceof import_zod12.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to create invoice product relationship",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Update invoice-product relationship
  async updateInvoiceProduct(req, res) {
    try {
      const { id } = req.params;
      const validatedData = insertInvoiceProductJunctionSchema.partial().parse(req.body);
      const relationship = await invoiceProductsService.updateInvoiceProduct(id, validatedData);
      if (!relationship) {
        return res.status(404).json({
          success: false,
          message: "Invoice product relationship not found"
        });
      }
      res.json({
        success: true,
        message: "Invoice product relationship updated successfully",
        data: relationship
      });
    } catch (error) {
      console.error("Error updating invoice product:", error);
      if (error instanceof import_zod12.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to update invoice product relationship",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Delete invoice-product relationship
  async deleteInvoiceProduct(req, res) {
    try {
      const { id } = req.params;
      const result = await invoiceProductsService.deleteInvoiceProduct(id);
      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.message
        });
      }
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error deleting invoice product:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete invoice product relationship",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Delete invoice-product relationship by invoice and product IDs
  async deleteInvoiceProductByInvoiceAndProduct(req, res) {
    try {
      const { invoiceId, productId } = req.params;
      const result = await invoiceProductsService.deleteInvoiceProductByIds(invoiceId, productId);
      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.message
        });
      }
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error deleting invoice product by IDs:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete invoice product relationship",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }
};

// src/routes/invoice-products.ts
init_schema();
init_auth();
var router12 = (0, import_express12.Router)();
router12.use(authenticateToken);
router12.get("/", invoiceProductsController.getAllInvoiceProducts);
router12.get("/invoice/:invoiceId", invoiceProductsController.getProductsByInvoice);
router12.get("/stats", invoiceProductsController.getInvoiceProductStats);
router12.post("/", createValidationMiddleware(insertInvoiceProductJunctionSchema), invoiceProductsController.createInvoiceProduct);
router12.put("/:id", createValidationMiddleware(insertInvoiceProductJunctionSchema.partial()), invoiceProductsController.updateInvoiceProduct);
router12.delete("/:id", invoiceProductsController.deleteInvoiceProduct);
router12.delete("/invoice/:invoiceId/product/:productId", invoiceProductsController.deleteInvoiceProductByInvoiceAndProduct);
var invoice_products_default = router12;

// src/routes/transactions.ts
var import_express13 = require("express");

// src/services/transactionsService.ts
init_schema();
init_batchInventoryService();
var import_pg_core5 = require("drizzle-orm/pg-core");
init_db();
var import_drizzle_orm18 = require("drizzle-orm");
var sourceAccounts2 = (0, import_pg_core5.alias)(accounts, "sourceAccounts");
var destAccounts2 = (0, import_pg_core5.alias)(accounts, "destAccounts");
var freightSourceAccounts2 = (0, import_pg_core5.alias)(accounts, "freightSourceAccounts");
var MIGRATION_OPENING_TYPE = "migration_opening";
var toNumber = (value) => {
  if (value === null || value === void 0) return 0;
  const parsed = parseFloat(value.toString());
  return Number.isFinite(parsed) ? parsed : 0;
};
var PAYMENT_TYPES_FOR_SCOPE = [
  "pay_able",
  "pay_able_client",
  "advance_purchase_payment"
];
function companyIdsScopeCondition(companyIds) {
  return (0, import_drizzle_orm18.or)(
    (0, import_drizzle_orm18.inArray)(transactions.company_id, companyIds),
    (0, import_drizzle_orm18.and)(
      (0, import_drizzle_orm18.isNull)(transactions.company_id),
      (0, import_drizzle_orm18.inArray)(transactions.type, [...PAYMENT_TYPES_FOR_SCOPE]),
      (0, import_drizzle_orm18.or)(
        import_drizzle_orm18.sql`${transactions.account_payable_id} IN (
          SELECT DISTINCT t2.account_payable_id FROM transactions t2
          WHERE t2.company_id IN (${import_drizzle_orm18.sql.join(
          companyIds.map((id) => import_drizzle_orm18.sql`${id}`),
          import_drizzle_orm18.sql`, `
        )})
            AND t2.account_payable_id IS NOT NULL
        )`,
        import_drizzle_orm18.sql`${transactions.account_payable_id} IN (
          SELECT DISTINCT app.account_payable_id
          FROM account_payable_production_junction app
          INNER JOIN products_inventory p ON p.id = app.product_id
          WHERE p.company_id IN (${import_drizzle_orm18.sql.join(
          companyIds.map((id) => import_drizzle_orm18.sql`${id}`),
          import_drizzle_orm18.sql`, `
        )})
        )`,
        import_drizzle_orm18.sql`${transactions.account_receivable_id} IN (
          SELECT DISTINCT t2.account_receivable_id FROM transactions t2
          WHERE t2.company_id IN (${import_drizzle_orm18.sql.join(
          companyIds.map((id) => import_drizzle_orm18.sql`${id}`),
          import_drizzle_orm18.sql`, `
        )})
            AND t2.account_receivable_id IS NOT NULL
        )`,
        import_drizzle_orm18.sql`${transactions.account_receivable_id} IN (
          SELECT DISTINCT arc.account_receivable_id
          FROM account_receivable_company_balances arc
          WHERE arc.company_id IN (${import_drizzle_orm18.sql.join(
          companyIds.map((id) => import_drizzle_orm18.sql`${id}`),
          import_drizzle_orm18.sql`, `
        )})
        )`
      )
    )
  );
}
var AP_BILL_TYPES = [
  "purchase",
  "advance_purchase_inventory",
  "dispatch_purchase"
];
async function allocateApPaymentToInvoices(params) {
  const dbCtx = params.tx || db;
  let pool2 = Math.round(params.paymentAmount * 100) / 100;
  if (pool2 <= 0) return;
  const filters = [
    (0, import_drizzle_orm18.eq)(transactions.account_payable_id, params.accountPayableId),
    (0, import_drizzle_orm18.inArray)(transactions.type, [...AP_BILL_TYPES]),
    import_drizzle_orm18.sql`CAST(${transactions.remaining_payment} AS NUMERIC) > 0`
  ];
  if (params.stockDestination === "warehouse") {
    filters.push((0, import_drizzle_orm18.eq)(transactions.stock_destination, "warehouse"));
  } else if (params.accountReceivableId) {
    filters.push((0, import_drizzle_orm18.eq)(transactions.account_receivable_id, params.accountReceivableId));
  }
  const bills = await dbCtx.select({
    id: transactions.id,
    total_amount: transactions.total_amount,
    paid_amount: transactions.paid_amount,
    remaining_payment: transactions.remaining_payment,
    freight_amount: transactions.freight_amount,
    freight_paid: transactions.freight_paid,
    freight_remaining: transactions.freight_remaining,
    created_at: transactions.created_at
  }).from(transactions).where((0, import_drizzle_orm18.and)(...filters)).orderBy((0, import_drizzle_orm18.asc)(transactions.created_at), (0, import_drizzle_orm18.asc)(transactions.id));
  const freightOpenOnBill = (bill) => {
    if (bill.freight_paid === true) return 0;
    const frRem = toNumber(bill.freight_remaining);
    if (bill.freight_remaining != null && String(bill.freight_remaining) !== "") {
      return Math.max(0, frRem);
    }
    return Math.min(toNumber(bill.freight_amount), toNumber(bill.remaining_payment));
  };
  const applyFreight = async (bill) => {
    if (pool2 <= 1e-5) return;
    const unpaidFrt = freightOpenOnBill(bill);
    if (unpaidFrt <= 0) return;
    const remaining = toNumber(bill.remaining_payment);
    if (pool2 + 1e-5 < unpaidFrt) return;
    const newRemaining = Math.round((remaining - unpaidFrt) * 100) / 100;
    await dbCtx.update(transactions).set({
      remaining_payment: newRemaining.toFixed(2),
      freight_remaining: "0.00",
      updated_at: import_drizzle_orm18.sql`now()`
    }).where((0, import_drizzle_orm18.eq)(transactions.id, bill.id));
    bill.remaining_payment = newRemaining.toFixed(2);
    bill.freight_remaining = "0.00";
    pool2 = Math.round((pool2 - unpaidFrt) * 100) / 100;
  };
  const applyGoods = async (bill) => {
    if (pool2 <= 1e-5) return;
    const remaining = toNumber(bill.remaining_payment);
    const freightOpen = freightOpenOnBill(bill);
    const goodsOpen = Math.max(0, remaining - freightOpen);
    if (goodsOpen <= 0) return;
    const apply = Math.min(goodsOpen, pool2);
    const newRemaining = Math.round((remaining - apply) * 100) / 100;
    await dbCtx.update(transactions).set({
      remaining_payment: newRemaining.toFixed(2),
      updated_at: import_drizzle_orm18.sql`now()`
    }).where((0, import_drizzle_orm18.eq)(transactions.id, bill.id));
    bill.remaining_payment = newRemaining.toFixed(2);
    pool2 = Math.round((pool2 - apply) * 100) / 100;
  };
  if (params.clearFreightFirst) {
    for (const bill of bills) await applyFreight(bill);
    for (const bill of bills) await applyGoods(bill);
  } else {
    for (const bill of bills) await applyGoods(bill);
    for (const bill of bills) await applyFreight(bill);
  }
}
var AR_BILL_TYPES = [
  "sale",
  "advance_sale_inventory",
  "dispatch_sale"
];
var AR_FREIGHT_SETTLEMENT_TYPES = [
  "dispatch_outbound_freight_settlement",
  "dispatch_return_freight_settlement"
];
async function allocateArReceiptToInvoices(params) {
  const dbCtx = params.tx || db;
  let pool2 = Math.round(params.receiptAmount * 100) / 100;
  if (pool2 <= 0) return;
  const companyFilter = params.companyId ? (0, import_drizzle_orm18.eq)(transactions.company_id, params.companyId) : void 0;
  const bills = await dbCtx.select({
    id: transactions.id,
    total_amount: transactions.total_amount,
    paid_amount: transactions.paid_amount,
    remaining_payment: transactions.remaining_payment,
    freight_amount: transactions.freight_amount,
    freight_paid: transactions.freight_paid,
    freight_remaining: transactions.freight_remaining,
    freight_source_account_id: transactions.freight_source_account_id,
    created_at: transactions.created_at
  }).from(transactions).where(
    (0, import_drizzle_orm18.and)(
      (0, import_drizzle_orm18.eq)(transactions.account_receivable_id, params.accountReceivableId),
      (0, import_drizzle_orm18.inArray)(transactions.type, [...AR_BILL_TYPES]),
      import_drizzle_orm18.sql`CAST(${transactions.remaining_payment} AS NUMERIC) > 0`,
      companyFilter
    )
  ).orderBy((0, import_drizzle_orm18.asc)(transactions.created_at), (0, import_drizzle_orm18.asc)(transactions.id));
  const settlements = await dbCtx.select({
    id: transactions.id,
    remaining_payment: transactions.remaining_payment,
    created_at: transactions.created_at
  }).from(transactions).where(
    (0, import_drizzle_orm18.and)(
      (0, import_drizzle_orm18.eq)(transactions.account_receivable_id, params.accountReceivableId),
      (0, import_drizzle_orm18.inArray)(transactions.type, [...AR_FREIGHT_SETTLEMENT_TYPES]),
      import_drizzle_orm18.sql`CAST(${transactions.remaining_payment} AS NUMERIC) > 0`,
      companyFilter
    )
  ).orderBy((0, import_drizzle_orm18.asc)(transactions.created_at), (0, import_drizzle_orm18.asc)(transactions.id));
  const freightOpenOnSale = (bill) => {
    const clientPaidDirect = bill.freight_paid === true && !bill.freight_source_account_id;
    if (clientPaidDirect) return 0;
    const frRem = toNumber(bill.freight_remaining);
    if (bill.freight_remaining != null && String(bill.freight_remaining) !== "") {
      return Math.max(0, frRem);
    }
    return Math.min(toNumber(bill.freight_amount), toNumber(bill.remaining_payment));
  };
  const applySaleFreight = async (bill) => {
    if (pool2 <= 1e-5) return;
    const unpaidFrt = freightOpenOnSale(bill);
    if (unpaidFrt <= 0) return;
    const remaining = toNumber(bill.remaining_payment);
    if (pool2 + 1e-5 < unpaidFrt) return;
    const newRemaining = Math.round((remaining - unpaidFrt) * 100) / 100;
    await dbCtx.update(transactions).set({
      remaining_payment: newRemaining.toFixed(2),
      freight_remaining: "0.00",
      updated_at: import_drizzle_orm18.sql`now()`
    }).where((0, import_drizzle_orm18.eq)(transactions.id, bill.id));
    bill.remaining_payment = newRemaining.toFixed(2);
    bill.freight_remaining = "0.00";
    pool2 = Math.round((pool2 - unpaidFrt) * 100) / 100;
  };
  const applySaleGoods = async (bill) => {
    if (pool2 <= 1e-5) return;
    const remaining = toNumber(bill.remaining_payment);
    const freightOpen = freightOpenOnSale(bill);
    const goodsOpen = Math.max(0, remaining - freightOpen);
    if (goodsOpen <= 0) return;
    const apply = Math.min(goodsOpen, pool2);
    const newRemaining = Math.round((remaining - apply) * 100) / 100;
    await dbCtx.update(transactions).set({
      remaining_payment: newRemaining.toFixed(2),
      updated_at: import_drizzle_orm18.sql`now()`
    }).where((0, import_drizzle_orm18.eq)(transactions.id, bill.id));
    bill.remaining_payment = newRemaining.toFixed(2);
    pool2 = Math.round((pool2 - apply) * 100) / 100;
  };
  const applySettlementFreight = async (row) => {
    if (pool2 <= 1e-5) return;
    const remaining = toNumber(row.remaining_payment);
    if (remaining <= 0) return;
    const apply = Math.min(remaining, pool2);
    const newRemaining = Math.round((remaining - apply) * 100) / 100;
    await dbCtx.update(transactions).set({
      remaining_payment: newRemaining.toFixed(2),
      updated_at: import_drizzle_orm18.sql`now()`
    }).where((0, import_drizzle_orm18.eq)(transactions.id, row.id));
    row.remaining_payment = newRemaining.toFixed(2);
    pool2 = Math.round((pool2 - apply) * 100) / 100;
  };
  if (params.clearFreightFirst) {
    for (const bill of bills) await applySaleFreight(bill);
    for (const row of settlements) await applySettlementFreight(row);
    for (const bill of bills) await applySaleGoods(bill);
  } else {
    for (const bill of bills) await applySaleGoods(bill);
    for (const bill of bills) await applySaleFreight(bill);
    for (const row of settlements) await applySettlementFreight(row);
  }
}
var calculateOutstandingWithFreight = (params) => {
  const totalAmount = toNumber(params.totalAmount);
  const paidAmount = toNumber(params.paidAmount);
  const freightAmount = toNumber(params.freightAmount);
  const includeFreightInOutstanding = params.billFreightToClient === true ? freightAmount > 0 : params.freightPaid !== true;
  return totalAmount - paidAmount + (includeFreightInOutstanding ? freightAmount : 0);
};
var transactionsService = {
  // Get all transactions with optional filtering and pagination
  async getAllTransactions(filters) {
    try {
      const conditions = [];
      if (filters?.type) {
        const types = filters.type.split(",").map((t) => t.trim()).filter((t) => t);
        if (types.length === 1) {
          conditions.push((0, import_drizzle_orm18.eq)(transactions.type, types[0]));
        } else if (types.length > 1) {
          conditions.push((0, import_drizzle_orm18.inArray)(transactions.type, types));
        }
        if (!types.includes(MIGRATION_OPENING_TYPE)) {
          conditions.push((0, import_drizzle_orm18.ne)(transactions.type, MIGRATION_OPENING_TYPE));
        }
      } else {
        conditions.push((0, import_drizzle_orm18.ne)(transactions.type, MIGRATION_OPENING_TYPE));
      }
      if (filters?.account_payable_id) {
        conditions.push((0, import_drizzle_orm18.eq)(transactions.account_payable_id, filters.account_payable_id));
      }
      if (filters?.account_receivable_id) {
        conditions.push((0, import_drizzle_orm18.eq)(transactions.account_receivable_id, filters.account_receivable_id));
      }
      if (filters?.company_id) {
        conditions.push((0, import_drizzle_orm18.eq)(transactions.company_id, filters.company_id));
      } else if (filters?.company_ids) {
        if (filters.company_ids.length === 0) {
          return [];
        }
        conditions.push(companyIdsScopeCondition(filters.company_ids));
      }
      if (filters?.agency_id) {
        conditions.push(
          import_drizzle_orm18.sql`${transactions.account_receivable_id} IN (
            SELECT ${accountReceivables.id} FROM ${accountReceivables}
            WHERE ${accountReceivables.agency_id} = ${filters.agency_id}
          )`
        );
      }
      if (filters?.product_id) {
        conditions.push(
          import_drizzle_orm18.sql`EXISTS (
            SELECT 1 FROM ${transactionProductJunction}
            WHERE ${transactionProductJunction.transaction_id} = ${transactions.id}
              AND ${transactionProductJunction.product_id} = ${filters.product_id}
          )`
        );
      }
      if (filters?.site_purchases === "true") {
        conditions.push((0, import_drizzle_orm18.isNotNull)(transactions.account_receivable_id));
        conditions.push(
          (0, import_drizzle_orm18.inArray)(transactions.type, [
            "purchase",
            "advance_purchase_inventory",
            "dispatch_purchase"
          ])
        );
      }
      if (filters?.stock_destination) {
        if (filters.stock_destination === "client") {
          conditions.push(
            (0, import_drizzle_orm18.or)(
              (0, import_drizzle_orm18.eq)(transactions.stock_destination, "client"),
              (0, import_drizzle_orm18.and)(
                (0, import_drizzle_orm18.inArray)(transactions.type, [
                  "sale_return",
                  "purchase_return",
                  "dispatch_sale_return",
                  "dispatch_purchase_return"
                ]),
                import_drizzle_orm18.sql`(${transactions.description} ILIKE ${"%Client dispatch%"} OR ${transactions.description} ILIKE ${"%dispatch%"})`
              )
            )
          );
        } else {
          conditions.push(
            (0, import_drizzle_orm18.eq)(transactions.stock_destination, filters.stock_destination)
          );
        }
      }
      if (filters?.purchaser_id) {
        conditions.push((0, import_drizzle_orm18.eq)(transactions.purchaser_id, filters.purchaser_id));
      }
      if (filters?.source_account_id) {
        conditions.push((0, import_drizzle_orm18.eq)(transactions.source_account_id, filters.source_account_id));
      }
      if (filters?.destination_account_id) {
        conditions.push((0, import_drizzle_orm18.eq)(transactions.destination_account_id, filters.destination_account_id));
      }
      if (filters?.mode_of_payment) {
        conditions.push((0, import_drizzle_orm18.eq)(transactions.mode_of_payment, filters.mode_of_payment));
      }
      if (filters?.date_from) {
        conditions.push((0, import_drizzle_orm18.gte)(transactions.date, new Date(filters.date_from)));
      }
      if (filters?.date_to) {
        conditions.push((0, import_drizzle_orm18.lte)(transactions.date, new Date(filters.date_to)));
      }
      const baseQuery = db.select({
        id: transactions.id,
        txn_uid: transactions.txn_uid,
        type: transactions.type,
        source_account_id: transactions.source_account_id,
        destination_account_id: transactions.destination_account_id,
        total_amount: transactions.total_amount,
        opening_balance: transactions.opening_balance,
        closing_balance: transactions.closing_balance,
        description: transactions.description,
        mode_of_payment: transactions.mode_of_payment,
        paid_amount: transactions.paid_amount,
        remaining_payment: transactions.remaining_payment,
        freight_amount: transactions.freight_amount,
        freight_paid: transactions.freight_paid,
        freight_remaining: transactions.freight_remaining,
        freight_source_account_id: transactions.freight_source_account_id,
        profit_loss: transactions.profit_loss,
        // NEW
        user_id: transactions.user_id,
        // NEW
        date: transactions.date,
        account_payable_id: transactions.account_payable_id,
        account_receivable_id: transactions.account_receivable_id,
        purchaser_id: transactions.purchaser_id,
        company_id: transactions.company_id,
        stock_destination: transactions.stock_destination,
        purchase_invoice_number: transactions.purchase_invoice_number,
        payment_invoice_number: transactions.payment_invoice_number,
        receipt_invoice_number: transactions.receipt_invoice_number,
        sale_invoice_number: transactions.sale_invoice_number,
        created_at: transactions.created_at,
        updated_at: transactions.updated_at,
        // Related data
        source_account_name: sourceAccounts2.name,
        source_account_number: sourceAccounts2.account_number,
        source_account_type: sourceAccounts2.account_type,
        destination_account_name: destAccounts2.name,
        destination_account_number: destAccounts2.account_number,
        destination_account_type: destAccounts2.account_type,
        freight_source_account_name: freightSourceAccounts2.name,
        freight_source_account_number: freightSourceAccounts2.account_number,
        account_payable_name: accountPayables.name,
        account_receivable_name: accountReceivables.name,
        purchaser_name: purchasers.name,
        user_name: users.name
      }).from(transactions).leftJoin(sourceAccounts2, (0, import_drizzle_orm18.eq)(transactions.source_account_id, sourceAccounts2.id)).leftJoin(destAccounts2, (0, import_drizzle_orm18.eq)(transactions.destination_account_id, destAccounts2.id)).leftJoin(freightSourceAccounts2, (0, import_drizzle_orm18.eq)(transactions.freight_source_account_id, freightSourceAccounts2.id)).leftJoin(accountPayables, (0, import_drizzle_orm18.eq)(transactions.account_payable_id, accountPayables.id)).leftJoin(accountReceivables, (0, import_drizzle_orm18.eq)(transactions.account_receivable_id, accountReceivables.id)).leftJoin(purchasers, (0, import_drizzle_orm18.eq)(transactions.purchaser_id, purchasers.id)).leftJoin(users, (0, import_drizzle_orm18.eq)(transactions.user_id, users.id)).orderBy((0, import_drizzle_orm18.desc)(transactions.created_at));
      let transactionsList;
      if (conditions.length > 0) {
        transactionsList = await baseQuery.where((0, import_drizzle_orm18.and)(...conditions));
      } else {
        transactionsList = await baseQuery;
      }
      if (filters?.search) {
        const searchTerm = filters.search.toLowerCase();
        transactionsList = transactionsList.filter((transaction) => {
          const textMatches = transaction.id?.toLowerCase().includes(searchTerm) || transaction.txn_uid?.toLowerCase().includes(searchTerm) || transaction.user_name?.toLowerCase().includes(searchTerm) || transaction.description?.toLowerCase().includes(searchTerm) || transaction.account_payable_name?.toLowerCase().includes(searchTerm) || transaction.account_receivable_name?.toLowerCase().includes(searchTerm) || transaction.purchaser_name?.toLowerCase().includes(searchTerm) || transaction.source_account_name?.toLowerCase().includes(searchTerm) || transaction.destination_account_name?.toLowerCase().includes(searchTerm) || transaction.freight_source_account_name?.toLowerCase().includes(searchTerm) || transaction.source_account_number?.toLowerCase().includes(searchTerm) || transaction.destination_account_number?.toLowerCase().includes(searchTerm) || transaction.freight_source_account_number?.toLowerCase().includes(searchTerm) || transaction.purchase_invoice_number?.toLowerCase().includes(searchTerm) || transaction.payment_invoice_number?.toLowerCase().includes(searchTerm) || transaction.receipt_invoice_number?.toLowerCase().includes(searchTerm) || transaction.sale_invoice_number?.toLowerCase().includes(searchTerm) || transaction.mode_of_payment?.toLowerCase().includes(searchTerm) || transaction.type?.toLowerCase().includes(searchTerm);
          const formatNumberForSearch = (num) => {
            if (num === null || num === void 0) return "";
            const numStr = String(num);
            return numStr.replace(/\.?0+$/, "");
          };
          const numericMatches = formatNumberForSearch(transaction.total_amount).includes(searchTerm) || formatNumberForSearch(transaction.paid_amount).includes(searchTerm) || formatNumberForSearch(transaction.remaining_payment).includes(searchTerm) || formatNumberForSearch(transaction.opening_balance).includes(searchTerm) || formatNumberForSearch(transaction.closing_balance).includes(searchTerm) || String(transaction.total_amount || "").includes(searchTerm) || String(transaction.paid_amount || "").includes(searchTerm) || String(transaction.remaining_payment || "").includes(searchTerm);
          const formatDateForSearch = (dateValue) => {
            if (!dateValue) return [];
            try {
              const date2 = dateValue instanceof Date ? dateValue : new Date(dateValue);
              if (isNaN(date2.getTime())) return [];
              const dateStr = dateValue instanceof Date ? dateValue.toISOString() : String(dateValue);
              return [
                dateStr.toLowerCase(),
                // Raw ISO string
                date2.toLocaleDateString("en-US").toLowerCase(),
                // US format
                date2.toLocaleDateString("en-GB").toLowerCase(),
                // UK format
                date2.toISOString().split("T")[0].toLowerCase()
                // YYYY-MM-DD
              ];
            } catch {
              try {
                const dateStr = dateValue instanceof Date ? dateValue.toISOString() : String(dateValue);
                return [dateStr.toLowerCase()];
              } catch {
                return [];
              }
            }
          };
          const dateMatches = formatDateForSearch(transaction.date).some((formatted) => formatted.includes(searchTerm)) || formatDateForSearch(transaction.created_at).some((formatted) => formatted.includes(searchTerm)) || formatDateForSearch(transaction.updated_at).some((formatted) => formatted.includes(searchTerm));
          return textMatches || numericMatches || dateMatches;
        });
      }
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        const startIndex = offset;
        const endIndex = offset + filters.limit;
        transactionsList = transactionsList.slice(startIndex, endIndex);
      }
      const goodsProductTypes = /* @__PURE__ */ new Set([
        "purchase",
        "sale",
        "purchase_return",
        "sale_return",
        "advance_purchase_inventory",
        "advance_sale_inventory",
        "dispatch_purchase",
        "dispatch_sale",
        "dispatch_purchase_return",
        "dispatch_sale_return"
      ]);
      const shouldFetchProductJunctions = filters?.type && String(filters.type).split(",").some((t) => goodsProductTypes.has(t.trim())) || !filters?.type && transactionsList.some((t) => goodsProductTypes.has(t.type));
      if (shouldFetchProductJunctions) {
        const transactionIds = transactionsList.filter((t) => goodsProductTypes.has(t.type)).map((t) => t.id);
        if (transactionIds.length > 0) {
          const productJunctionsMap = /* @__PURE__ */ new Map();
          const allProductJunctions = await db.select({
            transaction_id: transactionProductJunction.transaction_id,
            id: transactionProductJunction.id,
            product_id: transactionProductJunction.product_id,
            quantity: transactionProductJunction.quantity,
            unit: transactionProductJunction.unit,
            per_unit_rate: transactionProductJunction.per_unit_rate,
            unit_price: transactionProductJunction.unit_price,
            total_amount: transactionProductJunction.total_amount,
            discount: transactionProductJunction.discount,
            discount_per_unit: transactionProductJunction.discount_per_unit,
            company_id: transactionProductJunction.company_id,
            product_name: productsInventory.name,
            product_brand: productsInventory.brand,
            product_unit: productsInventory.unit,
            product_current_price: productsInventory.current_price,
            product_company_name: companies.company_name
          }).from(transactionProductJunction).leftJoin(productsInventory, (0, import_drizzle_orm18.eq)(transactionProductJunction.product_id, productsInventory.id)).leftJoin(companies, (0, import_drizzle_orm18.eq)(transactionProductJunction.company_id, companies.id)).where((0, import_drizzle_orm18.inArray)(transactionProductJunction.transaction_id, transactionIds));
          for (const junction of allProductJunctions) {
            if (!productJunctionsMap.has(junction.transaction_id)) {
              productJunctionsMap.set(junction.transaction_id, []);
            }
            productJunctionsMap.get(junction.transaction_id).push(junction);
          }
          transactionsList = transactionsList.map((transaction) => {
            if (goodsProductTypes.has(transaction.type)) {
              return {
                ...transaction,
                productJunctions: productJunctionsMap.get(transaction.id) || []
              };
            }
            return transaction;
          });
        }
      }
      return transactionsList;
    } catch (error) {
      console.error("Error in getAllTransactions service:", error);
      throw error;
    }
  },
  // Get transaction statistics
  // Get transaction by ID
  async getTransactionById(id) {
    try {
      const [transaction] = await db.select().from(transactions).where((0, import_drizzle_orm18.eq)(transactions.id, id));
      return transaction || null;
    } catch (error) {
      console.error("Error in getTransactionById service:", error);
      throw error;
    }
  },
  // Get transaction with relations by ID
  async getTransactionWithRelations(id) {
    try {
      const [transaction] = await db.select({
        id: transactions.id,
        txn_uid: transactions.txn_uid,
        type: transactions.type,
        source_account_id: transactions.source_account_id,
        destination_account_id: transactions.destination_account_id,
        total_amount: transactions.total_amount,
        opening_balance: transactions.opening_balance,
        closing_balance: transactions.closing_balance,
        description: transactions.description,
        mode_of_payment: transactions.mode_of_payment,
        paid_amount: transactions.paid_amount,
        remaining_payment: transactions.remaining_payment,
        freight_amount: transactions.freight_amount,
        freight_paid: transactions.freight_paid,
        freight_source_account_id: transactions.freight_source_account_id,
        profit_loss: transactions.profit_loss,
        // NEW
        user_id: transactions.user_id,
        // NEW
        date: transactions.date,
        account_payable_id: transactions.account_payable_id,
        account_receivable_id: transactions.account_receivable_id,
        purchaser_id: transactions.purchaser_id,
        company_id: transactions.company_id,
        stock_destination: transactions.stock_destination,
        payment_invoice_number: transactions.payment_invoice_number,
        purchase_invoice_number: transactions.purchase_invoice_number,
        sale_invoice_number: transactions.sale_invoice_number,
        receipt_invoice_number: transactions.receipt_invoice_number,
        created_at: transactions.created_at,
        updated_at: transactions.updated_at,
        // Related data
        source_account: {
          id: sourceAccounts2.id,
          name: sourceAccounts2.name,
          account_number: sourceAccounts2.account_number,
          account_type: sourceAccounts2.account_type,
          balance: sourceAccounts2.balance
        },
        destination_account: {
          id: destAccounts2.id,
          name: destAccounts2.name,
          account_number: destAccounts2.account_number,
          account_type: destAccounts2.account_type,
          balance: destAccounts2.balance
        },
        freight_source_account: {
          id: freightSourceAccounts2.id,
          name: freightSourceAccounts2.name,
          account_number: freightSourceAccounts2.account_number,
          account_type: freightSourceAccounts2.account_type,
          balance: freightSourceAccounts2.balance
        },
        accountPayable: {
          id: accountPayables.id,
          name: accountPayables.name,
          number: accountPayables.number,
          city: accountPayables.city,
          address: accountPayables.address
        },
        accountReceivable: {
          id: accountReceivables.id,
          name: accountReceivables.name,
          number: accountReceivables.number,
          city: accountReceivables.city
        },
        purchaser: {
          id: purchasers.id,
          name: purchasers.name,
          number: purchasers.number,
          city: purchasers.city
        },
        user_name: users.name
      }).from(transactions).leftJoin(sourceAccounts2, (0, import_drizzle_orm18.eq)(transactions.source_account_id, sourceAccounts2.id)).leftJoin(destAccounts2, (0, import_drizzle_orm18.eq)(transactions.destination_account_id, destAccounts2.id)).leftJoin(freightSourceAccounts2, (0, import_drizzle_orm18.eq)(transactions.freight_source_account_id, freightSourceAccounts2.id)).leftJoin(accountPayables, (0, import_drizzle_orm18.eq)(transactions.account_payable_id, accountPayables.id)).leftJoin(accountReceivables, (0, import_drizzle_orm18.eq)(transactions.account_receivable_id, accountReceivables.id)).leftJoin(purchasers, (0, import_drizzle_orm18.eq)(transactions.purchaser_id, purchasers.id)).leftJoin(users, (0, import_drizzle_orm18.eq)(transactions.user_id, users.id)).where((0, import_drizzle_orm18.eq)(transactions.id, id));
      if (!transaction) {
        return null;
      }
      if (transaction.type === "purchase" || transaction.type === "sale" || transaction.type === "purchase_return" || transaction.type === "sale_return" || transaction.type === "advance_purchase_inventory" || transaction.type === "advance_sale_inventory" || transaction.type === "dispatch_purchase" || transaction.type === "dispatch_sale" || transaction.type === "dispatch_purchase_return" || transaction.type === "dispatch_sale_return") {
        const productJunctions = await db.select({
          id: transactionProductJunction.id,
          product_id: transactionProductJunction.product_id,
          quantity: transactionProductJunction.quantity,
          unit: transactionProductJunction.unit,
          per_unit_rate: transactionProductJunction.per_unit_rate,
          unit_price: transactionProductJunction.unit_price,
          total_amount: transactionProductJunction.total_amount,
          discount: transactionProductJunction.discount,
          discount_per_unit: transactionProductJunction.discount_per_unit,
          company_id: transactionProductJunction.company_id,
          product_name: productsInventory.name,
          product_brand: productsInventory.brand,
          product_unit: productsInventory.unit,
          product_current_price: productsInventory.current_price,
          product_company_name: companies.company_name
        }).from(transactionProductJunction).leftJoin(productsInventory, (0, import_drizzle_orm18.eq)(transactionProductJunction.product_id, productsInventory.id)).leftJoin(companies, (0, import_drizzle_orm18.eq)(transactionProductJunction.company_id, companies.id)).where((0, import_drizzle_orm18.eq)(transactionProductJunction.transaction_id, id)).orderBy(transactionProductJunction.created_at);
        return {
          ...transaction,
          productJunctions
        };
      }
      return transaction;
    } catch (error) {
      console.error("Error in getTransactionWithRelations service:", error);
      throw error;
    }
  },
  // Create new transaction
  async createTransaction(transactionData, options) {
    try {
      const processedTransaction = await insertWithDefaults("transactions", transactionData);
      if (processedTransaction.total_amount && processedTransaction.paid_amount !== null && processedTransaction.paid_amount !== void 0) {
        const remaining = calculateOutstandingWithFreight({
          totalAmount: processedTransaction.total_amount,
          paidAmount: processedTransaction.paid_amount,
          freightAmount: processedTransaction.freight_amount,
          freightPaid: processedTransaction.freight_paid
        });
        processedTransaction.remaining_payment = remaining.toFixed(2);
      } else if (processedTransaction.total_amount) {
        const remaining = calculateOutstandingWithFreight({
          totalAmount: processedTransaction.total_amount,
          paidAmount: 0,
          freightAmount: processedTransaction.freight_amount,
          freightPaid: processedTransaction.freight_paid
        });
        processedTransaction.remaining_payment = remaining.toFixed(2);
      } else if (processedTransaction.freight_amount && processedTransaction.freight_paid !== true) {
        processedTransaction.remaining_payment = toNumber(processedTransaction.freight_amount).toFixed(2);
      }
      if (processedTransaction.type === "transfer" && processedTransaction.source_account_id && processedTransaction.destination_account_id && processedTransaction.paid_amount) {
        const transferAmount = parseFloat(processedTransaction.paid_amount.toString());
        if (processedTransaction.source_account_id === processedTransaction.destination_account_id) {
          throw new Error("Source and destination accounts must be different for transfer transactions");
        }
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.source_account_id));
        const [destAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.destination_account_id));
        if (sourceAccount && destAccount) {
          const sourceBalance = parseFloat(sourceAccount.balance.toString());
          const destBalance = parseFloat(destAccount.balance.toString());
          if (sourceBalance < transferAmount) {
            throw new Error(`Insufficient balance. Available balance: ${sourceBalance.toFixed(2)} PKR, Transfer amount: ${transferAmount.toFixed(2)} PKR`);
          }
          const newSourceBalance = sourceBalance - transferAmount;
          const newDestBalance = destBalance + transferAmount;
          const transferOutData = {
            type: "transfer_out",
            source_account_id: processedTransaction.source_account_id,
            // Account being debited
            destination_account_id: processedTransaction.destination_account_id,
            // Account receiving the money
            total_amount: processedTransaction.paid_amount,
            // Use paid_amount as total_amount for consistency
            paid_amount: processedTransaction.paid_amount,
            // Store transfer amount in paid_amount
            opening_balance: sourceBalance.toString(),
            closing_balance: newSourceBalance.toString(),
            description: `Transfer Out: ${processedTransaction.description || "Transfer to another account"}`,
            mode_of_payment: processedTransaction.mode_of_payment,
            date: processedTransaction.date,
            // Set all foreign key fields to null
            account_payable_id: null,
            account_receivable_id: null,
            purchaser_id: null,
            // Set other fields to defaults
            remaining_payment: "0.00"
          };
          const transferInData = {
            type: "transfer_in",
            source_account_id: processedTransaction.source_account_id,
            // Account that sent the money
            destination_account_id: processedTransaction.destination_account_id,
            // Account being credited
            total_amount: processedTransaction.paid_amount,
            // Use paid_amount as total_amount for consistency
            paid_amount: processedTransaction.paid_amount,
            // Store transfer amount in paid_amount
            opening_balance: destBalance.toString(),
            closing_balance: newDestBalance.toString(),
            description: `Transfer In: ${processedTransaction.description || "Transfer from another account"}`,
            mode_of_payment: processedTransaction.mode_of_payment,
            date: processedTransaction.date,
            // Set all foreign key fields to null
            account_payable_id: null,
            account_receivable_id: null,
            purchaser_id: null,
            // Set other fields to defaults
            remaining_payment: "0.00"
          };
          await db.update(accounts).set({
            balance: newSourceBalance,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.source_account_id));
          await db.update(accounts).set({
            balance: newDestBalance,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.destination_account_id));
          const [transferOutTransaction] = await db.insert(transactions).values(transferOutData).returning();
          const [transferInTransaction] = await db.insert(transactions).values(transferInData).returning();
          return transferOutTransaction;
        }
      }
      if (processedTransaction.type === "pay_able" && processedTransaction.source_account_id && processedTransaction.account_payable_id && processedTransaction.paid_amount) {
        const paymentAmount = parseFloat(processedTransaction.paid_amount.toString());
        const accountPayableBalance = parseFloat(processedTransaction.total_amount?.toString() || "0");
        const remainingAfterPayment = parseFloat(processedTransaction.remaining_payment?.toString() || "0");
        const payStockDest = processedTransaction.stock_destination;
        const payArId = processedTransaction.account_receivable_id ? String(processedTransaction.account_receivable_id).trim() : "";
        const payWarehouse = payStockDest === "warehouse" && !payArId;
        const paySite = !!payArId;
        if (!payWarehouse && !paySite) {
          throw new Error(
            "Vendor payment requires a destination: warehouse or an AR site"
          );
        }
        const bucket = await getApDestinationBalance({
          accountPayableId: processedTransaction.account_payable_id,
          destination: payWarehouse ? "warehouse" : "site",
          accountReceivableId: paySite ? payArId : null
        });
        const bucketBalance = bucket ? parseFloat(String(bucket.balance)) : 0;
        if (paymentAmount - bucketBalance > 1e-5) {
          throw new Error(
            `Payment exceeds destination balance. Available: ${bucketBalance.toFixed(2)} PKR, Payment: ${paymentAmount.toFixed(2)} PKR`
          );
        }
        const existingPayCompany = typeof processedTransaction.company_id === "string" ? String(processedTransaction.company_id).trim() : "";
        if (!existingPayCompany) {
          const billCompanyFilters = [
            (0, import_drizzle_orm18.eq)(transactions.account_payable_id, processedTransaction.account_payable_id),
            (0, import_drizzle_orm18.inArray)(transactions.type, [...AP_BILL_TYPES]),
            (0, import_drizzle_orm18.isNotNull)(transactions.company_id)
          ];
          if (payWarehouse) {
            billCompanyFilters.push((0, import_drizzle_orm18.eq)(transactions.stock_destination, "warehouse"));
          } else if (paySite) {
            billCompanyFilters.push((0, import_drizzle_orm18.eq)(transactions.account_receivable_id, payArId));
          }
          const [bucketBill] = await db.select({ company_id: transactions.company_id }).from(transactions).where((0, import_drizzle_orm18.and)(...billCompanyFilters)).orderBy((0, import_drizzle_orm18.desc)(transactions.created_at)).limit(1);
          let resolvedCompanyId = bucketBill?.company_id ? String(bucketBill.company_id).trim() : "";
          if (!resolvedCompanyId) {
            const [anyBill] = await db.select({ company_id: transactions.company_id }).from(transactions).where(
              (0, import_drizzle_orm18.and)(
                (0, import_drizzle_orm18.eq)(
                  transactions.account_payable_id,
                  processedTransaction.account_payable_id
                ),
                (0, import_drizzle_orm18.isNotNull)(transactions.company_id)
              )
            ).orderBy((0, import_drizzle_orm18.desc)(transactions.created_at)).limit(1);
            resolvedCompanyId = anyBill?.company_id ? String(anyBill.company_id).trim() : "";
          }
          if (resolvedCompanyId) {
            processedTransaction.company_id = resolvedCompanyId;
          }
        }
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.source_account_id));
        if (!sourceAccount) {
          throw new Error("Source account not found");
        }
        const sourceBalance = parseFloat(sourceAccount.balance.toString());
        if (sourceBalance < paymentAmount) {
          throw new Error(`Insufficient balance. Available balance: ${sourceBalance.toFixed(2)} PKR, Payment amount: ${paymentAmount.toFixed(2)} PKR`);
        }
        const newSourceBalance = sourceBalance - paymentAmount;
        processedTransaction.opening_balance = sourceBalance.toString();
        processedTransaction.closing_balance = newSourceBalance.toString();
        await db.update(accounts).set({
          balance: newSourceBalance,
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.source_account_id));
        const transactionData2 = {
          ...processedTransaction,
          total_amount: accountPayableBalance.toFixed(2),
          paid_amount: paymentAmount.toFixed(2),
          remaining_payment: remainingAfterPayment.toFixed(2),
          opening_balance: sourceBalance.toString(),
          closing_balance: newSourceBalance.toString()
        };
        const [newTransaction2] = await db.insert(transactions).values(transactionData2).returning();
        const paymentInvoiceNumber = processedTransaction.payment_invoice_number?.trim();
        let finalPaymentInvoiceNumber = paymentInvoiceNumber;
        if (!paymentInvoiceNumber || paymentInvoiceNumber === "") {
          const allPayments = await db.select({ payment_invoice_number: transactions.payment_invoice_number }).from(transactions).where(
            (0, import_drizzle_orm18.and)(
              (0, import_drizzle_orm18.inArray)(transactions.type, [
                "pay_able",
                "pay_able_client",
                "advance_purchase_payment"
              ]),
              import_drizzle_orm18.sql`${transactions.payment_invoice_number} IS NOT NULL`,
              import_drizzle_orm18.sql`${transactions.payment_invoice_number} != ''`
            )
          );
          let maxNumber = 0;
          for (const payment of allPayments) {
            if (payment.payment_invoice_number) {
              const match = payment.payment_invoice_number.match(/^PY-0*(\d+)$/);
              if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNumber) {
                  maxNumber = num;
                }
              }
            }
          }
          const nextNumber = maxNumber + 1;
          finalPaymentInvoiceNumber = `PY-${nextNumber.toString().padStart(7, "0")}`;
          await db.update(transactions).set({
            payment_invoice_number: finalPaymentInvoiceNumber,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction2.id));
        }
        newTransaction2.payment_invoice_number = finalPaymentInvoiceNumber || void 0;
        await db.update(transactions).set({
          total_amount: accountPayableBalance.toFixed(2),
          paid_amount: paymentAmount.toFixed(2),
          remaining_payment: remainingAfterPayment.toFixed(2),
          opening_balance: sourceBalance.toString(),
          closing_balance: newSourceBalance.toString(),
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction2.id));
        const [accountPayable] = await db.select({
          id: accountPayables.id,
          balance: accountPayables.balance
        }).from(accountPayables).where((0, import_drizzle_orm18.eq)(accountPayables.id, processedTransaction.account_payable_id));
        const currentPayableBalance = accountPayable?.balance !== null && accountPayable?.balance !== void 0 ? parseFloat(accountPayable.balance.toString()) : 0;
        const newPayableBalance = currentPayableBalance - paymentAmount;
        await db.update(accountPayables).set({
          balance: newPayableBalance.toFixed(2),
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(accountPayables.id, processedTransaction.account_payable_id));
        await adjustApDestinationBalance({
          accountPayableId: processedTransaction.account_payable_id,
          destination: payWarehouse ? "warehouse" : "site",
          accountReceivableId: paySite ? payArId : null,
          delta: -paymentAmount
        });
        await allocateApPaymentToInvoices({
          accountPayableId: processedTransaction.account_payable_id,
          paymentAmount,
          clearFreightFirst: options?.clearFreightFirst === true,
          stockDestination: payWarehouse ? "warehouse" : null,
          accountReceivableId: paySite ? payArId : null
        });
        return newTransaction2;
      }
      if (processedTransaction.type === "pay_able_client" && processedTransaction.source_account_id && processedTransaction.account_receivable_id && processedTransaction.paid_amount) {
        const paymentAmount = parseFloat(processedTransaction.paid_amount.toString());
        const accountReceivableBalance = parseFloat(processedTransaction.total_amount?.toString() || "0");
        const remainingAfterPayment = parseFloat(processedTransaction.remaining_payment?.toString() || "0");
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.source_account_id));
        if (!sourceAccount) {
          throw new Error("Source account not found");
        }
        const sourceBalance = parseFloat(sourceAccount.balance.toString());
        if (sourceBalance < paymentAmount) {
          throw new Error(`Insufficient balance. Available balance: ${sourceBalance.toFixed(2)} PKR, Payment amount: ${paymentAmount.toFixed(2)} PKR`);
        }
        const newSourceBalance = sourceBalance - paymentAmount;
        processedTransaction.opening_balance = sourceBalance.toString();
        processedTransaction.closing_balance = newSourceBalance.toString();
        await db.update(accounts).set({
          balance: newSourceBalance,
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.source_account_id));
        const transactionData2 = {
          ...processedTransaction,
          total_amount: Math.abs(accountReceivableBalance).toFixed(2),
          // Store as positive
          paid_amount: paymentAmount.toFixed(2),
          remaining_payment: remainingAfterPayment.toFixed(2),
          opening_balance: sourceBalance.toString(),
          closing_balance: newSourceBalance.toString()
        };
        const [newTransaction2] = await db.insert(transactions).values(transactionData2).returning();
        const paymentInvoiceNumber = processedTransaction.payment_invoice_number?.trim();
        let finalPaymentInvoiceNumber = paymentInvoiceNumber;
        if (!paymentInvoiceNumber || paymentInvoiceNumber === "") {
          const allPayments = await db.select({ payment_invoice_number: transactions.payment_invoice_number }).from(transactions).where(
            (0, import_drizzle_orm18.and)(
              (0, import_drizzle_orm18.inArray)(transactions.type, [
                "pay_able",
                "pay_able_client",
                "advance_purchase_payment"
              ]),
              import_drizzle_orm18.sql`${transactions.payment_invoice_number} IS NOT NULL`,
              import_drizzle_orm18.sql`${transactions.payment_invoice_number} != ''`
            )
          );
          let maxNumber = 0;
          for (const payment of allPayments) {
            if (payment.payment_invoice_number) {
              const match = payment.payment_invoice_number.match(/^PY-0*(\d+)$/);
              if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNumber) {
                  maxNumber = num;
                }
              }
            }
          }
          const nextNumber = maxNumber + 1;
          finalPaymentInvoiceNumber = `PY-${nextNumber.toString().padStart(7, "0")}`;
          await db.update(transactions).set({
            payment_invoice_number: finalPaymentInvoiceNumber,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction2.id));
        }
        newTransaction2.payment_invoice_number = finalPaymentInvoiceNumber || void 0;
        await db.update(transactions).set({
          total_amount: Math.abs(accountReceivableBalance).toFixed(2),
          // Store as positive
          paid_amount: paymentAmount.toFixed(2),
          remaining_payment: remainingAfterPayment.toFixed(2),
          opening_balance: sourceBalance.toString(),
          closing_balance: newSourceBalance.toString(),
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction2.id));
        const [accountReceivable] = await db.select({
          id: accountReceivables.id,
          balance: accountReceivables.balance
        }).from(accountReceivables).where((0, import_drizzle_orm18.eq)(accountReceivables.id, processedTransaction.account_receivable_id));
        const currentReceivableBalance = accountReceivable?.balance !== null && accountReceivable?.balance !== void 0 ? parseFloat(accountReceivable.balance.toString()) : 0;
        const newReceivableBalance = currentReceivableBalance + paymentAmount;
        await db.update(accountReceivables).set({
          balance: newReceivableBalance.toFixed(2),
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(accountReceivables.id, processedTransaction.account_receivable_id));
        return newTransaction2;
      }
      if (processedTransaction.type === "receive_able" && processedTransaction.destination_account_id && processedTransaction.account_receivable_id && processedTransaction.paid_amount) {
        const receiptAmount = parseFloat(processedTransaction.paid_amount.toString());
        const receiptCompanyId = typeof processedTransaction.company_id === "string" ? processedTransaction.company_id.trim() : "";
        if (!receiptCompanyId) {
          throw new Error("Company is required for client receipts");
        }
        const [receiptCompany] = await db.select({ id: companies.id }).from(companies).where((0, import_drizzle_orm18.eq)(companies.id, receiptCompanyId));
        if (!receiptCompany) {
          throw new Error("Selected company was not found");
        }
        processedTransaction.company_id = receiptCompanyId;
        const [destAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.destination_account_id));
        if (!destAccount) {
          throw new Error("Destination account not found");
        }
        const destBalance = parseFloat(destAccount.balance.toString());
        const newDestBalance = destBalance + receiptAmount;
        const [accountReceivable] = await db.select({
          id: accountReceivables.id,
          balance: accountReceivables.balance
        }).from(accountReceivables).where((0, import_drizzle_orm18.eq)(accountReceivables.id, processedTransaction.account_receivable_id));
        const currentReceivableBalance = accountReceivable?.balance !== null && accountReceivable?.balance !== void 0 ? parseFloat(accountReceivable.balance.toString()) : 0;
        const remainingAfterReceipt = currentReceivableBalance - receiptAmount;
        processedTransaction.total_amount = currentReceivableBalance.toFixed(2);
        processedTransaction.paid_amount = receiptAmount.toFixed(2);
        processedTransaction.remaining_payment = remainingAfterReceipt.toFixed(2);
        processedTransaction.opening_balance = destBalance.toString();
        processedTransaction.closing_balance = newDestBalance.toString();
        await db.update(accounts).set({
          balance: newDestBalance,
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.destination_account_id));
        const [newTransaction2] = await db.insert(transactions).values(processedTransaction).returning();
        const receiptInvoiceNumber = processedTransaction.receipt_invoice_number?.trim();
        let finalReceiptInvoiceNumber = receiptInvoiceNumber;
        if (!receiptInvoiceNumber || receiptInvoiceNumber === "") {
          const [lastReceipt] = await db.select({ receipt_invoice_number: transactions.receipt_invoice_number }).from(transactions).where((0, import_drizzle_orm18.eq)(transactions.type, "receive_able")).orderBy((0, import_drizzle_orm18.desc)(transactions.created_at), (0, import_drizzle_orm18.desc)(transactions.id)).limit(1);
          let nextNumber = 1;
          if (lastReceipt?.receipt_invoice_number) {
            const match = lastReceipt.receipt_invoice_number.match(/^RC-(\d+)$/);
            if (match) {
              nextNumber = parseInt(match[1], 10) + 1;
            }
          }
          finalReceiptInvoiceNumber = `RC-${nextNumber.toString().padStart(7, "0")}`;
          await db.update(transactions).set({
            receipt_invoice_number: finalReceiptInvoiceNumber,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction2.id));
        }
        newTransaction2.receipt_invoice_number = finalReceiptInvoiceNumber || void 0;
        await db.update(transactions).set({
          total_amount: currentReceivableBalance.toFixed(2),
          paid_amount: receiptAmount.toFixed(2),
          remaining_payment: remainingAfterReceipt.toFixed(2),
          opening_balance: destBalance.toString(),
          closing_balance: newDestBalance.toString(),
          company_id: receiptCompanyId,
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction2.id));
        await db.update(accountReceivables).set({
          balance: remainingAfterReceipt.toFixed(2),
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(accountReceivables.id, processedTransaction.account_receivable_id));
        await adjustArCompanyBalance({
          accountReceivableId: processedTransaction.account_receivable_id,
          companyId: receiptCompanyId,
          delta: -receiptAmount
        });
        await allocateArReceiptToInvoices({
          accountReceivableId: processedTransaction.account_receivable_id,
          receiptAmount,
          clearFreightFirst: options?.clearFreightFirst === true,
          companyId: receiptCompanyId
        });
        return newTransaction2;
      }
      if (processedTransaction.type === "receive_able_vendor" && processedTransaction.destination_account_id && processedTransaction.account_payable_id && processedTransaction.paid_amount) {
        const receiptAmount = parseFloat(processedTransaction.paid_amount.toString());
        const [destAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.destination_account_id));
        if (!destAccount) {
          throw new Error("Destination account not found");
        }
        const destBalance = parseFloat(destAccount.balance.toString());
        const newDestBalance = destBalance + receiptAmount;
        const [accountPayable] = await db.select({
          id: accountPayables.id,
          balance: accountPayables.balance
        }).from(accountPayables).where((0, import_drizzle_orm18.eq)(accountPayables.id, processedTransaction.account_payable_id));
        const currentPayableBalance = accountPayable?.balance !== null && accountPayable?.balance !== void 0 ? parseFloat(accountPayable.balance.toString()) : 0;
        const remainingAfterReceipt = currentPayableBalance + receiptAmount;
        processedTransaction.total_amount = Math.abs(currentPayableBalance).toFixed(2);
        processedTransaction.paid_amount = receiptAmount.toFixed(2);
        processedTransaction.remaining_payment = remainingAfterReceipt.toFixed(2);
        processedTransaction.opening_balance = destBalance.toString();
        processedTransaction.closing_balance = newDestBalance.toString();
        await db.update(accounts).set({
          balance: newDestBalance,
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.destination_account_id));
        const [newTransaction2] = await db.insert(transactions).values(processedTransaction).returning();
        const receiptInvoiceNumber = processedTransaction.receipt_invoice_number?.trim();
        let finalReceiptInvoiceNumber = receiptInvoiceNumber;
        if (!receiptInvoiceNumber || receiptInvoiceNumber === "") {
          const allReceipts = await db.select({ receipt_invoice_number: transactions.receipt_invoice_number }).from(transactions).where(
            (0, import_drizzle_orm18.and)(
              (0, import_drizzle_orm18.or)(
                (0, import_drizzle_orm18.eq)(transactions.type, "receive_able"),
                (0, import_drizzle_orm18.eq)(transactions.type, "receive_able_vendor")
              ),
              import_drizzle_orm18.sql`${transactions.receipt_invoice_number} IS NOT NULL`,
              import_drizzle_orm18.sql`${transactions.receipt_invoice_number} != ''`
            )
          );
          let maxNumber = 0;
          for (const receipt of allReceipts) {
            if (receipt.receipt_invoice_number) {
              const match = receipt.receipt_invoice_number.match(/^RC-0*(\d+)$/);
              if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNumber) {
                  maxNumber = num;
                }
              }
            }
          }
          const nextNumber = maxNumber + 1;
          finalReceiptInvoiceNumber = `RC-${nextNumber.toString().padStart(7, "0")}`;
          await db.update(transactions).set({
            receipt_invoice_number: finalReceiptInvoiceNumber,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction2.id));
        }
        newTransaction2.receipt_invoice_number = finalReceiptInvoiceNumber || void 0;
        await db.update(transactions).set({
          total_amount: Math.abs(currentPayableBalance).toFixed(2),
          // Store as positive
          paid_amount: receiptAmount.toFixed(2),
          remaining_payment: remainingAfterReceipt.toFixed(2),
          opening_balance: destBalance.toString(),
          closing_balance: newDestBalance.toString(),
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction2.id));
        await db.update(accountPayables).set({
          balance: remainingAfterReceipt.toFixed(2),
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(accountPayables.id, processedTransaction.account_payable_id));
        return newTransaction2;
      }
      if (processedTransaction.type === "advance_purchase_payment" && processedTransaction.source_account_id && processedTransaction.account_payable_id && processedTransaction.paid_amount) {
        if (!processedTransaction.account_receivable_id) {
          throw new Error("Account receivable is required for advance purchase payment");
        }
        const paymentAmount = parseFloat(processedTransaction.paid_amount.toString());
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.source_account_id));
        if (!sourceAccount) {
          throw new Error("Source account not found");
        }
        const [taggedReceivable] = await db.select({ id: accountReceivables.id }).from(accountReceivables).where((0, import_drizzle_orm18.eq)(accountReceivables.id, processedTransaction.account_receivable_id));
        if (!taggedReceivable) {
          throw new Error("Account receivable not found");
        }
        const sourceBalance = parseFloat(sourceAccount.balance.toString());
        if (sourceBalance < paymentAmount) {
          throw new Error(`Insufficient balance. Available balance: ${sourceBalance.toFixed(2)} PKR, Payment amount: ${paymentAmount.toFixed(2)} PKR`);
        }
        const newSourceBalance = sourceBalance - paymentAmount;
        processedTransaction.opening_balance = sourceBalance.toString();
        processedTransaction.closing_balance = newSourceBalance.toString();
        processedTransaction.total_amount = paymentAmount.toFixed(2);
        processedTransaction.paid_amount = paymentAmount.toFixed(2);
        processedTransaction.remaining_payment = "0.00";
        await db.update(accounts).set({
          balance: newSourceBalance,
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.source_account_id));
        const [newTransaction2] = await db.insert(transactions).values(processedTransaction).returning();
        const paymentInvoiceNumber = processedTransaction.payment_invoice_number?.trim();
        let finalPaymentInvoiceNumber = paymentInvoiceNumber;
        if (!paymentInvoiceNumber || paymentInvoiceNumber === "") {
          const allPayments = await db.select({ payment_invoice_number: transactions.payment_invoice_number }).from(transactions).where(
            (0, import_drizzle_orm18.and)(
              (0, import_drizzle_orm18.inArray)(transactions.type, [
                "pay_able",
                "pay_able_client",
                "advance_purchase_payment"
              ]),
              import_drizzle_orm18.sql`${transactions.payment_invoice_number} IS NOT NULL`,
              import_drizzle_orm18.sql`${transactions.payment_invoice_number} != ''`
            )
          );
          let maxNumber = 0;
          for (const payment of allPayments) {
            if (payment.payment_invoice_number) {
              const match = payment.payment_invoice_number.match(/^PY-0*(\d+)$/);
              if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNumber) maxNumber = num;
              }
            }
          }
          finalPaymentInvoiceNumber = `PY-${(maxNumber + 1).toString().padStart(7, "0")}`;
          await db.update(transactions).set({
            payment_invoice_number: finalPaymentInvoiceNumber,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction2.id));
        }
        newTransaction2.payment_invoice_number = finalPaymentInvoiceNumber || void 0;
        const [accountPayable] = await db.select({
          id: accountPayables.id,
          balance: accountPayables.balance
        }).from(accountPayables).where((0, import_drizzle_orm18.eq)(accountPayables.id, processedTransaction.account_payable_id));
        const currentPayableBalance = accountPayable?.balance !== null && accountPayable?.balance !== void 0 ? parseFloat(accountPayable.balance.toString()) : 0;
        const newPayableBalance = currentPayableBalance - paymentAmount;
        await db.update(accountPayables).set({
          balance: newPayableBalance.toFixed(2),
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(accountPayables.id, processedTransaction.account_payable_id));
        return newTransaction2;
      }
      if (processedTransaction.type === "advance_sale_payment" && processedTransaction.destination_account_id && processedTransaction.account_receivable_id && processedTransaction.paid_amount) {
        const receiptAmount = parseFloat(processedTransaction.paid_amount.toString());
        const advanceCompanyId = typeof processedTransaction.company_id === "string" ? processedTransaction.company_id.trim() : "";
        if (!advanceCompanyId) {
          throw new Error("Company is required for advance payment from client");
        }
        const [advanceCompany] = await db.select({ id: companies.id }).from(companies).where((0, import_drizzle_orm18.eq)(companies.id, advanceCompanyId));
        if (!advanceCompany) {
          throw new Error("Selected company was not found");
        }
        processedTransaction.company_id = advanceCompanyId;
        const [destAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.destination_account_id));
        if (!destAccount) {
          throw new Error("Destination account not found");
        }
        const destBalance = parseFloat(destAccount.balance.toString());
        const newDestBalance = destBalance + receiptAmount;
        const [accountReceivable] = await db.select({
          id: accountReceivables.id,
          balance: accountReceivables.balance
        }).from(accountReceivables).where((0, import_drizzle_orm18.eq)(accountReceivables.id, processedTransaction.account_receivable_id));
        const currentReceivableBalance = accountReceivable?.balance !== null && accountReceivable?.balance !== void 0 ? parseFloat(accountReceivable.balance.toString()) : 0;
        const remainingAfterReceipt = currentReceivableBalance - receiptAmount;
        processedTransaction.total_amount = receiptAmount.toFixed(2);
        processedTransaction.paid_amount = receiptAmount.toFixed(2);
        processedTransaction.remaining_payment = "0.00";
        processedTransaction.opening_balance = destBalance.toString();
        processedTransaction.closing_balance = newDestBalance.toString();
        await db.update(accounts).set({
          balance: newDestBalance,
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.destination_account_id));
        const [newTransaction2] = await db.insert(transactions).values(processedTransaction).returning();
        const receiptInvoiceNumber = processedTransaction.receipt_invoice_number?.trim();
        let finalReceiptInvoiceNumber = receiptInvoiceNumber;
        if (!receiptInvoiceNumber || receiptInvoiceNumber === "") {
          const allReceipts = await db.select({ receipt_invoice_number: transactions.receipt_invoice_number }).from(transactions).where(
            (0, import_drizzle_orm18.and)(
              (0, import_drizzle_orm18.eq)(transactions.type, "advance_sale_payment"),
              import_drizzle_orm18.sql`${transactions.receipt_invoice_number} IS NOT NULL`
            )
          );
          let maxNumber = 0;
          for (const receipt of allReceipts) {
            if (receipt.receipt_invoice_number) {
              const match = receipt.receipt_invoice_number.match(/^RCP_(\d+)$/);
              if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNumber) {
                  maxNumber = num;
                }
              }
            }
          }
          const nextNumber = maxNumber + 1;
          finalReceiptInvoiceNumber = `RCP_${nextNumber.toString().padStart(7, "0")}`;
          await db.update(transactions).set({
            receipt_invoice_number: finalReceiptInvoiceNumber,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction2.id));
          newTransaction2.receipt_invoice_number = finalReceiptInvoiceNumber;
        }
        await db.update(accountReceivables).set({
          balance: remainingAfterReceipt.toFixed(2),
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(accountReceivables.id, processedTransaction.account_receivable_id));
        await adjustArCompanyBalance({
          accountReceivableId: processedTransaction.account_receivable_id,
          companyId: advanceCompanyId,
          delta: -receiptAmount
        });
        return newTransaction2;
      }
      const expenseTypes = ["payroll", "fixed_utility", "fixed_expense", "miscellaneous"];
      if (expenseTypes.includes(processedTransaction.type) && processedTransaction.source_account_id && processedTransaction.paid_amount) {
        const expenseAmount = parseFloat(processedTransaction.paid_amount.toString());
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.source_account_id));
        if (!sourceAccount) {
          throw new Error("Source account not found");
        }
        const sourceBalance = parseFloat(sourceAccount.balance.toString());
        if (sourceBalance < expenseAmount) {
          throw new Error(`Insufficient balance. Available balance: ${sourceBalance.toFixed(2)} PKR, Transaction amount: ${expenseAmount.toFixed(2)} PKR`);
        }
        const newSourceBalance = sourceBalance - expenseAmount;
        processedTransaction.opening_balance = sourceBalance.toString();
        processedTransaction.closing_balance = newSourceBalance.toString();
        processedTransaction.total_amount = processedTransaction.paid_amount;
        await db.update(accounts).set({
          balance: newSourceBalance,
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.source_account_id));
        const [newTransaction2] = await db.insert(transactions).values(processedTransaction).returning();
        return newTransaction2;
      }
      if (processedTransaction.type === "deposit" && processedTransaction.destination_account_id && processedTransaction.paid_amount) {
        const depositAmount = parseFloat(processedTransaction.paid_amount.toString());
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.destination_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const newBalance = currentBalance + depositAmount;
          processedTransaction.opening_balance = currentBalance.toString();
          processedTransaction.closing_balance = newBalance.toString();
          processedTransaction.total_amount = processedTransaction.paid_amount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.destination_account_id));
        }
      }
      const [newTransaction] = await db.insert(transactions).values(processedTransaction).returning();
      return newTransaction;
    } catch (error) {
      console.error("Error in createTransaction service:", error);
      throw error;
    }
  },
  // Update transaction
  async updateTransaction(id, transactionData) {
    try {
      const [existingTransaction] = await db.select().from(transactions).where((0, import_drizzle_orm18.eq)(transactions.id, id));
      if (!existingTransaction) {
        return null;
      }
      if (existingTransaction.type === "transfer_out" || existingTransaction.type === "transfer_in") {
        throw new Error("Transfer transactions cannot be updated. Please delete and recreate the transfer.");
      }
      await this.reverseTransactionBalance(existingTransaction);
      const processedTransaction = await insertWithDefaults("transactions", transactionData);
      if (transactionData.total_amount !== void 0 || transactionData.paid_amount !== void 0 || transactionData.freight_amount !== void 0 || transactionData.freight_paid !== void 0 || transactionData.freight_source_account_id !== void 0) {
        const frAmt = toNumber(
          transactionData.freight_amount ?? processedTransaction.freight_amount ?? existingTransaction.freight_amount
        );
        const frPaid = (transactionData.freight_paid ?? processedTransaction.freight_paid ?? existingTransaction.freight_paid) === true;
        const frSrc = transactionData.freight_source_account_id ?? processedTransaction.freight_source_account_id ?? existingTransaction.freight_source_account_id ?? null;
        const txnType = processedTransaction.type ?? existingTransaction.type;
        const isSaleTxn = txnType === "sale" || txnType === "advance_sale_inventory";
        const clientPaidFreightDirect = frPaid && frAmt > 0 && !frSrc;
        const remaining = calculateOutstandingWithFreight({
          totalAmount: transactionData.total_amount ?? processedTransaction.total_amount ?? existingTransaction.total_amount,
          paidAmount: transactionData.paid_amount ?? processedTransaction.paid_amount ?? existingTransaction.paid_amount,
          freightAmount: frAmt,
          freightPaid: frPaid,
          billFreightToClient: isSaleTxn && frAmt > 0 && !clientPaidFreightDirect
        });
        processedTransaction.remaining_payment = remaining.toFixed(2);
      }
      if (processedTransaction.type === "deposit" && processedTransaction.destination_account_id && processedTransaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.destination_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const depositAmount = parseFloat(processedTransaction.paid_amount.toString());
          const newBalance = currentBalance + depositAmount;
          processedTransaction.opening_balance = currentBalance.toString();
          processedTransaction.closing_balance = newBalance.toString();
          processedTransaction.total_amount = processedTransaction.paid_amount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.destination_account_id));
        }
      }
      const expenseTypes = ["payroll", "fixed_utility", "fixed_expense", "miscellaneous"];
      if (expenseTypes.includes(processedTransaction.type) && processedTransaction.source_account_id && processedTransaction.paid_amount) {
        const expenseAmount = parseFloat(processedTransaction.paid_amount.toString());
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.source_account_id));
        if (!sourceAccount) {
          throw new Error("Source account not found");
        }
        const sourceBalance = parseFloat(sourceAccount.balance.toString());
        if (sourceBalance < expenseAmount) {
          throw new Error(`Insufficient balance. Available balance: ${sourceBalance.toFixed(2)} PKR, Transaction amount: ${expenseAmount.toFixed(2)} PKR`);
        }
        const newSourceBalance = sourceBalance - expenseAmount;
        processedTransaction.opening_balance = sourceBalance.toString();
        processedTransaction.closing_balance = newSourceBalance.toString();
        processedTransaction.total_amount = processedTransaction.paid_amount;
        await db.update(accounts).set({
          balance: newSourceBalance,
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.source_account_id));
      }
      if (processedTransaction.type === "transfer" && processedTransaction.source_account_id && processedTransaction.destination_account_id && processedTransaction.paid_amount) {
        const transferAmount = parseFloat(processedTransaction.paid_amount.toString());
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.source_account_id));
        const [destAccount] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.destination_account_id));
        if (sourceAccount && destAccount) {
          const sourceBalance = parseFloat(sourceAccount.balance.toString());
          const destBalance = parseFloat(destAccount.balance.toString());
          const newSourceBalance = sourceBalance - transferAmount;
          const newDestBalance = destBalance + transferAmount;
          processedTransaction.opening_balance = sourceBalance.toString();
          processedTransaction.closing_balance = newSourceBalance.toString();
          await db.update(accounts).set({
            balance: newSourceBalance,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.source_account_id));
          await db.update(accounts).set({
            balance: newDestBalance,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.destination_account_id));
        }
      }
      const [updatedTransaction] = await db.update(transactions).set({
        ...processedTransaction,
        updated_at: import_drizzle_orm18.sql`now()`
      }).where((0, import_drizzle_orm18.eq)(transactions.id, id)).returning();
      return updatedTransaction || null;
    } catch (error) {
      console.error("Error in updateTransaction service:", error);
      throw error;
    }
  },
  // Delete transaction
  async deleteTransaction(id) {
    try {
      const [existingTransaction] = await db.select().from(transactions).where((0, import_drizzle_orm18.eq)(transactions.id, id));
      if (!existingTransaction) {
        return {
          success: false,
          message: "Transaction not found"
        };
      }
      if (existingTransaction.type === "transfer_out" || existingTransaction.type === "transfer_in") {
        const relatedTransactionType = existingTransaction.type === "transfer_out" ? "transfer_in" : "transfer_out";
        const whereConditions = [(0, import_drizzle_orm18.eq)(transactions.type, relatedTransactionType)];
        if (existingTransaction.total_amount) {
          whereConditions.push((0, import_drizzle_orm18.eq)(transactions.total_amount, existingTransaction.total_amount));
        }
        if (existingTransaction.date) {
          whereConditions.push((0, import_drizzle_orm18.eq)(transactions.date, existingTransaction.date));
        }
        const [relatedTransaction] = whereConditions.length > 1 ? await db.select().from(transactions).where((0, import_drizzle_orm18.and)(...whereConditions)) : await db.select().from(transactions).where(whereConditions[0]);
        if (relatedTransaction) {
          await this.reverseTransactionBalance(existingTransaction);
          await this.reverseTransactionBalance(relatedTransaction);
          await db.delete(transactions).where((0, import_drizzle_orm18.eq)(transactions.id, id));
          await db.delete(transactions).where((0, import_drizzle_orm18.eq)(transactions.id, relatedTransaction.id));
          return {
            success: true,
            message: "Transfer transaction deleted successfully (both transfer out and transfer in)"
          };
        } else {
          await this.reverseTransactionBalance(existingTransaction);
          const result2 = await db.delete(transactions).where((0, import_drizzle_orm18.eq)(transactions.id, id));
          const deleted2 = (result2.rowCount ?? 0) > 0;
          return {
            success: deleted2,
            message: deleted2 ? "Transfer transaction deleted successfully" : "Transaction not found"
          };
        }
      }
      await this.reverseTransactionBalance(existingTransaction);
      const result = await db.delete(transactions).where((0, import_drizzle_orm18.eq)(transactions.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      return {
        success: deleted,
        message: deleted ? "Transaction deleted successfully" : "Transaction not found"
      };
    } catch (error) {
      console.error("Error in deleteTransaction service:", error);
      throw error;
    }
  },
  // Helper method to reverse transaction balance changes
  async reverseTransactionBalance(transaction) {
    try {
      if (transaction.type === "deposit" && transaction.destination_account_id && transaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, transaction.destination_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const depositAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance - depositAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, transaction.destination_account_id));
        }
      }
      if (transaction.type === "deposit" && transaction.source_account_id && transaction.paid_amount && !transaction.destination_account_id) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, transaction.source_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const depositAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance - depositAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, transaction.source_account_id));
        }
      }
      if (transaction.type === "deposit" && transaction.destination_account_id && transaction.total_amount && !transaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, transaction.destination_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const depositAmount = parseFloat(transaction.total_amount.toString());
          const newBalance = currentBalance - depositAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, transaction.destination_account_id));
        }
      }
      if (transaction.type === "transfer_out" && transaction.source_account_id && transaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, transaction.source_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const transferAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance + transferAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, transaction.source_account_id));
        }
      }
      if (transaction.type === "transfer_in" && transaction.destination_account_id && transaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, transaction.destination_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const transferAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance - transferAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, transaction.destination_account_id));
        }
      }
      if (transaction.type === "advance_purchase_payment" && transaction.source_account_id && transaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, transaction.source_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const paymentAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance + paymentAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, transaction.source_account_id));
        }
        if (transaction.account_payable_id) {
          const [accountPayable] = await db.select({ id: accountPayables.id, balance: accountPayables.balance }).from(accountPayables).where((0, import_drizzle_orm18.eq)(accountPayables.id, transaction.account_payable_id));
          if (accountPayable) {
            const currentPayableBalance = parseFloat(accountPayable.balance.toString());
            const paymentAmount = parseFloat(transaction.paid_amount.toString());
            const newPayableBalance = currentPayableBalance + paymentAmount;
            await db.update(accountPayables).set({
              balance: newPayableBalance.toFixed(2),
              updated_at: import_drizzle_orm18.sql`now()`
            }).where((0, import_drizzle_orm18.eq)(accountPayables.id, transaction.account_payable_id));
          }
        }
      }
      if (transaction.type === "advance_sale_payment" && transaction.destination_account_id && transaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, transaction.destination_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const receiptAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance - receiptAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, transaction.destination_account_id));
        }
        if (transaction.account_receivable_id) {
          const [accountReceivable] = await db.select({ id: accountReceivables.id, balance: accountReceivables.balance }).from(accountReceivables).where((0, import_drizzle_orm18.eq)(accountReceivables.id, transaction.account_receivable_id));
          if (accountReceivable) {
            const currentReceivableBalance = parseFloat(accountReceivable.balance.toString());
            const receiptAmount = parseFloat(transaction.paid_amount.toString());
            const newReceivableBalance = currentReceivableBalance + receiptAmount;
            await db.update(accountReceivables).set({
              balance: newReceivableBalance.toFixed(2),
              updated_at: import_drizzle_orm18.sql`now()`
            }).where((0, import_drizzle_orm18.eq)(accountReceivables.id, transaction.account_receivable_id));
          }
        }
      }
      const expenseTypes = ["payroll", "fixed_utility", "fixed_expense", "miscellaneous"];
      if (expenseTypes.includes(transaction.type) && transaction.source_account_id && transaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, transaction.source_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const expenseAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance + expenseAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, transaction.source_account_id));
        }
      }
    } catch (error) {
      console.error("Error reversing transaction balance:", error);
      throw error;
    }
  },
  // Get transactions by type
  async getTransactionsByType(type) {
    try {
      const transactionsList = await db.select().from(transactions).where((0, import_drizzle_orm18.eq)(transactions.type, type)).orderBy((0, import_drizzle_orm18.desc)(transactions.created_at));
      return transactionsList;
    } catch (error) {
      console.error("Error in getTransactionsByType service:", error);
      throw error;
    }
  },
  // Get transactions by account
  async getTransactionsByAccount(accountId) {
    try {
      const transactionsList = await db.select().from(transactions).where(
        (0, import_drizzle_orm18.or)(
          (0, import_drizzle_orm18.eq)(transactions.source_account_id, accountId),
          (0, import_drizzle_orm18.eq)(transactions.destination_account_id, accountId)
        )
      ).orderBy((0, import_drizzle_orm18.desc)(transactions.created_at));
      return transactionsList;
    } catch (error) {
      console.error("Error in getTransactionsByAccount service:", error);
      throw error;
    }
  },
  // Get transactions by account payable
  async getTransactionsByAccountPayable(accountPayableId, transactionType) {
    try {
      const filters = {
        account_payable_id: accountPayableId
      };
      if (transactionType) {
        filters.type = transactionType;
      }
      const transactionsList = await this.getAllTransactions(filters);
      return transactionsList;
    } catch (error) {
      console.error("Error in getTransactionsByAccountPayable service:", error);
      throw error;
    }
  },
  // Get all payment transactions (pay_able) with vendor info and filtering
  async getPaymentTransactions(filters) {
    try {
      const conditions = [(0, import_drizzle_orm18.eq)(transactions.type, "pay_able")];
      if (filters?.account_payable_id) {
        conditions.push((0, import_drizzle_orm18.eq)(transactions.account_payable_id, filters.account_payable_id));
      }
      if (filters?.date_from) {
        conditions.push((0, import_drizzle_orm18.gte)(transactions.date, new Date(filters.date_from)));
      }
      if (filters?.date_to) {
        const dateTo = new Date(filters.date_to);
        dateTo.setHours(23, 59, 59, 999);
        conditions.push((0, import_drizzle_orm18.lte)(transactions.date, dateTo));
      }
      let query = db.select({
        id: transactions.id,
        type: transactions.type,
        account_payable_id: transactions.account_payable_id,
        source_account_id: transactions.source_account_id,
        total_amount: transactions.total_amount,
        paid_amount: transactions.paid_amount,
        remaining_payment: transactions.remaining_payment,
        freight_amount: transactions.freight_amount,
        freight_paid: transactions.freight_paid,
        description: transactions.description,
        mode_of_payment: transactions.mode_of_payment,
        date: transactions.date,
        payment_invoice_number: transactions.payment_invoice_number,
        created_at: transactions.created_at,
        updated_at: transactions.updated_at,
        accountPayable: {
          id: accountPayables.id,
          name: accountPayables.name,
          number: accountPayables.number,
          city: accountPayables.city,
          address: accountPayables.address
        }
        // payables table removed - use transactions.remaining instead
      }).from(transactions).leftJoin(accountPayables, (0, import_drizzle_orm18.eq)(transactions.account_payable_id, accountPayables.id)).where((0, import_drizzle_orm18.and)(...conditions)).orderBy((0, import_drizzle_orm18.desc)(transactions.date), (0, import_drizzle_orm18.desc)(transactions.created_at));
      let transactionsList;
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        transactionsList = await query.limit(filters.limit).offset(offset);
      } else {
        transactionsList = await query;
      }
      return transactionsList;
    } catch (error) {
      console.error("Error in getPaymentTransactions service:", error);
      throw error;
    }
  },
  // Get transactions by account receivable
  async getTransactionsByAccountReceivable(accountReceivableId) {
    try {
      const transactionsList = await db.select().from(transactions).where((0, import_drizzle_orm18.eq)(transactions.account_receivable_id, accountReceivableId)).orderBy((0, import_drizzle_orm18.desc)(transactions.created_at));
      return transactionsList;
    } catch (error) {
      console.error("Error in getTransactionsByAccountReceivable service:", error);
      throw error;
    }
  },
  // Get transactions by purchaser
  async getTransactionsByPurchaser(purchaserId) {
    try {
      const transactionsList = await db.select().from(transactions).where((0, import_drizzle_orm18.eq)(transactions.purchaser_id, purchaserId)).orderBy((0, import_drizzle_orm18.desc)(transactions.created_at));
      return transactionsList;
    } catch (error) {
      console.error("Error in getTransactionsByPurchaser service:", error);
      throw error;
    }
  },
  // Search transactions
  async searchTransactions(searchTerm) {
    try {
      const transactionsList = await db.select().from(transactions).where(
        (0, import_drizzle_orm18.or)(
          (0, import_drizzle_orm18.like)(transactions.description, `%${searchTerm}%`)
        )
      ).orderBy((0, import_drizzle_orm18.desc)(transactions.created_at));
      return transactionsList;
    } catch (error) {
      console.error("Error in searchTransactions service:", error);
      throw error;
    }
  },
  // Get recent transactions
  async getRecentTransactions(limit = 10) {
    try {
      const transactionsList = await db.select().from(transactions).orderBy((0, import_drizzle_orm18.desc)(transactions.created_at)).limit(limit);
      return transactionsList;
    } catch (error) {
      console.error("Error in getRecentTransactions service:", error);
      throw error;
    }
  },
  // Create sale transaction with multiple products
  async createSaleTransactionWithProducts(transactionData, products, options) {
    try {
      const execute = async (tx) => {
        const totalSaleAmount = products.reduce((sum, product) => {
          return sum + parseFloat(product.total_amount);
        }, 0);
        const advancePayment = parseFloat(transactionData.paid_amount?.toString() || "0");
        let freightAmount = toNumber(transactionData.freight_amount);
        let freightPaid = transactionData.freight_paid === true;
        let freightSourceAccountId = transactionData.freight_source_account_id || null;
        if (freightPaid && freightAmount > 0 && !freightSourceAccountId) {
          freightSourceAccountId = null;
        }
        if (!freightPaid || freightAmount <= 0) {
          freightSourceAccountId = null;
        }
        const totalBillAmount = parseFloat(transactionData.total_amount?.toString() || totalSaleAmount.toString());
        const clientPaidFreightDirect = freightPaid && freightAmount > 0 && !freightSourceAccountId;
        const remainingPayment = calculateOutstandingWithFreight({
          totalAmount: totalBillAmount,
          paidAmount: advancePayment,
          freightAmount,
          freightPaid,
          billFreightToClient: freightAmount > 0 && !clientPaidFreightDirect
        });
        const destinationAccountId = transactionData.destination_account_id || null;
        const saleCompanyId = typeof transactionData.company_id === "string" ? transactionData.company_id.trim() : "";
        if (!saleCompanyId) {
          throw new Error("Company is required for sale transactions");
        }
        const [saleCompanyRow] = await tx.select({ id: companies.id }).from(companies).where((0, import_drizzle_orm18.eq)(companies.id, saleCompanyId));
        if (!saleCompanyRow) {
          throw new Error("Company not found");
        }
        const isDispatchSale = transactionData.stock_destination === "client";
        const transactionType = isDispatchSale ? "dispatch_sale" : transactionData.type === "advance_sale_inventory" || transactionData.type === "sale" ? transactionData.type : "sale";
        const saleFreightRemaining = freightAmount > 0 && !clientPaidFreightDirect ? freightAmount : 0;
        const processedTransaction = await insertWithDefaults("transactions", {
          ...transactionData,
          type: transactionType,
          total_amount: totalBillAmount.toString(),
          paid_amount: advancePayment.toString(),
          // CRITICAL: Set paid_amount correctly
          remaining_payment: remainingPayment.toFixed(2),
          destination_account_id: destinationAccountId,
          // CRITICAL: Preserve destination_account_id
          company_id: saleCompanyId,
          freight_amount: freightAmount.toFixed(2),
          freight_paid: freightPaid,
          freight_remaining: saleFreightRemaining.toFixed(2),
          freight_source_account_id: freightSourceAccountId
        });
        if (advancePayment > 0 && !destinationAccountId) {
          throw new Error(
            "Receiving account (destination) is required when sale paid amount is greater than 0"
          );
        }
        let currentBalance = 0;
        let newBalance = 0;
        let freightAccountOpening = 0;
        let freightAccountClosing = 0;
        if (advancePayment > 0 && destinationAccountId) {
          const [account] = await tx.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, destinationAccountId));
          if (!account) {
            throw new Error("Destination account not found");
          }
          currentBalance = parseFloat(account.balance.toString());
          const sameAccountFreight = freightPaid && freightAmount > 0 && freightSourceAccountId === destinationAccountId ? freightAmount : 0;
          newBalance = currentBalance + advancePayment - sameAccountFreight;
          if (newBalance < 0) {
            throw new Error("Insufficient balance in the selected account after freight");
          }
        }
        if (freightPaid && freightAmount > 0 && freightSourceAccountId) {
          const [freightAccount] = await tx.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, freightSourceAccountId));
          if (!freightAccount) {
            throw new Error("Freight source account not found");
          }
          freightAccountOpening = parseFloat(freightAccount.balance.toString());
          if (freightSourceAccountId === destinationAccountId && advancePayment > 0) {
            freightAccountClosing = newBalance;
          } else {
            freightAccountClosing = freightAccountOpening - freightAmount;
            if (freightAccountClosing < 0) {
              throw new Error("Insufficient balance in the freight payment account");
            }
          }
        }
        const goodsCashMoved = advancePayment > 0 && !!destinationAccountId;
        const freightCashMoved = freightPaid && freightAmount > 0 && !!freightSourceAccountId;
        if (goodsCashMoved) {
          processedTransaction.opening_balance = currentBalance.toString();
          processedTransaction.closing_balance = newBalance.toString();
        } else if (freightCashMoved) {
          processedTransaction.opening_balance = freightAccountOpening.toString();
          processedTransaction.closing_balance = freightAccountClosing.toString();
        } else {
          processedTransaction.opening_balance = currentBalance.toString();
          processedTransaction.closing_balance = newBalance.toString();
        }
        const [newTransaction] = await tx.insert(transactions).values(processedTransaction).returning();
        const saleInvoiceNumber = processedTransaction.sale_invoice_number?.trim();
        let finalSaleInvoiceNumber = saleInvoiceNumber;
        if (!saleInvoiceNumber || saleInvoiceNumber === "") {
          const allSales = await tx.select({ sale_invoice_number: transactions.sale_invoice_number }).from(transactions).where(
            (0, import_drizzle_orm18.and)(
              (0, import_drizzle_orm18.or)(
                (0, import_drizzle_orm18.eq)(transactions.type, "sale"),
                (0, import_drizzle_orm18.eq)(transactions.type, "advance_sale_inventory"),
                (0, import_drizzle_orm18.eq)(transactions.type, "dispatch_sale")
              ),
              import_drizzle_orm18.sql`${transactions.sale_invoice_number} IS NOT NULL`
            )
          );
          let maxNumber = 0;
          for (const sale of allSales) {
            if (sale.sale_invoice_number) {
              const match = sale.sale_invoice_number.match(/^SL_(\d+)$/);
              if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNumber) {
                  maxNumber = num;
                }
              }
            }
          }
          const nextNumber = maxNumber + 1;
          finalSaleInvoiceNumber = `SL_${nextNumber.toString().padStart(7, "0")}`;
          await tx.update(transactions).set({
            sale_invoice_number: finalSaleInvoiceNumber,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction.id));
        }
        newTransaction.sale_invoice_number = finalSaleInvoiceNumber || void 0;
        const productJunctions = [];
        let totalProfitLoss = 0;
        for (const product of products) {
          if (!product.batchAllocations || product.batchAllocations.length === 0) {
            throw new Error(`No batches selected for product ${product.product_id}. Please select at least one batch.`);
          }
          const sumOfBatchQuantities = product.batchAllocations.reduce((sum, alloc) => {
            return sum + parseFloat(alloc.quantity);
          }, 0);
          const totalQuantity = parseFloat(product.total_quantity);
          if (Math.abs(sumOfBatchQuantities - totalQuantity) > 0.01) {
            throw new Error(`Total quantity (${totalQuantity}) does not match sum of batch quantities (${sumOfBatchQuantities}) for product ${product.product_id}`);
          }
          const [currentProduct] = await tx.select().from(productsInventory).where((0, import_drizzle_orm18.eq)(productsInventory.id, product.product_id));
          if (!currentProduct) {
            throw new Error(`Product with ID ${product.product_id} not found`);
          }
          if (currentProduct.company_id !== saleCompanyId) {
            throw new Error(
              `Product "${currentProduct.name}" does not belong to the selected company`
            );
          }
          const currentQuantity = parseFloat(currentProduct.quantity.toString());
          const saleQuantity = totalQuantity;
          const salePricePerUnit = parseFloat(product.sale_price_per_unit);
          const discountPerUnit = product.discount_per_unit ? parseFloat(product.discount_per_unit) : 0;
          const discountedUnitPrice = salePricePerUnit - discountPerUnit;
          let warehouseQtySold = 0;
          for (const allocation of product.batchAllocations) {
            const [batch] = await tx.select().from(batchInventory).where((0, import_drizzle_orm18.eq)(batchInventory.id, allocation.batch_id));
            if (!batch) {
              throw new Error(`Batch with ID ${allocation.batch_id} not found`);
            }
            if (batch.product_id !== product.product_id) {
              throw new Error(`Batch ${allocation.batch_id} does not belong to product ${product.product_id}`);
            }
            const batchLocation = batch.location || "warehouse";
            if (batchLocation === "at_client") {
              if (!processedTransaction.account_receivable_id) {
                throw new Error(`Cannot sell at-client batch ${allocation.batch_id} without account receivable on the sale`);
              }
              if (batch.location_account_receivable_id !== processedTransaction.account_receivable_id) {
                throw new Error(`Batch ${allocation.batch_id} is at another client and cannot be sold to this account receivable`);
              }
            } else {
              warehouseQtySold += parseFloat(allocation.quantity);
            }
            const batchAvailableQty = parseFloat(batch.available_quantity.toString());
            const requestedQty = parseFloat(allocation.quantity);
            if (requestedQty <= 0) {
              throw new Error(`Sale quantity must be greater than 0 for batch ${allocation.batch_id}`);
            }
            if (batchAvailableQty < requestedQty) {
              throw new Error(`Insufficient quantity in batch ${allocation.batch_id}. Available: ${batchAvailableQty}, Requested: ${requestedQty}`);
            }
          }
          if (warehouseQtySold > currentQuantity + 0.01) {
            throw new Error(`Insufficient warehouse inventory for product ${currentProduct.name}. Available: ${currentQuantity}, Required: ${warehouseQtySold}`);
          }
          const newQuantity = currentQuantity - warehouseQtySold;
          const junctionData = {
            transaction_id: newTransaction.id,
            product_id: product.product_id,
            quantity: product.total_quantity,
            quantity_before: currentQuantity.toString(),
            quantity_after: newQuantity.toString(),
            unit: product.unit || "",
            per_unit_rate: discountedUnitPrice.toFixed(2),
            // Store discounted price
            unit_price: discountedUnitPrice.toFixed(2),
            // Store discounted price
            total_amount: product.total_amount,
            type: transactionType,
            // sale | advance_sale_inventory | dispatch_sale
            notes: `${transactionType === "dispatch_sale" ? "Dispatch sale" : transactionType === "advance_sale_inventory" ? "Advance sale inventory" : "Sale"} transaction - ${newTransaction.id}`,
            discount: product.discount || null,
            // NEW: Total discount amount
            discount_per_unit: product.discount_per_unit || null,
            // NEW: Discount per unit
            company_id: currentProduct.company_id || null
          };
          const processedJunction = await insertWithDefaults("transaction_product_junction", junctionData);
          const [productJunction] = await tx.insert(transactionProductJunction).values(processedJunction).returning();
          productJunctions.push(productJunction);
          let productProfitLoss = 0;
          for (const allocation of product.batchAllocations) {
            const [batch] = await tx.select().from(batchInventory).where((0, import_drizzle_orm18.eq)(batchInventory.id, allocation.batch_id));
            if (!batch) {
              throw new Error(`Batch with ID ${allocation.batch_id} not found`);
            }
            const quantitySold = parseFloat(allocation.quantity);
            const goodsCost = parseFloat(batch.purchase_price_per_unit.toString());
            const freightPerUnit = parseFloat(String(batch.freight_per_unit ?? 0)) || 0;
            const costBasis = transactionType === "dispatch_sale" ? goodsCost : goodsCost + freightPerUnit;
            const batchQBefore = parseFloat(batch.available_quantity.toString());
            const batchQAfter = batchQBefore - quantitySold;
            const profitLoss = (discountedUnitPrice - costBasis) * quantitySold;
            productProfitLoss += profitLoss;
            await batchInventoryService.updateBatchQuantity(batch.id, -quantitySold, tx);
            const saleJunctionData = {
              transaction_id: newTransaction.id,
              product_id: product.product_id,
              batch_id: batch.id,
              quantity: quantitySold.toFixed(2),
              q_before: batchQBefore.toFixed(2),
              q_after: batchQAfter.toFixed(2),
              purchase_price: costBasis.toFixed(2),
              sale_price: discountedUnitPrice.toFixed(2),
              // Store discounted price
              profit_loss: profitLoss.toFixed(2),
              // Can be negative
              type: transactionType,
              // Use the transaction type (sale or advance_sale_inventory)
              transaction_product_id: productJunction.id
            };
            const processedSaleJunction = await insertWithDefaults("transaction_product_sale_junction", saleJunctionData);
            await tx.insert(transactionProductSaleJunction).values(processedSaleJunction);
          }
          totalProfitLoss += productProfitLoss;
        }
        if (totalProfitLoss !== 0) {
          await tx.update(transactions).set({
            profit_loss: totalProfitLoss.toFixed(2),
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction.id));
          newTransaction.profit_loss = totalProfitLoss.toFixed(2);
        }
        if (advancePayment > 0 && destinationAccountId) {
          await tx.update(accounts).set({
            balance: newBalance,
            // balance is a number/real type, not string
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, destinationAccountId));
        }
        if (freightPaid && freightAmount > 0 && freightSourceAccountId && !(freightSourceAccountId === destinationAccountId && advancePayment > 0)) {
          await tx.update(accounts).set({
            balance: freightAccountClosing,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, freightSourceAccountId));
        }
        if (!processedTransaction.account_receivable_id) {
          throw new Error("Account Receivable ID is required for sale transactions");
        }
        const remainingAmount = remainingPayment;
        if (remainingAmount !== 0) {
          const [accountReceivable] = await tx.select({
            id: accountReceivables.id,
            balance: accountReceivables.balance
          }).from(accountReceivables).where((0, import_drizzle_orm18.eq)(accountReceivables.id, processedTransaction.account_receivable_id));
          const currentReceivableBalance = accountReceivable?.balance !== null && accountReceivable?.balance !== void 0 ? parseFloat(accountReceivable.balance.toString()) : 0;
          const newReceivableBalance = currentReceivableBalance + remainingAmount;
          await tx.update(accountReceivables).set({
            balance: newReceivableBalance.toFixed(2),
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accountReceivables.id, processedTransaction.account_receivable_id));
          await adjustArCompanyBalance({
            accountReceivableId: processedTransaction.account_receivable_id,
            companyId: saleCompanyId,
            delta: remainingAmount,
            tx
          });
        }
        return {
          transaction: newTransaction,
          productJunctions
          // inventoryHistory removed - no longer created
        };
      };
      if (options?.tx) {
        return await execute(options.tx);
      }
      return await db.transaction(execute);
    } catch (error) {
      console.error("Error in createSaleTransactionWithProducts service:", error);
      throw error;
    }
  },
  // Create purchase transaction with multiple products
  async createPurchaseTransactionWithProducts(transactionData, products, options) {
    try {
      const execute = async (tx) => {
        let totalDiscountedAmount = 0;
        const productDiscountCalculations = products.map((product) => {
          const originalPerUnitRate = parseFloat(product.per_unit_rate);
          const originalTotalAmount = parseFloat(product.total_amount);
          const purchaseQuantity = parseFloat(product.quantity);
          const discountAmount = product.discount ? parseFloat(product.discount) : 0;
          const discountPerUnit = product.discount_per_unit ? parseFloat(product.discount_per_unit) : 0;
          let discountedPerUnitRate = originalPerUnitRate;
          let discountedTotalAmount = originalTotalAmount;
          if (discountPerUnit > 0) {
            discountedPerUnitRate = originalPerUnitRate - discountPerUnit;
            discountedTotalAmount = discountedPerUnitRate * purchaseQuantity;
          } else if (discountAmount > 0) {
            discountedTotalAmount = originalTotalAmount - discountAmount;
            discountedPerUnitRate = purchaseQuantity > 0 ? discountedTotalAmount / purchaseQuantity : originalPerUnitRate;
          }
          discountedPerUnitRate = Math.max(0, discountedPerUnitRate);
          discountedTotalAmount = Math.max(0, discountedTotalAmount);
          totalDiscountedAmount += discountedTotalAmount;
          return {
            ...product,
            discountPerUnit: discountPerUnit > 0 ? discountPerUnit : purchaseQuantity > 0 && discountAmount > 0 ? discountAmount / purchaseQuantity : 0,
            discountedPerUnitRate,
            discountedTotalAmount
          };
        });
        const processedTransaction = await insertWithDefaults("transactions", transactionData);
        const stockDestination = processedTransaction.stock_destination === "client" ? "client" : "warehouse";
        if (stockDestination === "client") {
          if (!processedTransaction.account_receivable_id) {
            throw new Error("Account receivable is required when stock destination is client");
          }
        } else {
          processedTransaction.account_receivable_id = null;
        }
        processedTransaction.stock_destination = stockDestination;
        const companyId = typeof processedTransaction.company_id === "string" ? processedTransaction.company_id.trim() : "";
        if (!companyId) {
          throw new Error("Company is required for purchase transactions");
        }
        if (!processedTransaction.purchaser_id) {
          throw new Error("Purchaser is required when company is set on a purchase");
        }
        const [companyRow] = await tx.select({
          id: companies.id,
          purchaser_id: companies.purchaser_id
        }).from(companies).where((0, import_drizzle_orm18.eq)(companies.id, companyId));
        if (!companyRow) {
          throw new Error("Company not found");
        }
        if (companyRow.purchaser_id !== processedTransaction.purchaser_id) {
          throw new Error("Selected company is not assigned to this purchaser");
        }
        processedTransaction.company_id = companyId;
        const totalBillAmount = totalDiscountedAmount;
        const advancePayment = parseFloat(processedTransaction.paid_amount?.toString() || "0");
        const freightAmount = toNumber(processedTransaction.freight_amount);
        const freightPaid = processedTransaction.freight_paid === true;
        const freightSourceAccountId = processedTransaction.freight_source_account_id || null;
        if (freightAmount > 0 && freightPaid && freightSourceAccountId) {
        } else if (freightAmount > 0 && freightPaid && !freightSourceAccountId) {
          processedTransaction.freight_source_account_id = null;
        } else if (freightAmount > 0 && !freightPaid) {
          processedTransaction.freight_source_account_id = null;
        } else if (freightSourceAccountId) {
          processedTransaction.freight_source_account_id = null;
        }
        const remainingPayment = calculateOutstandingWithFreight({
          totalAmount: totalBillAmount,
          paidAmount: advancePayment,
          freightAmount,
          freightPaid
          // true for company/client → freight not added to AP remaining
        });
        if (stockDestination === "client") {
          processedTransaction.type = "dispatch_purchase";
        } else if (!advancePayment || advancePayment === 0) {
          processedTransaction.type = "advance_purchase_inventory";
        } else {
          processedTransaction.type = "purchase";
        }
        processedTransaction.total_amount = totalBillAmount.toString();
        processedTransaction.paid_amount = advancePayment.toString();
        processedTransaction.remaining_payment = remainingPayment.toFixed(2);
        processedTransaction.remaining = remainingPayment.toFixed(2);
        processedTransaction.freight_remaining = (freightAmount > 0 && !freightPaid ? freightAmount : 0).toFixed(2);
        let currentBalance = 0;
        let newBalance = 0;
        if (advancePayment > 0 && processedTransaction.source_account_id) {
          const [account] = await tx.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.source_account_id));
          if (!account) {
            throw new Error("Source account not found");
          }
          currentBalance = parseFloat(account.balance.toString());
          const sameAccountFreight = freightPaid && freightAmount > 0 && freightSourceAccountId === processedTransaction.source_account_id ? freightAmount : 0;
          newBalance = currentBalance - advancePayment - sameAccountFreight;
          if (newBalance < 0) {
            throw new Error("Insufficient balance in the selected account");
          }
        }
        let freightAccountOpening = 0;
        let freightAccountClosing = 0;
        if (freightPaid && freightAmount > 0 && freightSourceAccountId) {
          const [freightAccount] = await tx.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, freightSourceAccountId));
          if (!freightAccount) {
            throw new Error("Freight source account not found");
          }
          freightAccountOpening = parseFloat(freightAccount.balance.toString());
          if (freightSourceAccountId === processedTransaction.source_account_id && advancePayment > 0) {
            freightAccountClosing = newBalance;
          } else {
            freightAccountClosing = freightAccountOpening - freightAmount;
            if (freightAccountClosing < 0) {
              throw new Error("Insufficient balance in the freight payment account");
            }
          }
        }
        const goodsCashMoved = advancePayment > 0 && !!processedTransaction.source_account_id;
        const freightCashMoved = freightPaid && freightAmount > 0 && !!freightSourceAccountId;
        if (goodsCashMoved) {
          processedTransaction.opening_balance = currentBalance.toString();
          processedTransaction.closing_balance = newBalance.toString();
        } else if (freightCashMoved) {
          processedTransaction.opening_balance = freightAccountOpening.toString();
          processedTransaction.closing_balance = freightAccountClosing.toString();
        } else {
          processedTransaction.opening_balance = currentBalance.toString();
          processedTransaction.closing_balance = newBalance.toString();
        }
        const [newTransaction] = await tx.insert(transactions).values(processedTransaction).returning();
        const purchaseInvoiceNumber = processedTransaction.purchase_invoice_number?.trim();
        let finalPurchaseInvoiceNumber = purchaseInvoiceNumber;
        if ((!purchaseInvoiceNumber || purchaseInvoiceNumber === "") && newTransaction.id) {
          const transactionId = newTransaction.id.replace(/-/g, "");
          const last7Digits = transactionId.slice(-7).padStart(7).padStart(7, "0");
          finalPurchaseInvoiceNumber = `PI_${last7Digits}`;
          await tx.update(transactions).set({
            purchase_invoice_number: finalPurchaseInvoiceNumber,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction.id));
        }
        newTransaction.purchase_invoice_number = finalPurchaseInvoiceNumber || void 0;
        if (advancePayment > 0 && processedTransaction.source_account_id) {
          await tx.update(accounts).set({
            balance: newBalance,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, processedTransaction.source_account_id));
        }
        if (freightPaid && freightAmount > 0 && freightSourceAccountId && !(freightSourceAccountId === processedTransaction.source_account_id && advancePayment > 0)) {
          await tx.update(accounts).set({
            balance: freightAccountClosing,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, freightSourceAccountId));
        }
        const productJunctions = [];
        const createdBatches = [];
        const purchaseTotalQty = productDiscountCalculations.reduce(
          (sum, p) => sum + parseFloat(p.quantity || "0"),
          0
        );
        const freightPerUnitAll = freightAmount > 0 && purchaseTotalQty > 0 ? freightAmount / purchaseTotalQty : 0;
        for (const productCalc of productDiscountCalculations) {
          const [currentProduct] = await tx.select().from(productsInventory).where((0, import_drizzle_orm18.eq)(productsInventory.id, productCalc.product_id));
          if (!currentProduct) {
            throw new Error(`Product with ID ${productCalc.product_id} not found`);
          }
          if (currentProduct.company_id !== companyId) {
            throw new Error(
              `Product "${currentProduct.name}" does not belong to the selected company`
            );
          }
          const currentQuantity = parseFloat(currentProduct.quantity.toString());
          const purchaseQuantity = parseFloat(productCalc.quantity);
          const discountedPerUnitRate = productCalc.discountedPerUnitRate;
          const discountedTotalAmount = productCalc.discountedTotalAmount;
          const lineDiscountPerUnit = Number(productCalc.discountPerUnit) || 0;
          const lineFreightAmount = freightPerUnitAll * purchaseQuantity;
          const newQuantity = stockDestination === "warehouse" ? currentQuantity + purchaseQuantity : currentQuantity;
          const batchNumber = await batchInventoryService.generateBatchNumber(
            productCalc.product_id,
            tx
          );
          const batchData = {
            product_id: productCalc.product_id,
            batch_number: batchNumber,
            original_quantity: purchaseQuantity.toString(),
            available_quantity: purchaseQuantity.toString(),
            purchase_price_per_unit: discountedPerUnitRate.toFixed(2),
            purchase_total_price: discountedTotalAmount.toFixed(2),
            discount_per_unit: lineDiscountPerUnit.toFixed(2),
            freight_per_unit: freightPerUnitAll.toFixed(4),
            freight_amount: lineFreightAmount.toFixed(2),
            transaction_id: newTransaction.id,
            purchaser_id: processedTransaction.purchaser_id || null,
            purchase_date: processedTransaction.date || (/* @__PURE__ */ new Date()).toISOString(),
            status: "active",
            location: stockDestination === "client" ? "at_client" : "warehouse",
            location_account_receivable_id: stockDestination === "client" ? processedTransaction.account_receivable_id : null,
            unit: currentProduct.unit || void 0
          };
          const newBatch = await batchInventoryService.createBatch(batchData, tx);
          createdBatches.push(newBatch);
          const junctionData = {
            transaction_id: newTransaction.id,
            product_id: productCalc.product_id,
            quantity: productCalc.quantity,
            quantity_before: currentQuantity.toString(),
            // NEW
            quantity_after: newQuantity.toString(),
            // NEW
            unit: productCalc.unit || "",
            per_unit_rate: discountedPerUnitRate.toFixed(2),
            unit_price: discountedPerUnitRate.toFixed(2),
            // NEW: Store discounted per unit rate
            total_amount: discountedTotalAmount.toFixed(2),
            // NEW: Store discounted total amount
            batch_id: newBatch.id,
            // NEW
            notes: `Purchase transaction - ${newTransaction.id} - Batch: ${batchNumber}${stockDestination === "client" ? " - Dispatched to client" : ""}`,
            // NEW
            type: processedTransaction.type || "purchase",
            discount: productCalc.discount || null,
            // NEW: Total discount amount
            discount_per_unit: productCalc.discount_per_unit || null,
            // NEW: Discount per unit
            company_id: currentProduct.company_id || null
            // inventory_history_id removed - no longer needed
          };
          const processedJunction = await insertWithDefaults("transaction_product_junction", junctionData);
          const [productJunction] = await tx.insert(transactionProductJunction).values(processedJunction).returning();
          productJunctions.push(productJunction);
        }
        if (processedTransaction.account_payable_id) {
          const remainingAmount = parseFloat(processedTransaction.remaining_payment?.toString() || "0");
          const [accountPayable] = await tx.select({
            id: accountPayables.id,
            balance: accountPayables.balance
          }).from(accountPayables).where((0, import_drizzle_orm18.eq)(accountPayables.id, processedTransaction.account_payable_id));
          const currentBalance2 = accountPayable?.balance !== null && accountPayable?.balance !== void 0 ? parseFloat(accountPayable.balance.toString()) : 0;
          const newBalance2 = currentBalance2 + remainingAmount;
          await tx.update(accountPayables).set({
            balance: newBalance2.toFixed(2),
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accountPayables.id, processedTransaction.account_payable_id));
          if (remainingAmount !== 0) {
            if (stockDestination === "client" && processedTransaction.account_receivable_id) {
              await adjustApDestinationBalance({
                accountPayableId: processedTransaction.account_payable_id,
                destination: "site",
                accountReceivableId: processedTransaction.account_receivable_id,
                delta: remainingAmount,
                tx
              });
            } else {
              await adjustApDestinationBalance({
                accountPayableId: processedTransaction.account_payable_id,
                destination: "warehouse",
                delta: remainingAmount,
                tx
              });
            }
          }
        }
        return {
          transaction: newTransaction,
          productJunctions,
          batches: createdBatches
        };
      };
      if (options?.tx) {
        return await execute(options.tx);
      }
      return await db.transaction(execute);
    } catch (error) {
      console.error("Error in createPurchaseTransactionWithProducts service:", error);
      throw error;
    }
  },
  /**
   * Purchase with optional same-moment sale (dispatch logistics).
   * Runs in one DB transaction when saleProducts are provided.
   */
  async createPurchaseWithDispatchAndOptionalSale(purchaseTransaction, purchaseProducts, salePayload) {
    return await db.transaction(async (tx) => {
      const purchase = await this.createPurchaseTransactionWithProducts(
        purchaseTransaction,
        purchaseProducts,
        { tx }
      );
      if (!salePayload) {
        return { purchase };
      }
      const saleArId = salePayload.transaction.account_receivable_id || purchaseTransaction.account_receivable_id;
      if (!saleArId) {
        throw new Error("Account receivable is required when recording sale with dispatch");
      }
      const saleProducts = salePayload.products.map((product) => {
        if (product.batchAllocations && product.batchAllocations.length > 0) {
          return {
            ...product,
            batchAllocations: product.batchAllocations
          };
        }
        const matchingBatches = purchase.batches.filter(
          (b) => b.product_id === product.product_id
        );
        if (matchingBatches.length === 0) {
          throw new Error(`No purchase batch found for product ${product.product_id}`);
        }
        return {
          ...product,
          batchAllocations: matchingBatches.map((b) => ({
            batch_id: b.id,
            quantity: b.available_quantity?.toString?.() || String(b.available_quantity)
          }))
        };
      });
      const purchaseFreight = toNumber(purchase.transaction.freight_amount);
      const purchaseFreightPaid = purchase.transaction.freight_paid === true;
      const purchaseFreightSource = purchase.transaction.freight_source_account_id || null;
      const clientPaidFreight = purchaseFreight > 0 && purchaseFreightPaid && !purchaseFreightSource;
      const billFreightToClient = purchaseFreight > 0 && !clientPaidFreight;
      const salePaid = toNumber(salePayload.transaction.paid_amount);
      const saleTotal = toNumber(salePayload.transaction.total_amount);
      let saleFreightAmount = 0;
      let saleFreightPaid = false;
      if (clientPaidFreight) {
        saleFreightAmount = purchaseFreight;
        saleFreightPaid = true;
      } else if (billFreightToClient) {
        const fromSale = toNumber(salePayload.transaction.freight_amount);
        saleFreightAmount = fromSale > 0 ? fromSale : purchaseFreight;
        if (saleFreightAmount + 5e-3 < purchaseFreight) {
          throw new Error(
            `Client-billed freight (${saleFreightAmount.toFixed(2)}) cannot be less than freight cost (${purchaseFreight.toFixed(2)})`
          );
        }
        saleFreightPaid = false;
      } else {
        saleFreightAmount = toNumber(salePayload.transaction.freight_amount);
        saleFreightPaid = false;
      }
      const saleRemaining = calculateOutstandingWithFreight({
        totalAmount: saleTotal,
        paidAmount: salePaid,
        freightAmount: saleFreightAmount,
        freightPaid: saleFreightPaid
      });
      const sale = await this.createSaleTransactionWithProducts(
        {
          ...salePayload.transaction,
          account_receivable_id: saleArId,
          // Same company scope as the purchase (for future ledger isolation)
          company_id: purchase.transaction.company_id || purchaseTransaction.company_id || null,
          purchaser_id: purchase.transaction.purchaser_id || purchaseTransaction.purchaser_id || null,
          // Same dispatch as the purchase — must appear on Client Dispatch table
          stock_destination: "client",
          freight_amount: saleFreightAmount.toFixed(2),
          freight_paid: saleFreightPaid,
          freight_source_account_id: null,
          remaining_payment: saleRemaining.toFixed(2)
        },
        saleProducts,
        { tx }
      );
      return { purchase, sale };
    });
  },
  // Get transaction statistics
  async getTransactionStats(filters) {
    try {
      if (filters?.company_ids && filters.company_ids.length === 0) {
        return {
          totalTransactions: 0,
          totalAmount: 0,
          averageAmount: 0,
          maxAmount: 0,
          minAmount: 0,
          typeStats: [],
          modeStats: [],
          freightPaidCount: 0,
          freightPaidGross: 0,
          freightRecovered: 0,
          freightPaidTotal: 0,
          freightBilledIncome: 0
        };
      }
      const scopeParts = [(0, import_drizzle_orm18.ne)(transactions.type, MIGRATION_OPENING_TYPE)];
      if (filters?.company_ids && filters.company_ids.length > 0) {
        scopeParts.push((0, import_drizzle_orm18.inArray)(transactions.company_id, filters.company_ids));
      }
      if (filters?.purchaser_id) {
        scopeParts.push((0, import_drizzle_orm18.eq)(transactions.purchaser_id, filters.purchaser_id));
      }
      const companyScope = scopeParts.length === 1 ? scopeParts[0] : (0, import_drizzle_orm18.and)(...scopeParts);
      const [totalCountResult] = await db.select({ count: (0, import_drizzle_orm18.count)() }).from(transactions).where(companyScope);
      const [totalAmountResult] = await db.select({
        totalAmount: import_drizzle_orm18.sql`COALESCE(SUM(${transactions.total_amount}), 0)`,
        averageAmount: import_drizzle_orm18.sql`COALESCE(AVG(${transactions.total_amount}), 0)`,
        maxAmount: import_drizzle_orm18.sql`COALESCE(MAX(${transactions.total_amount}), 0)`,
        minAmount: import_drizzle_orm18.sql`COALESCE(MIN(${transactions.total_amount}), 0)`
      }).from(transactions).where(companyScope);
      const typeStats = await db.select({
        type: transactions.type,
        count: (0, import_drizzle_orm18.count)(),
        totalAmount: import_drizzle_orm18.sql`COALESCE(SUM(${transactions.total_amount}), 0)`
      }).from(transactions).where(companyScope).groupBy(transactions.type).orderBy((0, import_drizzle_orm18.desc)((0, import_drizzle_orm18.count)()));
      const modeStats = await db.select({
        mode_of_payment: transactions.mode_of_payment,
        count: (0, import_drizzle_orm18.count)(),
        totalAmount: import_drizzle_orm18.sql`COALESCE(SUM(${transactions.total_amount}), 0)`
      }).from(transactions).where(
        companyScope ? (0, import_drizzle_orm18.and)(import_drizzle_orm18.sql`${transactions.mode_of_payment} IS NOT NULL`, companyScope) : import_drizzle_orm18.sql`${transactions.mode_of_payment} IS NOT NULL`
      ).groupBy(transactions.mode_of_payment).orderBy((0, import_drizzle_orm18.desc)((0, import_drizzle_orm18.count)()));
      const [freightPaidGrossResult] = await db.select({
        count: (0, import_drizzle_orm18.count)(),
        totalAmount: import_drizzle_orm18.sql`COALESCE(SUM(${transactions.freight_amount}), 0)`
      }).from(transactions).where(
        (0, import_drizzle_orm18.and)(
          import_drizzle_orm18.sql`COALESCE(${transactions.freight_amount}, 0) > 0`,
          import_drizzle_orm18.sql`(
              (
                ${transactions.freight_paid} = true
                AND ${transactions.freight_source_account_id} IS NOT NULL
              )
              OR (
                ${transactions.freight_paid} = false
                AND ${transactions.type} IN ('purchase', 'advance_purchase_inventory', 'dispatch_purchase')
              )
            )`,
          companyScope
        )
      );
      const [settlementFreightResult] = await db.select({
        count: (0, import_drizzle_orm18.count)(),
        totalAmount: import_drizzle_orm18.sql`COALESCE(SUM(ABS(CAST(${transactions.profit_loss} AS NUMERIC))), 0)`
      }).from(transactions).where(
        (0, import_drizzle_orm18.and)(
          import_drizzle_orm18.sql`CAST(${transactions.profit_loss} AS NUMERIC) < 0`,
          import_drizzle_orm18.sql`${transactions.type} IN (
              'dispatch_return_freight_settlement',
              'dispatch_outbound_freight_settlement'
            )`,
          companyScope
        )
      );
      const [freightRecoveredResult] = await db.select({
        totalAmount: import_drizzle_orm18.sql`COALESCE(SUM(${transactions.freight_amount}), 0)`
      }).from(transactions).where(
        (0, import_drizzle_orm18.and)(
          import_drizzle_orm18.sql`COALESCE(${transactions.freight_amount}, 0) > 0`,
          (0, import_drizzle_orm18.inArray)(transactions.type, [
            "sale",
            "advance_sale_inventory",
            "dispatch_sale"
          ]),
          import_drizzle_orm18.sql`(
              ${transactions.freight_paid} = false
              OR (
                ${transactions.freight_paid} = true
                AND ${transactions.freight_source_account_id} IS NOT NULL
              )
            )`,
          companyScope
        )
      );
      const freightPaidGross = (Number(freightPaidGrossResult?.totalAmount) || 0) + (Number(settlementFreightResult?.totalAmount) || 0);
      const freightRecovered = Number(freightRecoveredResult?.totalAmount) || 0;
      const freightPaidTotal = Math.max(0, freightPaidGross - freightRecovered);
      const freightBilledIncome = Math.max(0, freightRecovered - freightPaidGross);
      return {
        totalTransactions: totalCountResult.count,
        totalAmount: totalAmountResult.totalAmount,
        averageAmount: totalAmountResult.averageAmount,
        maxAmount: totalAmountResult.maxAmount,
        minAmount: totalAmountResult.minAmount,
        typeStats: typeStats.map((stat) => ({
          type: stat.type,
          count: stat.count,
          totalAmount: stat.totalAmount
        })),
        modeStats: modeStats.map((stat) => ({
          mode_of_payment: stat.mode_of_payment,
          count: stat.count,
          totalAmount: stat.totalAmount
        })),
        freightPaidCount: (freightPaidGrossResult?.count || 0) + (settlementFreightResult?.count || 0),
        freightPaidGross,
        freightRecovered,
        freightPaidTotal,
        freightBilledIncome
      };
    } catch (error) {
      console.error("Error in getTransactionStats service:", error);
      throw error;
    }
  },
  // Create purchase return transaction
  async createPurchaseReturnTransaction(transactionData, returns, existingTx) {
    const { batchInventoryService: batchInventoryService2 } = await Promise.resolve().then(() => (init_batchInventoryService(), batchInventoryService_exports));
    const isDispatchVendorLeg = transactionData.stock_destination === "client" || !!transactionData.account_receivable_id;
    const allowTxnReturnFreight = !isDispatchVendorLeg;
    const execute = async (tx) => {
      try {
        if (!transactionData.destination_account_id) {
          throw new Error("Destination account is required for purchase return");
        }
        if (!returns || returns.length === 0) {
          throw new Error("At least one product return is required");
        }
        let returnCompanyId = typeof transactionData.company_id === "string" ? transactionData.company_id.trim() : "";
        if (!returnCompanyId && returns[0]?.batch_id) {
          const [batchRow] = await tx.select({
            product_id: batchInventory.product_id,
            purchase_transaction_id: batchInventory.transaction_id
          }).from(batchInventory).where((0, import_drizzle_orm18.eq)(batchInventory.id, returns[0].batch_id)).limit(1);
          if (batchRow?.purchase_transaction_id) {
            const [origPurchase] = await tx.select({ company_id: transactions.company_id }).from(transactions).where((0, import_drizzle_orm18.eq)(transactions.id, batchRow.purchase_transaction_id)).limit(1);
            if (origPurchase?.company_id) {
              returnCompanyId = String(origPurchase.company_id).trim();
            }
          }
          if (!returnCompanyId && batchRow?.product_id) {
            const [prod] = await tx.select({ company_id: productsInventory.company_id }).from(productsInventory).where((0, import_drizzle_orm18.eq)(productsInventory.id, batchRow.product_id)).limit(1);
            if (prod?.company_id) {
              returnCompanyId = String(prod.company_id).trim();
            }
          }
        }
        if (!returnCompanyId) {
          throw new Error(
            "Company is required for purchase returns (set on original purchase or return payload)"
          );
        }
        const [destinationAccount] = await tx.select().from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, transactionData.destination_account_id));
        if (!destinationAccount) {
          throw new Error("Destination account not found");
        }
        const freightAmount = allowTxnReturnFreight ? toNumber(transactionData.freight_amount) : 0;
        const freightPaid = allowTxnReturnFreight ? transactionData.freight_paid === true : false;
        const freightSourceAccountId = allowTxnReturnFreight && freightAmount > 0 && freightPaid ? transactionData.freight_source_account_id || null : null;
        const rawCompanyShare = transactionData.freight_company_share;
        const freightCompanyShare = rawCompanyShare !== void 0 && rawCompanyShare !== null && rawCompanyShare !== "" ? toNumber(rawCompanyShare) : freightPaid && freightSourceAccountId ? freightAmount : 0;
        const { freight_company_share: _fcs, ...transactionDataForInsert } = transactionData;
        const freightCashDebitPreview = freightAmount > 0 && freightPaid && !!freightSourceAccountId ? Math.max(0, freightCompanyShare) : 0;
        const isFreightSplit = freightCashDebitPreview > 5e-3 && freightAmount - freightCashDebitPreview > 5e-3;
        const persistedFreightAmount = isFreightSplit ? freightCashDebitPreview : freightAmount;
        const processedTransaction = await insertWithDefaults("transactions", {
          ...transactionDataForInsert,
          type: isDispatchVendorLeg ? "dispatch_purchase_return" : "purchase_return",
          paid_amount: transactionData.paid_amount || "0.00",
          freight_amount: persistedFreightAmount.toFixed(2),
          freight_paid: freightAmount > 0 ? freightPaid : false,
          freight_source_account_id: freightSourceAccountId,
          company_id: returnCompanyId
        });
        const totalAmount = parseFloat(processedTransaction.total_amount?.toString() || "0");
        const paidAmount = parseFloat(processedTransaction.paid_amount?.toString() || "0");
        processedTransaction.remaining_payment = (totalAmount - paidAmount).toFixed(2);
        const currentDestBalance = parseFloat(destinationAccount.balance.toString());
        let newDestBalance = currentDestBalance + paidAmount;
        let freightAccountOpening = 0;
        let freightAccountClosing = 0;
        const freightCashDebit = freightCashDebitPreview;
        const freightCashMoved = freightCashDebit > 5e-3;
        if (freightCashMoved) {
          if (freightSourceAccountId === transactionData.destination_account_id) {
            newDestBalance = currentDestBalance + paidAmount - freightCashDebit;
            if (newDestBalance < 0) {
              throw new Error(
                `Insufficient balance to pay return freight of ${freightCashDebit.toFixed(2)}. Account balance ${currentDestBalance.toFixed(2)} + return received ${paidAmount.toFixed(2)} is not enough after freight.`
              );
            }
            freightAccountOpening = currentDestBalance;
            freightAccountClosing = newDestBalance;
          } else {
            const [freightAccount] = await tx.select({ id: accounts.id, name: accounts.name, balance: accounts.balance }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, freightSourceAccountId));
            if (!freightAccount) {
              throw new Error("Freight source account not found");
            }
            freightAccountOpening = parseFloat(freightAccount.balance.toString());
            freightAccountClosing = freightAccountOpening - freightCashDebit;
            if (freightAccountClosing < 0) {
              throw new Error(
                `Insufficient balance to pay return freight of ${freightCashDebit.toFixed(2)} from "${freightAccount.name}". Available balance: ${freightAccountOpening.toFixed(2)}.`
              );
            }
          }
        }
        if (paidAmount !== 0 || freightCashMoved && freightSourceAccountId === transactionData.destination_account_id) {
          processedTransaction.opening_balance = currentDestBalance.toString();
          processedTransaction.closing_balance = newDestBalance.toString();
        } else if (freightCashMoved) {
          processedTransaction.opening_balance = freightAccountOpening.toString();
          processedTransaction.closing_balance = freightAccountClosing.toString();
        } else {
          processedTransaction.opening_balance = currentDestBalance.toString();
          processedTransaction.closing_balance = newDestBalance.toString();
        }
        const [newTransaction] = await tx.insert(transactions).values(processedTransaction).returning();
        const purchaseReturnInvoiceNumber = processedTransaction.purchase_invoice_number?.trim();
        let finalPurchaseReturnInvoiceNumber = purchaseReturnInvoiceNumber;
        if (!purchaseReturnInvoiceNumber || purchaseReturnInvoiceNumber === "") {
          const allPurchaseReturns = await tx.select({ purchase_invoice_number: transactions.purchase_invoice_number }).from(transactions).where(
            (0, import_drizzle_orm18.and)(
              (0, import_drizzle_orm18.or)(
                (0, import_drizzle_orm18.eq)(transactions.type, "purchase_return"),
                (0, import_drizzle_orm18.eq)(transactions.type, "dispatch_purchase_return")
              ),
              import_drizzle_orm18.sql`${transactions.purchase_invoice_number} IS NOT NULL`,
              import_drizzle_orm18.sql`${transactions.purchase_invoice_number} != ''`
            )
          );
          let maxNumber = 0;
          for (const row of allPurchaseReturns) {
            if (row.purchase_invoice_number) {
              const match = row.purchase_invoice_number.match(/^PR_(\d+)$/);
              if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNumber) maxNumber = num;
              }
            }
          }
          finalPurchaseReturnInvoiceNumber = `PR_${(maxNumber + 1).toString().padStart(7, "0")}`;
          await tx.update(transactions).set({
            purchase_invoice_number: finalPurchaseReturnInvoiceNumber,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction.id));
          newTransaction.purchase_invoice_number = finalPurchaseReturnInvoiceNumber;
        }
        let accountPayableId = null;
        const productJunctions = [];
        const notesParts = [];
        let totalProfitLoss = 0;
        let inboundFreightLoss = 0;
        for (const returnItem of returns) {
          const [batch] = await tx.select().from(batchInventory).where((0, import_drizzle_orm18.eq)(batchInventory.id, returnItem.batch_id));
          if (!batch) {
            throw new Error(`Batch with ID ${returnItem.batch_id} not found`);
          }
          const availableQty = parseFloat(batch.available_quantity.toString());
          const returnQty = parseFloat(returnItem.quantity);
          if (returnQty > availableQty) {
            throw new Error(`Return quantity (${returnQty}) cannot exceed available quantity (${availableQty}) for batch ${batch.batch_number}`);
          }
          const returnPricePerUnit = parseFloat(returnItem.price_per_unit);
          const purchasePricePerUnit = parseFloat(batch.purchase_price_per_unit.toString());
          const itemProfitLoss = (returnPricePerUnit - purchasePricePerUnit) * returnQty;
          totalProfitLoss += itemProfitLoss;
          const [purchaseTransaction] = await tx.select({
            account_payable_id: transactions.account_payable_id,
            freight_amount: transactions.freight_amount,
            freight_paid: transactions.freight_paid
          }).from(transactions).where((0, import_drizzle_orm18.eq)(transactions.id, batch.transaction_id));
          if (!purchaseTransaction) {
            throw new Error(`Original purchase transaction not found for batch ${batch.batch_number}`);
          }
          if (!accountPayableId) {
            accountPayableId = purchaseTransaction.account_payable_id;
          } else if (accountPayableId !== purchaseTransaction.account_payable_id) {
            throw new Error("All batches must be from the same vendor for a single return transaction");
          }
          if (allowTxnReturnFreight) {
            const purchaseFreightAmt = toNumber(purchaseTransaction.freight_amount);
            const purchaseFreightUnpaid = purchaseFreightAmt > 0 && purchaseTransaction.freight_paid !== true;
            if (purchaseFreightUnpaid) {
              const [qtyRow] = await tx.select({
                total_qty: import_drizzle_orm18.sql`COALESCE(SUM(${batchInventory.original_quantity}::numeric), 0)`
              }).from(batchInventory).where((0, import_drizzle_orm18.eq)(batchInventory.transaction_id, batch.transaction_id));
              const purchaseQty = Number(qtyRow?.total_qty) || 0;
              if (purchaseQty > 0) {
                inboundFreightLoss += purchaseFreightAmt * (returnQty / purchaseQty);
              }
            }
          }
          const [product] = await tx.select().from(productsInventory).where((0, import_drizzle_orm18.eq)(productsInventory.id, batch.product_id));
          if (!product) {
            throw new Error(`Product with ID ${batch.product_id} not found`);
          }
          const currentProductQty = parseFloat(product.quantity.toString());
          await batchInventoryService2.reduceBatchQuantity(returnItem.batch_id, returnQty, tx);
          const [productAfter] = await tx.select({ quantity: productsInventory.quantity }).from(productsInventory).where((0, import_drizzle_orm18.eq)(productsInventory.id, batch.product_id));
          const newProductQty = parseFloat(productAfter?.quantity?.toString() || "0");
          const junctionData = {
            transaction_id: newTransaction.id,
            product_id: batch.product_id,
            quantity: (-returnQty).toString(),
            // Negative for return
            quantity_before: currentProductQty.toFixed(2),
            quantity_after: newProductQty.toFixed(2),
            unit: product.unit || null,
            per_unit_rate: returnItem.price_per_unit,
            unit_price: returnItem.price_per_unit,
            total_amount: returnItem.total_amount,
            batch_id: returnItem.batch_id,
            notes: returnItem.discount || returnItem.discount_per_unit ? `Discount: ${returnItem.discount || "0"}, Per Unit: ${returnItem.discount_per_unit || "0"}` : null,
            type: isDispatchVendorLeg ? "dispatch_purchase_return" : "purchase_return",
            discount: returnItem.discount || null,
            discount_per_unit: returnItem.discount_per_unit || null,
            company_id: product.company_id || null
          };
          const processedJunction = await insertWithDefaults("transaction_product_junction", junctionData);
          const [newJunction] = await tx.insert(transactionProductJunction).values(processedJunction).returning();
          productJunctions.push(newJunction);
          const productNote = `Purchase return of ${product.name} | ${returnQty} | ${returnItem.price_per_unit}/unit | ${returnItem.total_amount}`;
          notesParts.push(productNote);
        }
        let finalNote = notesParts.join("\n");
        if (transactionData.description) {
          finalNote = `${finalNote}
${transactionData.description}`;
        }
        await tx.update(transactions).set({
          account_payable_id: accountPayableId,
          description: finalNote,
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction.id));
        if (accountPayableId) {
          const [accountPayable] = await tx.select().from(accountPayables).where((0, import_drizzle_orm18.eq)(accountPayables.id, accountPayableId));
          if (accountPayable) {
            const currentBalance = parseFloat(accountPayable.balance.toString());
            const returnAmount = parseFloat(processedTransaction.remaining_payment?.toString() || "0");
            const newBalance = currentBalance - returnAmount;
            await tx.update(accountPayables).set({
              balance: newBalance.toFixed(2),
              updated_at: import_drizzle_orm18.sql`now()`
            }).where((0, import_drizzle_orm18.eq)(accountPayables.id, accountPayableId));
            if (returnAmount !== 0) {
              const retDest = processedTransaction.stock_destination;
              const retAr = processedTransaction.account_receivable_id;
              if (retDest === "client" && retAr) {
                await adjustApDestinationBalance({
                  accountPayableId,
                  destination: "site",
                  accountReceivableId: String(retAr),
                  delta: -returnAmount,
                  tx
                });
              } else {
                await adjustApDestinationBalance({
                  accountPayableId,
                  destination: "warehouse",
                  delta: -returnAmount,
                  tx
                });
              }
            }
          }
        }
        await tx.update(accounts).set({
          balance: newDestBalance.toFixed(2),
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(accounts.id, transactionData.destination_account_id));
        if (freightCashMoved && freightSourceAccountId && freightSourceAccountId !== transactionData.destination_account_id) {
          await tx.update(accounts).set({
            balance: freightAccountClosing.toFixed(2),
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, freightSourceAccountId));
        }
        const returnFreightLoss = allowTxnReturnFreight && freightCashMoved ? freightCashDebit : 0;
        const combinedProfitLoss = totalProfitLoss - returnFreightLoss - inboundFreightLoss;
        const lossNotes = [];
        if (returnFreightLoss > 5e-3) {
          const vendorShareNote = freightAmount - returnFreightLoss > 5e-3 ? ` (of ${freightAmount.toFixed(2)} total; vendor share ${(freightAmount - returnFreightLoss).toFixed(2)})` : "";
          lossNotes.push(
            `Return freight loss (company paid): ${returnFreightLoss.toFixed(2)}${vendorShareNote}`
          );
        }
        if (inboundFreightLoss > 5e-3) {
          lossNotes.push(
            `Inbound freight loss (still payable to vendor): ${inboundFreightLoss.toFixed(2)}`
          );
        }
        if (lossNotes.length > 0) {
          finalNote = `${finalNote}
${lossNotes.join("\n")}`;
        }
        if (combinedProfitLoss !== 0 || lossNotes.length > 0) {
          await tx.update(transactions).set({
            profit_loss: combinedProfitLoss.toFixed(2),
            description: finalNote,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction.id));
        }
        const [updatedTransaction] = await tx.select().from(transactions).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction.id));
        return {
          ...updatedTransaction,
          productJunctions
        };
      } catch (error) {
        console.error("Error in createPurchaseReturnTransaction service:", error);
        throw error;
      }
    };
    if (existingTx) {
      return execute(existingTx);
    }
    return await db.transaction(execute);
  },
  // Create sale return transaction (inverse of purchase return).
  // Dispatch return reuses this with stock_destination=client — goods/AR only there;
  // return freight on the SR row is simple (warehouse) sale return only.
  async createSaleReturnTransaction(transactionData, returns, existingTx) {
    const { batchInventoryService: batchInventoryService2 } = await Promise.resolve().then(() => (init_batchInventoryService(), batchInventoryService_exports));
    const isDispatchSaleReturnLeg = transactionData.stock_destination === "client";
    const allowTxnReturnFreight = !isDispatchSaleReturnLeg;
    const execute = async (tx) => {
      try {
        if (!transactionData.source_account_id) {
          throw new Error("Source account is required for sale return");
        }
        if (!transactionData.account_receivable_id) {
          throw new Error("Account receivable (customer) is required for sale return");
        }
        if (!returns || returns.length === 0) {
          throw new Error("At least one product return is required");
        }
        let returnCompanyId = typeof transactionData.company_id === "string" ? transactionData.company_id.trim() : "";
        if (!returnCompanyId && returns[0]?.transaction_id) {
          const [origSale] = await tx.select({ company_id: transactions.company_id }).from(transactions).where((0, import_drizzle_orm18.eq)(transactions.id, returns[0].transaction_id)).limit(1);
          if (origSale?.company_id) {
            returnCompanyId = String(origSale.company_id).trim();
          }
        }
        if (!returnCompanyId && returns[0]?.batch_id) {
          const [batchRow] = await tx.select({ product_id: batchInventory.product_id }).from(batchInventory).where((0, import_drizzle_orm18.eq)(batchInventory.id, returns[0].batch_id)).limit(1);
          if (batchRow?.product_id) {
            const [prod] = await tx.select({ company_id: productsInventory.company_id }).from(productsInventory).where((0, import_drizzle_orm18.eq)(productsInventory.id, batchRow.product_id)).limit(1);
            if (prod?.company_id) {
              returnCompanyId = String(prod.company_id).trim();
            }
          }
        }
        if (!returnCompanyId) {
          throw new Error(
            "Company is required for sale returns (set on original sale or return payload)"
          );
        }
        const [sourceAccount] = await tx.select().from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, transactionData.source_account_id));
        if (!sourceAccount) {
          throw new Error("Source account not found");
        }
        const freightAmount = allowTxnReturnFreight ? toNumber(transactionData.freight_amount) : 0;
        const freightPaid = allowTxnReturnFreight ? transactionData.freight_paid === true : false;
        const freightSourceAccountId = allowTxnReturnFreight && freightAmount > 0 && freightPaid ? transactionData.freight_source_account_id || null : null;
        const rawCompanyShare = transactionData.freight_company_share;
        const freightCompanyShare = rawCompanyShare !== void 0 && rawCompanyShare !== null && rawCompanyShare !== "" ? toNumber(rawCompanyShare) : freightPaid && freightSourceAccountId ? freightAmount : 0;
        const { freight_company_share: _fcs, ...transactionDataForInsert } = transactionData;
        const freightCashDebitPreview = freightAmount > 0 && freightPaid && !!freightSourceAccountId ? Math.max(0, freightCompanyShare) : 0;
        const isFreightSplit = freightCashDebitPreview > 5e-3 && freightAmount - freightCashDebitPreview > 5e-3;
        const persistedFreightAmount = isFreightSplit ? freightCashDebitPreview : freightAmount;
        const processedTransaction = await insertWithDefaults("transactions", {
          ...transactionDataForInsert,
          type: isDispatchSaleReturnLeg ? "dispatch_sale_return" : "sale_return",
          paid_amount: transactionData.paid_amount || "0.00",
          freight_amount: allowTxnReturnFreight ? persistedFreightAmount.toFixed(2) : "0.00",
          freight_paid: allowTxnReturnFreight && freightAmount > 0 ? freightPaid : false,
          freight_source_account_id: allowTxnReturnFreight ? freightSourceAccountId : null,
          company_id: returnCompanyId
        });
        const totalAmount = parseFloat(processedTransaction.total_amount?.toString() || "0");
        const paidAmount = parseFloat(processedTransaction.paid_amount?.toString() || "0");
        processedTransaction.remaining_payment = (totalAmount - paidAmount).toFixed(2);
        const currentSourceBalance = parseFloat(sourceAccount.balance.toString());
        let newSourceBalance = currentSourceBalance - paidAmount;
        let freightAccountOpening = 0;
        let freightAccountClosing = 0;
        const freightCashDebit = freightCashDebitPreview;
        const freightCashMoved = freightCashDebit > 5e-3;
        if (freightCashMoved) {
          if (freightSourceAccountId === transactionData.source_account_id) {
            newSourceBalance = currentSourceBalance - paidAmount - freightCashDebit;
            if (newSourceBalance < 0) {
              throw new Error(
                `Insufficient balance to pay refund and return freight of ${freightCashDebit.toFixed(2)}. Account balance ${currentSourceBalance.toFixed(2)} is not enough after refund ${paidAmount.toFixed(2)}.`
              );
            }
            freightAccountOpening = currentSourceBalance;
            freightAccountClosing = newSourceBalance;
          } else {
            const [freightAccount] = await tx.select({ id: accounts.id, name: accounts.name, balance: accounts.balance }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, freightSourceAccountId));
            if (!freightAccount) {
              throw new Error("Freight source account not found");
            }
            freightAccountOpening = parseFloat(freightAccount.balance.toString());
            freightAccountClosing = freightAccountOpening - freightCashDebit;
            if (freightAccountClosing < 0) {
              throw new Error(
                `Insufficient balance to pay return freight of ${freightCashDebit.toFixed(2)} from "${freightAccount.name}". Available balance: ${freightAccountOpening.toFixed(2)}.`
              );
            }
          }
        } else if (newSourceBalance < 0) {
          throw new Error(
            `Insufficient balance in source account. Available: ${currentSourceBalance}, Required: ${paidAmount}`
          );
        }
        if (paidAmount !== 0 || freightCashMoved && freightSourceAccountId === transactionData.source_account_id) {
          processedTransaction.opening_balance = currentSourceBalance.toString();
          processedTransaction.closing_balance = newSourceBalance.toString();
        } else if (freightCashMoved) {
          processedTransaction.opening_balance = freightAccountOpening.toString();
          processedTransaction.closing_balance = freightAccountClosing.toString();
        } else {
          processedTransaction.opening_balance = currentSourceBalance.toString();
          processedTransaction.closing_balance = newSourceBalance.toString();
        }
        const [newTransaction] = await tx.insert(transactions).values(processedTransaction).returning();
        const saleReturnInvoiceNumber = processedTransaction.sale_invoice_number?.trim();
        let finalSaleReturnInvoiceNumber = saleReturnInvoiceNumber;
        if (!saleReturnInvoiceNumber || saleReturnInvoiceNumber === "") {
          const allSaleReturns = await tx.select({ sale_invoice_number: transactions.sale_invoice_number }).from(transactions).where(
            (0, import_drizzle_orm18.and)(
              (0, import_drizzle_orm18.or)(
                (0, import_drizzle_orm18.eq)(transactions.type, "sale_return"),
                (0, import_drizzle_orm18.eq)(transactions.type, "dispatch_sale_return")
              ),
              import_drizzle_orm18.sql`${transactions.sale_invoice_number} IS NOT NULL`
            )
          );
          let maxNumber = 0;
          for (const saleReturn of allSaleReturns) {
            if (saleReturn.sale_invoice_number) {
              const match = saleReturn.sale_invoice_number.match(/^SR_(\d+)$/);
              if (match) {
                const num = parseInt(match[1], 10);
                if (num > maxNumber) {
                  maxNumber = num;
                }
              }
            }
          }
          const nextNumber = maxNumber + 1;
          finalSaleReturnInvoiceNumber = `SR_${nextNumber.toString().padStart(7, "0")}`;
          await tx.update(transactions).set({
            sale_invoice_number: finalSaleReturnInvoiceNumber,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction.id));
          newTransaction.sale_invoice_number = finalSaleReturnInvoiceNumber;
        }
        const productJunctions = [];
        const notesParts = [];
        let totalProfitLoss = 0;
        for (const returnItem of returns) {
          const [batch] = await tx.select().from(batchInventory).where((0, import_drizzle_orm18.eq)(batchInventory.id, returnItem.batch_id));
          if (!batch) {
            throw new Error(`Batch with ID ${returnItem.batch_id} not found`);
          }
          const returnQty = parseFloat(returnItem.quantity);
          const [saleJunction] = await tx.select().from(transactionProductSaleJunction).where(
            (0, import_drizzle_orm18.and)(
              (0, import_drizzle_orm18.eq)(transactionProductSaleJunction.batch_id, returnItem.batch_id),
              (0, import_drizzle_orm18.eq)(transactionProductSaleJunction.transaction_id, returnItem.transaction_id)
            )
          );
          if (!saleJunction) {
            throw new Error(`Sale junction not found for batch ${batch.batch_number} in transaction ${returnItem.transaction_id}`);
          }
          const soldQty = parseFloat(saleJunction.quantity.toString());
          if (returnQty > soldQty) {
            throw new Error(`Return quantity (${returnQty}) cannot exceed sold quantity (${soldQty}) for batch ${batch.batch_number}`);
          }
          const returnPricePerUnit = parseFloat(returnItem.price_per_unit);
          const goodsCost = parseFloat(batch.purchase_price_per_unit.toString());
          const freightPerUnit = parseFloat(String(batch.freight_per_unit ?? 0)) || 0;
          const costBasis = isDispatchSaleReturnLeg ? goodsCost : goodsCost + freightPerUnit;
          const itemProfitLoss = (costBasis - returnPricePerUnit) * returnQty;
          totalProfitLoss += itemProfitLoss;
          const [product] = await tx.select().from(productsInventory).where((0, import_drizzle_orm18.eq)(productsInventory.id, batch.product_id));
          if (!product) {
            throw new Error(`Product with ID ${batch.product_id} not found`);
          }
          const currentProductQty = parseFloat(product.quantity.toString());
          const currentBatchQty = parseFloat(batch.available_quantity.toString());
          const newBatchQty = currentBatchQty + returnQty;
          await batchInventoryService2.increaseBatchQuantity(returnItem.batch_id, returnQty, tx);
          const batchLocation = batch.location || "warehouse";
          if (batchLocation === "at_client") {
            await batchInventoryService2.moveBatchQuantityToWarehouse(
              returnItem.batch_id,
              returnQty,
              tx
            );
          }
          const [productAfterReturn] = await tx.select({ quantity: productsInventory.quantity }).from(productsInventory).where((0, import_drizzle_orm18.eq)(productsInventory.id, batch.product_id));
          const newProductQty = parseFloat(
            productAfterReturn?.quantity?.toString() || String(currentProductQty + returnQty)
          );
          const junctionData = {
            transaction_id: newTransaction.id,
            product_id: batch.product_id,
            quantity: returnQty.toString(),
            // POSITIVE for sale return
            quantity_before: currentProductQty.toFixed(2),
            quantity_after: newProductQty.toFixed(2),
            unit: product.unit || null,
            per_unit_rate: returnItem.price_per_unit,
            unit_price: returnItem.price_per_unit,
            total_amount: returnItem.total_amount,
            batch_id: returnItem.batch_id,
            notes: returnItem.discount || returnItem.discount_per_unit ? `Discount: ${returnItem.discount || "0"}, Per Unit: ${returnItem.discount_per_unit || "0"}` : null,
            type: isDispatchSaleReturnLeg ? "dispatch_sale_return" : "sale_return",
            discount: returnItem.discount || null,
            discount_per_unit: returnItem.discount_per_unit || null,
            company_id: product.company_id || null
          };
          const processedJunction = await insertWithDefaults("transaction_product_junction", junctionData);
          const [newJunction] = await tx.insert(transactionProductJunction).values(processedJunction).returning();
          productJunctions.push(newJunction);
          const saleReturnJunctionData = {
            transaction_id: newTransaction.id,
            product_id: batch.product_id,
            batch_id: returnItem.batch_id,
            quantity: returnQty.toFixed(2),
            q_before: currentBatchQty.toFixed(2),
            q_after: newBatchQty.toFixed(2),
            purchase_price: costBasis.toFixed(2),
            sale_price: returnPricePerUnit.toFixed(2),
            // Return price (what we're refunding)
            profit_loss: itemProfitLoss.toFixed(2),
            // Can be negative
            type: isDispatchSaleReturnLeg ? "dispatch_sale_return" : "sale_return",
            transaction_product_id: newJunction.id
          };
          const processedSaleReturnJunction = await insertWithDefaults("transaction_product_sale_junction", saleReturnJunctionData);
          await tx.insert(transactionProductSaleJunction).values(processedSaleReturnJunction);
          const productNote = `Sale return of ${product.name} | ${returnQty} | ${returnItem.price_per_unit}/unit | ${returnItem.total_amount}`;
          notesParts.push(productNote);
        }
        const baseNote = notesParts.join("\n");
        let finalNote = transactionData.description ? `${baseNote}
${transactionData.description}` : baseNote;
        await tx.update(transactions).set({
          description: finalNote,
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction.id));
        if (processedTransaction.account_receivable_id) {
          const [accountReceivable] = await tx.select().from(accountReceivables).where((0, import_drizzle_orm18.eq)(accountReceivables.id, processedTransaction.account_receivable_id));
          if (accountReceivable) {
            const currentBalance = parseFloat(accountReceivable.balance.toString());
            const returnAmount = parseFloat(processedTransaction.remaining_payment?.toString() || "0");
            const newBalance = currentBalance - returnAmount;
            await tx.update(accountReceivables).set({
              balance: newBalance.toFixed(2),
              updated_at: import_drizzle_orm18.sql`now()`
            }).where((0, import_drizzle_orm18.eq)(accountReceivables.id, processedTransaction.account_receivable_id));
            if (returnAmount !== 0) {
              await adjustArCompanyBalance({
                accountReceivableId: processedTransaction.account_receivable_id,
                companyId: returnCompanyId,
                delta: -returnAmount,
                tx
              });
            }
          }
        }
        await tx.update(accounts).set({
          balance: newSourceBalance.toFixed(2),
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(accounts.id, transactionData.source_account_id));
        if (freightCashMoved && freightSourceAccountId && freightSourceAccountId !== transactionData.source_account_id) {
          await tx.update(accounts).set({
            balance: freightAccountClosing.toFixed(2),
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accounts.id, freightSourceAccountId));
        }
        const returnFreightLoss = allowTxnReturnFreight && freightCashMoved ? freightCashDebit : 0;
        const combinedProfitLoss = totalProfitLoss - returnFreightLoss;
        if (returnFreightLoss > 5e-3) {
          const clientShareNote = freightAmount - returnFreightLoss > 5e-3 ? ` (of ${freightAmount.toFixed(2)} total; client share ${(freightAmount - returnFreightLoss).toFixed(2)})` : "";
          finalNote = `${finalNote}
Return freight loss (company paid): ${returnFreightLoss.toFixed(2)}${clientShareNote}`;
        }
        if (combinedProfitLoss !== 0 || returnFreightLoss > 5e-3) {
          await tx.update(transactions).set({
            profit_loss: combinedProfitLoss.toFixed(2),
            description: finalNote,
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction.id));
        }
        const [updatedTransaction] = await tx.select().from(transactions).where((0, import_drizzle_orm18.eq)(transactions.id, newTransaction.id));
        return {
          ...updatedTransaction,
          productJunctions
        };
      } catch (error) {
        console.error("Error in createSaleReturnTransaction service:", error);
        throw error;
      }
    };
    if (existingTx) {
      return execute(existingTx);
    }
    return await db.transaction(execute);
  },
  /**
   * Client-dispatch return orchestrator:
   * sold → vendor: sale return FIRST → move → purchase return → freight settlements.
   *
   * Isolation contract — do not break when editing simple purchase/sale returns:
   * - Freight lives only on outbound_freight / return_freight settlement legs here.
   * - createPurchaseReturnTransaction is called with stock_destination=client
   *   (blocks PR-row return freight; inbound purchase freight is never cleared there).
   * - createSaleReturnTransaction is called with stock_destination=client
   *   (blocks SR-row return freight; dispatch freight stays on settlement legs).
   */
  async createClientDispatchReturn(payload) {
    const { batchInventoryService: batchInventoryService2 } = await Promise.resolve().then(() => (init_batchInventoryService(), batchInventoryService_exports));
    const destination = payload.destination;
    const hasSaleReturns = !!(payload.sale_return?.returns && payload.sale_return.returns.length > 0);
    const hasPurchaseReturns = !!(payload.purchase_return?.returns && payload.purchase_return.returns.length > 0);
    const consignItems = payload.consign_items || [];
    if (!payload.account_receivable_id) {
      throw new Error("Client (account receivable) is required");
    }
    if (!hasSaleReturns && consignItems.length === 0 && !hasPurchaseReturns) {
      throw new Error("Select at least one sold or consign return line");
    }
    if ((destination === "vendor" || destination === "warehouse_then_vendor") && !hasPurchaseReturns) {
      throw new Error("Vendor return lines are required when returning stock to vendor");
    }
    return await db.transaction(async (tx) => {
      let saleReturnResult = null;
      let purchaseReturnResult = null;
      const movedBatchIds = [];
      if (hasSaleReturns && payload.sale_return) {
        let dispatchReturnCompanyId = typeof payload.sale_return.company_id === "string" ? String(payload.sale_return.company_id).trim() : typeof payload.company_id === "string" ? String(payload.company_id).trim() : "";
        if (!dispatchReturnCompanyId && payload.sale_return.returns?.[0]?.transaction_id) {
          const [origSale] = await tx.select({ company_id: transactions.company_id }).from(transactions).where((0, import_drizzle_orm18.eq)(transactions.id, payload.sale_return.returns[0].transaction_id)).limit(1);
          if (origSale?.company_id) {
            dispatchReturnCompanyId = String(origSale.company_id).trim();
          }
        }
        saleReturnResult = await this.createSaleReturnTransaction(
          {
            type: "dispatch_sale_return",
            account_receivable_id: payload.account_receivable_id,
            source_account_id: payload.sale_return.source_account_id,
            date: payload.date,
            total_amount: payload.sale_return.total_amount,
            paid_amount: payload.sale_return.paid_amount || "0.00",
            mode_of_payment: payload.sale_return.mode_of_payment || payload.mode_of_payment || "cash",
            description: payload.sale_return.description || payload.description || "Client dispatch sale return",
            user_id: payload.user_id || void 0,
            stock_destination: "client",
            company_id: dispatchReturnCompanyId || void 0
          },
          payload.sale_return.returns,
          tx
        );
        await tx.update(transactions).set({
          stock_destination: "client",
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(transactions.id, saleReturnResult.id));
        saleReturnResult = { ...saleReturnResult, stock_destination: "client" };
      }
      const shouldMoveToWarehouse = destination === "warehouse" || destination === "vendor" || destination === "warehouse_then_vendor";
      const warehouseBatchBySource = /* @__PURE__ */ new Map();
      if (shouldMoveToWarehouse) {
        const moveQtyByBatch = /* @__PURE__ */ new Map();
        const addMoveQty = (batchId, qty) => {
          if (!(qty > 0)) return;
          moveQtyByBatch.set(batchId, (moveQtyByBatch.get(batchId) || 0) + qty);
        };
        for (const item of payload.sale_return?.returns || []) {
          addMoveQty(item.batch_id, parseFloat(String(item.quantity || 0)));
        }
        for (const item of consignItems) {
          addMoveQty(item.batch_id, parseFloat(String(item.quantity || 0)));
        }
        for (const item of payload.purchase_return?.returns || []) {
          if (!moveQtyByBatch.has(item.batch_id)) {
            addMoveQty(item.batch_id, parseFloat(String(item.quantity || 0)));
          }
        }
        for (const [batchId, moveQty] of moveQtyByBatch.entries()) {
          const [batch] = await tx.select().from(batchInventory).where((0, import_drizzle_orm18.eq)(batchInventory.id, batchId));
          if (!batch) {
            throw new Error(`Batch ${batchId} not found`);
          }
          if (batch.location === "at_client" && batch.location_account_receivable_id && batch.location_account_receivable_id !== payload.account_receivable_id) {
            throw new Error(`Batch ${batch.batch_number} is not located at the selected client`);
          }
          const { warehouseBatch } = await batchInventoryService2.moveBatchQuantityToWarehouse(
            batchId,
            moveQty,
            tx
          );
          warehouseBatchBySource.set(batchId, warehouseBatch.id);
          if (!movedBatchIds.includes(warehouseBatch.id)) {
            movedBatchIds.push(warehouseBatch.id);
          }
        }
      }
      if ((destination === "vendor" || destination === "warehouse_then_vendor") && payload.purchase_return) {
        const remappedPurchaseReturns = payload.purchase_return.returns.map((item) => ({
          ...item,
          batch_id: warehouseBatchBySource.get(item.batch_id) || item.batch_id
        }));
        let dispatchPurchaseReturnCompanyId = typeof payload.purchase_return.company_id === "string" ? String(payload.purchase_return.company_id).trim() : typeof payload.company_id === "string" ? String(payload.company_id).trim() : "";
        if (!dispatchPurchaseReturnCompanyId && remappedPurchaseReturns[0]?.batch_id) {
          const [batchRow] = await tx.select({
            product_id: batchInventory.product_id,
            purchase_transaction_id: batchInventory.transaction_id
          }).from(batchInventory).where((0, import_drizzle_orm18.eq)(batchInventory.id, remappedPurchaseReturns[0].batch_id)).limit(1);
          if (batchRow?.purchase_transaction_id) {
            const [origPurchase] = await tx.select({ company_id: transactions.company_id }).from(transactions).where((0, import_drizzle_orm18.eq)(transactions.id, batchRow.purchase_transaction_id)).limit(1);
            if (origPurchase?.company_id) {
              dispatchPurchaseReturnCompanyId = String(origPurchase.company_id).trim();
            }
          }
        }
        purchaseReturnResult = await this.createPurchaseReturnTransaction(
          {
            type: "dispatch_purchase_return",
            destination_account_id: payload.purchase_return.destination_account_id,
            date: payload.date,
            total_amount: payload.purchase_return.total_amount,
            paid_amount: payload.purchase_return.paid_amount || "0.00",
            mode_of_payment: payload.purchase_return.mode_of_payment || payload.mode_of_payment || "cash",
            description: payload.purchase_return.description || payload.description || "Client dispatch vendor return",
            user_id: payload.user_id || void 0,
            stock_destination: "client",
            account_receivable_id: payload.account_receivable_id,
            company_id: dispatchPurchaseReturnCompanyId || void 0
          },
          remappedPurchaseReturns,
          tx
        );
        await tx.update(transactions).set({
          stock_destination: "client",
          account_receivable_id: payload.account_receivable_id,
          updated_at: import_drizzle_orm18.sql`now()`
        }).where((0, import_drizzle_orm18.eq)(transactions.id, purchaseReturnResult.id));
        purchaseReturnResult = {
          ...purchaseReturnResult,
          stock_destination: "client",
          account_receivable_id: payload.account_receivable_id
        };
      }
      if (!saleReturnResult && !purchaseReturnResult && movedBatchIds.length > 0 && destination === "warehouse") {
        const processedAudit = await insertWithDefaults("transactions", {
          type: "dispatch_sale_return",
          account_receivable_id: payload.account_receivable_id,
          date: payload.date,
          total_amount: "0.00",
          paid_amount: "0.00",
          remaining_payment: "0.00",
          stock_destination: "client",
          mode_of_payment: payload.mode_of_payment || "cash",
          description: payload.description || `Client dispatch return \u2014 restock to warehouse`,
          user_id: payload.user_id || void 0,
          freight_amount: "0.00",
          freight_paid: false
        });
        const [auditTxn] = await tx.insert(transactions).values(processedAudit).returning();
        const allSaleReturns = await tx.select({ sale_invoice_number: transactions.sale_invoice_number }).from(transactions).where(
          (0, import_drizzle_orm18.and)(
            (0, import_drizzle_orm18.or)(
              (0, import_drizzle_orm18.eq)(transactions.type, "sale_return"),
              (0, import_drizzle_orm18.eq)(transactions.type, "dispatch_sale_return")
            ),
            import_drizzle_orm18.sql`${transactions.sale_invoice_number} IS NOT NULL`
          )
        );
        let maxNumber = 0;
        for (const row of allSaleReturns) {
          const match = row.sale_invoice_number?.match(/^SR_(\d+)$/);
          if (match) {
            const num = parseInt(match[1], 10);
            if (num > maxNumber) maxNumber = num;
          }
        }
        const srNumber = `SR_${(maxNumber + 1).toString().padStart(7, "0")}`;
        await tx.update(transactions).set({ sale_invoice_number: srNumber, updated_at: import_drizzle_orm18.sql`now()` }).where((0, import_drizzle_orm18.eq)(transactions.id, auditTxn.id));
        auditTxn.sale_invoice_number = srNumber;
        saleReturnResult = auditTxn;
      }
      const parseFreightSplit = (raw, label, kind) => {
        if (!raw) return null;
        const amount = toNumber(raw.amount);
        if (!(amount > 0)) return null;
        const company = toNumber(raw.company);
        const client = toNumber(raw.client);
        const vendor = toNumber(raw.vendor);
        const sum = company + client + vendor;
        if (Math.abs(sum - amount) > 0.02) {
          throw new Error(
            `${label}: company+client+vendor (${sum.toFixed(2)}) must equal amount (${amount.toFixed(2)})`
          );
        }
        const company_pay = raw.company_pay === "ap" ? "ap" : "bank";
        const source_account_id = raw.source_account_id || null;
        if (company > 1e-5 && company_pay === "bank" && !source_account_id) {
          throw new Error(`${label}: select bank/cash account for company share`);
        }
        if (kind === "return" && (client > 1e-5 || vendor > 1e-5) && !source_account_id) {
          throw new Error(
            `${label}: select bank/cash account \u2014 client/vendor shares are paid from company account and recovered on AR/AP`
          );
        }
        return { amount, company, client, vendor, company_pay, source_account_id };
      };
      const resolvePurchaseTxForReturn = async () => {
        const sampleBatchId = payload.purchase_return?.returns?.[0]?.batch_id || payload.sale_return?.returns?.[0]?.batch_id || consignItems[0]?.batch_id;
        if (!sampleBatchId) return null;
        const [batch] = await tx.select({ transaction_id: batchInventory.transaction_id }).from(batchInventory).where((0, import_drizzle_orm18.eq)(batchInventory.id, sampleBatchId));
        if (!batch?.transaction_id) return null;
        const [purchaseTxRow] = await tx.select({
          account_payable_id: transactions.account_payable_id,
          freight_amount: transactions.freight_amount,
          freight_paid: transactions.freight_paid,
          freight_source_account_id: transactions.freight_source_account_id
        }).from(transactions).where((0, import_drizzle_orm18.eq)(transactions.id, batch.transaction_id));
        return purchaseTxRow ? {
          account_payable_id: purchaseTxRow.account_payable_id || null,
          freight_amount: purchaseTxRow.freight_amount,
          freight_paid: purchaseTxRow.freight_paid,
          freight_source_account_id: purchaseTxRow.freight_source_account_id || null
        } : null;
      };
      const resolveVendorApId = async () => {
        let accountPayableId = purchaseReturnResult?.account_payable_id || null;
        if (accountPayableId) return accountPayableId;
        const purchaseTx = await resolvePurchaseTxForReturn();
        return purchaseTx?.account_payable_id || null;
      };
      const resolveOriginalClientPaidFreight = async () => {
        const purchaseTx = await resolvePurchaseTxForReturn();
        if (!purchaseTx) return false;
        const amt = toNumber(purchaseTx.freight_amount);
        return amt > 0 && purchaseTx.freight_paid === true && !purchaseTx.freight_source_account_id;
      };
      const resolveOriginalCompanyPaidFreight = async () => {
        const purchaseTx = await resolvePurchaseTxForReturn();
        if (!purchaseTx) return false;
        const amt = toNumber(purchaseTx.freight_amount);
        return amt > 0 && purchaseTx.freight_paid === true && !!purchaseTx.freight_source_account_id;
      };
      const originalClientPaidFreight = await resolveOriginalClientPaidFreight();
      const originalCompanyPaidFreight = await resolveOriginalCompanyPaidFreight();
      const postFreightSettlement = async (kind, split, accountPayableId) => {
        if (!accountPayableId && (kind === "outbound" || split.vendor > 1e-5 || split.company > 1e-5 && split.company_pay === "ap")) {
          throw new Error(`Cannot post ${kind} freight settlement: vendor (AP) not found`);
        }
        let bankDelta = 0;
        let apDelta = 0;
        let arDelta = 0;
        const companyOnAp = split.company > 1e-5 && split.company_pay === "ap";
        const skipOutboundCompanyCash = kind === "outbound" && originalCompanyPaidFreight && split.company > 1e-5 && split.company_pay === "bank";
        if (split.company > 1e-5 && split.company_pay === "bank" && !skipOutboundCompanyCash) {
          bankDelta -= split.company;
        }
        if (kind === "return" && split.client > 1e-5) {
          bankDelta -= split.client;
        }
        if (kind === "return" && split.vendor > 1e-5) {
          bankDelta -= split.vendor;
        }
        if (kind === "outbound") {
          if (originalClientPaidFreight) {
            if (companyOnAp) apDelta += split.company;
            if (split.vendor > 1e-5) apDelta -= split.vendor;
            arDelta = split.client - split.amount;
            if (split.company > 1e-5 && (split.company_pay === "bank" || split.company_pay === "ap")) {
              arDelta += split.company;
            }
          } else if (originalCompanyPaidFreight) {
            if (companyOnAp) apDelta += split.company;
            if (split.vendor > 1e-5) apDelta -= split.vendor;
            arDelta = split.client - split.amount;
            if (companyOnAp) arDelta += split.company;
          } else {
            apDelta = (companyOnAp ? split.company : 0) + (split.client > 1e-5 ? split.client : 0) - split.amount;
            arDelta = split.client - split.amount;
          }
        } else {
          if (companyOnAp) apDelta += split.company;
          if (split.vendor > 1e-5) apDelta -= split.vendor;
          if (split.client > 1e-5) arDelta += split.client;
        }
        let opening = 0;
        let closing = 0;
        let sourceId = null;
        if (bankDelta < -1e-5 && split.source_account_id) {
          sourceId = split.source_account_id;
          const [bankAcc] = await tx.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where((0, import_drizzle_orm18.eq)(accounts.id, sourceId));
          if (!bankAcc) throw new Error("Freight payment account not found");
          opening = parseFloat(bankAcc.balance.toString());
          closing = opening + bankDelta;
          if (closing < -1e-5) {
            throw new Error("Insufficient balance in the freight payment account");
          }
          await tx.update(accounts).set({ balance: Number(closing.toFixed(2)), updated_at: import_drizzle_orm18.sql`now()` }).where((0, import_drizzle_orm18.eq)(accounts.id, sourceId));
        }
        if (Math.abs(apDelta) > 1e-5 && accountPayableId) {
          const [ap] = await tx.select({ id: accountPayables.id, balance: accountPayables.balance }).from(accountPayables).where((0, import_drizzle_orm18.eq)(accountPayables.id, accountPayableId));
          if (!ap) throw new Error("Account payable not found for freight settlement");
          await tx.update(accountPayables).set({
            balance: (parseFloat(ap.balance.toString()) + apDelta).toFixed(2),
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accountPayables.id, accountPayableId));
        }
        let settlementCompanyId = saleReturnResult?.company_id ? String(saleReturnResult.company_id).trim() : "";
        if (!settlementCompanyId && payload.sale_return?.returns?.[0]?.transaction_id) {
          const [origSale] = await tx.select({ company_id: transactions.company_id }).from(transactions).where((0, import_drizzle_orm18.eq)(transactions.id, payload.sale_return.returns[0].transaction_id)).limit(1);
          if (origSale?.company_id) {
            settlementCompanyId = String(origSale.company_id).trim();
          }
        }
        if (Math.abs(arDelta) > 1e-5) {
          const [ar] = await tx.select({ id: accountReceivables.id, balance: accountReceivables.balance }).from(accountReceivables).where((0, import_drizzle_orm18.eq)(accountReceivables.id, payload.account_receivable_id));
          if (!ar) throw new Error("Account receivable not found for freight settlement");
          await tx.update(accountReceivables).set({
            balance: (parseFloat(ar.balance.toString()) + arDelta).toFixed(2),
            updated_at: import_drizzle_orm18.sql`now()`
          }).where((0, import_drizzle_orm18.eq)(accountReceivables.id, payload.account_receivable_id));
          if (settlementCompanyId) {
            await adjustArCompanyBalance({
              accountReceivableId: payload.account_receivable_id,
              companyId: settlementCompanyId,
              delta: arDelta,
              tx
            });
          }
        }
        const title = kind === "outbound" ? "Outbound freight settlement" : "Return freight settlement";
        const outboundClearedAp = kind === "outbound" && !originalClientPaidFreight && !originalCompanyPaidFreight;
        const outboundClearedAr = kind === "outbound" && !originalClientPaidFreight;
        let outboundNote = null;
        if (kind === "outbound") {
          if (originalClientPaidFreight) {
            if (split.company > 1e-5 && split.company_pay === "bank") {
              outboundNote = "residual AP only (client paid original; AR refund vendor; company settled via bank)";
            } else if (split.company > 1e-5 && split.company_pay === "ap") {
              outboundNote = "residual AP only (client paid original; AR refund vendor; company on vendor bill)";
            } else {
              outboundNote = "residual AP only (client paid original; AR refund co+ve overpay)";
            }
          } else if (originalCompanyPaidFreight) {
            outboundNote = companyOnAp ? "cleared AR only (company paid original; residual AP; company on vendor bill)" : "cleared AR only (company paid original; residual AP; company expense recognized; no outbound cash)";
          } else {
            outboundNote = `cleared ${split.amount.toFixed(2)} (Case 1: remittance to vendor = company+client; vendor share absorbed)`;
          }
        }
        const desc25 = [
          title,
          outboundNote,
          `total ${split.amount.toFixed(2)}`,
          `company ${split.company.toFixed(2)}`,
          `client ${split.client.toFixed(2)}`,
          `vendor ${split.vendor.toFixed(2)}`,
          saleReturnResult?.id ? `sale_return ${saleReturnResult.id}` : null,
          purchaseReturnResult?.id ? `purchase_return ${purchaseReturnResult.id}` : null,
          payload.description || null
        ].filter(Boolean).join(" | ");
        const companyLoss = !(split.company > 0) ? 0 : -split.company;
        const settlementType = kind === "outbound" ? "dispatch_outbound_freight_settlement" : "dispatch_return_freight_settlement";
        const linkAp = !!accountPayableId && (outboundClearedAp || Math.abs(apDelta) > 1e-5 || split.vendor > 1e-5 || companyOnAp);
        const linkAr = Math.abs(arDelta) > 1e-5 || kind === "return" && split.client > 1e-5 || outboundClearedAr;
        const bankMoved = bankDelta < -1e-5;
        const processed = await insertWithDefaults("transactions", {
          type: settlementType,
          date: payload.date,
          account_receivable_id: linkAr ? payload.account_receivable_id : void 0,
          account_payable_id: linkAp ? accountPayableId || void 0 : void 0,
          source_account_id: sourceId || void 0,
          company_id: settlementCompanyId || void 0,
          total_amount: split.amount.toFixed(2),
          paid_amount: bankMoved ? Math.abs(bankDelta).toFixed(2) : "0.00",
          remaining_payment: split.client.toFixed(2),
          freight_amount: "0.00",
          // Ledger/UI: freight_paid=true ⇒ company share NOT on vendor bill (paid via bank
          // or Case 2 already paid on purchase). Do NOT set from bankMoved — client/vendor
          // return advances also cash out the bank without putting company on AP.
          freight_paid: split.company > 1e-5 ? split.company_pay === "bank" : false,
          freight_source_account_id: sourceId || void 0,
          opening_balance: sourceId ? opening.toFixed(2) : void 0,
          closing_balance: sourceId ? closing.toFixed(2) : void 0,
          mode_of_payment: payload.mode_of_payment || "cash",
          description: desc25,
          stock_destination: "client",
          profit_loss: companyLoss !== 0 ? companyLoss.toFixed(2) : void 0,
          user_id: payload.user_id || void 0
        });
        const [row] = await tx.insert(transactions).values(processed).returning();
        return row;
      };
      const vendorApId = await resolveVendorApId();
      const outboundSplit = parseFreightSplit(
        payload.outbound_freight,
        "Outbound freight",
        "outbound"
      );
      const returnSplit = parseFreightSplit(
        payload.return_freight,
        "Return freight",
        "return"
      );
      let outboundSettlement = null;
      let returnSettlement = null;
      if (hasSaleReturns && (destination === "vendor" || destination === "warehouse_then_vendor")) {
        if (outboundSplit) {
          outboundSettlement = await postFreightSettlement("outbound", outboundSplit, vendorApId);
        }
        if (returnSplit) {
          returnSettlement = await postFreightSettlement("return", returnSplit, vendorApId);
        }
      }
      return {
        destination,
        account_receivable_id: payload.account_receivable_id,
        moved_batch_ids: movedBatchIds,
        sale_return: saleReturnResult,
        purchase_return: purchaseReturnResult,
        outbound_settlement: outboundSettlement,
        return_settlement: returnSettlement
      };
    });
  }
};

// src/controllers/transactionsController.ts
init_schema();
var import_zod13 = require("zod");
var transactionsController = {
  // Get all transactions
  async getAllTransactions(req, res) {
    try {
      const scope = await getRoleCompanyScope(req.user);
      const filters = mergePurchaserScopeFilters(
        {
          search: req.query.search,
          type: req.query.type,
          account_payable_id: req.query.account_payable_id,
          account_receivable_id: req.query.account_receivable_id,
          agency_id: req.query.agency_id,
          company_id: req.query.company_id,
          product_id: req.query.product_id,
          site_purchases: req.query.site_purchases,
          purchaser_id: req.query.purchaser_id,
          source_account_id: req.query.source_account_id,
          destination_account_id: req.query.destination_account_id,
          mode_of_payment: req.query.mode_of_payment,
          stock_destination: req.query.stock_destination,
          date_from: req.query.date_from,
          date_to: req.query.date_to,
          page: req.query.page ? parseInt(req.query.page) : void 0,
          limit: req.query.limit ? parseInt(req.query.limit) : void 0
        },
        scope
      );
      const transactions2 = await transactionsService.getAllTransactions(filters);
      res.json({
        success: true,
        data: transactions2,
        count: transactions2.length
      });
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch transactions",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get transaction statistics
  async getTransactionStats(req, res) {
    try {
      const scope = await getRoleCompanyScope(req.user);
      const stats = await transactionsService.getTransactionStats(
        scope.scoped ? {
          company_ids: scope.companyIds,
          ...scope.kind === "purchaser" && scope.purchaserId ? { purchaser_id: scope.purchaserId } : {}
        } : void 0
      );
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error("Error fetching transaction stats:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch transaction statistics",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get transaction by ID
  async getTransactionById(req, res) {
    try {
      const { id } = req.params;
      const transaction = await transactionsService.getTransactionById(id);
      if (!transaction) {
        return res.status(404).json({
          success: false,
          message: "Transaction not found"
        });
      }
      const scope = await getRoleCompanyScope(req.user);
      const txCompanyId = transaction.company_id;
      const txPurchaserId = transaction.purchaser_id;
      if (scope.scoped && txCompanyId && !scope.companyIds.includes(txCompanyId)) {
        return res.status(404).json({
          success: false,
          message: "Transaction not found"
        });
      }
      if (scope.kind === "purchaser" && scope.scoped && scope.purchaserId && txPurchaserId && txPurchaserId !== scope.purchaserId) {
        return res.status(404).json({
          success: false,
          message: "Transaction not found"
        });
      }
      if (scope.kind === "purchaser" && scope.scoped && !txCompanyId) {
        return res.status(404).json({
          success: false,
          message: "Transaction not found"
        });
      }
      res.json({
        success: true,
        data: transaction
      });
    } catch (error) {
      console.error("Error fetching transaction:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch transaction",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get transaction with relations by ID
  async getTransactionWithRelations(req, res) {
    try {
      const { id } = req.params;
      const transaction = await transactionsService.getTransactionWithRelations(id);
      if (!transaction) {
        return res.status(404).json({
          success: false,
          message: "Transaction not found"
        });
      }
      res.json({
        success: true,
        data: transaction
      });
    } catch (error) {
      console.error("Error fetching transaction with relations:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch transaction",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Create new transaction
  async createTransaction(req, res) {
    try {
      const clearFreightFirst = req.body?.clear_freight_first === true;
      const validatedData = insertTransactionSchema.parse(req.body);
      const transaction = await transactionsService.createTransaction(validatedData, {
        clearFreightFirst
      });
      res.status(201).json({
        success: true,
        message: "Transaction created successfully",
        data: transaction
      });
    } catch (error) {
      console.error("Error creating transaction:", error);
      if (error instanceof import_zod13.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to create transaction",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Update transaction
  async updateTransaction(req, res) {
    try {
      const { id } = req.params;
      const validatedData = insertTransactionSchemaPartial.parse(req.body);
      const transaction = await transactionsService.updateTransaction(id, validatedData);
      if (!transaction) {
        return res.status(404).json({
          success: false,
          message: "Transaction not found"
        });
      }
      res.json({
        success: true,
        message: "Transaction updated successfully",
        data: transaction
      });
    } catch (error) {
      console.error("Error updating transaction:", error);
      if (error instanceof import_zod13.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to update transaction",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Delete transaction
  async deleteTransaction(req, res) {
    try {
      const { id } = req.params;
      const result = await transactionsService.deleteTransaction(id);
      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.message
        });
      }
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error deleting transaction:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete transaction",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get transactions by type
  async getTransactionsByType(req, res) {
    try {
      const { type } = req.params;
      const transactions2 = await transactionsService.getTransactionsByType(type);
      res.json({
        success: true,
        data: transactions2,
        count: transactions2.length
      });
    } catch (error) {
      console.error("Error fetching transactions by type:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch transactions by type",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get transactions by account
  async getTransactionsByAccount(req, res) {
    try {
      const { accountId } = req.params;
      const transactions2 = await transactionsService.getTransactionsByAccount(accountId);
      res.json({
        success: true,
        data: transactions2,
        count: transactions2.length
      });
    } catch (error) {
      console.error("Error fetching transactions by account:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch transactions by account",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get transactions by account payable
  async getTransactionsByAccountPayable(req, res) {
    try {
      const { accountPayableId } = req.params;
      const { type } = req.query;
      const transactions2 = await transactionsService.getTransactionsByAccountPayable(
        accountPayableId,
        type
      );
      res.json({
        success: true,
        data: transactions2,
        count: transactions2.length
      });
    } catch (error) {
      console.error("Error fetching transactions by account payable:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch transactions by account payable",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get all payment transactions (pay_able)
  async getPaymentTransactions(req, res) {
    try {
      const { account_payable_id, date_from, date_to, page, limit } = req.query;
      const filters = {};
      if (account_payable_id) filters.account_payable_id = account_payable_id;
      if (date_from) filters.date_from = date_from;
      if (date_to) filters.date_to = date_to;
      if (page) filters.page = parseInt(page, 10);
      if (limit) filters.limit = parseInt(limit, 10);
      const paymentTransactions = await transactionsService.getPaymentTransactions(filters);
      res.json({
        success: true,
        data: paymentTransactions,
        count: paymentTransactions.length
      });
    } catch (error) {
      console.error("Error fetching payment transactions:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch payment transactions",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get transactions by account receivable
  async getTransactionsByAccountReceivable(req, res) {
    try {
      const { accountReceivableId } = req.params;
      const transactions2 = await transactionsService.getTransactionsByAccountReceivable(accountReceivableId);
      res.json({
        success: true,
        data: transactions2,
        count: transactions2.length
      });
    } catch (error) {
      console.error("Error fetching transactions by account receivable:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch transactions by account receivable",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get transactions by purchaser
  async getTransactionsByPurchaser(req, res) {
    try {
      let { purchaserId } = req.params;
      const scope = await getRoleCompanyScope(req.user);
      if (scope.kind === "purchaser" && scope.scoped) {
        if (!scope.purchaserId) {
          return res.json({ success: true, data: [], count: 0 });
        }
        if (purchaserId !== scope.purchaserId) {
          return res.status(403).json({
            success: false,
            message: "Cannot access another purchaser ledger"
          });
        }
        purchaserId = scope.purchaserId;
      }
      const transactions2 = await transactionsService.getTransactionsByPurchaser(purchaserId);
      res.json({
        success: true,
        data: transactions2,
        count: transactions2.length
      });
    } catch (error) {
      console.error("Error fetching transactions by purchaser:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch transactions by purchaser",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Search transactions
  async searchTransactions(req, res) {
    try {
      const { q } = req.query;
      if (!q) {
        return res.status(400).json({
          success: false,
          message: "Search query is required"
        });
      }
      const transactions2 = await transactionsService.searchTransactions(q);
      res.json({
        success: true,
        data: transactions2,
        count: transactions2.length
      });
    } catch (error) {
      console.error("Error searching transactions:", error);
      res.status(500).json({
        success: false,
        message: "Failed to search transactions",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get recent transactions
  async getRecentTransactions(req, res) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit) : 10;
      const transactions2 = await transactionsService.getRecentTransactions(limit);
      res.json({
        success: true,
        data: transactions2,
        count: transactions2.length
      });
    } catch (error) {
      console.error("Error fetching recent transactions:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch recent transactions",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Create sale transaction with multiple products
  async createSaleTransactionWithProducts(req, res) {
    try {
      const { transaction, products } = req.body;
      if (!transaction || !products || !Array.isArray(products) || products.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Transaction data and products array are required"
        });
      }
      const validatedTransaction = insertTransactionSchema.parse(transaction);
      const result = await transactionsService.createSaleTransactionWithProducts(validatedTransaction, products);
      res.status(201).json({
        success: true,
        message: "Sale transaction with products created successfully",
        data: result
      });
    } catch (error) {
      console.error("Error creating sale transaction with products:", error);
      if (error instanceof import_zod13.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to create sale transaction with products",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get batches with purchase details for a product (for purchase return)
  async getBatchesWithPurchaseDetails(req, res) {
    try {
      const { product_id } = req.query;
      if (!product_id) {
        return res.status(400).json({
          success: false,
          message: "Product ID is required"
        });
      }
      const { batchInventoryService: batchInventoryService2 } = await Promise.resolve().then(() => (init_batchInventoryService(), batchInventoryService_exports));
      const batches = await batchInventoryService2.getBatchesWithPurchaseDetails(product_id);
      res.json({
        success: true,
        data: batches,
        count: batches.length
      });
    } catch (error) {
      console.error("Error fetching batches with purchase details:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch batches with purchase details",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get batches with sale details for a product (for sale return)
  async getBatchesWithSaleDetails(req, res) {
    try {
      const { product_id } = req.query;
      if (!product_id) {
        return res.status(400).json({
          success: false,
          message: "Product ID is required"
        });
      }
      const { batchInventoryService: batchInventoryService2 } = await Promise.resolve().then(() => (init_batchInventoryService(), batchInventoryService_exports));
      const batches = await batchInventoryService2.getBatchesWithSaleDetails(product_id);
      res.json({
        success: true,
        data: batches,
        count: batches.length
      });
    } catch (error) {
      console.error("Error fetching batches with sale details:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch batches with sale details",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async getSaleByInvoiceNumber(req, res) {
    try {
      const { invoice_number } = req.query;
      if (!invoice_number) {
        return res.status(400).json({
          success: false,
          message: "Invoice number is required"
        });
      }
      const { batchInventoryService: batchInventoryService2 } = await Promise.resolve().then(() => (init_batchInventoryService(), batchInventoryService_exports));
      const result = await batchInventoryService2.getSaleByInvoiceNumber(invoice_number);
      if (!result) {
        return res.status(404).json({
          success: false,
          message: "Sale transaction not found with the provided invoice number"
        });
      }
      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error("Error fetching sale by invoice number:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch sale by invoice number",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Create purchase return transaction
  async createPurchaseReturnTransaction(req, res) {
    try {
      const returnsSchema = import_zod13.z.object({
        returns: import_zod13.z.array(import_zod13.z.object({
          batch_id: import_zod13.z.string().min(1, "Batch ID is required"),
          quantity: import_zod13.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid quantity format"),
          price_per_unit: import_zod13.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid price per unit format"),
          total_amount: import_zod13.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid total amount format"),
          discount: import_zod13.z.union([import_zod13.z.string().regex(/^\d+(\.\d{1,2})?$/), import_zod13.z.null(), import_zod13.z.undefined()]).optional(),
          discount_per_unit: import_zod13.z.union([import_zod13.z.string().regex(/^\d+(\.\d{1,2})?$/), import_zod13.z.null(), import_zod13.z.undefined()]).optional()
        })).min(1, "At least one return item is required")
      });
      const bodyWithType = {
        ...req.body,
        type: "purchase_return"
      };
      const validatedTransaction = insertTransactionSchema.parse(bodyWithType);
      const validatedReturns = returnsSchema.parse(bodyWithType);
      const validatedData = {
        ...validatedTransaction,
        returns: validatedReturns.returns
      };
      const { returns, ...transactionData } = validatedData;
      const normalizedReturns = returns.map((r) => ({
        ...r,
        discount: r.discount ?? void 0,
        discount_per_unit: r.discount_per_unit ?? void 0
      }));
      const freightCompanyShare = bodyWithType.freight_company_share;
      const result = await transactionsService.createPurchaseReturnTransaction(
        {
          ...transactionData,
          ...freightCompanyShare !== void 0 && freightCompanyShare !== null ? { freight_company_share: freightCompanyShare } : {}
        },
        normalizedReturns
      );
      res.status(201).json({
        success: true,
        data: result,
        message: "Purchase return transaction created successfully"
      });
    } catch (error) {
      console.error("Error creating purchase return transaction:", error);
      const detail = error instanceof Error ? error.message : "Unknown error";
      const isClientError = /insufficient balance|not found|required|cannot exceed|must be/i.test(detail);
      res.status(isClientError ? 400 : 500).json({
        success: false,
        message: detail,
        error: detail
      });
    }
  },
  // Create sale return transaction
  async createSaleReturnTransaction(req, res) {
    try {
      const returnsSchema = import_zod13.z.object({
        returns: import_zod13.z.array(import_zod13.z.object({
          batch_id: import_zod13.z.string().min(1, "Batch ID is required"),
          quantity: import_zod13.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid quantity format"),
          price_per_unit: import_zod13.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid price per unit format"),
          total_amount: import_zod13.z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid total amount format"),
          discount: import_zod13.z.union([import_zod13.z.string().regex(/^\d+(\.\d{1,2})?$/), import_zod13.z.null(), import_zod13.z.undefined()]).optional(),
          discount_per_unit: import_zod13.z.union([import_zod13.z.string().regex(/^\d+(\.\d{1,2})?$/), import_zod13.z.null(), import_zod13.z.undefined()]).optional(),
          transaction_id: import_zod13.z.string().min(1, "Transaction ID is required")
        })).min(1, "At least one return item is required")
      });
      const bodyWithType = {
        ...req.body,
        type: "sale_return"
      };
      const validatedTransaction = insertTransactionSchema.parse(bodyWithType);
      const validatedReturns = returnsSchema.parse(bodyWithType);
      const validatedData = {
        ...validatedTransaction,
        returns: validatedReturns.returns
      };
      const { returns, ...transactionData } = validatedData;
      const normalizedReturns = returns.map((r) => ({
        ...r,
        discount: r.discount ?? void 0,
        discount_per_unit: r.discount_per_unit ?? void 0
      }));
      const freightCompanyShare = bodyWithType.freight_company_share;
      const result = await transactionsService.createSaleReturnTransaction(
        {
          ...transactionData,
          ...freightCompanyShare !== void 0 && freightCompanyShare !== null ? { freight_company_share: freightCompanyShare } : {}
        },
        normalizedReturns
      );
      res.status(201).json({
        success: true,
        data: result,
        message: "Sale return transaction created successfully"
      });
    } catch (error) {
      console.error("Error creating sale return transaction:", error);
      if (error instanceof import_zod13.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      const detail = error instanceof Error ? error.message : "Unknown error";
      const isClientError = /insufficient balance|not found|required|cannot exceed|must be/i.test(detail);
      res.status(isClientError ? 400 : 500).json({
        success: false,
        message: detail,
        error: detail
      });
    }
  },
  async getClientDispatchReturnable(req, res) {
    try {
      const accountReceivableId = req.query.account_receivable_id;
      const saleInvoiceNumber = req.query.sale_invoice_number;
      const saleTransactionId = req.query.sale_transaction_id;
      if (!accountReceivableId && !saleInvoiceNumber && !saleTransactionId) {
        return res.status(400).json({
          success: false,
          message: "sale_invoice_number (preferred) or account_receivable_id is required"
        });
      }
      const { batchInventoryService: batchInventoryService2 } = await Promise.resolve().then(() => (init_batchInventoryService(), batchInventoryService_exports));
      const data = await batchInventoryService2.getClientDispatchReturnable({
        accountReceivableId,
        saleInvoiceNumber,
        saleTransactionId
      });
      if (data.notFound) {
        return res.status(404).json({
          success: false,
          message: "No dispatch sale found for this invoice number"
        });
      }
      res.json({ success: true, data });
    } catch (error) {
      console.error("Error fetching client dispatch returnable:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch returnable dispatch stock",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async createClientDispatchReturn(req, res) {
    try {
      const bodySchema = import_zod13.z.object({
        account_receivable_id: import_zod13.z.string().min(1),
        date: import_zod13.z.string().min(1),
        destination: import_zod13.z.enum(["warehouse", "vendor", "warehouse_then_vendor"]),
        description: import_zod13.z.string().optional().nullable(),
        user_id: import_zod13.z.string().optional().nullable(),
        mode_of_payment: import_zod13.z.string().optional().nullable(),
        freight_amount: import_zod13.z.union([import_zod13.z.string(), import_zod13.z.number()]).optional().nullable(),
        freight_paid: import_zod13.z.boolean().optional().nullable(),
        freight_source_account_id: import_zod13.z.string().optional().nullable(),
        absorb_freight_as_loss: import_zod13.z.boolean().optional().nullable(),
        outbound_freight: import_zod13.z.object({
          amount: import_zod13.z.union([import_zod13.z.string(), import_zod13.z.number()]),
          company: import_zod13.z.union([import_zod13.z.string(), import_zod13.z.number()]),
          client: import_zod13.z.union([import_zod13.z.string(), import_zod13.z.number()]),
          vendor: import_zod13.z.union([import_zod13.z.string(), import_zod13.z.number()]),
          company_pay: import_zod13.z.enum(["bank", "ap"]).optional().nullable(),
          source_account_id: import_zod13.z.string().optional().nullable()
        }).optional().nullable(),
        return_freight: import_zod13.z.object({
          amount: import_zod13.z.union([import_zod13.z.string(), import_zod13.z.number()]),
          company: import_zod13.z.union([import_zod13.z.string(), import_zod13.z.number()]),
          client: import_zod13.z.union([import_zod13.z.string(), import_zod13.z.number()]),
          vendor: import_zod13.z.union([import_zod13.z.string(), import_zod13.z.number()]),
          company_pay: import_zod13.z.enum(["bank", "ap"]).optional().nullable(),
          source_account_id: import_zod13.z.string().optional().nullable()
        }).optional().nullable(),
        consign_items: import_zod13.z.array(
          import_zod13.z.object({
            batch_id: import_zod13.z.string().min(1),
            quantity: import_zod13.z.string().optional()
          })
        ).optional(),
        sale_return: import_zod13.z.object({
          source_account_id: import_zod13.z.string().min(1),
          paid_amount: import_zod13.z.string().optional(),
          total_amount: import_zod13.z.string().min(1),
          mode_of_payment: import_zod13.z.string().optional().nullable(),
          description: import_zod13.z.string().optional().nullable(),
          returns: import_zod13.z.array(
            import_zod13.z.object({
              batch_id: import_zod13.z.string().min(1),
              quantity: import_zod13.z.string().min(1),
              price_per_unit: import_zod13.z.string().min(1),
              total_amount: import_zod13.z.string().min(1),
              discount: import_zod13.z.string().optional(),
              discount_per_unit: import_zod13.z.string().optional(),
              transaction_id: import_zod13.z.string().min(1)
            })
          ).min(1)
        }).optional(),
        purchase_return: import_zod13.z.object({
          destination_account_id: import_zod13.z.string().min(1),
          paid_amount: import_zod13.z.string().optional(),
          total_amount: import_zod13.z.string().min(1),
          mode_of_payment: import_zod13.z.string().optional().nullable(),
          description: import_zod13.z.string().optional().nullable(),
          returns: import_zod13.z.array(
            import_zod13.z.object({
              batch_id: import_zod13.z.string().min(1),
              quantity: import_zod13.z.string().min(1),
              price_per_unit: import_zod13.z.string().min(1),
              total_amount: import_zod13.z.string().min(1),
              discount: import_zod13.z.string().optional(),
              discount_per_unit: import_zod13.z.string().optional()
            })
          ).min(1)
        }).optional()
      }).superRefine((data, ctx) => {
        const checkFreight = (leg, path4) => {
          if (!leg) return;
          const amount = parseFloat(String(leg.amount ?? 0)) || 0;
          if (!(amount > 0)) return;
          const company = parseFloat(String(leg.company ?? 0)) || 0;
          const client = parseFloat(String(leg.client ?? 0)) || 0;
          const vendor = parseFloat(String(leg.vendor ?? 0)) || 0;
          if (Math.abs(company + client + vendor - amount) > 0.02) {
            ctx.addIssue({
              code: import_zod13.z.ZodIssueCode.custom,
              path: [path4],
              message: `${path4}: company+client+vendor must equal amount`
            });
          }
          if (company > 1e-5 && (leg.company_pay === "bank" || !leg.company_pay) && !leg.source_account_id) {
            ctx.addIssue({
              code: import_zod13.z.ZodIssueCode.custom,
              path: [path4, "source_account_id"],
              message: `${path4}: source_account_id required when company pays from bank`
            });
          }
        };
        checkFreight(data.outbound_freight, "outbound_freight");
        checkFreight(data.return_freight, "return_freight");
        if (data.destination === "vendor" && data.sale_return) {
          if (!data.sale_return.returns?.length) {
            ctx.addIssue({
              code: import_zod13.z.ZodIssueCode.custom,
              path: ["sale_return", "returns"],
              message: "At least one sold line with qty > 0 is required"
            });
          }
        }
      });
      const validated = bodySchema.parse(req.body);
      const result = await transactionsService.createClientDispatchReturn(validated);
      res.status(201).json({
        success: true,
        data: result,
        message: "Client dispatch return completed successfully"
      });
    } catch (error) {
      console.error("Error creating client dispatch return:", error);
      if (error instanceof import_zod13.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to create client dispatch return",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Create purchase transaction with multiple products
  async createPurchaseTransactionWithProducts(req, res) {
    try {
      const { transaction, products, sale } = req.body;
      if (!transaction || !products || !Array.isArray(products) || products.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Transaction data and products array are required"
        });
      }
      const scope = await getRoleCompanyScope(req.user);
      let purchasePayload = { ...transaction };
      if (scope.kind === "purchaser" && scope.scoped) {
        if (!scope.purchaserId || scope.companyIds.length === 0) {
          return res.status(403).json({
            success: false,
            message: "No companies assigned to this purchaser"
          });
        }
        purchasePayload.purchaser_id = scope.purchaserId;
        const companyId = String(purchasePayload.company_id || "").trim();
        if (!companyId || !scope.companyIds.includes(companyId)) {
          return res.status(403).json({
            success: false,
            message: "Company is outside purchaser scope"
          });
        }
      }
      const validatedTransaction = insertTransactionSchema.parse(purchasePayload);
      if (sale?.transaction && sale?.products) {
        const validatedSaleTransaction = insertTransactionSchema.parse({
          ...sale.transaction,
          account_receivable_id: sale.transaction.account_receivable_id || validatedTransaction.account_receivable_id
        });
        const result2 = await transactionsService.createPurchaseWithDispatchAndOptionalSale(
          validatedTransaction,
          products,
          { transaction: validatedSaleTransaction, products: sale.products }
        );
        return res.status(201).json({
          success: true,
          message: "Purchase with dispatch and sale created successfully",
          data: result2
        });
      }
      const result = await transactionsService.createPurchaseTransactionWithProducts(
        validatedTransaction,
        products
      );
      res.status(201).json({
        success: true,
        message: "Purchase transaction with products created successfully",
        data: result
      });
    } catch (error) {
      console.error("Error creating purchase transaction with products:", error);
      if (error instanceof import_zod13.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to create purchase transaction with products",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }
};

// src/routes/transactions.ts
init_auth();
var router13 = (0, import_express13.Router)();
router13.use(authenticateToken);
router13.get("/", transactionsController.getAllTransactions);
router13.get("/stats", transactionsController.getTransactionStats);
router13.get("/recent", transactionsController.getRecentTransactions);
router13.get("/search", transactionsController.searchTransactions);
router13.get("/type/:type", transactionsController.getTransactionsByType);
router13.get("/account/:accountId", transactionsController.getTransactionsByAccount);
router13.get("/account-payable/:accountPayableId", transactionsController.getTransactionsByAccountPayable);
router13.get("/account-receivable/:accountReceivableId", transactionsController.getTransactionsByAccountReceivable);
router13.get("/purchaser/:purchaserId", transactionsController.getTransactionsByPurchaser);
router13.get("/payments", transactionsController.getPaymentTransactions);
router13.get("/batches/purchase-details", transactionsController.getBatchesWithPurchaseDetails);
router13.get("/batches/sale-details", transactionsController.getBatchesWithSaleDetails);
router13.get("/client-dispatch-returnable", transactionsController.getClientDispatchReturnable);
router13.get("/sale-by-invoice", transactionsController.getSaleByInvoiceNumber);
router13.get("/:id/relations", transactionsController.getTransactionWithRelations);
router13.get("/:id", transactionsController.getTransactionById);
router13.post("/", validateTransaction, transactionsController.createTransaction);
router13.post("/purchase-return", transactionsController.createPurchaseReturnTransaction);
router13.post("/sale-return", transactionsController.createSaleReturnTransaction);
router13.post("/client-dispatch-return", transactionsController.createClientDispatchReturn);
router13.post("/purchase-with-products", transactionsController.createPurchaseTransactionWithProducts);
router13.post("/sale-with-products", transactionsController.createSaleTransactionWithProducts);
router13.put("/:id", validateTransaction, transactionsController.updateTransaction);
router13.delete("/:id", transactionsController.deleteTransaction);
var transactions_default = router13;

// src/routes/auth.ts
var import_express14 = require("express");

// src/services/authService.ts
init_db();
init_schema();
var import_drizzle_orm19 = require("drizzle-orm");
init_jwt();
var authService = {
  // Login with email or phone
  async login(identifier, password) {
    try {
      let [user] = await db.select().from(users).where((0, import_drizzle_orm19.eq)(users.email, identifier)).limit(1);
      if (!user) {
        [user] = await db.select().from(users).where((0, import_drizzle_orm19.eq)(users.phone, identifier)).limit(1);
      }
      if (!user) {
        return null;
      }
      if (user.status !== "active") {
        throw new Error("User account is inactive");
      }
      const isPasswordValid = await comparePassword(password, user.password);
      if (!isPasswordValid) {
        return null;
      }
      const tokenPayload = {
        userId: user.id,
        email: user.email,
        role: user.role
      };
      const { accessToken, refreshToken } = generateTokenPair(tokenPayload);
      const expiresAt = /* @__PURE__ */ new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);
      await db.insert(refreshTokens).values({
        user_id: user.id,
        token: refreshToken,
        expires_at: expiresAt
      });
      const { password: _, ...userWithoutPassword } = user;
      return {
        user: userWithoutPassword,
        accessToken,
        refreshToken
      };
    } catch (error) {
      console.error("Error in login service:", error);
      throw error;
    }
  },
  // Refresh access token
  async refreshAccessToken(refreshToken) {
    try {
      const payload = verifyRefreshToken(refreshToken);
      if (!payload) {
        return null;
      }
      const [tokenRecord] = await db.select().from(refreshTokens).where(
        (0, import_drizzle_orm19.and)(
          (0, import_drizzle_orm19.eq)(refreshTokens.token, refreshToken),
          (0, import_drizzle_orm19.eq)(refreshTokens.user_id, payload.userId),
          (0, import_drizzle_orm19.gte)(refreshTokens.expires_at, /* @__PURE__ */ new Date())
        )
      ).limit(1);
      if (!tokenRecord) {
        return null;
      }
      const [user] = await db.select().from(users).where((0, import_drizzle_orm19.eq)(users.id, payload.userId)).limit(1);
      if (!user || user.status !== "active") {
        await db.delete(refreshTokens).where((0, import_drizzle_orm19.eq)(refreshTokens.token, refreshToken));
        return null;
      }
      const tokenPayload = {
        userId: user.id,
        email: user.email,
        role: user.role
      };
      const newTokenPair = generateTokenPair(tokenPayload);
      await db.delete(refreshTokens).where((0, import_drizzle_orm19.eq)(refreshTokens.token, refreshToken));
      const expiresAt = /* @__PURE__ */ new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);
      await db.insert(refreshTokens).values({
        user_id: user.id,
        token: newTokenPair.refreshToken,
        expires_at: expiresAt
      });
      return newTokenPair;
    } catch (error) {
      console.error("Error in refreshAccessToken service:", error);
      throw error;
    }
  },
  // Logout (invalidate refresh token)
  async logout(refreshToken) {
    try {
      await db.delete(refreshTokens).where((0, import_drizzle_orm19.eq)(refreshTokens.token, refreshToken));
      return true;
    } catch (error) {
      console.error("Error in logout service:", error);
      throw error;
    }
  },
  // Get current user
  async getCurrentUser(userId) {
    try {
      const [user] = await db.select().from(users).where((0, import_drizzle_orm19.eq)(users.id, userId)).limit(1);
      if (!user) {
        return null;
      }
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      console.error("Error in getCurrentUser service:", error);
      throw error;
    }
  }
};

// src/controllers/authController.ts
var import_zod14 = require("zod");
var loginSchema = import_zod14.z.object({
  identifier: import_zod14.z.string().min(1, "Email or phone number is required"),
  password: import_zod14.z.string().min(1, "Password is required")
});
var refreshTokenSchema = import_zod14.z.object({
  refreshToken: import_zod14.z.string().min(1, "Refresh token is required")
});
var authController = {
  // Login
  async login(req, res) {
    try {
      const validatedData = loginSchema.parse(req.body);
      const result = await authService.login(validatedData.identifier, validatedData.password);
      if (!result) {
        return res.status(401).json({
          success: false,
          message: "Invalid credentials"
        });
      }
      res.json({
        success: true,
        message: "Login successful",
        data: {
          user: result.user,
          accessToken: result.accessToken,
          refreshToken: result.refreshToken
        }
      });
    } catch (error) {
      if (error instanceof import_zod14.z.ZodError) {
        console.error("Error in login controller: validation failed", error.errors);
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      console.error(
        "Error in login controller:",
        error instanceof Error ? error.message : String(error)
      );
      if (error instanceof Error && error.message === "User account is inactive") {
        return res.status(403).json({
          success: false,
          message: error.message
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to login",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Refresh token
  async refreshToken(req, res) {
    try {
      const validatedData = refreshTokenSchema.parse(req.body);
      const result = await authService.refreshAccessToken(validatedData.refreshToken);
      if (!result) {
        return res.status(401).json({
          success: false,
          message: "Invalid or expired refresh token"
        });
      }
      res.json({
        success: true,
        message: "Token refreshed successfully",
        data: {
          accessToken: result.accessToken,
          refreshToken: result.refreshToken
        }
      });
    } catch (error) {
      console.error("Error in refreshToken controller:", error);
      if (error instanceof import_zod14.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to refresh token",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Logout
  async logout(req, res) {
    try {
      const validatedData = refreshTokenSchema.parse(req.body);
      await authService.logout(validatedData.refreshToken);
      res.json({
        success: true,
        message: "Logout successful"
      });
    } catch (error) {
      console.error("Error in logout controller:", error);
      if (error instanceof import_zod14.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to logout",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get current user
  async getCurrentUser(req, res) {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required"
        });
      }
      const user = await authService.getCurrentUser(req.user.userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found"
        });
      }
      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      console.error("Error in getCurrentUser controller:", error);
      res.status(500).json({
        success: false,
        message: "Failed to get current user",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }
};

// src/routes/auth.ts
init_auth();
var router14 = (0, import_express14.Router)();
router14.post("/login", authController.login);
router14.post("/refresh", authController.refreshToken);
router14.post("/logout", authController.logout);
router14.get("/me", authenticateToken, authController.getCurrentUser);
var auth_default = router14;

// src/routes/users.ts
var import_express15 = require("express");

// src/services/usersService.ts
init_schema();
init_db();
var import_drizzle_orm20 = require("drizzle-orm");
var usersService = {
  // Get all users with optional filtering
  async getAllUsers(filters) {
    try {
      let query = db.select().from(users).orderBy((0, import_drizzle_orm20.desc)(users.created_at)).$dynamic();
      if (filters?.search) {
        query = query.where(
          (0, import_drizzle_orm20.or)(
            (0, import_drizzle_orm20.like)(users.name, `%${filters.search}%`),
            (0, import_drizzle_orm20.like)(users.email, `%${filters.search}%`),
            (0, import_drizzle_orm20.like)(users.phone, `%${filters.search}%`)
          )
        );
      }
      if (filters?.status) {
        query = query.where((0, import_drizzle_orm20.eq)(users.status, filters.status));
      }
      if (filters?.role) {
        query = query.where((0, import_drizzle_orm20.eq)(users.role, filters.role));
      }
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        query = query.limit(filters.limit).offset(offset);
      }
      const usersList = await query;
      return usersList.map(({ password: _, ...userWithoutPassword }) => userWithoutPassword);
    } catch (error) {
      console.error("Error in getAllUsers service:", error);
      throw error;
    }
  },
  // Get user statistics
  async getUserStats() {
    try {
      const [totalResult] = await db.select({ count: (0, import_drizzle_orm20.count)() }).from(users);
      const [activeResult] = await db.select({ count: (0, import_drizzle_orm20.count)() }).from(users).where((0, import_drizzle_orm20.eq)(users.status, "active"));
      const roleBreakdown = await db.select({
        role: users.role,
        count: (0, import_drizzle_orm20.count)()
      }).from(users).groupBy(users.role);
      const statusBreakdown = await db.select({
        status: users.status,
        count: (0, import_drizzle_orm20.count)()
      }).from(users).groupBy(users.status);
      return {
        totalUsers: totalResult?.count || 0,
        activeUsers: activeResult?.count || 0,
        inactiveUsers: (totalResult?.count || 0) - (activeResult?.count || 0),
        roleBreakdown,
        statusBreakdown
      };
    } catch (error) {
      console.error("Error in getUserStats service:", error);
      throw error;
    }
  },
  // Get user by ID
  async getUserById(id) {
    try {
      const [user] = await db.select().from(users).where((0, import_drizzle_orm20.eq)(users.id, id));
      if (!user) {
        return null;
      }
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      console.error("Error in getUserById service:", error);
      throw error;
    }
  },
  // Create new user
  async createUser(userData) {
    try {
      const hashedPassword = await hashPassword(userData.password);
      const purchaserId = userData.purchaser_id && String(userData.purchaser_id).trim() !== "" ? String(userData.purchaser_id) : null;
      const role = userData.role || "accountant";
      const userToInsert = {
        name: userData.name,
        email: userData.email,
        phone: userData.phone || null,
        password: hashedPassword,
        role,
        status: userData.status || "active",
        purchaser_id: purchaserId,
        cnic: userData.cnic != null ? String(userData.cnic) : "",
        gender: userData.gender != null ? String(userData.gender) : "",
        purchaser_all_products: role === "purchaser" ? Boolean(userData.purchaser_all_products) : false,
        already_assigned: Boolean(userData.already_assigned),
        is_edit: Boolean(userData.is_edit)
      };
      const [newUser] = await db.insert(users).values(userToInsert).returning();
      const { password: _, ...userWithoutPassword } = newUser;
      return userWithoutPassword;
    } catch (error) {
      console.error("Error in createUser service:", error);
      throw error;
    }
  },
  // Update user
  async updateUser(id, userData) {
    try {
      const { password, ...dataWithoutPassword } = userData;
      const updateData = {
        ...dataWithoutPassword,
        updated_at: import_drizzle_orm20.sql`now()`
      };
      if ("purchaser_id" in updateData) {
        updateData.purchaser_id = updateData.purchaser_id && String(updateData.purchaser_id).trim() !== "" ? String(updateData.purchaser_id) : null;
      }
      if ("cnic" in updateData && updateData.cnic != null) {
        updateData.cnic = String(updateData.cnic);
      }
      if ("gender" in updateData && updateData.gender != null) {
        updateData.gender = String(updateData.gender);
      }
      if ("role" in updateData || "purchaser_all_products" in updateData) {
        const nextRole = updateData.role || void 0;
        if (nextRole && nextRole !== "purchaser") {
          updateData.purchaser_all_products = false;
        } else if ("purchaser_all_products" in updateData) {
          updateData.purchaser_all_products = Boolean(updateData.purchaser_all_products);
        }
      }
      if ("already_assigned" in updateData) {
        updateData.already_assigned = Boolean(updateData.already_assigned);
      }
      if ("is_edit" in updateData) {
        updateData.is_edit = Boolean(updateData.is_edit);
      }
      if (password && password.trim() !== "") {
        updateData.password = await hashPassword(password);
      }
      const [updatedUser] = await db.update(users).set(updateData).where((0, import_drizzle_orm20.eq)(users.id, id)).returning();
      if (!updatedUser) {
        return null;
      }
      const { password: _, ...userWithoutPassword } = updatedUser;
      return userWithoutPassword;
    } catch (error) {
      console.error("Error in updateUser service:", error);
      throw error;
    }
  },
  // Delete user
  async deleteUser(id) {
    try {
      const existingUser = await this.getUserById(id);
      if (!existingUser) {
        return {
          success: false,
          message: "User not found"
        };
      }
      await db.delete(users).where((0, import_drizzle_orm20.eq)(users.id, id));
      return {
        success: true,
        message: "User deleted successfully"
      };
    } catch (error) {
      console.error("Error in deleteUser service:", error);
      throw error;
    }
  }
};

// src/controllers/usersController.ts
init_schema();
var import_zod15 = require("zod");
function normalizeUserPayload2(body) {
  const next = { ...body };
  if (next.phone == null && next.number != null) next.phone = next.number;
  if (next.purchaser_all_products == null && next.purchaserAllProducts != null) {
    next.purchaser_all_products = next.purchaserAllProducts;
  }
  if (next.already_assigned == null && next.alreadyAssigned != null) {
    next.already_assigned = next.alreadyAssigned;
  }
  if (next.is_edit == null && next.isEdit != null) {
    next.is_edit = next.isEdit;
  }
  return next;
}
var usersController = {
  // Get all users
  async getAllUsers(req, res) {
    try {
      const users2 = await usersService.getAllUsers(req.query);
      res.json({
        success: true,
        data: users2,
        count: users2.length
      });
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch users",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  /** Lightweight list for company assign dropdown (masters) */
  async getAccountants(req, res) {
    try {
      const users2 = await usersService.getAllUsers({ role: "accountant" });
      const data = users2.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        status: u.status,
        role: u.role
      }));
      res.json({
        success: true,
        data,
        count: data.length
      });
    } catch (error) {
      console.error("Error fetching accountants:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch accountants",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get user statistics
  async getUserStats(req, res) {
    try {
      const stats = await usersService.getUserStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error("Error fetching user stats:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch user statistics",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Get user by ID
  async getUserById(req, res) {
    try {
      const { id } = req.params;
      const user = await usersService.getUserById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found"
        });
      }
      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch user",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Create new user
  async createUser(req, res) {
    console.log("Creating user:", req.body);
    try {
      const validatedData = insertUserSchema.parse(
        normalizeUserPayload2(req.body || {})
      );
      const user = await usersService.createUser(validatedData);
      res.status(201).json({
        success: true,
        message: "User created successfully",
        data: user
      });
    } catch (error) {
      console.error("Error creating user:", error);
      if (error instanceof import_zod15.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      if (error instanceof Error && error.message.includes("unique")) {
        return res.status(409).json({
          success: false,
          message: "Email already exists"
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to create user",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Update user
  async updateUser(req, res) {
    try {
      const { id } = req.params;
      const updateSchema = insertUserSchema.partial().extend({
        password: insertUserSchema.shape.password.optional().or(import_zod15.z.literal(""))
      });
      const validatedData = updateSchema.parse(
        normalizeUserPayload2(req.body || {})
      );
      const updateData = { ...validatedData };
      if (updateData.password === "" || !updateData.password) {
        delete updateData.password;
      }
      const user = await usersService.updateUser(id, updateData);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found"
        });
      }
      res.json({
        success: true,
        message: "User updated successfully",
        data: user
      });
    } catch (error) {
      console.error("Error updating user:", error);
      if (error instanceof import_zod15.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      if (error instanceof Error && error.message.includes("unique")) {
        return res.status(409).json({
          success: false,
          message: "Email already exists"
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to update user",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Delete user
  async deleteUser(req, res) {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({
          success: false,
          message: "User ID is required"
        });
      }
      const result = await usersService.deleteUser(id);
      if (!result.success) {
        return res.status(404).json({
          success: false,
          message: result.message
        });
      }
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error deleting user:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      if (errorMessage.includes("foreign key") || errorMessage.includes("constraint")) {
        return res.status(409).json({
          success: false,
          message: "Cannot delete user: User is referenced by other records",
          error: errorMessage
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to delete user",
        error: errorMessage
      });
    }
  }
};

// src/routes/users.ts
init_auth();
var router15 = (0, import_express15.Router)();
router15.get(
  "/accountants",
  authenticateToken,
  requireResource("masters"),
  usersController.getAccountants
);
router15.use(authenticateToken);
router15.use(requireAdmin);
router15.get("/", usersController.getAllUsers);
router15.get("/stats", usersController.getUserStats);
router15.get("/:id", usersController.getUserById);
router15.post("/", validateUser, usersController.createUser);
router15.put("/:id", validateUser, usersController.updateUser);
router15.delete("/:id", usersController.deleteUser);
var users_default = router15;

// src/routes/companies.ts
var import_express16 = require("express");

// src/controllers/companiesController.ts
init_schema();
var import_zod16 = require("zod");
var companiesController = {
  async getAllCompanies(req, res) {
    try {
      const scope = await getRoleCompanyScope(req.user);
      const filters = mergePurchaserScopeFilters({ ...req.query }, scope);
      if (scope.scoped) {
        filters.company_ids = scope.companyIds;
        delete filters.company_id;
      }
      const companiesList = await companiesService.getAllCompanies(filters);
      res.json({
        success: true,
        data: companiesList,
        count: companiesList.length
      });
    } catch (error) {
      console.error("Error fetching companies:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch companies",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async getCompanyById(req, res) {
    try {
      const { id } = req.params;
      const company = await companiesService.getCompanyById(id);
      if (!company) {
        return res.status(404).json({
          success: false,
          message: "Company not found"
        });
      }
      const scope = await getRoleCompanyScope(req.user);
      if (scope.scoped && !scope.companyIds.includes(company.id)) {
        return res.status(404).json({
          success: false,
          message: "Company not found"
        });
      }
      res.json({
        success: true,
        data: company
      });
    } catch (error) {
      console.error("Error fetching company:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch company",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async getCompanyStats(req, res) {
    try {
      const stats = await companiesService.getCompanyStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error("Error fetching company stats:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch company statistics",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async createCompany(req, res) {
    try {
      const validatedData = insertCompanySchema.parse(req.body);
      const { company, linkedProducts } = await companiesService.createCompany(validatedData);
      res.status(201).json({
        success: true,
        message: linkedProducts > 0 ? `Company created successfully. Linked ${linkedProducts} product(s) to purchaser.` : "Company created successfully",
        data: company,
        linkedProducts
      });
    } catch (error) {
      console.error("Error creating company:", error);
      if (error instanceof import_zod16.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      const message = error instanceof Error ? error.message : "Unknown error";
      const status = message.includes("already linked") || message.includes("not found") ? 400 : 500;
      res.status(status).json({
        success: false,
        message: status === 400 ? message : "Failed to create company",
        error: message
      });
    }
  },
  async updateCompany(req, res) {
    try {
      const { id } = req.params;
      const validatedData = insertCompanySchema.partial().parse(req.body);
      const result = await companiesService.updateCompany(id, validatedData);
      if (!result) {
        return res.status(404).json({
          success: false,
          message: "Company not found"
        });
      }
      const { company, linkedProducts } = result;
      res.json({
        success: true,
        message: linkedProducts > 0 ? `Company updated successfully. Linked ${linkedProducts} product(s) to purchaser.` : "Company updated successfully",
        data: company,
        linkedProducts
      });
    } catch (error) {
      console.error("Error updating company:", error);
      if (error instanceof import_zod16.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      const message = error instanceof Error ? error.message : "Unknown error";
      const status = message.includes("already linked") || message.includes("not found") ? 400 : 500;
      res.status(status).json({
        success: false,
        message: status === 400 ? message : "Failed to update company",
        error: message
      });
    }
  },
  async deleteCompany(req, res) {
    try {
      const { id } = req.params;
      const result = await companiesService.deleteCompany(id);
      if (!result.success) {
        return res.status(result.message.includes("not found") ? 404 : 400).json({
          success: false,
          message: result.message
        });
      }
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error deleting company:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete company",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }
};

// src/routes/companies.ts
init_schema();
init_auth();
var router16 = (0, import_express16.Router)();
router16.use(authenticateToken);
router16.get("/", companiesController.getAllCompanies);
router16.get("/stats", companiesController.getCompanyStats);
router16.get("/:id", companiesController.getCompanyById);
router16.post("/", requireResource("masters"), createValidationMiddleware(insertCompanySchema), companiesController.createCompany);
router16.put("/:id", requireResource("masters"), createValidationMiddleware(insertCompanySchema.partial()), companiesController.updateCompany);
router16.delete("/:id", requireResource("masters"), companiesController.deleteCompany);
var companies_default = router16;

// src/routes/agencies.ts
var import_express17 = require("express");

// src/services/agenciesService.ts
init_schema();
init_db();
var import_drizzle_orm21 = require("drizzle-orm");
function normalizeAgencyPayload(data) {
  const normalized = { ...data };
  for (const key of ["address", "city", "phone"]) {
    if (normalized[key] === "") {
      normalized[key] = null;
    }
  }
  return normalized;
}
var agenciesService = {
  async getAllAgencies(filters) {
    try {
      let query = db.select().from(agencies).orderBy(agencies.agency_name).$dynamic();
      if (filters?.search) {
        query = query.where(
          (0, import_drizzle_orm21.or)(
            (0, import_drizzle_orm21.like)(agencies.agency_name, `%${filters.search}%`),
            (0, import_drizzle_orm21.like)(agencies.city, `%${filters.search}%`),
            (0, import_drizzle_orm21.like)(agencies.phone, `%${filters.search}%`)
          )
        );
      }
      if (filters?.status) {
        query = query.where((0, import_drizzle_orm21.eq)(agencies.status, filters.status));
      }
      if (filters?.city) {
        query = query.where((0, import_drizzle_orm21.eq)(agencies.city, filters.city));
      }
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        query = query.limit(filters.limit).offset(offset);
      }
      const agenciesList = await query;
      const arCounts = await db.select({
        agency_id: accountReceivables.agency_id,
        ar_count: (0, import_drizzle_orm21.count)(accountReceivables.id)
      }).from(accountReceivables).where((0, import_drizzle_orm21.isNotNull)(accountReceivables.agency_id)).groupBy(accountReceivables.agency_id);
      const countByAgency = new Map(
        arCounts.map((row) => [row.agency_id, Number(row.ar_count) || 0])
      );
      return agenciesList.map((agency) => ({
        ...agency,
        ar_count: countByAgency.get(agency.id) ?? 0
      }));
    } catch (error) {
      console.error("Error in getAllAgencies service:", error);
      throw error;
    }
  },
  async getAgencyById(id) {
    try {
      const [agency] = await db.select().from(agencies).where((0, import_drizzle_orm21.eq)(agencies.id, id));
      return agency || null;
    } catch (error) {
      console.error("Error in getAgencyById service:", error);
      throw error;
    }
  },
  async getAgencyDetail(id) {
    try {
      const agency = await this.getAgencyById(id);
      if (!agency) {
        return null;
      }
      const sites = await db.select({
        id: accountReceivables.id,
        ar_id: accountReceivables.ar_id,
        name: accountReceivables.name,
        number: accountReceivables.number,
        city: accountReceivables.city,
        address: accountReceivables.address,
        status: accountReceivables.status,
        balance: accountReceivables.balance,
        initial_balance: accountReceivables.initial_balance,
        construction_category: accountReceivables.construction_category,
        created_at: accountReceivables.created_at,
        updated_at: accountReceivables.updated_at
      }).from(accountReceivables).where((0, import_drizzle_orm21.eq)(accountReceivables.agency_id, id)).orderBy(accountReceivables.name);
      let totalPendingAr = 0;
      let totalBalance = 0;
      let activeSitesCount = 0;
      for (const site of sites) {
        const bal = parseFloat(String(site.balance ?? 0)) || 0;
        totalBalance += bal;
        if (bal > 0) {
          totalPendingAr += bal;
        }
        if (site.status === "active") {
          activeSitesCount += 1;
        }
      }
      return {
        agency,
        accountReceivables: sites,
        summary: {
          linkedSitesCount: sites.length,
          activeSitesCount,
          totalPendingAr: Math.round(totalPendingAr * 100) / 100,
          totalBalance: Math.round(totalBalance * 100) / 100
        }
      };
    } catch (error) {
      console.error("Error in getAgencyDetail service:", error);
      throw error;
    }
  },
  async getAgencyStats() {
    try {
      const [totalAgencies] = await db.select({ count: (0, import_drizzle_orm21.count)() }).from(agencies);
      const [activeAgencies] = await db.select({ count: (0, import_drizzle_orm21.count)() }).from(agencies).where((0, import_drizzle_orm21.eq)(agencies.status, "active"));
      const [linkedSites] = await db.select({ count: (0, import_drizzle_orm21.count)() }).from(accountReceivables).where((0, import_drizzle_orm21.isNotNull)(accountReceivables.agency_id));
      const cityBreakdown = await db.select({
        city: agencies.city,
        count: (0, import_drizzle_orm21.count)(agencies.id)
      }).from(agencies).where(import_drizzle_orm21.sql`${agencies.city} IS NOT NULL`).groupBy(agencies.city).orderBy((0, import_drizzle_orm21.desc)((0, import_drizzle_orm21.count)(agencies.id)));
      return {
        totalAgencies: totalAgencies?.count || 0,
        activeAgencies: activeAgencies?.count || 0,
        linkedSites: linkedSites?.count || 0,
        cityBreakdown
      };
    } catch (error) {
      console.error("Error in getAgencyStats service:", error);
      throw error;
    }
  },
  async createAgency(agencyData) {
    try {
      const processed = normalizeAgencyPayload(agencyData);
      const [newAgency] = await db.insert(agencies).values(processed).returning();
      return newAgency;
    } catch (error) {
      console.error("Error in createAgency service:", error);
      throw error;
    }
  },
  async updateAgency(id, agencyData) {
    try {
      const processed = normalizeAgencyPayload(agencyData);
      const [updatedAgency] = await db.update(agencies).set({ ...processed, updated_at: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm21.eq)(agencies.id, id)).returning();
      return updatedAgency || null;
    } catch (error) {
      console.error("Error in updateAgency service:", error);
      throw error;
    }
  },
  async deleteAgency(id) {
    try {
      const [linkedAr] = await db.select({ id: accountReceivables.id }).from(accountReceivables).where((0, import_drizzle_orm21.eq)(accountReceivables.agency_id, id)).limit(1);
      if (linkedAr) {
        return {
          success: false,
          message: "Cannot delete agency while account receivable sites are linked. Unlink or reassign those sites first."
        };
      }
      const result = await db.delete(agencies).where((0, import_drizzle_orm21.eq)(agencies.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      return {
        success: deleted,
        message: deleted ? "Agency deleted successfully" : "Agency not found"
      };
    } catch (error) {
      console.error("Error in deleteAgency service:", error);
      throw error;
    }
  }
};

// src/controllers/agenciesController.ts
init_schema();
var import_zod17 = require("zod");
var agenciesController = {
  async getAllAgencies(req, res) {
    try {
      const agenciesList = await agenciesService.getAllAgencies(req.query);
      res.json({
        success: true,
        data: agenciesList,
        count: agenciesList.length
      });
    } catch (error) {
      console.error("Error fetching agencies:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch agencies",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async getAgencyDetail(req, res) {
    try {
      const { id } = req.params;
      const detail = await agenciesService.getAgencyDetail(id);
      if (!detail) {
        return res.status(404).json({
          success: false,
          message: "Agency not found"
        });
      }
      res.json({
        success: true,
        data: detail
      });
    } catch (error) {
      console.error("Error fetching agency detail:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch agency detail",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async getAgencyById(req, res) {
    try {
      const { id } = req.params;
      const agency = await agenciesService.getAgencyById(id);
      if (!agency) {
        return res.status(404).json({
          success: false,
          message: "Agency not found"
        });
      }
      res.json({
        success: true,
        data: agency
      });
    } catch (error) {
      console.error("Error fetching agency:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch agency",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async getAgencyStats(req, res) {
    try {
      const stats = await agenciesService.getAgencyStats();
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error("Error fetching agency stats:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch agency statistics",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async createAgency(req, res) {
    try {
      const validatedData = insertAgencySchema.parse(req.body);
      const agency = await agenciesService.createAgency(validatedData);
      res.status(201).json({
        success: true,
        message: "Agency created successfully",
        data: agency
      });
    } catch (error) {
      console.error("Error creating agency:", error);
      if (error instanceof import_zod17.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to create agency",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async updateAgency(req, res) {
    try {
      const { id } = req.params;
      const validatedData = insertAgencySchema.partial().parse(req.body);
      const agency = await agenciesService.updateAgency(id, validatedData);
      if (!agency) {
        return res.status(404).json({
          success: false,
          message: "Agency not found"
        });
      }
      res.json({
        success: true,
        message: "Agency updated successfully",
        data: agency
      });
    } catch (error) {
      console.error("Error updating agency:", error);
      if (error instanceof import_zod17.z.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
      res.status(500).json({
        success: false,
        message: "Failed to update agency",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  async deleteAgency(req, res) {
    try {
      const { id } = req.params;
      const result = await agenciesService.deleteAgency(id);
      if (!result.success) {
        return res.status(result.message.includes("not found") ? 404 : 400).json({
          success: false,
          message: result.message
        });
      }
      res.json({
        success: true,
        message: result.message
      });
    } catch (error) {
      console.error("Error deleting agency:", error);
      res.status(500).json({
        success: false,
        message: "Failed to delete agency",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }
};

// src/routes/agencies.ts
init_schema();
init_auth();
var router17 = (0, import_express17.Router)();
router17.use(authenticateToken);
router17.get("/", agenciesController.getAllAgencies);
router17.get("/stats", agenciesController.getAgencyStats);
router17.get("/:id/detail", agenciesController.getAgencyDetail);
router17.get("/:id", agenciesController.getAgencyById);
router17.post("/", requireResource("masters"), createValidationMiddleware(insertAgencySchema), agenciesController.createAgency);
router17.put("/:id", requireResource("masters"), createValidationMiddleware(insertAgencySchema.partial()), agenciesController.updateAgency);
router17.delete("/:id", requireResource("masters"), agenciesController.deleteAgency);
var agencies_default = router17;

// src/routes/dashboard.ts
var import_express18 = require("express");

// src/services/dashboardFinancialService.ts
init_schema();
init_db();
var import_drizzle_orm22 = require("drizzle-orm");
var AP_OPEN_TYPES = [
  "purchase",
  "advance_purchase_inventory",
  "dispatch_purchase",
  "payable_advance"
];
function money(v) {
  const n = parseFloat(String(v ?? 0));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}
async function getCompanyPartyBalances(companyIds) {
  if (companyIds && companyIds.length === 0) {
    return {
      byCompany: [],
      arPositive: 0,
      arCredit: 0,
      apPositive: 0,
      apPrepaid: 0,
      arCount: 0,
      apCount: 0
    };
  }
  let companyRows = await db.select({ id: companies.id, company_name: companies.company_name }).from(companies).orderBy(companies.company_name);
  if (companyIds) {
    const allowed = new Set(companyIds);
    companyRows = companyRows.filter((c) => allowed.has(c.id));
  }
  const ids = companyRows.map((c) => c.id);
  if (ids.length === 0) {
    return {
      byCompany: [],
      arPositive: 0,
      arCredit: 0,
      apPositive: 0,
      apPrepaid: 0,
      arCount: 0,
      apCount: 0
    };
  }
  const arRows = await db.select({
    company_id: accountReceivableCompanyBalances.company_id,
    total: import_drizzle_orm22.sql`COALESCE(SUM(${accountReceivableCompanyBalances.balance}), 0)`,
    ar_count: import_drizzle_orm22.sql`COUNT(DISTINCT ${accountReceivableCompanyBalances.account_receivable_id})`
  }).from(accountReceivableCompanyBalances).where((0, import_drizzle_orm22.inArray)(accountReceivableCompanyBalances.company_id, ids)).groupBy(accountReceivableCompanyBalances.company_id);
  const apRows = await db.select({
    company_id: transactions.company_id,
    total: import_drizzle_orm22.sql`COALESCE(SUM(CAST(${transactions.remaining_payment} AS NUMERIC)), 0)`,
    ap_count: import_drizzle_orm22.sql`COUNT(DISTINCT ${transactions.account_payable_id})`
  }).from(transactions).where(
    (0, import_drizzle_orm22.and)(
      (0, import_drizzle_orm22.inArray)(transactions.company_id, ids),
      (0, import_drizzle_orm22.inArray)(transactions.type, [...AP_OPEN_TYPES]),
      import_drizzle_orm22.sql`${transactions.account_payable_id} IS NOT NULL`,
      (0, import_drizzle_orm22.gt)(import_drizzle_orm22.sql`CAST(${transactions.remaining_payment} AS NUMERIC)`, 0)
    )
  ).groupBy(transactions.company_id);
  const arMap = new Map(arRows.map((r) => [r.company_id, money(r.total)]));
  const apMap = new Map(
    apRows.map((r) => [r.company_id, money(r.total)])
  );
  const byCompany = companyRows.map((c) => ({
    company_id: c.id,
    company_name: c.company_name,
    ar_balance: arMap.get(c.id) ?? 0,
    ap_balance: apMap.get(c.id) ?? 0
  }));
  let arPositive = 0;
  let arCredit = 0;
  let apPositive = 0;
  for (const row of byCompany) {
    if (row.ar_balance > 0) arPositive += row.ar_balance;
    else arCredit += Math.abs(row.ar_balance);
    if (row.ap_balance > 0) apPositive += row.ap_balance;
  }
  const arCountRow = await db.select({
    n: import_drizzle_orm22.sql`COUNT(DISTINCT ${accountReceivableCompanyBalances.account_receivable_id})`
  }).from(accountReceivableCompanyBalances).where((0, import_drizzle_orm22.inArray)(accountReceivableCompanyBalances.company_id, ids));
  const apCountRow = await db.select({
    n: import_drizzle_orm22.sql`COUNT(DISTINCT ${transactions.account_payable_id})`
  }).from(transactions).where(
    (0, import_drizzle_orm22.and)(
      (0, import_drizzle_orm22.inArray)(transactions.company_id, ids),
      (0, import_drizzle_orm22.inArray)(transactions.type, [...AP_OPEN_TYPES]),
      import_drizzle_orm22.sql`${transactions.account_payable_id} IS NOT NULL`,
      (0, import_drizzle_orm22.gt)(import_drizzle_orm22.sql`CAST(${transactions.remaining_payment} AS NUMERIC)`, 0)
    )
  );
  return {
    byCompany,
    arPositive: money(arPositive),
    arCredit: money(arCredit),
    apPositive: money(apPositive),
    apPrepaid: 0,
    arCount: Number(arCountRow[0]?.n || 0),
    apCount: Number(apCountRow[0]?.n || 0)
  };
}

// src/controllers/dashboardController.ts
var dashboardController = {
  /** Company-wise AP/AR for dashboard cards (respects accountant company wall). */
  async getCompanyPartyBalances(req, res) {
    try {
      const scope = await getAccountantScope(req.user);
      const data = await getCompanyPartyBalances(
        scope.scoped ? scope.companyIds : null
      );
      res.json({
        success: true,
        data,
        scoped: scope.scoped,
        companyIds: scope.scoped ? scope.companyIds : null
      });
    } catch (error) {
      console.error("Error fetching company party balances:", error);
      res.status(500).json({
        success: false,
        message: "Failed to fetch company party balances",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }
};

// src/routes/dashboard.ts
init_auth();
var router18 = (0, import_express18.Router)();
router18.use(authenticateToken);
router18.get("/company-party-balances", dashboardController.getCompanyPartyBalances);
var dashboard_default = router18;

// src/routes/admin-migration.ts
var import_express19 = require("express");
init_auth();

// src/services/migrationBalancesService.ts
init_schema();
init_db();
var import_drizzle_orm23 = require("drizzle-orm");
function parseMoney3(value) {
  if (value === null || value === void 0 || value === "") return 0;
  const n = parseFloat(String(value));
  return Number.isFinite(n) ? n : 0;
}
function money2(n) {
  return (Math.round(n * 100) / 100).toFixed(2);
}
var migrationBalancesService = {
  async listApDestinations(accountPayableId) {
    const ap = await db.select({
      id: accountPayables.id,
      name: accountPayables.name,
      balance: accountPayables.balance,
      initial_balance: accountPayables.initial_balance
    }).from(accountPayables).where((0, import_drizzle_orm23.eq)(accountPayables.id, accountPayableId)).limit(1);
    if (!ap[0]) throw new Error("Account Payable not found");
    const rows = await db.select({
      id: accountPayableDestinationBalances.id,
      destination: accountPayableDestinationBalances.destination,
      account_receivable_id: accountPayableDestinationBalances.account_receivable_id,
      ar_name: accountReceivables.name,
      initial_balance: accountPayableDestinationBalances.initial_balance,
      balance: accountPayableDestinationBalances.balance
    }).from(accountPayableDestinationBalances).leftJoin(
      accountReceivables,
      (0, import_drizzle_orm23.eq)(accountPayableDestinationBalances.account_receivable_id, accountReceivables.id)
    ).where((0, import_drizzle_orm23.eq)(accountPayableDestinationBalances.account_payable_id, accountPayableId));
    const warehouse = rows.find((r) => r.destination === "warehouse") || null;
    const sites = rows.filter((r) => r.destination === "site").sort((a, b) => String(a.ar_name || "").localeCompare(String(b.ar_name || "")));
    return {
      account_payable: ap[0],
      warehouse: warehouse ? {
        id: warehouse.id,
        destination: "warehouse",
        account_receivable_id: null,
        name: "Warehouse",
        initial_balance: warehouse.initial_balance,
        balance: warehouse.balance
      } : {
        id: null,
        destination: "warehouse",
        account_receivable_id: null,
        name: "Warehouse",
        initial_balance: "0.00",
        balance: "0.00"
      },
      sites: sites.map((s) => ({
        id: s.id,
        destination: "site",
        account_receivable_id: s.account_receivable_id,
        name: s.ar_name || "Unknown site",
        initial_balance: s.initial_balance,
        balance: s.balance
      }))
    };
  },
  async putApDestinations(accountPayableId, destinations) {
    const ap = await db.select({ id: accountPayables.id }).from(accountPayables).where((0, import_drizzle_orm23.eq)(accountPayables.id, accountPayableId)).limit(1);
    if (!ap[0]) throw new Error("Account Payable not found");
    const normalized = [];
    let hasWarehouse = false;
    for (const d of destinations) {
      if (d.destination === "warehouse") {
        hasWarehouse = true;
        normalized.push({
          destination: "warehouse",
          account_receivable_id: null,
          initial_balance: d.initial_balance,
          balance: d.balance
        });
      } else {
        const arId = String(d.account_receivable_id || "").trim();
        if (!arId) throw new Error("account_receivable_id required for site destination");
        normalized.push({
          destination: "site",
          account_receivable_id: arId,
          initial_balance: d.initial_balance,
          balance: d.balance
        });
      }
    }
    if (!hasWarehouse) {
      normalized.unshift({
        destination: "warehouse",
        account_receivable_id: null,
        initial_balance: 0,
        balance: 0
      });
    }
    await db.transaction(async (tx) => {
      const keepSiteIds = new Set(
        normalized.filter((d) => d.destination === "site").map((d) => String(d.account_receivable_id))
      );
      const existing = await tx.select().from(accountPayableDestinationBalances).where((0, import_drizzle_orm23.eq)(accountPayableDestinationBalances.account_payable_id, accountPayableId));
      for (const row of existing) {
        if (row.destination === "site" && row.account_receivable_id) {
          if (!keepSiteIds.has(row.account_receivable_id)) {
            await tx.delete(accountPayableDestinationBalances).where((0, import_drizzle_orm23.eq)(accountPayableDestinationBalances.id, row.id));
          }
        }
      }
      for (const d of normalized) {
        const ib = money2(parseMoney3(d.initial_balance));
        const bal = money2(parseMoney3(d.balance));
        if (d.destination === "warehouse") {
          const [wh] = await tx.select().from(accountPayableDestinationBalances).where(
            (0, import_drizzle_orm23.and)(
              (0, import_drizzle_orm23.eq)(accountPayableDestinationBalances.account_payable_id, accountPayableId),
              (0, import_drizzle_orm23.eq)(accountPayableDestinationBalances.destination, "warehouse"),
              (0, import_drizzle_orm23.isNull)(accountPayableDestinationBalances.account_receivable_id)
            )
          ).limit(1);
          if (wh) {
            await tx.update(accountPayableDestinationBalances).set({
              initial_balance: ib,
              balance: bal,
              updated_at: import_drizzle_orm23.sql`now()`
            }).where((0, import_drizzle_orm23.eq)(accountPayableDestinationBalances.id, wh.id));
          } else {
            await tx.insert(accountPayableDestinationBalances).values({
              account_payable_id: accountPayableId,
              destination: "warehouse",
              account_receivable_id: null,
              initial_balance: ib,
              balance: bal
            });
          }
        } else {
          const arId = String(d.account_receivable_id);
          const [site] = await tx.select().from(accountPayableDestinationBalances).where(
            (0, import_drizzle_orm23.and)(
              (0, import_drizzle_orm23.eq)(accountPayableDestinationBalances.account_payable_id, accountPayableId),
              (0, import_drizzle_orm23.eq)(accountPayableDestinationBalances.destination, "site"),
              (0, import_drizzle_orm23.eq)(accountPayableDestinationBalances.account_receivable_id, arId)
            )
          ).limit(1);
          if (site) {
            await tx.update(accountPayableDestinationBalances).set({
              initial_balance: ib,
              balance: bal,
              updated_at: import_drizzle_orm23.sql`now()`
            }).where((0, import_drizzle_orm23.eq)(accountPayableDestinationBalances.id, site.id));
          } else {
            await tx.insert(accountPayableDestinationBalances).values({
              account_payable_id: accountPayableId,
              destination: "site",
              account_receivable_id: arId,
              initial_balance: ib,
              balance: bal
            });
          }
        }
      }
      const sumRows = await tx.select({
        bal: import_drizzle_orm23.sql`COALESCE(SUM(${accountPayableDestinationBalances.balance}), 0)`,
        ib: import_drizzle_orm23.sql`COALESCE(SUM(${accountPayableDestinationBalances.initial_balance}), 0)`
      }).from(accountPayableDestinationBalances).where((0, import_drizzle_orm23.eq)(accountPayableDestinationBalances.account_payable_id, accountPayableId));
      await tx.update(accountPayables).set({
        balance: money2(parseMoney3(sumRows[0]?.bal)),
        initial_balance: money2(parseMoney3(sumRows[0]?.ib)),
        updated_at: import_drizzle_orm23.sql`now()`
      }).where((0, import_drizzle_orm23.eq)(accountPayables.id, accountPayableId));
    });
    return this.listApDestinations(accountPayableId);
  },
  async listArCompanyBalancesForMigration(accountReceivableId) {
    const ar = await db.select({
      id: accountReceivables.id,
      name: accountReceivables.name,
      balance: accountReceivables.balance,
      initial_balance: accountReceivables.initial_balance
    }).from(accountReceivables).where((0, import_drizzle_orm23.eq)(accountReceivables.id, accountReceivableId)).limit(1);
    if (!ar[0]) throw new Error("Account Receivable not found");
    const rows = await listArCompanyBalances(accountReceivableId);
    return {
      account_receivable: ar[0],
      companies: rows
    };
  },
  async putArCompanyBalances(accountReceivableId, companyBalances) {
    const ar = await db.select({ id: accountReceivables.id }).from(accountReceivables).where((0, import_drizzle_orm23.eq)(accountReceivables.id, accountReceivableId)).limit(1);
    if (!ar[0]) throw new Error("Account Receivable not found");
    const keep = new Set(
      companyBalances.map((c) => String(c.company_id).trim()).filter(Boolean)
    );
    if (keep.size !== companyBalances.length) {
      throw new Error("Each row needs a company_id");
    }
    await db.transaction(async (tx) => {
      const existing = await tx.select().from(accountReceivableCompanyBalances).where(
        (0, import_drizzle_orm23.eq)(accountReceivableCompanyBalances.account_receivable_id, accountReceivableId)
      );
      for (const row of existing) {
        if (!keep.has(row.company_id)) {
          await tx.delete(accountReceivableCompanyBalances).where((0, import_drizzle_orm23.eq)(accountReceivableCompanyBalances.id, row.id));
        }
      }
      for (const c of companyBalances) {
        const companyId = String(c.company_id).trim();
        const ib = money2(parseMoney3(c.initial_balance));
        const bal = money2(parseMoney3(c.balance));
        const [found] = await tx.select().from(accountReceivableCompanyBalances).where(
          (0, import_drizzle_orm23.and)(
            (0, import_drizzle_orm23.eq)(accountReceivableCompanyBalances.account_receivable_id, accountReceivableId),
            (0, import_drizzle_orm23.eq)(accountReceivableCompanyBalances.company_id, companyId)
          )
        ).limit(1);
        if (found) {
          await tx.update(accountReceivableCompanyBalances).set({
            initial_balance: ib,
            balance: bal,
            updated_at: import_drizzle_orm23.sql`now()`
          }).where((0, import_drizzle_orm23.eq)(accountReceivableCompanyBalances.id, found.id));
        } else {
          await tx.insert(accountReceivableCompanyBalances).values({
            account_receivable_id: accountReceivableId,
            company_id: companyId,
            initial_balance: ib,
            balance: bal
          });
        }
      }
      const sumRows = await tx.select({
        bal: import_drizzle_orm23.sql`COALESCE(SUM(${accountReceivableCompanyBalances.balance}), 0)`,
        ib: import_drizzle_orm23.sql`COALESCE(SUM(${accountReceivableCompanyBalances.initial_balance}), 0)`
      }).from(accountReceivableCompanyBalances).where(
        (0, import_drizzle_orm23.eq)(accountReceivableCompanyBalances.account_receivable_id, accountReceivableId)
      );
      await tx.update(accountReceivables).set({
        balance: money2(parseMoney3(sumRows[0]?.bal)),
        initial_balance: money2(parseMoney3(sumRows[0]?.ib)),
        updated_at: import_drizzle_orm23.sql`now()`
      }).where((0, import_drizzle_orm23.eq)(accountReceivables.id, accountReceivableId));
    });
    return this.listArCompanyBalancesForMigration(accountReceivableId);
  }
};

// src/services/migrationCutoverService.ts
init_schema();
init_db();
var import_drizzle_orm24 = require("drizzle-orm");
init_batchInventoryService();
function parseMoney4(value) {
  if (value === null || value === void 0 || value === "") return 0;
  const n = parseFloat(String(value));
  return Number.isFinite(n) ? n : 0;
}
function money3(n) {
  return (Math.round(n * 100) / 100).toFixed(2);
}
var migrationCutoverService = {
  // —— Cash / bank ——
  async listAccounts() {
    return db.select({
      id: accounts.id,
      name: accounts.name,
      account_number: accounts.account_number,
      account_type: accounts.account_type,
      balance: accounts.balance,
      status: accounts.status
    }).from(accounts).orderBy((0, import_drizzle_orm24.asc)(accounts.name));
  },
  async putAccounts(rows) {
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error("accounts array required");
    }
    await db.transaction(async (tx) => {
      for (const row of rows) {
        const id = String(row.id || "").trim();
        if (!id) throw new Error("Each account needs id");
        const bal = parseMoney4(row.balance);
        const [updated] = await tx.update(accounts).set({
          balance: bal,
          updated_at: import_drizzle_orm24.sql`now()`
        }).where((0, import_drizzle_orm24.eq)(accounts.id, id)).returning({ id: accounts.id });
        if (!updated) throw new Error(`Account not found: ${id}`);
      }
    });
    return this.listAccounts();
  },
  // —— Stock batches ——
  async listProductBatches(productId) {
    const [product] = await db.select({
      id: productsInventory.id,
      name: productsInventory.name,
      company_id: productsInventory.company_id,
      company_name: companies.company_name,
      unit: productsInventory.unit
    }).from(productsInventory).leftJoin(companies, (0, import_drizzle_orm24.eq)(productsInventory.company_id, companies.id)).where((0, import_drizzle_orm24.eq)(productsInventory.id, productId)).limit(1);
    if (!product) throw new Error("Product not found");
    const batches = await db.select({
      id: batchInventory.id,
      batch_number: batchInventory.batch_number,
      original_quantity: batchInventory.original_quantity,
      available_quantity: batchInventory.available_quantity,
      purchase_price_per_unit: batchInventory.purchase_price_per_unit,
      status: batchInventory.status,
      location: batchInventory.location,
      purchase_date: batchInventory.purchase_date
    }).from(batchInventory).where((0, import_drizzle_orm24.eq)(batchInventory.product_id, productId)).orderBy((0, import_drizzle_orm24.desc)(batchInventory.created_at));
    return { product, batches };
  },
  async putBatches(rows) {
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error("batches array required");
    }
    let lastProductId = "";
    await db.transaction(async (tx) => {
      for (const row of rows) {
        const productId = String(row.product_id || "").trim();
        if (!productId) throw new Error("product_id required");
        lastProductId = productId;
        const qtyNum = parseMoney4(row.available_quantity);
        const qty = money3(qtyNum);
        const hasUnitPrice = row.purchase_price_per_unit !== void 0 && row.purchase_price_per_unit !== null && row.purchase_price_per_unit !== "";
        const unitPriceNum = hasUnitPrice ? parseMoney4(row.purchase_price_per_unit) : null;
        const unitPrice = unitPriceNum !== null ? money3(unitPriceNum) : null;
        const batchId = row.id ? String(row.id).trim() : "";
        if (batchId) {
          const [existing] = await tx.select().from(batchInventory).where((0, import_drizzle_orm24.eq)(batchInventory.id, batchId)).limit(1);
          if (!existing) throw new Error(`Batch not found: ${batchId}`);
          const orig = Math.max(
            parseMoney4(existing.original_quantity),
            qtyNum
          );
          const priceToUse = unitPrice !== null ? unitPrice : money3(parseMoney4(existing.purchase_price_per_unit));
          const total = money3(parseMoney4(priceToUse) * qtyNum);
          await tx.update(batchInventory).set({
            available_quantity: qty,
            original_quantity: money3(orig),
            purchase_price_per_unit: priceToUse,
            purchase_total_price: total,
            status: qtyNum > 0 ? "active" : "exhausted",
            updated_at: import_drizzle_orm24.sql`now()`
          }).where((0, import_drizzle_orm24.eq)(batchInventory.id, batchId));
          continue;
        }
        const [product] = await tx.select({
          id: productsInventory.id,
          company_id: productsInventory.company_id,
          unit: productsInventory.unit
        }).from(productsInventory).where((0, import_drizzle_orm24.eq)(productsInventory.id, productId)).limit(1);
        if (!product) throw new Error(`Product not found: ${productId}`);
        const createPrice = unitPrice !== null ? unitPrice : "0.00";
        const createTotal = money3(parseMoney4(createPrice) * qtyNum);
        const [txn] = await tx.insert(transactions).values({
          // Dedicated stub type — excluded from purchase / daily-book lists
          type: "migration_opening",
          total_amount: "0.00",
          paid_amount: "0.00",
          remaining_payment: "0.00",
          description: "Migration opening stock",
          date: /* @__PURE__ */ new Date(),
          freight_amount: "0.00",
          freight_paid: true,
          freight_remaining: "0.00",
          stock_destination: "warehouse",
          company_id: product.company_id || null
        }).returning();
        await tx.insert(batchInventory).values({
          product_id: productId,
          batch_number: `MIG-OPEN-${Date.now()}`,
          original_quantity: qty,
          available_quantity: qty,
          purchase_price_per_unit: createPrice,
          purchase_total_price: createTotal,
          discount_per_unit: "0.00",
          freight_per_unit: "0.00",
          freight_amount: "0.00",
          transaction_id: txn.id,
          purchase_date: /* @__PURE__ */ new Date(),
          status: qtyNum > 0 ? "active" : "exhausted",
          location: "warehouse",
          unit: product.unit || null
        });
      }
      const productIds = [...new Set(rows.map((r) => String(r.product_id || "").trim()).filter(Boolean))];
      for (const pid of productIds) {
        await batchInventoryService.updateProductQuantityFromBatches(pid, tx);
      }
    });
    if (!lastProductId) return { product: null, batches: [] };
    return this.listProductBatches(lastProductId);
  },
  // —— Companies assign ——
  async listCompaniesForAssign() {
    const accountantUsers = await db.select({ id: users.id, name: users.name, email: users.email }).from(users).where((0, import_drizzle_orm24.eq)(users.role, "accountant")).orderBy((0, import_drizzle_orm24.asc)(users.name));
    const purchaserRows = await db.select({ id: purchasers.id, name: purchasers.name }).from(purchasers).orderBy((0, import_drizzle_orm24.asc)(purchasers.name));
    const companyRows = await db.select({
      id: companies.id,
      company_name: companies.company_name,
      accountant_id: companies.accountant_id,
      purchaser_id: companies.purchaser_id
    }).from(companies).orderBy((0, import_drizzle_orm24.asc)(companies.company_name));
    const acctMap = new Map(accountantUsers.map((u) => [u.id, u]));
    const purchMap = new Map(purchaserRows.map((p) => [p.id, p]));
    return {
      companies: companyRows.map((c) => ({
        ...c,
        accountant_name: c.accountant_id ? acctMap.get(c.accountant_id)?.name || null : null,
        accountant_email: c.accountant_id ? acctMap.get(c.accountant_id)?.email || null : null,
        purchaser_name: c.purchaser_id ? purchMap.get(c.purchaser_id)?.name || null : null
      })),
      accountants: accountantUsers,
      purchasers: purchaserRows
    };
  },
  async putCompanyAssign(companyId, payload) {
    const data = {};
    if ("accountant_id" in payload) {
      data.accountant_id = payload.accountant_id ? String(payload.accountant_id).trim() || null : null;
    }
    if ("purchaser_id" in payload) {
      data.purchaser_id = payload.purchaser_id ? String(payload.purchaser_id).trim() || null : null;
    }
    const result = await companiesService.updateCompany(companyId, data);
    if (!result) throw new Error("Company not found");
    return this.listCompaniesForAssign();
  },
  // —— Product company ——
  async listProductsForCompany() {
    return db.select({
      id: productsInventory.id,
      name: productsInventory.name,
      brand: productsInventory.brand,
      unit: productsInventory.unit,
      company_id: productsInventory.company_id,
      company_name: companies.company_name
    }).from(productsInventory).leftJoin(companies, (0, import_drizzle_orm24.eq)(productsInventory.company_id, companies.id)).orderBy((0, import_drizzle_orm24.asc)(productsInventory.name));
  },
  async putProductCompanies(rows) {
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error("products array required");
    }
    await db.transaction(async (tx) => {
      for (const row of rows) {
        const id = String(row.id || "").trim();
        if (!id) throw new Error("Each product needs id");
        const companyId = row.company_id ? String(row.company_id).trim() || null : null;
        let companyName = null;
        if (companyId) {
          const [co] = await tx.select({ company_name: companies.company_name }).from(companies).where((0, import_drizzle_orm24.eq)(companies.id, companyId)).limit(1);
          if (!co) throw new Error(`Company not found: ${companyId}`);
          companyName = co.company_name;
        }
        const [updated] = await tx.update(productsInventory).set({
          company_id: companyId,
          company_name: companyName,
          updated_at: import_drizzle_orm24.sql`now()`
        }).where((0, import_drizzle_orm24.eq)(productsInventory.id, id)).returning({ id: productsInventory.id });
        if (!updated) throw new Error(`Product not found: ${id}`);
      }
    });
    return this.listProductsForCompany();
  }
};

// src/controllers/migrationBalancesController.ts
function errStatus(msg, fallback = 500) {
  if (msg.includes("not found") || msg.includes("Not found")) return 404;
  if (msg.includes("required") || msg.includes("Each") || msg.includes("array") || msg.includes("Invalid")) {
    return 400;
  }
  return fallback;
}
var migrationBalancesController = {
  async getApDestinations(req, res) {
    try {
      const { id } = req.params;
      const data = await migrationBalancesService.listApDestinations(id);
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      res.status(errStatus(msg)).json({ success: false, message: msg });
    }
  },
  async putApDestinations(req, res) {
    try {
      const { id } = req.params;
      const destinations = req.body?.destinations;
      if (!Array.isArray(destinations)) {
        return res.status(400).json({
          success: false,
          message: "Body must include destinations: []"
        });
      }
      const data = await migrationBalancesService.putApDestinations(id, destinations);
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      res.status(errStatus(msg, 400)).json({ success: false, message: msg });
    }
  },
  async getArCompanyBalances(req, res) {
    try {
      const { id } = req.params;
      const data = await migrationBalancesService.listArCompanyBalancesForMigration(id);
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      res.status(errStatus(msg)).json({ success: false, message: msg });
    }
  },
  async putArCompanyBalances(req, res) {
    try {
      const { id } = req.params;
      const company_balances = req.body?.company_balances;
      if (!Array.isArray(company_balances)) {
        return res.status(400).json({
          success: false,
          message: "Body must include company_balances: []"
        });
      }
      const data = await migrationBalancesService.putArCompanyBalances(
        id,
        company_balances
      );
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      res.status(errStatus(msg, 400)).json({ success: false, message: msg });
    }
  },
  // —— phase 1b ——
  async getAccounts(_req, res) {
    try {
      const data = await migrationCutoverService.listAccounts();
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      res.status(500).json({ success: false, message: msg });
    }
  },
  async putAccounts(req, res) {
    try {
      const accounts2 = req.body?.accounts;
      if (!Array.isArray(accounts2)) {
        return res.status(400).json({
          success: false,
          message: "Body must include accounts: []"
        });
      }
      const data = await migrationCutoverService.putAccounts(accounts2);
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      res.status(errStatus(msg, 400)).json({ success: false, message: msg });
    }
  },
  async getProductBatches(req, res) {
    try {
      const data = await migrationCutoverService.listProductBatches(req.params.id);
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      res.status(errStatus(msg)).json({ success: false, message: msg });
    }
  },
  async putBatches(req, res) {
    try {
      const batches = req.body?.batches;
      if (!Array.isArray(batches)) {
        return res.status(400).json({
          success: false,
          message: "Body must include batches: []"
        });
      }
      const data = await migrationCutoverService.putBatches(batches);
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      res.status(errStatus(msg, 400)).json({ success: false, message: msg });
    }
  },
  async getCompaniesAssign(_req, res) {
    try {
      const data = await migrationCutoverService.listCompaniesForAssign();
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      res.status(500).json({ success: false, message: msg });
    }
  },
  async putCompanyAssign(req, res) {
    try {
      const data = await migrationCutoverService.putCompanyAssign(req.params.id, {
        accountant_id: req.body?.accountant_id,
        purchaser_id: req.body?.purchaser_id
      });
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      res.status(errStatus(msg, 400)).json({ success: false, message: msg });
    }
  },
  async getProductsCompany(_req, res) {
    try {
      const data = await migrationCutoverService.listProductsForCompany();
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      res.status(500).json({ success: false, message: msg });
    }
  },
  async putProductsCompany(req, res) {
    try {
      const products = req.body?.products;
      if (!Array.isArray(products)) {
        return res.status(400).json({
          success: false,
          message: "Body must include products: []"
        });
      }
      const data = await migrationCutoverService.putProductCompanies(products);
      res.json({ success: true, data });
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      res.status(errStatus(msg, 400)).json({ success: false, message: msg });
    }
  }
};

// src/routes/admin-migration.ts
var router19 = (0, import_express19.Router)();
router19.use(authenticateToken);
router19.use(requireAdmin);
router19.get("/ap/:id/destinations", migrationBalancesController.getApDestinations);
router19.put("/ap/:id/destinations", migrationBalancesController.putApDestinations);
router19.get("/ar/:id/company-balances", migrationBalancesController.getArCompanyBalances);
router19.put("/ar/:id/company-balances", migrationBalancesController.putArCompanyBalances);
router19.get("/accounts", migrationBalancesController.getAccounts);
router19.put("/accounts", migrationBalancesController.putAccounts);
router19.get("/products/:id/batches", migrationBalancesController.getProductBatches);
router19.put("/batches", migrationBalancesController.putBatches);
router19.get("/companies-assign", migrationBalancesController.getCompaniesAssign);
router19.put("/companies/:id", migrationBalancesController.putCompanyAssign);
router19.get("/products-company", migrationBalancesController.getProductsCompany);
router19.put("/products-company", migrationBalancesController.putProductsCompany);
var admin_migration_default = router19;

// src/site-ops/routes/site.ts
var import_express20 = require("express");
init_middleware();

// src/site-ops/services/sitesService.ts
var import_drizzle_orm27 = require("drizzle-orm");
init_db();
init_schema();
init_site_ops_schema();
init_middleware();
init_response();
init_utils();

// src/site-ops/services/procurePurchaserNominalScope.ts
var import_drizzle_orm26 = require("drizzle-orm");
init_db();
init_schema();
function parseMoney5(value) {
  if (value === null || value === void 0 || value === "") return 0;
  const n = parseFloat(String(value));
  return Number.isFinite(n) ? n : 0;
}
async function resolveProcureProductScopeForUser(userId) {
  if (!userId) {
    return { purchaserAllProducts: false, productIds: [] };
  }
  const [user] = await db.select({
    id: users.id,
    role: users.role,
    purchaser_id: users.purchaser_id,
    purchaser_all_products: users.purchaser_all_products
  }).from(users).where((0, import_drizzle_orm26.eq)(users.id, userId)).limit(1);
  if (!user) {
    return { purchaserAllProducts: false, productIds: [] };
  }
  const role = String(user.role || "").toLowerCase();
  if (role !== "purchaser") {
    return { purchaserAllProducts: true, productIds: [] };
  }
  const purchaserId = user.purchaser_id?.trim() || "";
  if (!purchaserId) {
    return { purchaserAllProducts: false, productIds: [] };
  }
  const companyIds = await companiesService.getAccessibleCompanyIdsForPurchaser(purchaserId);
  if (!companyIds.length) {
    return { purchaserAllProducts: false, productIds: [] };
  }
  const allProductsFlag = Boolean(user.purchaser_all_products);
  let skus = [];
  if (allProductsFlag) {
    skus = await db.select({ id: productsInventory.id }).from(productsInventory).where((0, import_drizzle_orm26.inArray)(productsInventory.company_id, companyIds));
  } else {
    const junctions = await db.select({
      id: productsInventory.id,
      company_id: productsInventory.company_id
    }).from(purchasersProductJunction).innerJoin(
      productsInventory,
      (0, import_drizzle_orm26.eq)(purchasersProductJunction.product_id, productsInventory.id)
    ).where((0, import_drizzle_orm26.eq)(purchasersProductJunction.purchaser_id, purchaserId));
    skus = junctions.filter(
      (row) => row.company_id && companyIds.includes(row.company_id)
    );
  }
  return {
    purchaserAllProducts: allProductsFlag,
    productIds: [...new Set(skus.map((s) => s.id).filter(Boolean))]
  };
}
async function resolveProcureNominalScopeForUsers(userIds) {
  const map = /* @__PURE__ */ new Map();
  const unique = [...new Set(userIds.filter(Boolean))];
  await Promise.all(
    unique.map(async (id) => {
      map.set(id, await resolveProcureProductScopeForUser(id));
    })
  );
  return map;
}
async function createAccountReceivableForConstructionSite(input) {
  const rawBalances = Array.isArray(input.company_balances) ? input.company_balances : [];
  const normalized = [];
  const seen = /* @__PURE__ */ new Set();
  for (const row of rawBalances) {
    const cid = String(row?.company_id || "").trim();
    if (!cid) continue;
    if (seen.has(cid)) {
      throw new Error("Duplicate company in opening balances");
    }
    seen.add(cid);
    normalized.push({
      company_id: cid,
      amount: parseMoney5(row.initial_balance).toFixed(2)
    });
  }
  if (normalized.length) {
    const existingCompanies = await db.select({ id: companies.id }).from(companies).where((0, import_drizzle_orm26.inArray)(companies.id, normalized.map((r) => r.company_id)));
    if (existingCompanies.length !== normalized.length) {
      throw new Error("One or more companies were not found");
    }
  }
  const sumInitial = normalized.reduce(
    (acc, row) => acc + parseMoney5(row.amount),
    0
  );
  const balanceValue = (Math.round(sumInitial * 100) / 100).toFixed(2);
  const [lastAr] = await db.select({ ar_id: accountReceivables.ar_id }).from(accountReceivables).orderBy((0, import_drizzle_orm26.desc)(accountReceivables.created_at), (0, import_drizzle_orm26.desc)(accountReceivables.id)).limit(1);
  let nextNumber = 1;
  if (lastAr?.ar_id) {
    const numericPart = lastAr.ar_id.replace(/\D/g, "");
    if (numericPart) nextNumber = parseInt(numericPart, 10) + 1;
  }
  const nextArId = nextNumber.toString().padStart(7, "0");
  const created = await db.transaction(async (tx) => {
    const [ar] = await tx.insert(accountReceivables).values({
      ar_id: nextArId,
      name: String(input.name || "Construction site").trim().slice(0, 150) || "Construction site",
      city: input.city ? String(input.city).slice(0, 100) : null,
      address: input.address ? String(input.address) : null,
      status: "active",
      balance: balanceValue,
      initial_balance: balanceValue
    }).returning({ id: accountReceivables.id, ar_id: accountReceivables.ar_id });
    if (normalized.length) {
      await tx.insert(accountReceivableCompanyBalances).values(
        normalized.map((row) => ({
          account_receivable_id: ar.id,
          company_id: row.company_id,
          initial_balance: row.amount,
          balance: row.amount
        }))
      );
    }
    return ar;
  });
  return {
    id: created.id,
    ar_id: created.ar_id,
    initial_balance: balanceValue
  };
}

// src/site-ops/services/sitesService.ts
var seedSiteStagesFromPlotSize = async (siteId, plotSizeName) => {
  const name = String(plotSizeName || "").trim();
  if (!Number.isFinite(siteId) || !name) return null;
  const [plotSize] = await db.select({ id: plotSizes.id, name: plotSizes.name }).from(plotSizes).where(ilikeEquals(plotSizes.name, name)).limit(1);
  if (!plotSize) return null;
  const templateStages = await db.select().from(stages).where((0, import_drizzle_orm27.eq)(stages.plotSizeId, plotSize.id)).orderBy((0, import_drizzle_orm27.asc)(stages.id));
  if (!templateStages.length) return null;
  const [existing] = await db.select({ id: stageMaterials.id }).from(stageMaterials).where((0, import_drizzle_orm27.eq)(stageMaterials.siteId, siteId)).limit(1);
  if (existing) return null;
  const stageData = {};
  const totalsMap = {};
  for (let stageIndex = 0; stageIndex < templateStages.length; stageIndex++) {
    const stage = templateStages[stageIndex];
    const items = await db.select({
      productId: stageItems.productId,
      qty: stageItems.qty,
      currentPrice: productsInventory.current_price
    }).from(stageItems).leftJoin(
      productsInventory,
      (0, import_drizzle_orm27.eq)(stageItems.productId, productsInventory.id)
    ).where((0, import_drizzle_orm27.eq)(stageItems.stageId, stage.id)).orderBy((0, import_drizzle_orm27.asc)(stageItems.id));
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
            amount: 0
          };
        }
        totalsMap[productId].quantity = Number(
          (totalsMap[productId].quantity + safeQty).toFixed(6)
        );
        totalsMap[productId].amount = Number(
          (totalsMap[productId].amount + amount).toFixed(6)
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
        amount
      };
    });
    stageData[stage.name] = {
      stageNumber: stageIndex + 1,
      status: "Not Started",
      items: mapped,
      extraMaterial: []
    };
  }
  await db.insert(stageMaterials).values({ siteId, data: stageData });
  const [existingTotal] = await db.select({ id: materialTotals.id }).from(materialTotals).where((0, import_drizzle_orm27.eq)(materialTotals.siteId, siteId)).limit(1);
  if (existingTotal) {
    await db.update(materialTotals).set({
      data: Object.values(totalsMap),
      file_name: `auto-${plotSize.name}`,
      updatedAt: /* @__PURE__ */ new Date()
    }).where((0, import_drizzle_orm27.eq)(materialTotals.siteId, siteId));
  } else {
    await db.insert(materialTotals).values({
      siteId,
      data: Object.values(totalsMap),
      file_name: `auto-${plotSize.name}`
    });
  }
  const firstStageName = templateStages[0]?.name || null;
  if (firstStageName) {
    await db.update(constructionSites).set({ currentStage: firstStageName, updated_at: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm27.eq)(constructionSites.id, siteId));
  }
  return {
    plotSize: plotSize.name,
    stageCount: templateStages.length,
    currentStage: firstStageName
  };
};
function buildStatusCounts(rows) {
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
async function filterSiteIdsForRole(userId, role) {
  if (isSiteOpsAdmin(role) || ["account", "qa", "seller", "purchaser"].includes(role)) {
    return null;
  }
  if (role === "director") {
    return getAssignedSiteIdsForUser(userId);
  }
  if (role === "supervisor") {
    const rows = await db.select({ siteId: siteSupervisors.siteId }).from(siteSupervisors).where((0, import_drizzle_orm27.eq)(siteSupervisors.userId, userId));
    return rows.map((r) => r.siteId);
  }
  if (role === "sr_engineer" || role === "site_engineer") {
    const rows = await db.select({ siteId: siteSeniorEngineers.siteId }).from(siteSeniorEngineers).where((0, import_drizzle_orm27.eq)(siteSeniorEngineers.userId, userId));
    return rows.map((r) => r.siteId);
  }
  return [];
}
var sitesService = {
  getAssignableUsers: async (req, res) => {
    try {
      if (!hasAnySiteOpsRole(req.siteOpsUser?.role, ["admin", "super_admin", "director"])) {
        return sendSiteOpsResponse(req, res, {
          message: "Unauthorized to fetch site assignees",
          status: 403
        });
      }
      const rows = await db.select({
        id: users.id,
        name: users.name,
        role: users.role,
        status: users.status,
        email: users.email,
        purchaser_all_products: users.purchaser_all_products,
        already_assigned: users.already_assigned,
        is_edit: users.is_edit
      }).from(users).where((0, import_drizzle_orm27.eq)(users.status, "active")).orderBy((0, import_drizzle_orm27.asc)(users.name));
      const assignableRoles = /* @__PURE__ */ new Set([
        "purchaser",
        "admin",
        "super_admin",
        "director",
        "accountant",
        "seller",
        "qa",
        "supervisor",
        "sr_engineer"
      ]);
      const assignable = rows.filter(
        (u) => assignableRoles.has(String(u.role).toLowerCase())
      );
      const userIds = assignable.map((u) => u.id);
      const procureScopeByUser = userIds.length ? await resolveProcureNominalScopeForUsers(userIds) : /* @__PURE__ */ new Map();
      const [supCounts, seCounts] = await Promise.all([
        userIds.length ? db.select({
          userId: siteSupervisors.userId,
          cnt: (0, import_drizzle_orm27.count)()
        }).from(siteSupervisors).where((0, import_drizzle_orm27.inArray)(siteSupervisors.userId, userIds)).groupBy(siteSupervisors.userId) : Promise.resolve([]),
        userIds.length ? db.select({
          userId: siteSeniorEngineers.userId,
          cnt: (0, import_drizzle_orm27.count)()
        }).from(siteSeniorEngineers).where((0, import_drizzle_orm27.inArray)(siteSeniorEngineers.userId, userIds)).groupBy(siteSeniorEngineers.userId) : Promise.resolve([])
      ]);
      const toMap = (rows2) => new Map(rows2.map((r) => [r.userId, Number(r.cnt)]));
      const supMap = toMap(supCounts);
      const seMap = toMap(seCounts);
      const roleMap = {
        admin: "admin",
        super_admin: "super_admin",
        director: "director",
        accountant: "account",
        purchaser: "purchaser",
        seller: "seller",
        qa: "qa",
        supervisor: "supervisor",
        sr_engineer: "sr_engineer"
      };
      const allScopeIds = [
        ...new Set(
          [...procureScopeByUser.values()].flatMap((s) => s.productIds || [])
        )
      ];
      const productNameRows = allScopeIds.length ? await db.select({ id: productsInventory.id, name: productsInventory.name }).from(productsInventory).where((0, import_drizzle_orm27.inArray)(productsInventory.id, allScopeIds)) : [];
      const productNameById = new Map(productNameRows.map((r) => [r.id, r.name]));
      return sendSiteOpsResponse(req, res, {
        message: "Site assignees fetched successfully",
        status: 200,
        data: assignable.map((u) => {
          const mappedRole = roleMap[String(u.role).toLowerCase()] || String(u.role).toLowerCase();
          const scope = procureScopeByUser.get(u.id) || {
            productIds: [],
            purchaserAllProducts: Boolean(u.purchaser_all_products)
          };
          let assignedSiteCount = (supMap.get(u.id) || 0) + (seMap.get(u.id) || 0);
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
            productNames: scope.productIds.map((id) => productNameById.get(id)).filter(Boolean),
            assignedSiteCount,
            alreadyAssigned: assignedSiteCount > 0,
            purchaserAllProducts: Boolean(scope.purchaserAllProducts),
            isEdit: Boolean(u.is_edit)
          };
        })
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch site assignees",
        status: 500,
        error: error.message
      });
    }
  },
  create: async (req, res) => {
    try {
      const { name, address, client_name, city, province, plot_size, status } = req.body || {};
      let supervisorIds = getUserIds(req.body?.supervisors);
      let seniorEngineerIds = getUserIds(req.body?.seniorEngineers);
      const role = req.siteOpsUser?.role || "";
      if (!hasAnySiteOpsRole(role, ["admin", "super_admin", "director"])) {
        return sendSiteOpsResponse(req, res, {
          message: "Only admins or directors can create sites",
          status: 403
        });
      }
      const hasNoAssignees = supervisorIds.length === 0 && seniorEngineerIds.length === 0;
      if (hasNoAssignees && !isSiteOpsAdmin(role) && role !== "director") {
        return sendSiteOpsResponse(req, res, {
          message: "Assign at least one Supervisor or Senior Engineer. Only Admin can create a site without assignees.",
          status: 400
        });
      }
      const candidateIds = [.../* @__PURE__ */ new Set([...supervisorIds, ...seniorEngineerIds])];
      if (candidateIds.length > 0) {
        const existingUsers = await db.select({ id: users.id }).from(users).where((0, import_drizzle_orm27.inArray)(users.id, candidateIds));
        const validIds = new Set(existingUsers.map((u) => u.id));
        supervisorIds = supervisorIds.filter((id) => validIds.has(id));
        seniorEngineerIds = seniorEngineerIds.filter((id) => validIds.has(id));
      }
      let resolvedPlotSize = String(plot_size || "").trim();
      const plotSizeIdRaw = req.body?.plotSizeId ?? req.body?.plot_size_id;
      if (plotSizeIdRaw != null && plotSizeIdRaw !== "") {
        const [byId] = await db.select({ name: plotSizes.name }).from(plotSizes).where((0, import_drizzle_orm27.eq)(plotSizes.id, Number(plotSizeIdRaw))).limit(1);
        if (byId?.name) resolvedPlotSize = byId.name;
      } else if (resolvedPlotSize) {
        const [byName] = await db.select({ name: plotSizes.name }).from(plotSizes).where(ilikeEquals(plotSizes.name, resolvedPlotSize)).limit(1);
        if (byName?.name) resolvedPlotSize = byName.name;
      }
      const actorId = coerceUserId(req.siteOpsUser?.id);
      const companyBalancesRaw = req.body?.company_balances ?? req.body?.companyBalances ?? req.body?.ar_company_balances ?? null;
      let accountReceivableId = null;
      let arInitialBalance = null;
      try {
        const ar = await createAccountReceivableForConstructionSite({
          name: String(name || client_name || "Construction site"),
          city: city || null,
          address: address || null,
          company_balances: Array.isArray(companyBalancesRaw) ? companyBalancesRaw : null
        });
        accountReceivableId = ar.id;
        arInitialBalance = ar.initial_balance;
      } catch (arError) {
        console.error("[Sites.create] Failed to create linked account receivable:", arError);
        return sendSiteOpsResponse(req, res, {
          message: "Failed to create linked Procure client (account receivable) for site",
          status: 500,
          error: arError instanceof Error ? arError.message : String(arError)
        });
      }
      const [site] = await db.insert(constructionSites).values({
        name,
        address,
        client_name,
        city,
        province,
        plot_size: resolvedPlotSize,
        status: status || "pending",
        locationUrl: req.body?.locationUrl ?? req.body?.location_url ?? null,
        coveredArea: req.body?.coveredArea ?? req.body?.covered_area ?? null,
        marketingPersonName: req.body?.marketingPersonName ?? req.body?.marketing_person_name ?? null,
        marketingPersonPhone: req.body?.marketingPersonPhone ?? req.body?.marketing_person_phone ?? null,
        startDate: toDateOrNull(req.body?.startDate ?? req.body?.start_date),
        endDate: toDateOrNull(req.body?.endDate ?? req.body?.end_date),
        updated_by: actorId,
        accountReceivableId
      }).returning();
      if (supervisorIds.length) {
        await db.insert(siteSupervisors).values(
          supervisorIds.map((userId) => ({ siteId: site.id, userId }))
        );
      }
      await db.delete(sitePurchasers).where((0, import_drizzle_orm27.eq)(sitePurchasers.siteId, site.id));
      if (seniorEngineerIds.length) {
        await db.insert(siteSeniorEngineers).values(
          seniorEngineerIds.map((userId) => ({ siteId: site.id, userId }))
        );
      }
      if (role === "director" && actorId && !seniorEngineerIds.includes(actorId)) {
        await db.insert(siteSeniorEngineers).values({ siteId: site.id, userId: actorId });
      }
      let seededStages = null;
      try {
        seededStages = await seedSiteStagesFromPlotSize(site.id, resolvedPlotSize);
      } catch (seedError) {
        console.error(
          `[Sites.create] Failed to seed stages for plot size "${resolvedPlotSize}":`,
          seedError
        );
      }
      const [refreshed] = await attachAssigneesToSites([
        seededStages?.currentStage ? (await db.select().from(constructionSites).where((0, import_drizzle_orm27.eq)(constructionSites.id, site.id)).limit(1))[0] : site
      ]);
      console.log("[site-ops] skip chat group / push notification on site create", site.id);
      return sendSiteOpsResponse(req, res, {
        message: seededStages ? `Site created and ${seededStages.stageCount} plot-size stage(s) added automatically` : "Site created successfully",
        status: 201,
        data: {
          site: refreshed,
          groupId: null,
          seededStages,
          accountReceivableInitialBalance: arInitialBalance
        }
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Something went wrong while creating site",
        status: 500,
        error: error.message
      });
    }
  },
  getAll: async (req, res) => {
    try {
      const userId = String(req.siteOpsUser?.id || "");
      const userRole = String(req.siteOpsUser?.role || "");
      const allowedIds = await filterSiteIdsForRole(userId, userRole);
      const pageParam = req.query.page;
      const limitParam = req.query.limit;
      const usePagination = pageParam != null || limitParam != null;
      const includeAssignees = wantsTruthyQuery(
        req.query.includeAssignees || req.query.full
      );
      const dashboardOnly = wantsTruthyQuery(req.query.dashboard || req.query.lite);
      const baseWhere = allowedIds === null ? void 0 : allowedIds.length === 0 ? import_drizzle_orm27.sql`false` : (0, import_drizzle_orm27.inArray)(constructionSites.id, allowedIds);
      if (!usePagination) {
        let q = db.select().from(constructionSites).$dynamic();
        if (baseWhere) q = q.where(baseWhere);
        const allSites = await q.orderBy((0, import_drizzle_orm27.desc)(constructionSites.created_at));
        const data = includeAssignees ? await attachAssigneesToSites(allSites) : dashboardOnly ? allSites.map((s) => ({
          id: s.id,
          name: s.name,
          client_name: s.client_name,
          status: s.status,
          created_at: s.created_at,
          currentStage: s.currentStage,
          startDate: s.startDate,
          endDate: s.endDate
        })) : allSites.map((s) => ({
          id: s.id,
          name: s.name,
          client_name: s.client_name,
          city: s.city,
          province: s.province,
          plot_size: s.plot_size,
          status: s.status,
          created_at: s.created_at
        }));
        return sendSiteOpsResponse(req, res, {
          message: "Sites fetched successfully",
          status: 200,
          data
        });
      }
      const page = Math.max(1, parseInt(String(pageParam), 10) || 1);
      const limit = Math.min(150, Math.max(1, parseInt(String(limitParam), 10) || 10));
      const search = String(req.query.search || "").trim();
      const city = String(req.query.city || "").trim();
      const province = String(req.query.province || "").trim();
      const plotSize = String(req.query.plot_size || req.query.plotSize || "").trim();
      const statusRaw = String(req.query.status || "").trim().toLowerCase().replace(/_/g, "-");
      const conditions = [];
      if (baseWhere) conditions.push(baseWhere);
      if (search) {
        conditions.push(
          import_drizzle_orm27.sql`(
            LOWER(${constructionSites.name}) LIKE ${"%" + search.toLowerCase() + "%"}
            OR LOWER(${constructionSites.client_name}) LIKE ${"%" + search.toLowerCase() + "%"}
            OR LOWER(${constructionSites.city}) LIKE ${"%" + search.toLowerCase() + "%"}
            OR LOWER(${constructionSites.province}) LIKE ${"%" + search.toLowerCase() + "%"}
            OR LOWER(${constructionSites.plot_size}) LIKE ${"%" + search.toLowerCase() + "%"}
          )`
        );
      }
      if (city) conditions.push(ilikeEquals(constructionSites.city, city));
      if (province) conditions.push(ilikeEquals(constructionSites.province, province));
      if (plotSize) conditions.push(ilikeEquals(constructionSites.plot_size, plotSize));
      if (statusRaw === "data uploading" || statusRaw === "pending") {
        conditions.push(
          import_drizzle_orm27.sql`LOWER(${constructionSites.status}) IN ('pending', 'data uploading')`
        );
      } else if (statusRaw === "in-progress" || statusRaw === "in progress") {
        conditions.push(
          import_drizzle_orm27.sql`LOWER(${constructionSites.status}) IN ('in-progress', 'in progress')`
        );
      } else if (statusRaw === "completed") {
        conditions.push(ilikeEquals(constructionSites.status, "completed"));
      } else if (statusRaw) {
        conditions.push((0, import_drizzle_orm27.eq)(constructionSites.status, String(req.query.status).trim()));
      }
      const whereExpr = conditions.length ? (0, import_drizzle_orm27.and)(...conditions) : void 0;
      const countQ = db.select({ cnt: (0, import_drizzle_orm27.count)() }).from(constructionSites).$dynamic();
      const totalRow = whereExpr ? await countQ.where(whereExpr) : await countQ;
      const total = Number(totalRow[0]?.cnt || 0);
      const tabConds = [];
      if (baseWhere) tabConds.push(baseWhere);
      if (search) {
        tabConds.push(
          import_drizzle_orm27.sql`(
            LOWER(${constructionSites.name}) LIKE ${"%" + search.toLowerCase() + "%"}
            OR LOWER(${constructionSites.client_name}) LIKE ${"%" + search.toLowerCase() + "%"}
            OR LOWER(${constructionSites.city}) LIKE ${"%" + search.toLowerCase() + "%"}
            OR LOWER(${constructionSites.province}) LIKE ${"%" + search.toLowerCase() + "%"}
            OR LOWER(${constructionSites.plot_size}) LIKE ${"%" + search.toLowerCase() + "%"}
          )`
        );
      }
      if (city) tabConds.push(ilikeEquals(constructionSites.city, city));
      if (province) tabConds.push(ilikeEquals(constructionSites.province, province));
      if (plotSize) tabConds.push(ilikeEquals(constructionSites.plot_size, plotSize));
      const tabWhere = tabConds.length ? (0, import_drizzle_orm27.and)(...tabConds) : void 0;
      let statusGroupQ = db.select({ status: constructionSites.status, cnt: (0, import_drizzle_orm27.count)() }).from(constructionSites).$dynamic();
      if (tabWhere) statusGroupQ = statusGroupQ.where(tabWhere);
      const statusGroups = await statusGroupQ.groupBy(constructionSites.status);
      let filterQ = db.select({
        city: constructionSites.city,
        province: constructionSites.province,
        plot_size: constructionSites.plot_size
      }).from(constructionSites).$dynamic();
      if (baseWhere) filterQ = filterQ.where(baseWhere);
      const filterRows = await filterQ;
      const totalPages = Math.max(1, Math.ceil(total / limit) || 1);
      const safePage = Math.min(page, totalPages);
      const skip = (safePage - 1) * limit;
      let listQ = db.select().from(constructionSites).$dynamic();
      if (whereExpr) listQ = listQ.where(whereExpr);
      const sites = await listQ.orderBy((0, import_drizzle_orm27.desc)(constructionSites.created_at)).limit(limit).offset(skip);
      const items = includeAssignees ? await attachAssigneesToSites(sites) : dashboardOnly ? sites.map((s) => ({
        id: s.id,
        name: s.name,
        client_name: s.client_name,
        status: s.status,
        created_at: s.created_at,
        currentStage: s.currentStage,
        startDate: s.startDate,
        endDate: s.endDate
      })) : sites.map((s) => ({
        id: s.id,
        name: s.name,
        client_name: s.client_name,
        city: s.city,
        province: s.province,
        plot_size: s.plot_size,
        status: s.status,
        created_at: s.created_at
      }));
      const uniqueSorted = (values) => [...new Set(values.map((v) => String(v || "").trim()).filter(Boolean))].sort(
        (a, b) => a.localeCompare(b)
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
            to: Math.min(skip + sites.length, total)
          },
          statusCounts: buildStatusCounts(statusGroups),
          filterOptions: {
            cities: uniqueSorted(filterRows.map((row) => row.city)),
            provinces: uniqueSorted(filterRows.map((row) => row.province)),
            plotSizes: uniqueSorted(filterRows.map((row) => row.plot_size))
          }
        }
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch sites",
        status: 500,
        error: error.message
      });
    }
  },
  getById: async (req, res) => {
    try {
      const id = Number(req.params.id);
      const lite = wantsTruthyQuery(req.query.lite || req.query.summary);
      const [site] = await db.select().from(constructionSites).where((0, import_drizzle_orm27.eq)(constructionSites.id, id)).limit(1);
      if (!site) {
        return sendSiteOpsResponse(req, res, { message: "Site not found", status: 404 });
      }
      const allowed = await canUserAccessSite({
        userId: String(req.siteOpsUser?.id || ""),
        role: String(req.siteOpsUser?.role || ""),
        siteId: id
      });
      if (!allowed) {
        return sendSiteOpsResponse(req, res, {
          message: "You do not have access to this site",
          status: 403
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
            plot_size: site.plot_size
          }
        });
      }
      const [hydrated] = await attachAssigneesToSites([site]);
      return sendSiteOpsResponse(req, res, {
        message: "Site fetched successfully",
        status: 200,
        data: hydrated
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch site",
        status: 500,
        error: error.message
      });
    }
  },
  update: async (req, res) => {
    try {
      const siteId = Number(req.params.id);
      const userId = String(req.siteOpsUser?.id || "");
      const userRole = String(req.siteOpsUser?.role || "");
      const [existingSite] = await db.select().from(constructionSites).where((0, import_drizzle_orm27.eq)(constructionSites.id, siteId)).limit(1);
      if (!existingSite) {
        return sendSiteOpsResponse(req, res, { message: "Site not found", status: 404 });
      }
      const canManageAssignees = hasAnySiteOpsRole(userRole, [
        "admin",
        "super_admin",
        "director"
      ]);
      if (!canManageAssignees) {
        const linked = await canUserAccessSite({ userId, role: userRole, siteId });
        if (!linked) {
          return sendSiteOpsResponse(req, res, {
            message: "Unauthorized to update this site",
            status: 403
          });
        }
        const [updatedSite2] = await db.update(constructionSites).set({
          status: req.body?.status ?? existingSite.status,
          updated_by: userId,
          updated_at: /* @__PURE__ */ new Date()
        }).where((0, import_drizzle_orm27.eq)(constructionSites.id, siteId)).returning();
        const [hydrated2] = await attachAssigneesToSites([updatedSite2]);
        console.log("[site-ops] skip push notification on site status update", siteId);
        return sendSiteOpsResponse(req, res, {
          message: "Site status updated successfully",
          status: 200,
          data: hydrated2
        });
      }
      let supervisorIds = req.body?.supervisors ? getUserIds(req.body.supervisors) : null;
      let seniorEngineerIds = req.body?.seniorEngineers ? getUserIds(req.body.seniorEngineers) : null;
      const candidateIds = [
        .../* @__PURE__ */ new Set([...supervisorIds || [], ...seniorEngineerIds || []])
      ];
      if (candidateIds.length > 0) {
        const existingUsers = await db.select({ id: users.id }).from(users).where((0, import_drizzle_orm27.inArray)(users.id, candidateIds));
        const validIds = new Set(existingUsers.map((u) => u.id));
        if (supervisorIds) supervisorIds = supervisorIds.filter((id) => validIds.has(id));
        if (seniorEngineerIds) {
          seniorEngineerIds = seniorEngineerIds.filter((id) => validIds.has(id));
        }
      }
      const [updatedSite] = await db.update(constructionSites).set({
        name: req.body?.name ?? existingSite.name,
        address: req.body?.address ?? existingSite.address,
        client_name: req.body?.client_name ?? existingSite.client_name,
        city: req.body?.city ?? existingSite.city,
        province: req.body?.province ?? existingSite.province,
        plot_size: req.body?.plot_size ?? existingSite.plot_size,
        status: req.body?.status ?? existingSite.status,
        currentStage: req.body?.currentStage ?? existingSite.currentStage,
        locationUrl: req.body?.locationUrl ?? req.body?.location_url ?? existingSite.locationUrl,
        coveredArea: req.body?.coveredArea ?? req.body?.covered_area ?? existingSite.coveredArea,
        marketingPersonName: req.body?.marketingPersonName ?? req.body?.marketing_person_name ?? existingSite.marketingPersonName,
        marketingPersonPhone: req.body?.marketingPersonPhone ?? req.body?.marketing_person_phone ?? existingSite.marketingPersonPhone,
        startDate: req.body?.startDate !== void 0 || req.body?.start_date !== void 0 ? toDateOrNull(req.body?.startDate ?? req.body?.start_date) : existingSite.startDate,
        endDate: req.body?.endDate !== void 0 || req.body?.end_date !== void 0 ? toDateOrNull(req.body?.endDate ?? req.body?.end_date) : existingSite.endDate,
        updated_by: coerceUserId(req.body?.updated_by) ?? userId,
        updated_at: /* @__PURE__ */ new Date()
      }).where((0, import_drizzle_orm27.eq)(constructionSites.id, siteId)).returning();
      if (supervisorIds !== null) {
        await db.delete(siteSupervisors).where((0, import_drizzle_orm27.eq)(siteSupervisors.siteId, siteId));
        if (supervisorIds.length) {
          await db.insert(siteSupervisors).values(supervisorIds.map((uid) => ({ siteId, userId: uid })));
        }
      }
      await db.delete(sitePurchasers).where((0, import_drizzle_orm27.eq)(sitePurchasers.siteId, siteId));
      if (seniorEngineerIds !== null) {
        await db.delete(siteSeniorEngineers).where((0, import_drizzle_orm27.eq)(siteSeniorEngineers.siteId, siteId));
        if (seniorEngineerIds.length) {
          await db.insert(siteSeniorEngineers).values(seniorEngineerIds.map((uid) => ({ siteId, userId: uid })));
        }
      }
      console.log("[site-ops] skip push notification on site update", siteId);
      const [hydrated] = await attachAssigneesToSites([updatedSite]);
      return sendSiteOpsResponse(req, res, {
        message: "Site updated successfully",
        status: 200,
        data: hydrated
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to update site",
        status: 500,
        error: error.message
      });
    }
  },
  updateCurrentStage: async (req, res) => {
    try {
      const siteId = Number(req.params.id);
      const userId = String(req.siteOpsUser?.id || "");
      const userRole = String(req.siteOpsUser?.role || "");
      const currentStage = req.body?.currentStage;
      if (currentStage === void 0 || currentStage === null || currentStage === "") {
        return sendSiteOpsResponse(req, res, {
          message: "currentStage is required",
          status: 400
        });
      }
      const [existingSite] = await db.select().from(constructionSites).where((0, import_drizzle_orm27.eq)(constructionSites.id, siteId)).limit(1);
      if (!existingSite) {
        return sendSiteOpsResponse(req, res, { message: "Site not found", status: 404 });
      }
      const isAdmin = isSiteOpsAdmin(userRole);
      let isAssignedSupervisor = false;
      if (userRole === "supervisor") {
        const [link] = await db.select({ id: siteSupervisors.id }).from(siteSupervisors).where(
          (0, import_drizzle_orm27.and)((0, import_drizzle_orm27.eq)(siteSupervisors.siteId, siteId), (0, import_drizzle_orm27.eq)(siteSupervisors.userId, userId))
        ).limit(1);
        isAssignedSupervisor = Boolean(link);
      }
      if (!isAdmin && !isAssignedSupervisor) {
        return sendSiteOpsResponse(req, res, {
          message: "Unauthorized to update current stage",
          status: 403
        });
      }
      const [updatedSite] = await db.update(constructionSites).set({
        currentStage,
        updated_by: userId,
        updated_at: /* @__PURE__ */ new Date()
      }).where((0, import_drizzle_orm27.eq)(constructionSites.id, siteId)).returning();
      console.log("[site-ops] skip push notification on current stage update", siteId);
      return sendSiteOpsResponse(req, res, {
        message: "Current stage updated successfully",
        status: 200,
        data: {
          id: updatedSite.id,
          currentStage: updatedSite.currentStage
        }
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to update current stage",
        status: 500,
        error: error.message
      });
    }
  },
  delete: async (req, res) => {
    try {
      const siteId = Number(req.params.id);
      const [site] = await db.select().from(constructionSites).where((0, import_drizzle_orm27.eq)(constructionSites.id, siteId)).limit(1);
      if (!site) {
        return sendSiteOpsResponse(req, res, { message: "Site not found", status: 404 });
      }
      await db.delete(extraMaterials).where((0, import_drizzle_orm27.eq)(extraMaterials.siteId, siteId));
      await db.delete(materialRequests).where((0, import_drizzle_orm27.eq)(materialRequests.siteId, siteId));
      await db.delete(constructionSites).where((0, import_drizzle_orm27.eq)(constructionSites.id, siteId));
      console.log("[site-ops] skip chat/push on site delete", siteId);
      return sendSiteOpsResponse(req, res, {
        message: "Site deleted successfully",
        status: 200
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to delete site",
        status: 500,
        error: error.message
      });
    }
  },
  getSitesWithOnlyName: async (req, res) => {
    try {
      const userId = String(req.siteOpsUser?.id || "");
      const userRole = String(req.siteOpsUser?.role || "");
      const allSites = await db.select().from(constructionSites).orderBy((0, import_drizzle_orm27.desc)(constructionSites.created_at));
      const hydrated = await attachAssigneesToSites(allSites);
      const filtered = hydrated.filter((site) => {
        if (userRole === "supervisor") {
          return site.supervisors.some((s) => s.userId === userId);
        }
        if (userRole === "purchaser") {
          return true;
        }
        if (userRole === "sr_engineer" || userRole === "site_engineer") {
          return site.seniorEngineers.some((p) => p.userId === userId);
        }
        return true;
      });
      return sendSiteOpsResponse(req, res, {
        message: "Sites fetched successfully",
        status: 200,
        data: filtered.map((s) => ({ id: s.id, name: s.name, status: s.status }))
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch sites",
        status: 500,
        error: error.message
      });
    }
  }
};

// src/site-ops/routes/site.ts
var router20 = (0, import_express20.Router)();
router20.use(siteOpsAuth);
router20.get("/site-names", sitesService.getSitesWithOnlyName);
router20.get("/assignees", sitesService.getAssignableUsers);
router20.post("/", sitesService.create);
router20.get("/", sitesService.getAll);
router20.get("/:id", sitesService.getById);
router20.patch("/:id/current-stage", sitesService.updateCurrentStage);
router20.put("/:id", sitesService.update);
router20.delete("/:id", sitesService.delete);
var site_default = router20;

// src/site-ops/routes/request.ts
var import_express21 = require("express");
var import_multer = __toESM(require("multer"), 1);
init_middleware();
init_fulfillmentService();
init_requestsService();
var router21 = (0, import_express21.Router)();
router21.use(siteOpsAuth);
var upload = (0, import_multer.default)({
  storage: import_multer.default.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }
});
router21.get("/sanitary-image/:id", requestsService.getSanitaryImage);
router21.post(
  "/upload-sanitary-image",
  upload.single("image"),
  requestsService.uploadSanitaryImage
);
router21.post("/", requestsService.createRequests);
router21.get("/", requestsService.getRequests);
router21.post("/by-stage", requestsService.getRequestsByStageNameFromBody);
router21.post("/site/:siteId/recalculate-usage", requestsService.recalculateSiteUsage);
router21.get("/site/:siteId", requestsService.getRequestBySiteId);
router21.get("/:id/fulfillments", fulfillmentService.listForRequest);
router21.post(
  "/:id/fulfillments/complete",
  fulfillmentService.completeFromDirectDelivery
);
router21.get("/:id/dispatch-context", fulfillmentService.getDispatchContext);
router21.get("/:id", requestsService.getRequestById);
router21.put("/:id", requestsService.updateRequest);
router21.delete("/:id", requestsService.deleteRequest);
var request_default = router21;

// src/site-ops/routes/dailyUpdate.ts
var import_express22 = require("express");
init_middleware();

// src/site-ops/services/dailyUpdateService.ts
var import_drizzle_orm30 = require("drizzle-orm");
init_db();
init_site_ops_schema();
init_middleware();
init_response();
init_utils();
var toNumber2 = (value) => {
  const parsed = parseFloat(String(value));
  return Number.isFinite(parsed) ? parsed : 0;
};
var normalizeProductId = (value) => String(value ?? "").trim();
var normalizeRole = (value) => String(value || "").trim().toLowerCase().replace(/\s+/g, "_");
var ALLOWED_DAILY_UPDATE_ROLES = /* @__PURE__ */ new Set([
  "admin",
  "supervisor",
  "super_admin",
  "site_engineer",
  "sr_engineer",
  "director",
  "purchaser",
  "account"
]);
var hasDailyUpdateAccess = (role) => isSiteOpsAdmin(role) || ALLOWED_DAILY_UPDATE_ROLES.has(normalizeRole(role));
var getTodayUtcDateOnly = () => {
  const now = /* @__PURE__ */ new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
};
var getLatestPreviousUpdate = async (siteId, date2) => {
  const [row] = await db.select().from(dailyMaterialUpdates).where((0, import_drizzle_orm30.and)((0, import_drizzle_orm30.eq)(dailyMaterialUpdates.siteId, siteId), (0, import_drizzle_orm30.lt)(dailyMaterialUpdates.date, date2))).orderBy((0, import_drizzle_orm30.desc)(dailyMaterialUpdates.date)).limit(1);
  return row || null;
};
var getTemplateRows = async (siteId) => {
  const [totalMaterial] = await db.select().from(materialTotals).where((0, import_drizzle_orm30.eq)(materialTotals.siteId, siteId)).limit(1);
  const materialRows = Array.isArray(totalMaterial?.data) ? totalMaterial.data : [];
  return materialRows.map((item) => {
    const totalQty = toNumber2(item.quantity ?? item.qty);
    const usedQty = toNumber2(item.approved_qty ?? item.used_qty);
    const remainingQty = item?.remaining_material !== void 0 ? toNumber2(item.remaining_material) : Math.max(totalQty - usedQty, 0);
    return {
      productId: item.productId,
      system_site_qty: parseFloat(usedQty.toFixed(6)),
      prev_remaining_qty: 0,
      prev_site_used_qty: 0,
      opening_qty: 0,
      received_qty: parseFloat(usedQty.toFixed(6)),
      site_used_qty: 0,
      damaged_qty: 0,
      closing_qty: parseFloat(remainingQty.toFixed(6)),
      remarks: ""
    };
  });
};
var mergeRows = (templateRows, payloadRows, previousRows = []) => {
  const previousMap = new Map(
    (previousRows || []).map((row) => [normalizeProductId(row.productId), row])
  );
  const payloadMap = new Map(
    (payloadRows || []).map((row) => [normalizeProductId(row.productId), row])
  );
  return templateRows.map((templateRow) => {
    const productKey = normalizeProductId(templateRow.productId);
    const previous = previousMap.get(productKey);
    const payload = payloadMap.get(productKey) || {};
    const hasPayloadClosing = payload.closing_qty !== void 0 && payload.closing_qty !== null && payload.closing_qty !== "";
    const resolvedSystemSiteQty = payload.system_site_qty !== void 0 ? toNumber2(payload.system_site_qty) : toNumber2(templateRow.system_site_qty);
    const previousRemainingQty = previous ? toNumber2(previous.closing_qty) : 0;
    const previousUsedQty = previous ? toNumber2(previous.site_used_qty) : 0;
    const received = payload.received_qty !== void 0 ? toNumber2(payload.received_qty) : toNumber2(templateRow.received_qty ?? resolvedSystemSiteQty);
    const damaged = toNumber2(payload.damaged_qty);
    let closing = hasPayloadClosing ? toNumber2(payload.closing_qty) : previous ? previousRemainingQty : 0;
    if (closing > received) closing = received;
    if (closing < 0) closing = 0;
    const consumed = received - closing;
    return {
      productId: templateRow.productId,
      system_site_qty: parseFloat(resolvedSystemSiteQty.toFixed(6)),
      prev_remaining_qty: parseFloat(previousRemainingQty.toFixed(6)),
      prev_site_used_qty: parseFloat(previousUsedQty.toFixed(6)),
      opening_qty: parseFloat(previousRemainingQty.toFixed(6)),
      received_qty: parseFloat(received.toFixed(6)),
      site_used_qty: parseFloat(consumed.toFixed(6)),
      damaged_qty: parseFloat(damaged.toFixed(6)),
      closing_qty: parseFloat(closing.toFixed(6)),
      remarks: payload.remarks || ""
    };
  });
};
var makeIssueId = () => `iss_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
var dailyUpdateService = {
  upsertBySiteDate: async (req, res) => {
    try {
      if (!hasDailyUpdateAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          message: "Only admin, supervisor, super admin, site engineer, and director can access daily updates",
          status: 403
        });
      }
      const siteId = Number(req.body?.siteId);
      const date2 = normalizeDateOnly(req.body?.date);
      const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
      if (!Number.isFinite(siteId) || siteId <= 0 || !date2) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId and date are required",
          status: 400
        });
      }
      if (date2.getTime() > getTodayUtcDateOnly().getTime()) {
        return sendSiteOpsResponse(req, res, {
          message: "Future date is not allowed",
          status: 400
        });
      }
      if (!await siteExists(siteId)) {
        return sendSiteOpsResponse(req, res, { message: "Site not found", status: 404 });
      }
      const previousUpdate = await getLatestPreviousUpdate(siteId, date2);
      const templateRows = await getTemplateRows(siteId);
      const mergedRows = mergeRows(
        templateRows,
        rows,
        Array.isArray(previousUpdate?.rows) ? previousUpdate.rows : []
      );
      if (mergedRows.some((row) => toNumber2(row?.closing_qty) > toNumber2(row?.received_qty))) {
        return sendSiteOpsResponse(req, res, {
          message: "Remaining on site cannot be greater than received",
          status: 400
        });
      }
      const actorId = String(req.siteOpsUser?.id || "");
      const actorName = String(req.user?.name || req.siteOpsUser?.email || "");
      const [existing] = await db.select({ id: dailyMaterialUpdates.id }).from(dailyMaterialUpdates).where(
        (0, import_drizzle_orm30.and)((0, import_drizzle_orm30.eq)(dailyMaterialUpdates.siteId, siteId), (0, import_drizzle_orm30.eq)(dailyMaterialUpdates.date, date2))
      ).limit(1);
      let saved;
      if (existing) {
        [saved] = await db.update(dailyMaterialUpdates).set({
          rows: mergedRows,
          updatedBy: actorId || null,
          updatedByName: actorName || null,
          updatedAt: /* @__PURE__ */ new Date()
        }).where((0, import_drizzle_orm30.eq)(dailyMaterialUpdates.id, existing.id)).returning();
      } else {
        [saved] = await db.insert(dailyMaterialUpdates).values({
          siteId,
          date: date2,
          rows: mergedRows,
          createdBy: actorId || null,
          createdByName: actorName || null,
          updatedBy: actorId || null,
          updatedByName: actorName || null
        }).returning();
      }
      return sendSiteOpsResponse(req, res, {
        message: "Daily update saved successfully",
        status: 200,
        data: saved
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to save daily update",
        status: 500,
        error: error.message
      });
    }
  },
  getBySiteDate: async (req, res) => {
    try {
      const siteId = Number(req.params.siteId);
      const date2 = normalizeDateOnly(req.query.date);
      if (!Number.isFinite(siteId) || !date2) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId and date are required",
          status: 400
        });
      }
      const [saved] = await db.select().from(dailyMaterialUpdates).where(
        (0, import_drizzle_orm30.and)((0, import_drizzle_orm30.eq)(dailyMaterialUpdates.siteId, siteId), (0, import_drizzle_orm30.eq)(dailyMaterialUpdates.date, date2))
      ).limit(1);
      if (saved) {
        return sendSiteOpsResponse(req, res, {
          message: "Daily update fetched",
          status: 200,
          data: saved
        });
      }
      const previousUpdate = await getLatestPreviousUpdate(siteId, date2);
      const templateRows = await getTemplateRows(siteId);
      const mergedRows = mergeRows(
        templateRows,
        [],
        Array.isArray(previousUpdate?.rows) ? previousUpdate.rows : []
      );
      return sendSiteOpsResponse(req, res, {
        message: "Daily update draft",
        status: 200,
        data: { siteId, date: date2, rows: mergedRows, draft: true }
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch daily update",
        status: 500,
        error: error.message
      });
    }
  },
  getHistoryBySite: async (req, res) => {
    try {
      const siteId = Number(req.params.siteId);
      const rows = await db.select().from(dailyMaterialUpdates).where((0, import_drizzle_orm30.eq)(dailyMaterialUpdates.siteId, siteId)).orderBy((0, import_drizzle_orm30.desc)(dailyMaterialUpdates.date));
      return sendSiteOpsResponse(req, res, {
        message: "Daily update history fetched",
        status: 200,
        data: rows
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch history",
        status: 500,
        error: error.message
      });
    }
  },
  upsertIssuesBySiteDate: async (req, res) => {
    try {
      if (!hasDailyUpdateAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, { message: "Unauthorized", status: 403 });
      }
      const siteId = Number(req.body?.siteId);
      const date2 = normalizeDateOnly(req.body?.date);
      let rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
      if (!Number.isFinite(siteId) || !date2) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId and date are required",
          status: 400
        });
      }
      rows = rows.map((r) => ({
        ...r,
        id: r.id || makeIssueId()
      }));
      const actorId = String(req.siteOpsUser?.id || "");
      const actorName = String(req.user?.name || req.siteOpsUser?.email || "");
      const [existing] = await db.select({ id: dailyIssueUpdates.id }).from(dailyIssueUpdates).where((0, import_drizzle_orm30.and)((0, import_drizzle_orm30.eq)(dailyIssueUpdates.siteId, siteId), (0, import_drizzle_orm30.eq)(dailyIssueUpdates.date, date2))).limit(1);
      let saved;
      if (existing) {
        [saved] = await db.update(dailyIssueUpdates).set({
          rows,
          updatedBy: actorId || null,
          updatedByName: actorName || null,
          updatedAt: /* @__PURE__ */ new Date()
        }).where((0, import_drizzle_orm30.eq)(dailyIssueUpdates.id, existing.id)).returning();
      } else {
        [saved] = await db.insert(dailyIssueUpdates).values({
          siteId,
          date: date2,
          rows,
          createdBy: actorId || null,
          createdByName: actorName || null,
          updatedBy: actorId || null,
          updatedByName: actorName || null
        }).returning();
      }
      return sendSiteOpsResponse(req, res, {
        message: "Issues saved",
        status: 200,
        data: saved
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to save issues",
        status: 500,
        error: error.message
      });
    }
  },
  getIssuesBySiteDate: async (req, res) => {
    try {
      const siteId = Number(req.params.siteId);
      const date2 = normalizeDateOnly(req.query.date);
      if (!Number.isFinite(siteId) || !date2) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId and date are required",
          status: 400
        });
      }
      const [row] = await db.select().from(dailyIssueUpdates).where((0, import_drizzle_orm30.and)((0, import_drizzle_orm30.eq)(dailyIssueUpdates.siteId, siteId), (0, import_drizzle_orm30.eq)(dailyIssueUpdates.date, date2))).limit(1);
      return sendSiteOpsResponse(req, res, {
        message: "Issues fetched",
        status: 200,
        data: row || { siteId, date: date2, rows: [] }
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch issues",
        status: 500,
        error: error.message
      });
    }
  },
  getIssuesHistoryBySite: async (req, res) => {
    try {
      const siteId = Number(req.params.siteId);
      const rows = await db.select().from(dailyIssueUpdates).where((0, import_drizzle_orm30.eq)(dailyIssueUpdates.siteId, siteId)).orderBy((0, import_drizzle_orm30.desc)(dailyIssueUpdates.date));
      return sendSiteOpsResponse(req, res, {
        message: "Issue history fetched",
        status: 200,
        data: rows
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch issue history",
        status: 500,
        error: error.message
      });
    }
  },
  getAllIssuesHistory: async (req, res) => {
    try {
      const rows = await db.select().from(dailyIssueUpdates).orderBy((0, import_drizzle_orm30.desc)(dailyIssueUpdates.date)).limit(200);
      return sendSiteOpsResponse(req, res, {
        message: "All issue history fetched",
        status: 200,
        data: rows
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch issue history",
        status: 500,
        error: error.message
      });
    }
  },
  upsertSiteProgressBySiteDate: async (req, res) => {
    try {
      if (!hasDailyUpdateAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, { message: "Unauthorized", status: 403 });
      }
      const siteId = Number(req.body?.siteId);
      const date2 = normalizeDateOnly(req.body?.date);
      const stage = String(req.body?.stage || "");
      const workSummary = String(req.body?.workSummary || req.body?.work_summary || "");
      if (!Number.isFinite(siteId) || !date2) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId and date are required",
          status: 400
        });
      }
      const actorId = String(req.siteOpsUser?.id || "");
      const actorName = String(req.user?.name || req.siteOpsUser?.email || "");
      const [existing] = await db.select({ id: dailySiteProgressUpdates.id }).from(dailySiteProgressUpdates).where(
        (0, import_drizzle_orm30.and)(
          (0, import_drizzle_orm30.eq)(dailySiteProgressUpdates.siteId, siteId),
          (0, import_drizzle_orm30.eq)(dailySiteProgressUpdates.date, date2)
        )
      ).limit(1);
      let saved;
      if (existing) {
        [saved] = await db.update(dailySiteProgressUpdates).set({
          stage,
          workSummary,
          updatedBy: actorId || null,
          updatedByName: actorName || null,
          updatedAt: /* @__PURE__ */ new Date()
        }).where((0, import_drizzle_orm30.eq)(dailySiteProgressUpdates.id, existing.id)).returning();
      } else {
        [saved] = await db.insert(dailySiteProgressUpdates).values({
          siteId,
          date: date2,
          stage,
          workSummary,
          createdBy: actorId || null,
          createdByName: actorName || null,
          updatedBy: actorId || null,
          updatedByName: actorName || null
        }).returning();
      }
      return sendSiteOpsResponse(req, res, {
        message: "Site progress saved",
        status: 200,
        data: saved
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to save site progress",
        status: 500,
        error: error.message
      });
    }
  },
  getSiteProgressBySiteDate: async (req, res) => {
    try {
      const siteId = Number(req.params.siteId);
      const date2 = normalizeDateOnly(req.query.date);
      if (!Number.isFinite(siteId) || !date2) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId and date are required",
          status: 400
        });
      }
      const [row] = await db.select().from(dailySiteProgressUpdates).where(
        (0, import_drizzle_orm30.and)(
          (0, import_drizzle_orm30.eq)(dailySiteProgressUpdates.siteId, siteId),
          (0, import_drizzle_orm30.eq)(dailySiteProgressUpdates.date, date2)
        )
      ).limit(1);
      return sendSiteOpsResponse(req, res, {
        message: "Site progress fetched",
        status: 200,
        data: row || { siteId, date: date2, stage: "", workSummary: "" }
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch site progress",
        status: 500,
        error: error.message
      });
    }
  },
  getSiteProgressHistoryBySite: async (req, res) => {
    try {
      const siteId = Number(req.params.siteId);
      const rows = await db.select().from(dailySiteProgressUpdates).where((0, import_drizzle_orm30.eq)(dailySiteProgressUpdates.siteId, siteId)).orderBy((0, import_drizzle_orm30.desc)(dailySiteProgressUpdates.date));
      return sendSiteOpsResponse(req, res, {
        message: "Site progress history fetched",
        status: 200,
        data: rows
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch site progress history",
        status: 500,
        error: error.message
      });
    }
  },
  getAllSiteProgressHistory: async (req, res) => {
    try {
      const rows = await db.select().from(dailySiteProgressUpdates).orderBy((0, import_drizzle_orm30.desc)(dailySiteProgressUpdates.date)).limit(200);
      return sendSiteOpsResponse(req, res, {
        message: "All site progress history fetched",
        status: 200,
        data: rows
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch site progress history",
        status: 500,
        error: error.message
      });
    }
  },
  uploadPhotos: async (req, res) => {
    try {
      const siteId = Number(req.body?.siteId);
      const date2 = normalizeDateOnly(req.body?.date);
      const photos = Array.isArray(req.body?.photos) ? req.body.photos : [req.body].filter(Boolean);
      if (!Number.isFinite(siteId) || !date2) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId and date are required",
          status: 400
        });
      }
      const actorId = String(req.siteOpsUser?.id || "");
      const actorName = String(req.user?.name || req.siteOpsUser?.email || "");
      const created = [];
      for (const photo of photos) {
        const base64 = photo?.data || photo?.base64;
        if (!base64) continue;
        const raw = String(base64).includes(",") ? String(base64).split(",")[1] : String(base64);
        const buffer = Buffer.from(raw, "base64");
        if (!buffer.length) continue;
        const [row] = await db.insert(dailyUpdatePhotos).values({
          siteId,
          date: date2,
          category: String(photo.category || "site_progress"),
          caption: photo.caption || null,
          issueId: photo.issueId || null,
          fileName: String(photo.fileName || `photo-${Date.now()}.webp`),
          mimeType: String(photo.mimeType || "image/webp"),
          size: buffer.length,
          data: buffer,
          uploadedBy: actorId || null,
          uploadedByName: actorName || null
        }).returning({
          id: dailyUpdatePhotos.id,
          siteId: dailyUpdatePhotos.siteId,
          date: dailyUpdatePhotos.date,
          category: dailyUpdatePhotos.category,
          caption: dailyUpdatePhotos.caption,
          issueId: dailyUpdatePhotos.issueId,
          fileName: dailyUpdatePhotos.fileName,
          mimeType: dailyUpdatePhotos.mimeType,
          size: dailyUpdatePhotos.size,
          uploadedBy: dailyUpdatePhotos.uploadedBy,
          uploadedByName: dailyUpdatePhotos.uploadedByName,
          createdAt: dailyUpdatePhotos.createdAt
        });
        created.push(row);
      }
      return sendSiteOpsResponse(req, res, {
        message: "Photos uploaded",
        status: 201,
        data: created
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to upload photos",
        status: 500,
        error: error.message
      });
    }
  },
  getPhotoFile: async (req, res) => {
    try {
      const id = Number(req.params.id);
      const [row] = await db.select().from(dailyUpdatePhotos).where((0, import_drizzle_orm30.eq)(dailyUpdatePhotos.id, id)).limit(1);
      if (!row?.data) {
        return sendSiteOpsResponse(req, res, { message: "Photo not found", status: 404 });
      }
      res.setHeader("Content-Type", row.mimeType || "image/webp");
      return res.send(Buffer.from(row.data));
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch photo",
        status: 500,
        error: error.message
      });
    }
  },
  getPhotosGallery: async (req, res) => {
    try {
      const rows = await db.select({
        id: dailyUpdatePhotos.id,
        siteId: dailyUpdatePhotos.siteId,
        date: dailyUpdatePhotos.date,
        category: dailyUpdatePhotos.category,
        caption: dailyUpdatePhotos.caption,
        issueId: dailyUpdatePhotos.issueId,
        fileName: dailyUpdatePhotos.fileName,
        mimeType: dailyUpdatePhotos.mimeType,
        size: dailyUpdatePhotos.size,
        uploadedBy: dailyUpdatePhotos.uploadedBy,
        uploadedByName: dailyUpdatePhotos.uploadedByName,
        createdAt: dailyUpdatePhotos.createdAt
      }).from(dailyUpdatePhotos).orderBy((0, import_drizzle_orm30.desc)(dailyUpdatePhotos.createdAt)).limit(100);
      return sendSiteOpsResponse(req, res, {
        message: "Gallery fetched",
        status: 200,
        data: rows
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch gallery",
        status: 500,
        error: error.message
      });
    }
  },
  getPhotosBySite: async (req, res) => {
    try {
      const siteId = Number(req.params.siteId);
      const rows = await db.select({
        id: dailyUpdatePhotos.id,
        siteId: dailyUpdatePhotos.siteId,
        date: dailyUpdatePhotos.date,
        category: dailyUpdatePhotos.category,
        caption: dailyUpdatePhotos.caption,
        issueId: dailyUpdatePhotos.issueId,
        fileName: dailyUpdatePhotos.fileName,
        mimeType: dailyUpdatePhotos.mimeType,
        size: dailyUpdatePhotos.size,
        uploadedBy: dailyUpdatePhotos.uploadedBy,
        uploadedByName: dailyUpdatePhotos.uploadedByName,
        createdAt: dailyUpdatePhotos.createdAt
      }).from(dailyUpdatePhotos).where((0, import_drizzle_orm30.eq)(dailyUpdatePhotos.siteId, siteId)).orderBy((0, import_drizzle_orm30.desc)(dailyUpdatePhotos.createdAt));
      return sendSiteOpsResponse(req, res, {
        message: "Photos fetched",
        status: 200,
        data: rows
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch photos",
        status: 500,
        error: error.message
      });
    }
  },
  getPhotosBySiteDate: async (req, res) => {
    try {
      const siteId = Number(req.params.siteId);
      const date2 = normalizeDateOnly(req.query.date);
      if (!Number.isFinite(siteId) || !date2) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId and date are required",
          status: 400
        });
      }
      const rows = await db.select({
        id: dailyUpdatePhotos.id,
        siteId: dailyUpdatePhotos.siteId,
        date: dailyUpdatePhotos.date,
        category: dailyUpdatePhotos.category,
        caption: dailyUpdatePhotos.caption,
        issueId: dailyUpdatePhotos.issueId,
        fileName: dailyUpdatePhotos.fileName,
        mimeType: dailyUpdatePhotos.mimeType,
        size: dailyUpdatePhotos.size,
        uploadedBy: dailyUpdatePhotos.uploadedBy,
        uploadedByName: dailyUpdatePhotos.uploadedByName,
        createdAt: dailyUpdatePhotos.createdAt
      }).from(dailyUpdatePhotos).where((0, import_drizzle_orm30.and)((0, import_drizzle_orm30.eq)(dailyUpdatePhotos.siteId, siteId), (0, import_drizzle_orm30.eq)(dailyUpdatePhotos.date, date2))).orderBy((0, import_drizzle_orm30.asc)(dailyUpdatePhotos.id));
      return sendSiteOpsResponse(req, res, {
        message: "Photos fetched",
        status: 200,
        data: rows
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch photos",
        status: 500,
        error: error.message
      });
    }
  },
  updatePhotoCaption: async (req, res) => {
    try {
      const id = Number(req.params.id);
      const caption = String(req.body?.caption ?? req.body?.note ?? "");
      const [updated] = await db.update(dailyUpdatePhotos).set({ caption }).where((0, import_drizzle_orm30.eq)(dailyUpdatePhotos.id, id)).returning({
        id: dailyUpdatePhotos.id,
        caption: dailyUpdatePhotos.caption
      });
      if (!updated) {
        return sendSiteOpsResponse(req, res, { message: "Photo not found", status: 404 });
      }
      return sendSiteOpsResponse(req, res, {
        message: "Caption updated",
        status: 200,
        data: updated
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to update caption",
        status: 500,
        error: error.message
      });
    }
  },
  deletePhoto: async (req, res) => {
    try {
      const id = Number(req.params.id);
      await db.delete(dailyUpdatePhotos).where((0, import_drizzle_orm30.eq)(dailyUpdatePhotos.id, id));
      return sendSiteOpsResponse(req, res, {
        message: "Photo deleted",
        status: 200
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to delete photo",
        status: 500,
        error: error.message
      });
    }
  }
};

// src/site-ops/routes/dailyUpdate.ts
var router22 = (0, import_express22.Router)();
router22.use(siteOpsAuth);
router22.post("/", dailyUpdateService.upsertBySiteDate);
router22.post("/issues", dailyUpdateService.upsertIssuesBySiteDate);
router22.get("/issues/history", dailyUpdateService.getAllIssuesHistory);
router22.get("/issues/:siteId/history", dailyUpdateService.getIssuesHistoryBySite);
router22.get("/issues/:siteId", dailyUpdateService.getIssuesBySiteDate);
router22.post("/site-progress", dailyUpdateService.upsertSiteProgressBySiteDate);
router22.get("/site-progress/history", dailyUpdateService.getAllSiteProgressHistory);
router22.get("/site-progress/:siteId/history", dailyUpdateService.getSiteProgressHistoryBySite);
router22.get("/site-progress/:siteId", dailyUpdateService.getSiteProgressBySiteDate);
router22.post("/photos", dailyUpdateService.uploadPhotos);
router22.get("/photos/file/:id", dailyUpdateService.getPhotoFile);
router22.get("/photos/gallery", dailyUpdateService.getPhotosGallery);
router22.get("/photos/site/:siteId", dailyUpdateService.getPhotosBySite);
router22.patch("/photos/:id/note", dailyUpdateService.updatePhotoCaption);
router22.delete("/photos/:id", dailyUpdateService.deletePhoto);
router22.get("/photos/:siteId", dailyUpdateService.getPhotosBySiteDate);
router22.get("/:siteId/history", dailyUpdateService.getHistoryBySite);
router22.get("/:siteId", dailyUpdateService.getBySiteDate);
var dailyUpdate_default = router22;

// src/site-ops/routes/materialTotal.ts
var import_express23 = require("express");
init_middleware();

// src/site-ops/services/materialTotalService.ts
var import_drizzle_orm31 = require("drizzle-orm");
init_db();
init_site_ops_schema();
init_response();
init_utils();
var materialTotalService = {
  createOrUpdate: async (req, res) => {
    try {
      const { siteId, file_name, data } = req.body || {};
      if (!siteId || !data || !file_name) {
        return res.status(400).json({
          message: "siteId, file_name, and data are required",
          status: 400
        });
      }
      if (!await siteExists(Number(siteId))) {
        return res.status(404).json({ message: "Site not found", status: 404 });
      }
      const [existing] = await db.select().from(materialTotals).where((0, import_drizzle_orm31.eq)(materialTotals.siteId, Number(siteId))).limit(1);
      let result;
      if (existing) {
        let currentData = Array.isArray(existing.data) ? existing.data : [];
        const index3 = currentData.findIndex(
          (item) => item.description === data.description
        );
        if (index3 !== -1) {
          currentData[index3] = { ...currentData[index3], ...data };
        }
        const [updated] = await db.update(materialTotals).set({ data: currentData, file_name, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm31.eq)(materialTotals.siteId, Number(siteId))).returning();
        result = updated;
      } else {
        const [created] = await db.insert(materialTotals).values({
          siteId: Number(siteId),
          data,
          file_name
        }).returning();
        result = created;
      }
      return res.status(200).json({
        message: "Material total saved successfully",
        status: 200,
        data: result
      });
    } catch (error) {
      console.error("Error in createOrUpdate:", error);
      return res.status(500).json({
        message: "Failed to save material total",
        status: 500,
        error: error.message
      });
    }
  },
  getBySiteId: async (req, res) => {
    try {
      const siteId = parseInt(String(req.params.id), 10);
      const [material] = await db.select().from(materialTotals).where((0, import_drizzle_orm31.eq)(materialTotals.siteId, siteId)).limit(1);
      if (!material) {
        return sendSiteOpsResponse(req, res, {
          message: "No material total found for this site",
          status: 404
        });
      }
      const limitRaw = Number(req.query.limit);
      const rows = Array.isArray(material?.data) ? material.data : [];
      const useLimit = Number.isFinite(limitRaw) && limitRaw > 0 && Array.isArray(material?.data);
      const limitedData = useLimit ? rows.slice(0, Math.min(Math.floor(limitRaw), 100)) : material.data;
      return sendSiteOpsResponse(req, res, {
        message: "Material total fetched successfully",
        status: 200,
        data: useLimit ? { ...material, data: limitedData, totalCount: rows.length } : material
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch material total",
        status: 500,
        error: error.message
      });
    }
  },
  deleteBySiteId: async (req, res) => {
    try {
      const siteId = parseInt(String(req.params.id), 10);
      await db.delete(materialTotals).where((0, import_drizzle_orm31.eq)(materialTotals.siteId, siteId));
      return sendSiteOpsResponse(req, res, {
        message: "Material total deleted successfully",
        status: 200
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to delete material total",
        status: 500,
        error: error.message
      });
    }
  }
};

// src/site-ops/routes/materialTotal.ts
var router23 = (0, import_express23.Router)();
router23.use(siteOpsAuth);
router23.post("/", materialTotalService.createOrUpdate);
router23.get("/:id", materialTotalService.getBySiteId);
router23.delete("/:id", materialTotalService.deleteBySiteId);
var materialTotal_default = router23;

// src/site-ops/routes/stageMaterial.ts
var import_express24 = require("express");
init_middleware();

// src/site-ops/services/stageMaterialService.ts
var import_drizzle_orm32 = require("drizzle-orm");
init_db();
init_site_ops_schema();
init_response();
init_utils();
init_requestsService();
var stageMaterialService = {
  createOrUpdate: async (req, res) => {
    try {
      const { siteId, data } = req.body || {};
      if (!siteId || !data) {
        return res.status(400).json({
          message: "siteId and data are required",
          status: 400
        });
      }
      if (!await siteExists(Number(siteId))) {
        return res.status(404).json({ message: "Site not found", status: 404 });
      }
      const mergeStageItems = (items) => {
        const map = {};
        for (const it of items) {
          const pid = it.productId;
          if (!map[pid]) {
            map[pid] = { ...it };
            map[pid].qty = parseFloat(it.qty) || 0;
            map[pid].used_qty = parseFloat(it.used_qty) || 0;
            map[pid].purchase_qty = parseFloat(it.purchase_qty) || 0;
            map[pid].amount = parseFloat(it.amount) || 0;
          } else {
            map[pid].qty += parseFloat(it.qty) || 0;
            map[pid].used_qty += parseFloat(it.used_qty) || 0;
            map[pid].purchase_qty += parseFloat(it.purchase_qty) || 0;
            map[pid].amount += parseFloat(it.amount) || 0;
          }
        }
        return Object.values(map);
      };
      const stageData = { ...data };
      for (const stageKey of Object.keys(stageData)) {
        const stage = stageData[stageKey];
        if (stage?.stageNumber != null && stage.stageNumber !== "") {
          const parsed = Number.parseInt(String(stage.stageNumber), 10);
          if (Number.isFinite(parsed) && parsed > 0) stage.stageNumber = parsed;
          else delete stage.stageNumber;
        }
        const items = stage.items || [];
        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          const productId = String(item.productId || "").trim();
          if (!productId) continue;
          const [existingExtra] = await db.select().from(extraMaterials).where(
            (0, import_drizzle_orm32.and)(
              (0, import_drizzle_orm32.eq)(extraMaterials.siteId, Number(siteId)),
              (0, import_drizzle_orm32.eq)(extraMaterials.productId, productId)
            )
          ).limit(1);
          if (existingExtra) {
            item.purchase_qty = existingExtra.purchase_qty || 0;
            item.rate = existingExtra.rate || item.rate || 0;
            item.amount = existingExtra.amount || item.amount || 0;
            await db.delete(extraMaterials).where((0, import_drizzle_orm32.eq)(extraMaterials.id, existingExtra.id));
          }
        }
        stage.items = mergeStageItems(items);
        if (!Array.isArray(stage.extraMaterial)) stage.extraMaterial = [];
      }
      const [existing] = await db.select().from(stageMaterials).where((0, import_drizzle_orm32.eq)(stageMaterials.siteId, Number(siteId))).limit(1);
      let stageResult;
      if (existing) {
        const [updated] = await db.update(stageMaterials).set({ data: stageData, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm32.eq)(stageMaterials.siteId, Number(siteId))).returning();
        stageResult = updated;
      } else {
        const stageNames = Object.keys(stageData);
        const firstStageName = stageNames.length > 0 ? stageNames[0] : null;
        const [created] = await db.insert(stageMaterials).values({ siteId: Number(siteId), data: stageData }).returning();
        stageResult = created;
        if (firstStageName) {
          await db.update(constructionSites).set({ currentStage: firstStageName, updated_at: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm32.eq)(constructionSites.id, Number(siteId)));
        }
      }
      const materialTotalsMap = {};
      for (const stageKey of Object.keys(stageResult.data || {})) {
        const stage = stageResult.data[stageKey] || {};
        for (const it of stage.items || []) {
          const productId = it.productId;
          const qty = parseFloat(it.qty) || 0;
          const usedQty = parseFloat(it.used_qty) || 0;
          const purchase_qty = parseFloat(it.purchase_qty) || 0;
          const amount = parseFloat(it.amount) || 0;
          if (!materialTotalsMap[productId]) {
            materialTotalsMap[productId] = {
              productId,
              quantity: 0,
              used_qty: 0,
              rate: it.rate || 0,
              purchase_qty: 0,
              amount: 0
            };
          }
          materialTotalsMap[productId].quantity = parseFloat(
            (materialTotalsMap[productId].quantity + qty).toFixed(6)
          );
          materialTotalsMap[productId].used_qty = parseFloat(
            (materialTotalsMap[productId].used_qty + usedQty).toFixed(6)
          );
          materialTotalsMap[productId].purchase_qty = parseFloat(
            (materialTotalsMap[productId].purchase_qty + purchase_qty).toFixed(6)
          );
          materialTotalsMap[productId].amount = parseFloat(
            (materialTotalsMap[productId].amount + amount).toFixed(6)
          );
          if (it.rate !== void 0) materialTotalsMap[productId].rate = it.rate;
        }
      }
      const formattedData = Object.values(materialTotalsMap).map((item) => ({
        productId: item.productId,
        quantity: parseFloat((item.quantity || 0).toFixed(6)),
        used_qty: parseFloat((item.used_qty || 0).toFixed(6)),
        rate: item.rate || 0,
        purchase_qty: parseFloat((item.purchase_qty || 0).toFixed(6)),
        amount: parseFloat((item.amount || 0).toFixed(6))
      }));
      const [existingTotal] = await db.select({ id: materialTotals.id }).from(materialTotals).where((0, import_drizzle_orm32.eq)(materialTotals.siteId, Number(siteId))).limit(1);
      if (existingTotal) {
        await db.update(materialTotals).set({ data: formattedData, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm32.eq)(materialTotals.siteId, Number(siteId)));
      } else {
        await db.insert(materialTotals).values({
          siteId: Number(siteId),
          data: formattedData
        });
      }
      return res.status(200).json({
        message: "Stage material saved, duplicates merged, material total updated, extra material consumed",
        status: 200,
        data: stageResult
      });
    } catch (error) {
      console.error("Error in createOrUpdate:", error);
      return res.status(500).json({
        message: "Failed to save material total",
        status: 500,
        error: error.message
      });
    }
  },
  getBySiteId: async (req, res) => {
    try {
      const siteId = parseInt(String(req.params.id), 10);
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId is required",
          status: 400
        });
      }
      const skipRecalc = wantsTruthyQuery(req.query.skipRecalc || req.query.summary);
      if (!skipRecalc) {
        try {
          await recalculateSiteStageUsage(siteId);
        } catch (recalcError) {
          console.error(
            `[StageMaterial.getBySiteId] recalculateSiteStageUsage failed for site ${siteId}:`,
            recalcError
          );
        }
      }
      const [material] = await db.select().from(stageMaterials).where((0, import_drizzle_orm32.eq)(stageMaterials.siteId, siteId)).limit(1);
      if (!material) {
        return sendSiteOpsResponse(req, res, {
          message: "No material total found for this site",
          status: 404
        });
      }
      return sendSiteOpsResponse(req, res, {
        message: "Material total fetched successfully",
        status: 200,
        data: material
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to fetch material total",
        status: 500,
        error: error.message
      });
    }
  },
  deleteBySiteId: async (req, res) => {
    try {
      const siteId = Number(req.params.id);
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, {
          message: "Valid siteId is required",
          status: 400
        });
      }
      await db.delete(stageMaterials).where((0, import_drizzle_orm32.eq)(stageMaterials.siteId, siteId));
      return sendSiteOpsResponse(req, res, {
        message: "Stage material deleted successfully",
        status: 200
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        message: "Failed to delete stage material",
        status: 500,
        error: error.message
      });
    }
  }
};

// src/site-ops/routes/stageMaterial.ts
var router24 = (0, import_express24.Router)();
router24.use(siteOpsAuth);
router24.post("/", stageMaterialService.createOrUpdate);
router24.get("/:id", stageMaterialService.getBySiteId);
router24.delete("/:id", stageMaterialService.deleteBySiteId);
var stageMaterial_default = router24;

// src/site-ops/routes/stage.ts
var import_express25 = require("express");
init_middleware();

// src/site-ops/services/stageService.ts
var import_drizzle_orm33 = require("drizzle-orm");
init_db();
init_schema();
init_site_ops_schema();
init_middleware();
init_response();
init_utils();
var coerceInventoryProductId2 = (value) => {
  const id = String(value ?? "").trim();
  return id || null;
};
var DEFAULT_PLOT_SIZES = [
  { name: "1 Marla", sortOrder: 1 },
  { name: "3 Marla", sortOrder: 2 },
  { name: "5 Marla", sortOrder: 3 },
  { name: "10 Marla", sortOrder: 4 },
  { name: "15 Marla", sortOrder: 5 },
  { name: "1 Kanal", sortOrder: 6 },
  { name: "Other", sortOrder: 99 }
];
var hasManagementAccess = (role) => hasAnySiteOpsRole(role, ["admin", "super_admin", "director", "qa"]);
async function ensureDefaultPlotSizes() {
  const [row] = await db.select({ cnt: import_drizzle_orm33.sql`count(*)::int` }).from(plotSizes);
  if (Number(row?.cnt || 0) > 0) return;
  await db.insert(plotSizes).values(DEFAULT_PLOT_SIZES).onConflictDoNothing();
}
async function resolvePlotSizeId(raw) {
  if (raw == null || raw === "") return null;
  const asNumber = Number(raw);
  if (Number.isFinite(asNumber) && asNumber > 0) {
    const [byId] = await db.select({ id: plotSizes.id }).from(plotSizes).where((0, import_drizzle_orm33.eq)(plotSizes.id, asNumber)).limit(1);
    return byId?.id || null;
  }
  const name = String(raw).trim();
  if (!name) return null;
  const [byName] = await db.select({ id: plotSizes.id }).from(plotSizes).where(ilikeEquals(plotSizes.name, name)).limit(1);
  return byName?.id || null;
}
async function loadStageWithItems(stageId) {
  const [stage] = await db.select().from(stages).where((0, import_drizzle_orm33.eq)(stages.id, stageId)).limit(1);
  if (!stage) return null;
  let plotSize = null;
  if (stage.plotSizeId) {
    const [ps] = await db.select({ id: plotSizes.id, name: plotSizes.name, sortOrder: plotSizes.sortOrder }).from(plotSizes).where((0, import_drizzle_orm33.eq)(plotSizes.id, stage.plotSizeId)).limit(1);
    plotSize = ps || null;
  }
  const items = await db.select({
    id: stageItems.id,
    stageId: stageItems.stageId,
    productId: stageItems.productId,
    qty: stageItems.qty,
    createdAt: stageItems.createdAt,
    updatedAt: stageItems.updatedAt,
    product: {
      id: productsInventory.id,
      name: productsInventory.name,
      unit: productsInventory.unit,
      company_name: productsInventory.company_name
    }
  }).from(stageItems).leftJoin(productsInventory, (0, import_drizzle_orm33.eq)(stageItems.productId, productsInventory.id)).where((0, import_drizzle_orm33.eq)(stageItems.stageId, stageId)).orderBy((0, import_drizzle_orm33.asc)(stageItems.id));
  return {
    ...stage,
    plotSize,
    items: items.map((it) => ({
      id: it.id,
      stageId: it.stageId,
      productId: it.productId,
      qty: it.qty,
      createdAt: it.createdAt,
      updatedAt: it.updatedAt,
      product: it.product?.id ? {
        id: it.product.id,
        name: it.product.name,
        unit: it.product.unit,
        company_name: it.product.company_name
      } : null
    }))
  };
}
var stageService = {
  listPlotSizes: async (req, res) => {
    try {
      await ensureDefaultPlotSizes();
      const rows = await db.select().from(plotSizes).orderBy((0, import_drizzle_orm33.asc)(plotSizes.sortOrder), (0, import_drizzle_orm33.asc)(plotSizes.name));
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Plot sizes fetched successfully",
        data: rows
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to fetch plot sizes",
        error: error.message
      });
    }
  },
  createPlotSize: async (req, res) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to create plot size"
        });
      }
      const name = String(req.body?.name || "").trim();
      if (!name) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Plot size name is required"
        });
      }
      const [maxSort] = await db.select({ v: (0, import_drizzle_orm33.max)(plotSizes.sortOrder) }).from(plotSizes);
      const sortOrder = Number.isFinite(Number(req.body?.sortOrder)) ? Number(req.body.sortOrder) : Number(maxSort?.v || 0) + 1;
      const [created] = await db.insert(plotSizes).values({ name, sortOrder }).returning();
      return sendSiteOpsResponse(req, res, {
        status: 201,
        message: "Plot size created successfully",
        data: created
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to create plot size",
        error: error.message
      });
    }
  },
  updatePlotSize: async (req, res) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to update plot size"
        });
      }
      const id = Number(req.params?.id);
      const name = String(req.body?.name || "").trim();
      if (!id || !name) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Plot size id and name are required"
        });
      }
      const patch = { name, updatedAt: /* @__PURE__ */ new Date() };
      if (req.body?.sortOrder != null && Number.isFinite(Number(req.body.sortOrder))) {
        patch.sortOrder = Number(req.body.sortOrder);
      }
      const [updated] = await db.update(plotSizes).set(patch).where((0, import_drizzle_orm33.eq)(plotSizes.id, id)).returning();
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Plot size updated successfully",
        data: updated
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to update plot size",
        error: error.message
      });
    }
  },
  deletePlotSize: async (req, res) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to delete plot size"
        });
      }
      const id = Number(req.params?.id);
      if (!id) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Plot size id is required"
        });
      }
      const [existing] = await db.select().from(plotSizes).where((0, import_drizzle_orm33.eq)(plotSizes.id, id)).limit(1);
      if (!existing) {
        return sendSiteOpsResponse(req, res, { status: 404, message: "Plot size not found" });
      }
      if (String(existing.name).toLowerCase() === "other") {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "The default Other plot size cannot be deleted"
        });
      }
      const [stageCount] = await db.select({ cnt: import_drizzle_orm33.sql`count(*)::int` }).from(stages).where((0, import_drizzle_orm33.eq)(stages.plotSizeId, id));
      if (Number(stageCount?.cnt || 0) > 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Cannot delete plot size that still has stages"
        });
      }
      await db.delete(plotSizes).where((0, import_drizzle_orm33.eq)(plotSizes.id, id));
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Plot size deleted successfully"
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to delete plot size",
        error: error.message
      });
    }
  },
  listStages: async (req, res) => {
    try {
      await ensureDefaultPlotSizes();
      const plotSizeParam = req.query.plotSizeId ?? req.query.plot_size ?? req.query.plotSize ?? "";
      let stageRows;
      if (String(plotSizeParam).trim()) {
        const plotSizeId = await resolvePlotSizeId(plotSizeParam);
        if (!plotSizeId) {
          return sendSiteOpsResponse(req, res, {
            status: 200,
            message: "Stages fetched successfully",
            data: []
          });
        }
        stageRows = await db.select().from(stages).where((0, import_drizzle_orm33.eq)(stages.plotSizeId, plotSizeId)).orderBy((0, import_drizzle_orm33.asc)(stages.id));
      } else {
        stageRows = await db.select().from(stages).orderBy((0, import_drizzle_orm33.asc)(stages.id));
      }
      const data = await Promise.all(stageRows.map((s) => loadStageWithItems(s.id)));
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Stages fetched successfully",
        data
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to fetch stages",
        error: error.message
      });
    }
  },
  createStage: async (req, res) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to create stage"
        });
      }
      await ensureDefaultPlotSizes();
      const name = String(req.body?.name || "").trim();
      if (!name) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Stage name is required"
        });
      }
      let plotSizeId = await resolvePlotSizeId(
        req.body?.plotSizeId ?? req.body?.plot_size ?? req.body?.plotSize
      );
      if (!plotSizeId) {
        const [other] = await db.select({ id: plotSizes.id }).from(plotSizes).where(ilikeEquals(plotSizes.name, "Other")).limit(1);
        plotSizeId = other?.id || null;
      }
      const [created] = await db.insert(stages).values({ name, plotSizeId }).returning();
      const withPlot = await loadStageWithItems(created.id);
      return sendSiteOpsResponse(req, res, {
        status: 201,
        message: "Stage created successfully",
        data: withPlot ? {
          id: withPlot.id,
          name: withPlot.name,
          plotSizeId: withPlot.plotSizeId,
          createdAt: withPlot.createdAt,
          updatedAt: withPlot.updatedAt,
          plotSize: withPlot.plotSize
        } : created
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to create stage",
        error: error.message
      });
    }
  },
  updateStage: async (req, res) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to update stage"
        });
      }
      const stageId = Number(req.params?.id);
      const name = String(req.body?.name || "").trim();
      if (!stageId || !name) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "stage id and name are required"
        });
      }
      const patch = { name, updatedAt: /* @__PURE__ */ new Date() };
      if (req.body?.plotSizeId != null || req.body?.plot_size != null || req.body?.plotSize != null) {
        patch.plotSizeId = await resolvePlotSizeId(
          req.body?.plotSizeId ?? req.body?.plot_size ?? req.body?.plotSize
        );
      }
      const [updated] = await db.update(stages).set(patch).where((0, import_drizzle_orm33.eq)(stages.id, stageId)).returning();
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Stage updated successfully",
        data: updated
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to update stage",
        error: error.message
      });
    }
  },
  deleteStage: async (req, res) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to delete stage"
        });
      }
      const stageId = Number(req.params?.id);
      if (!stageId) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "stage id is required"
        });
      }
      const [existing] = await db.select({ id: stages.id, name: stages.name }).from(stages).where((0, import_drizzle_orm33.eq)(stages.id, stageId)).limit(1);
      if (!existing) {
        return sendSiteOpsResponse(req, res, { status: 404, message: "Stage not found" });
      }
      await db.delete(stages).where((0, import_drizzle_orm33.eq)(stages.id, stageId));
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Stage deleted successfully",
        data: existing
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to delete stage",
        error: error.message
      });
    }
  },
  addStageItem: async (req, res) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to add stage item"
        });
      }
      const stageId = Number(req.params?.id);
      const productId = coerceInventoryProductId2(req.body?.productId);
      if (!stageId || !productId) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "stageId and productId are required"
        });
      }
      const [[stage], [product]] = await Promise.all([
        db.select({ id: stages.id }).from(stages).where((0, import_drizzle_orm33.eq)(stages.id, stageId)).limit(1),
        db.select({
          id: productsInventory.id,
          name: productsInventory.name,
          unit: productsInventory.unit,
          company_name: productsInventory.company_name
        }).from(productsInventory).where((0, import_drizzle_orm33.eq)(productsInventory.id, productId)).limit(1)
      ]);
      if (!stage || !product) {
        return sendSiteOpsResponse(req, res, {
          status: 404,
          message: "Stage or product not found"
        });
      }
      let qty = Number(req.body?.qty);
      if (!Number.isFinite(qty)) {
        const [lastItem] = await db.select({ qty: stageItems.qty }).from(stageItems).where((0, import_drizzle_orm33.eq)(stageItems.productId, productId)).orderBy((0, import_drizzle_orm33.desc)(stageItems.createdAt)).limit(1);
        qty = Number(lastItem?.qty || 0);
      }
      const [created] = await db.insert(stageItems).values({ stageId, productId, qty }).returning();
      return sendSiteOpsResponse(req, res, {
        status: 201,
        message: "Stage item added successfully",
        data: {
          ...created,
          product: {
            id: product.id,
            name: product.name,
            unit: product.unit,
            company_name: product.company_name
          }
        }
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to add stage item",
        error: error.message
      });
    }
  },
  addStageItemsBulk: async (req, res) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to add stage items"
        });
      }
      const stageId = Number(req.params?.id);
      const productIds = Array.isArray(req.body?.productIds) ? req.body.productIds.map((id) => coerceInventoryProductId2(id)).filter((id) => Boolean(id)) : [];
      const quantities = req.body?.quantities && typeof req.body.quantities === "object" ? req.body.quantities : {};
      if (!stageId || productIds.length === 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "stageId and at least one productId are required"
        });
      }
      const [stage] = await db.select({ id: stages.id }).from(stages).where((0, import_drizzle_orm33.eq)(stages.id, stageId)).limit(1);
      if (!stage) {
        return sendSiteOpsResponse(req, res, { status: 404, message: "Stage not found" });
      }
      const uniqueProductIds = [...new Set(productIds)];
      const existingProducts = await db.select({ id: productsInventory.id }).from(productsInventory).where((0, import_drizzle_orm33.inArray)(productsInventory.id, uniqueProductIds));
      const existingProductIds = new Set(existingProducts.map((p) => p.id));
      const validProductIds = uniqueProductIds.filter(
        (id) => existingProductIds.has(id)
      );
      if (!validProductIds.length) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "No valid products selected"
        });
      }
      await db.insert(stageItems).values(
        validProductIds.map((productId) => {
          const rawQty = quantities[productId] ?? quantities[String(productId)] ?? 0;
          const qty = Number(rawQty);
          return { stageId, productId, qty: Number.isFinite(qty) ? qty : 0 };
        })
      );
      const stageWithItems = await loadStageWithItems(stageId);
      return sendSiteOpsResponse(req, res, {
        status: 201,
        message: "Stage items added successfully",
        data: stageWithItems
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to add stage items",
        error: error.message
      });
    }
  },
  updateStageItem: async (req, res) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to update stage item"
        });
      }
      const stageId = Number(req.params?.id);
      const itemId = Number(req.params?.itemId);
      if (!stageId || !itemId) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "stageId and itemId are required"
        });
      }
      const [existing] = await db.select().from(stageItems).where((0, import_drizzle_orm33.and)((0, import_drizzle_orm33.eq)(stageItems.id, itemId), (0, import_drizzle_orm33.eq)(stageItems.stageId, stageId))).limit(1);
      if (!existing) {
        return sendSiteOpsResponse(req, res, { status: 404, message: "Stage item not found" });
      }
      const patch = { updatedAt: /* @__PURE__ */ new Date() };
      if (req.body?.productId != null) {
        const productId = coerceInventoryProductId2(req.body.productId);
        if (!productId) {
          return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid productId" });
        }
        const [product] = await db.select({ id: productsInventory.id }).from(productsInventory).where((0, import_drizzle_orm33.eq)(productsInventory.id, productId)).limit(1);
        if (!product) {
          return sendSiteOpsResponse(req, res, { status: 404, message: "Product not found" });
        }
        patch.productId = productId;
      }
      if (req.body?.qty != null && req.body?.qty !== "") {
        const qty = Number(req.body.qty);
        if (!Number.isFinite(qty)) {
          return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid qty" });
        }
        patch.qty = qty;
      }
      const [updated] = await db.update(stageItems).set(patch).where((0, import_drizzle_orm33.eq)(stageItems.id, itemId)).returning();
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Stage item updated successfully",
        data: updated
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to update stage item",
        error: error.message
      });
    }
  },
  deleteStageItem: async (req, res) => {
    try {
      if (!hasManagementAccess(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "Unauthorized to delete stage item"
        });
      }
      const stageId = Number(req.params?.id);
      const itemId = Number(req.params?.itemId);
      if (!stageId || !itemId) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "stageId and itemId are required"
        });
      }
      await db.delete(stageItems).where((0, import_drizzle_orm33.and)((0, import_drizzle_orm33.eq)(stageItems.id, itemId), (0, import_drizzle_orm33.eq)(stageItems.stageId, stageId)));
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Stage item deleted successfully"
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to delete stage item",
        error: error.message
      });
    }
  }
};

// src/site-ops/routes/stage.ts
var router25 = (0, import_express25.Router)();
router25.use(siteOpsAuth);
router25.get("/plot-sizes", stageService.listPlotSizes);
router25.post("/plot-sizes", stageService.createPlotSize);
router25.put("/plot-sizes/:id", stageService.updatePlotSize);
router25.delete("/plot-sizes/:id", stageService.deletePlotSize);
router25.get("/", stageService.listStages);
router25.post("/", stageService.createStage);
router25.put("/:id", stageService.updateStage);
router25.delete("/:id", stageService.deleteStage);
router25.post("/:id/items", stageService.addStageItem);
router25.post("/:id/items/bulk", stageService.addStageItemsBulk);
router25.put("/:id/items/:itemId", stageService.updateStageItem);
router25.delete("/:id/items/:itemId", stageService.deleteStageItem);
var stage_default = router25;

// src/site-ops/routes/product.ts
var import_express26 = require("express");
init_middleware();

// src/site-ops/services/productsService.ts
var import_drizzle_orm34 = require("drizzle-orm");
init_schema();
init_db();
init_response();
init_utils();
function toSiteOpsProduct(row) {
  return {
    id: row.id,
    name: row.name,
    unit: row.unit || "",
    brand: row.brand || null,
    company_id: row.company_id || null,
    company_name: row.company_name || null,
    quantity: row.quantity ?? 0,
    current_price: row.current_price ?? 0,
    nominal_id: row.nominal_id ?? null,
    nominal_name: row.nominal_name || null,
    nominal_unit: row.nominal_unit || null
  };
}
var productNominalsService2 = {
  /** Reject writes — catalog is Procure-owned. */
  createProduct: async (req, res) => {
    return sendSiteOpsResponse(req, res, {
      status: 405,
      message: "Create products in Procure Products. Site-ops uses company inventory SKUs."
    });
  },
  getAllProducts: async (req, res) => {
    try {
      const scope = await getRoleCompanyScope({
        userId: coerceUserId(req.siteOpsUser?.id) || req.user?.userId || "",
        role: String(req.siteOpsUser?.role || req.user?.role || "")
      });
      const filters = mergePurchaserScopeFilters({}, scope);
      const result = await productsService.getAllProducts(filters);
      const products = (result.data || []).map(toSiteOpsProduct);
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Products fetched",
        data: products
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 400,
        message: "Failed to fetch products",
        error: error.message
      });
    }
  },
  /** Purchaser request wall → inventory product ids. */
  getProcureNominalScope: async (req, res) => {
    try {
      const userId = coerceUserId(req.siteOpsUser?.id);
      const scope = await resolveProcureProductScopeForUser(userId);
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Procure product scope resolved",
        data: scope
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to resolve procure product scope",
        error: error.message
      });
    }
  },
  getProcureProductScope: async (req, res) => {
    return productNominalsService2.getProcureNominalScope(req, res);
  },
  updateProduct: async (req, res) => {
    return sendSiteOpsResponse(req, res, {
      status: 405,
      message: "Update products in Procure Products. Site-ops uses company inventory SKUs."
    });
  },
  deleteProduct: async (req, res) => {
    return sendSiteOpsResponse(req, res, {
      status: 405,
      message: "Delete products in Procure Products. Site-ops uses company inventory SKUs."
    });
  },
  getBillProducts: async (req, res) => {
    return sendSiteOpsResponse(req, res, {
      status: 200,
      message: "Bill products not tracked in site-ops (legacy ST)",
      data: []
    });
  },
  getPaidProductsBySiteAndProduct: async (req, res) => {
    return sendSiteOpsResponse(req, res, {
      status: 200,
      message: "Paid products not tracked in site-ops (legacy ST)",
      data: []
    });
  },
  getLastPurchased: async (req, res) => {
    return sendSiteOpsResponse(req, res, {
      status: 200,
      message: "Last purchased not tracked in site-ops (legacy ST)",
      data: null
    });
  },
  /** Generic material kinds (Cement) for MR ask / BOM grouping. */
  listNominals: async (req, res) => {
    try {
      const { productNominalsService: core } = await Promise.resolve().then(() => (init_productNominalsService(), productNominalsService_exports));
      const data = await core.list({
        search: String(req.query.search || "")
      });
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Product nominals fetched",
        data
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to fetch product nominals",
        error: error.message
      });
    }
  },
  listNominalSkus: async (req, res) => {
    try {
      const id = Number(req.params.id);
      if (!Number.isFinite(id) || id <= 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Invalid nominal id"
        });
      }
      const { productNominalsService: core } = await Promise.resolve().then(() => (init_productNominalsService(), productNominalsService_exports));
      const data = await core.getSkus(id);
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Nominal SKUs fetched",
        data
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to fetch nominal SKUs",
        error: error.message
      });
    }
  }
};

// src/site-ops/routes/product.ts
var router26 = (0, import_express26.Router)();
router26.use(siteOpsAuth);
router26.post("/", productNominalsService2.createProduct);
router26.get("/", productNominalsService2.getAllProducts);
router26.get("/nominals", productNominalsService2.listNominals);
router26.get("/nominals/:id/skus", productNominalsService2.listNominalSkus);
router26.get("/procure-nominal-scope", productNominalsService2.getProcureNominalScope);
router26.get("/procure-product-scope", productNominalsService2.getProcureProductScope);
router26.get("/bill-products/:billId", productNominalsService2.getBillProducts);
router26.get(
  "/paid-products/:siteId/:productId",
  productNominalsService2.getPaidProductsBySiteAndProduct
);
router26.get(
  "/last-purchased/:siteId/:productId",
  productNominalsService2.getLastPurchased
);
router26.put("/:id", productNominalsService2.updateProduct);
router26.delete("/:id", productNominalsService2.deleteProduct);
var product_default = router26;

// src/site-ops/routes/extraMaterial.ts
var import_express27 = require("express");
init_middleware();

// src/site-ops/services/extraMaterialService.ts
var import_drizzle_orm35 = require("drizzle-orm");
init_db();
init_schema();
init_site_ops_schema();
init_response();
var extraMaterialService = {
  getExtraMaterialsBySite: async (req, res) => {
    try {
      const siteId = Number(req.params.siteId);
      const rows = await db.select({
        id: extraMaterials.id,
        siteId: extraMaterials.siteId,
        productId: extraMaterials.productId,
        purchase_qty: extraMaterials.purchase_qty,
        rate: extraMaterials.rate,
        amount: extraMaterials.amount,
        createdAt: extraMaterials.createdAt,
        updatedAt: extraMaterials.updatedAt,
        product: {
          id: productsInventory.id,
          name: productsInventory.name,
          unit: productsInventory.unit,
          company_name: productsInventory.company_name
        }
      }).from(extraMaterials).leftJoin(productsInventory, (0, import_drizzle_orm35.eq)(extraMaterials.productId, productsInventory.id)).where((0, import_drizzle_orm35.eq)(extraMaterials.siteId, siteId)).orderBy((0, import_drizzle_orm35.desc)(extraMaterials.createdAt));
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Extra materials fetched successfully",
        data: rows.map((r) => ({
          ...r,
          product: r.product?.id ? {
            id: r.product.id,
            name: r.product.name,
            unit: r.product.unit,
            company_name: r.product.company_name
          } : null
        }))
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to fetch extra materials",
        error: error.message
      });
    }
  }
};

// src/site-ops/routes/extraMaterial.ts
var router27 = (0, import_express27.Router)();
router27.use(siteOpsAuth);
router27.get("/:siteId", extraMaterialService.getExtraMaterialsBySite);
var extraMaterial_default = router27;

// src/site-ops/routes/contractorData.ts
var import_express28 = require("express");
init_middleware();

// src/site-ops/services/contractorDataService.ts
var import_drizzle_orm36 = require("drizzle-orm");
init_db();
init_site_ops_schema();
init_response();
init_utils();
var normalizeContractorRows = (rows) => rows.map((row, index3) => {
  const normalizedName = String(row?.name || "").trim().toUpperCase();
  return {
    id: Number(row?.id) || index3 + 1,
    name: normalizedName,
    price: row?.price ?? ""
  };
}).filter((row) => row.name);
var contractorDataService = {
  createOrUpdate: async (req, res) => {
    try {
      if (String(req.siteOpsUser?.role || "") === "qa") {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "QA users can only view contractor data"
        });
      }
      const siteId = Number(req.body?.siteId);
      const data = req.body?.data;
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Valid siteId is required"
        });
      }
      if (!Array.isArray(data)) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "data must be an array"
        });
      }
      if (!await siteExists(siteId)) {
        return sendSiteOpsResponse(req, res, { status: 404, message: "Site not found" });
      }
      const payload = { contractors: normalizeContractorRows(data) };
      const [existing] = await db.select({ id: contractorData.id }).from(contractorData).where((0, import_drizzle_orm36.eq)(contractorData.siteId, siteId)).limit(1);
      let saved;
      if (existing) {
        [saved] = await db.update(contractorData).set({ data: payload, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm36.eq)(contractorData.siteId, siteId)).returning();
      } else {
        [saved] = await db.insert(contractorData).values({ siteId, data: payload }).returning();
      }
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Contractor data saved successfully",
        data: saved
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to save contractor data",
        error: error.message
      });
    }
  },
  getBySiteId: async (req, res) => {
    try {
      const siteId = Number(req.params.id);
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Valid siteId is required"
        });
      }
      const [result] = await db.select().from(contractorData).where((0, import_drizzle_orm36.eq)(contractorData.siteId, siteId)).limit(1);
      const rawData = result?.data;
      const contractors = Array.isArray(rawData) ? rawData : Array.isArray(rawData?.contractors) ? rawData.contractors : [];
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Contractor data fetched successfully",
        data: result ? { ...result, data: contractors } : { siteId, data: [] }
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to fetch contractor data",
        error: error.message
      });
    }
  },
  deleteBySiteId: async (req, res) => {
    try {
      if (String(req.siteOpsUser?.role || "") === "qa") {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "QA users can only view contractor data"
        });
      }
      const siteId = Number(req.params.id);
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Valid siteId is required"
        });
      }
      await db.delete(contractorData).where((0, import_drizzle_orm36.eq)(contractorData.siteId, siteId));
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Contractor data deleted successfully"
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to delete contractor data",
        error: error.message
      });
    }
  }
};

// src/site-ops/routes/contractorData.ts
var router28 = (0, import_express28.Router)();
router28.use(siteOpsAuth);
router28.post("/", contractorDataService.createOrUpdate);
router28.get("/:id", contractorDataService.getBySiteId);
router28.delete("/:id", contractorDataService.deleteBySiteId);
var contractorData_default = router28;

// src/site-ops/routes/agreementData.ts
var import_express29 = require("express");
init_middleware();

// src/site-ops/services/agreementDataService.ts
var import_fs = __toESM(require("fs"), 1);
var import_path2 = __toESM(require("path"), 1);
var import_drizzle_orm37 = require("drizzle-orm");
init_db();
init_site_ops_schema();
init_middleware();
init_response();
init_utils();
var UPLOADS_DIR = "uploads";
var MAX_AGREEMENT_FILE_BYTES = 20 * 1024 * 1024;
var UPLOADS_ROOT = process.env.VERCEL === "1" ? import_path2.default.join("/tmp", UPLOADS_DIR, "agreements") : import_path2.default.join(process.cwd(), UPLOADS_DIR, "agreements");
var sanitizeFileName = (name) => String(name || "file").replace(/[^\w.\-]+/g, "_").slice(0, 180);
var normalizeAgreementFile = (value) => ({
  fileName: String(value?.fileName || "").trim(),
  mimeType: String(value?.mimeType || "application/octet-stream").trim(),
  category: String(value?.category || "agreement").trim().toLowerCase() || "agreement",
  data: String(value?.data || "").trim(),
  size: Number(value?.size) || 0,
  filePath: String(value?.filePath || "").trim(),
  siteId: Number(value?.siteId) || null
});
var isPdfFile = (file) => {
  const mime = String(file?.mimeType || "").toLowerCase();
  const name = String(file?.fileName || "").toLowerCase();
  return mime === "application/pdf" || name.endsWith(".pdf");
};
var canDeleteAgreement = (role) => isSiteOpsAdmin(role) || hasAnySiteOpsRole(role, ["qa"]);
var toResponseFile = (req, row, includeData = false) => {
  const normalized = normalizeAgreementFile(row?.data);
  const hasInlineData = Boolean(normalized.data);
  const origin = `${req.protocol}://${req.get("host")}`;
  const diskUrl = normalized.filePath ? `${origin}/${UPLOADS_DIR}/agreements/${normalized.filePath.replace(/^\/+/, "")}` : "";
  const fileUrl = diskUrl || (hasInlineData ? `${origin}/api/v1/agreementData/file/${row.id}` : "");
  const payload = {
    id: row.id,
    fileName: normalized.fileName,
    mimeType: normalized.mimeType,
    category: normalized.category,
    size: normalized.size,
    siteId: normalized.siteId || row.siteId || null,
    filePath: normalized.filePath || "",
    fileUrl,
    hasData: hasInlineData || Boolean(normalized.filePath)
  };
  if (includeData) payload.data = normalized.data;
  return payload;
};
var persistIncomingFile = async (siteId, file) => {
  const isPdf = isPdfFile(file);
  let filePath = "";
  let dataForDb = file.data || "";
  if (isPdf) {
    const buffer = Buffer.from(String(file.data || ""), "base64");
    if (!buffer.length) throw new Error(`PDF "${file.fileName}" has no content`);
    const cat = String(file.category || "agreement").toLowerCase() === "design" ? "design" : "agreement";
    const subDir = import_path2.default.join(String(siteId), cat);
    import_fs.default.mkdirSync(import_path2.default.join(UPLOADS_ROOT, subDir), { recursive: true });
    const tempName = `tmp-${Date.now()}-${sanitizeFileName(file.fileName || "document.pdf")}`;
    const tempAbs = import_path2.default.join(UPLOADS_ROOT, subDir, tempName);
    import_fs.default.writeFileSync(tempAbs, buffer);
    const [row2] = await db.insert(agreementData).values({
      siteId,
      data: {
        fileName: file.fileName,
        mimeType: file.mimeType,
        category: file.category,
        size: file.size,
        siteId,
        data: "",
        filePath: ""
      }
    }).returning();
    const finalName = `${row2.id}-${sanitizeFileName(file.fileName || "document.pdf")}`;
    const finalAbs = import_path2.default.join(UPLOADS_ROOT, subDir, finalName);
    import_fs.default.renameSync(tempAbs, finalAbs);
    filePath = import_path2.default.posix.join(subDir.replace(/\\/g, "/"), finalName);
    const payload2 = {
      fileName: file.fileName,
      mimeType: file.mimeType,
      category: file.category,
      size: file.size,
      siteId,
      data: "",
      filePath
    };
    const [updated] = await db.update(agreementData).set({ data: payload2, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm37.eq)(agreementData.id, row2.id)).returning();
    return updated;
  }
  const payload = {
    fileName: file.fileName,
    mimeType: file.mimeType,
    category: file.category,
    size: file.size,
    siteId,
    data: dataForDb,
    filePath
  };
  const [row] = await db.insert(agreementData).values({ siteId, data: payload }).returning();
  return row;
};
var removeStoredFile = (rowId, file, siteId) => {
  try {
    if (file?.filePath) {
      const abs = import_path2.default.join(UPLOADS_ROOT, String(file.filePath).replace(/^\/+/, ""));
      if (import_fs.default.existsSync(abs)) import_fs.default.unlinkSync(abs);
      return;
    }
    if (!isPdfFile(file) || !rowId) return;
    const cat = String(file?.category || "").toLowerCase() === "design" ? "design" : "agreement";
    const dir = import_path2.default.join(UPLOADS_ROOT, String(siteId || file?.siteId || ""), cat);
    if (!import_fs.default.existsSync(dir)) return;
    for (const name of import_fs.default.readdirSync(dir)) {
      if (name.startsWith(`${rowId}-`)) import_fs.default.unlinkSync(import_path2.default.join(dir, name));
    }
  } catch (err) {
    console.error("Failed to delete agreement file:", err?.message || err);
  }
};
var normalizeAgreementList = (payload) => {
  const source = Array.isArray(payload) ? payload : payload && typeof payload === "object" && Array.isArray(payload.agreements) ? payload.agreements : payload ? [payload] : [];
  return source.map((item) => normalizeAgreementFile(item)).filter((item) => item.fileName && item.data);
};
var agreementDataService = {
  createOrUpdate: async (req, res) => {
    try {
      if (String(req.siteOpsUser?.role || "") === "qa") {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "QA users can only view agreement data"
        });
      }
      const siteId = Number(req.body?.siteId);
      const agreement = req.body?.agreement;
      const agreements = req.body?.agreements;
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Valid siteId is required"
        });
      }
      if (!agreement && !Array.isArray(agreements)) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "agreement or agreements payload is required"
        });
      }
      const incoming = normalizeAgreementList(Array.isArray(agreements) ? agreements : agreement);
      if (!incoming.length) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Valid agreement files are required"
        });
      }
      const oversized = incoming.find((f) => Number(f.size) > MAX_AGREEMENT_FILE_BYTES);
      if (oversized) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: `"${oversized.fileName}" exceeds 20MB. Please upload a smaller file.`
        });
      }
      if (!await siteExists(siteId)) {
        return sendSiteOpsResponse(req, res, { status: 404, message: "Site not found" });
      }
      const existingRows = await db.select().from(agreementData).where((0, import_drizzle_orm37.eq)(agreementData.siteId, siteId));
      const existingSignatures = new Set(
        existingRows.map((row) => normalizeAgreementFile(row?.data)).filter((item) => item.fileName).map(
          (item) => item.filePath ? `${item.fileName}::${item.size}::${item.filePath}` : `${item.fileName}::${item.size}::${String(item.data || "").slice(0, 64)}`
        )
      );
      for (const file of incoming) {
        const signature = `${file.fileName}::${file.size}::${String(file.data || "").slice(0, 64)}`;
        if (existingSignatures.has(signature)) continue;
        existingSignatures.add(signature);
        await persistIncomingFile(siteId, file);
      }
      const saved = await db.select().from(agreementData).where((0, import_drizzle_orm37.eq)(agreementData.siteId, siteId)).orderBy((0, import_drizzle_orm37.desc)(agreementData.createdAt));
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Agreement data saved successfully",
        data: {
          siteId,
          agreements: saved.map((row) => toResponseFile(req, row))
        }
      });
    } catch (error) {
      console.error("Agreement createOrUpdate failed:", error);
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to save agreement data",
        error: error.message
      });
    }
  },
  getBySiteId: async (req, res) => {
    try {
      const siteId = Number(req.params.id);
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Valid siteId is required"
        });
      }
      const rows = await db.select().from(agreementData).where((0, import_drizzle_orm37.eq)(agreementData.siteId, siteId)).orderBy((0, import_drizzle_orm37.desc)(agreementData.createdAt));
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Agreement data fetched successfully",
        data: {
          siteId,
          agreements: rows.map((row) => toResponseFile(req, row))
        }
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to fetch agreement data",
        error: error.message
      });
    }
  },
  getFileById: async (req, res) => {
    try {
      const fileId = Number(req.params.fileId);
      if (!Number.isFinite(fileId) || fileId <= 0) {
        return sendSiteOpsResponse(req, res, { status: 400, message: "Invalid file id" });
      }
      const [row] = await db.select().from(agreementData).where((0, import_drizzle_orm37.eq)(agreementData.id, fileId)).limit(1);
      if (!row) {
        return sendSiteOpsResponse(req, res, {
          status: 404,
          message: "Agreement file not found"
        });
      }
      const file = normalizeAgreementFile(row.data);
      const mimeType = file.mimeType || "application/octet-stream";
      const safeName = String(file.fileName || "agreement-file").replace(/"/g, "");
      if (file.filePath) {
        const absolutePath = import_path2.default.join(UPLOADS_ROOT, file.filePath.replace(/^\/+/, ""));
        if (!import_fs.default.existsSync(absolutePath)) {
          return sendSiteOpsResponse(req, res, {
            status: 404,
            message: "File missing on disk"
          });
        }
        res.setHeader("Content-Type", mimeType);
        res.setHeader("Content-Disposition", `inline; filename="${safeName}"`);
        return res.sendFile(absolutePath);
      }
      if (!file.data) {
        return sendSiteOpsResponse(req, res, {
          status: 404,
          message: "File content not found"
        });
      }
      const buffer = Buffer.from(file.data, "base64");
      res.setHeader("Content-Type", mimeType);
      res.setHeader("Content-Length", buffer.length);
      res.setHeader("Content-Disposition", `inline; filename="${safeName}"`);
      return res.send(buffer);
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to retrieve agreement file",
        error: error.message
      });
    }
  },
  deleteBySiteId: async (req, res) => {
    try {
      if (!canDeleteAgreement(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "You are not allowed to delete agreement data"
        });
      }
      const siteId = Number(req.params.id);
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Valid siteId is required"
        });
      }
      const existingRows = await db.select().from(agreementData).where((0, import_drizzle_orm37.eq)(agreementData.siteId, siteId));
      await db.delete(agreementData).where((0, import_drizzle_orm37.eq)(agreementData.siteId, siteId));
      for (const row of existingRows) {
        removeStoredFile(row.id, normalizeAgreementFile(row.data), siteId);
      }
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Agreement data deleted successfully"
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to delete agreement data",
        error: error.message
      });
    }
  },
  deleteFileBySiteId: async (req, res) => {
    try {
      if (!canDeleteAgreement(req.siteOpsUser?.role)) {
        return sendSiteOpsResponse(req, res, {
          status: 403,
          message: "You are not allowed to delete agreement data"
        });
      }
      const siteId = Number(req.params.id);
      const fileId = Number(req.body?.fileId);
      const fileName = String(req.body?.fileName || "").trim();
      if (!Number.isFinite(siteId) || siteId <= 0) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "Valid siteId is required"
        });
      }
      if ((!Number.isFinite(fileId) || fileId <= 0) && !fileName) {
        return sendSiteOpsResponse(req, res, {
          status: 400,
          message: "fileId or fileName is required"
        });
      }
      let deletedRow = null;
      if (Number.isFinite(fileId) && fileId > 0) {
        const [row] = await db.select().from(agreementData).where((0, import_drizzle_orm37.and)((0, import_drizzle_orm37.eq)(agreementData.id, fileId), (0, import_drizzle_orm37.eq)(agreementData.siteId, siteId))).limit(1);
        if (row) {
          deletedRow = row;
          await db.delete(agreementData).where((0, import_drizzle_orm37.and)((0, import_drizzle_orm37.eq)(agreementData.id, fileId), (0, import_drizzle_orm37.eq)(agreementData.siteId, siteId)));
        }
      } else {
        const rows = await db.select().from(agreementData).where((0, import_drizzle_orm37.eq)(agreementData.siteId, siteId));
        for (const row of rows) {
          const normalized = normalizeAgreementFile(row.data);
          if (normalized.fileName === fileName) {
            deletedRow = row;
            await db.delete(agreementData).where((0, import_drizzle_orm37.eq)(agreementData.id, row.id));
            break;
          }
        }
      }
      if (deletedRow) {
        removeStoredFile(deletedRow.id, normalizeAgreementFile(deletedRow.data), siteId);
      }
      return sendSiteOpsResponse(req, res, {
        status: 200,
        message: "Agreement file deleted successfully"
      });
    } catch (error) {
      return sendSiteOpsResponse(req, res, {
        status: 500,
        message: "Failed to delete agreement file",
        error: error.message
      });
    }
  }
};

// src/site-ops/routes/agreementData.ts
var router29 = (0, import_express29.Router)();
router29.use(siteOpsAuth);
router29.post("/", agreementDataService.createOrUpdate);
router29.get("/file/:fileId", agreementDataService.getFileById);
router29.get("/:id", agreementDataService.getBySiteId);
router29.delete("/:id/file", agreementDataService.deleteFileBySiteId);
router29.delete("/:id", agreementDataService.deleteBySiteId);
var agreementData_default = router29;

// src/site-ops/routes/file.ts
var import_express30 = require("express");
init_middleware();
init_response();
var router30 = (0, import_express30.Router)();
router30.use(siteOpsAuth);
router30.all("*", (req, res) => {
  return sendSiteOpsResponse(req, res, {
    status: 410,
    message: "File API retired. Use /api/v1/agreementData or /api/v1/dailyUpdate/photos"
  });
});
var file_default = router30;

// src/site-ops/routes/notification.ts
var import_express31 = require("express");
init_middleware();
init_response();
var router31 = (0, import_express31.Router)();
router31.use(siteOpsAuth);
router31.get(
  "/last-notification/:userId",
  (req, res) => sendSiteOpsResponse(req, res, { status: 200, message: "ok", data: [] })
);
router31.get(
  "/notification-length/:userId",
  (req, res) => sendSiteOpsResponse(req, res, { status: 200, message: "ok", data: { length: 0 } })
);
router31.post(
  "/save-subscription",
  (req, res) => sendSiteOpsResponse(req, res, { status: 200, message: "Subscription ignored (no-op)" })
);
router31.post(
  "/check-subscription",
  (req, res) => sendSiteOpsResponse(req, res, { status: 200, message: "ok", data: { subscribed: false } })
);
router31.post(
  "/clear-user-notifications",
  (req, res) => sendSiteOpsResponse(req, res, { status: 200, message: "ok" })
);
router31.post(
  "/user-notifications",
  (req, res) => sendSiteOpsResponse(req, res, { status: 200, message: "Notification no-op" })
);
router31.post(
  "/messages-notifications",
  (req, res) => sendSiteOpsResponse(req, res, { status: 200, message: "Notification no-op" })
);
router31.post(
  "/site-create",
  (req, res) => sendSiteOpsResponse(req, res, { status: 200, message: "Notification no-op" })
);
router31.post(
  "/request-create",
  (req, res) => sendSiteOpsResponse(req, res, { status: 200, message: "Notification no-op" })
);
router31.post(
  "/stage",
  (req, res) => sendSiteOpsResponse(req, res, { status: 200, message: "Notification no-op" })
);
router31.post(
  "/send-create-push-notification-to-user",
  (req, res) => sendSiteOpsResponse(req, res, { status: 200, message: "Notification no-op" })
);
router31.post(
  "/send-update-push-notification-to-user",
  (req, res) => sendSiteOpsResponse(req, res, { status: 200, message: "Notification no-op" })
);
router31.post(
  "/send-delete-push-notification-to-user",
  (req, res) => sendSiteOpsResponse(req, res, { status: 200, message: "Notification no-op" })
);
router31.put(
  "/mark-read/:notificationId",
  (req, res) => sendSiteOpsResponse(req, res, { status: 200, message: "ok" })
);
router31.put(
  "/mark-all-read/:userId",
  (req, res) => sendSiteOpsResponse(req, res, { status: 200, message: "ok" })
);
router31.delete(
  "/clear-all/:userId",
  (req, res) => sendSiteOpsResponse(req, res, { status: 200, message: "ok" })
);
router31.get(
  "/:userId",
  (req, res) => sendSiteOpsResponse(req, res, { status: 200, message: "ok", data: [] })
);
var notification_default = router31;

// src/registerRoutes.ts
function registerRoutes(app2) {
  app2.use("/api/auth", auth_default);
  app2.use("/api/users", users_default);
  app2.use("/api/admin/migration", admin_migration_default);
  app2.use("/api/accounts", accounts_default);
  app2.use("/api/products", products_default);
  app2.use("/api/product-nominals", product_nominals_default);
  app2.use("/api/account-payables", account_payables_default);
  app2.use("/api/batch-inventory", batch_inventory_default);
  app2.use("/api/account-payable-products", account_payable_products_default);
  app2.use("/api/account-receivables", account_receivables_default);
  app2.use("/api/purchasers", purchasers_default);
  app2.use("/api/purchaser-products", purchaser_products_default);
  app2.use("/api/purchaser-account-payables", purchaser_account_payables_default);
  app2.use("/api/invoices", invoices_default);
  app2.use("/api/invoice-products", invoice_products_default);
  app2.use("/api/transactions", transactions_default);
  app2.use("/api/companies", companies_default);
  app2.use("/api/agencies", agencies_default);
  app2.use("/api/dashboard", dashboard_default);
  app2.use("/api/v1/site", site_default);
  app2.use("/api/v1/request", request_default);
  app2.use("/api/v1/dailyUpdate", dailyUpdate_default);
  app2.use("/api/v1/materialTotal", materialTotal_default);
  app2.use("/api/v1/stageMaterial", stageMaterial_default);
  app2.use("/api/v1/stage", stage_default);
  app2.use("/api/v1/product", product_default);
  app2.use("/api/v1/extraMaterial", extraMaterial_default);
  app2.use("/api/v1/contractorData", contractorData_default);
  app2.use("/api/v1/agreementData", agreementData_default);
  app2.use("/api/v1/file", file_default);
  app2.use("/api/v1/notification", notification_default);
}

// src/utils/timezone.ts
function convertUTCToPKT(date2) {
  if (!date2) return null;
  const pktOffsetMs = 5 * 60 * 60 * 1e3;
  const utcTime = date2.getTime();
  const pktTime = new Date(utcTime + pktOffsetMs);
  return pktTime;
}
function convertUTCStringToPKT(timestamp3) {
  if (!timestamp3) return null;
  const utcDate = new Date(timestamp3);
  if (isNaN(utcDate.getTime())) {
    return null;
  }
  return convertUTCToPKT(utcDate);
}
function toPKT(timestamp3) {
  if (!timestamp3) return null;
  if (timestamp3 instanceof Date) {
    return convertUTCToPKT(timestamp3);
  }
  if (typeof timestamp3 === "string") {
    return convertUTCStringToPKT(timestamp3);
  }
  return null;
}
function convertTimestampsToPKT(obj) {
  if (!obj || typeof obj !== "object") {
    return obj;
  }
  if (Array.isArray(obj)) {
    return obj.map((item) => convertTimestampsToPKT(item));
  }
  const timestampFields = [
    "created_at",
    "updated_at",
    "date",
    "purchase_date",
    "due_date",
    "expires_at",
    "deleted_at"
  ];
  const converted = { ...obj };
  for (const key in converted) {
    const value = converted[key];
    if (timestampFields.includes(key) && value) {
      const pkt = toPKT(value);
      converted[key] = pkt ?? void 0;
    } else if (value && typeof value === "object" && typeof value.getTime !== "function") {
      if (Array.isArray(value)) {
        converted[key] = value.map(
          (item) => convertTimestampsToPKT(item)
        );
      } else {
        converted[key] = convertTimestampsToPKT(value);
      }
    }
  }
  return converted;
}

// src/config/cors.ts
var ALLOWED_ORIGINS = [
  "https://site-track-acc.vercel.app",
  "http://localhost:3000",
  "http://localhost:5173"
];
var VERCEL_PREVIEW_ORIGIN_RE = /^https:\/\/site-track-acc[a-z0-9-]*\.vercel\.app$/i;
function normalizeOrigin(value) {
  return value.trim().replace(/\/+$/, "");
}
function isAllowedOrigin(origin) {
  if (!origin) return true;
  const normalized = normalizeOrigin(origin);
  if (ALLOWED_ORIGINS.includes(normalized)) return true;
  return VERCEL_PREVIEW_ORIGIN_RE.test(normalized);
}

// src/main.ts
if (process.env.VERCEL !== "1") {
  import_dotenv2.default.config({ path: import_path3.default.join(process.cwd(), ".env") });
}
process.env.TZ = process.env.TZ || "Asia/Karachi";
var app = (0, import_express32.default)();
var isVercel2 = process.env.VERCEL === "1";
var bootStartedAt = (/* @__PURE__ */ new Date()).toISOString();
var bootState = { ready: false, error: null };
app.use(
  (0, import_cors.default)({
    origin: (origin, cb) => {
      cb(null, isAllowedOrigin(origin));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 200
  })
);
app.use(import_express32.default.json());
app.use(import_express32.default.urlencoded({ extended: false }));
function healthPayload() {
  return {
    ok: bootState.ready && !bootState.error,
    service: "api-site-track",
    message: bootState.error ? "API boot failed \u2014 see error" : bootState.ready ? "API is healthy" : "API is still starting",
    boot: {
      ready: bootState.ready,
      error: bootState.error,
      startedAt: bootStartedAt,
      now: (/* @__PURE__ */ new Date()).toISOString(),
      uptimeSec: Math.round(process.uptime())
    },
    env: {
      vercel: isVercel2,
      node: process.version,
      hasDatabaseUrl: Boolean(process.env.DATABASE_URL),
      hasJwtSecret: Boolean(process.env.JWT_SECRET),
      allowedOrigins: [...ALLOWED_ORIGINS]
    }
  };
}
function healthHtml() {
  const h = healthPayload();
  const color = h.ok ? "#0f766e" : bootState.error ? "#b91c1c" : "#a16207";
  const title = h.ok ? "API Online" : bootState.error ? "API Boot Error" : "API Starting";
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title} \xB7 api-site-track</title>
  <style>
    :root { color-scheme: light dark; font-family: ui-sans-serif, system-ui, sans-serif; }
    body { margin: 0; min-height: 100vh; display: grid; place-items: center;
      background: radial-gradient(circle at top, #ecfeff, #f8fafc 45%, #e2e8f0); color: #0f172a; }
    main { width: min(560px, 92vw); background: #fff; border: 1px solid #e2e8f0;
      border-radius: 16px; padding: 28px 24px; box-shadow: 0 10px 40px rgba(15,23,42,.08); }
    .badge { display: inline-block; padding: 6px 10px; border-radius: 999px; background: ${color};
      color: #fff; font-size: 12px; font-weight: 700; letter-spacing: .02em; }
    h1 { margin: 14px 0 8px; font-size: 28px; }
    p { margin: 0 0 16px; color: #475569; line-height: 1.5; }
    dl { margin: 0; display: grid; grid-template-columns: 140px 1fr; gap: 8px 12px; font-size: 14px; }
    dt { color: #64748b; } dd { margin: 0; word-break: break-all; font-family: ui-monospace, monospace; }
    a { color: #0f766e; }
  </style>
</head>
<body>
  <main>
    <span class="badge">${title}</span>
    <h1>api-site-track</h1>
    <p>${h.message}. Use <a href="/health">/health</a> for JSON status.</p>
    <dl>
      <dt>ready</dt><dd>${String(h.boot.ready)}</dd>
      <dt>node</dt><dd>${h.env.node}</dd>
      <dt>DATABASE_URL</dt><dd>${h.env.hasDatabaseUrl ? "set" : "MISSING"}</dd>
      <dt>JWT_SECRET</dt><dd>${h.env.hasJwtSecret ? "set" : "MISSING"}</dd>
      <dt>CORS origins</dt><dd>${h.env.allowedOrigins.join(", ")}</dd>
      <dt>error</dt><dd>${h.boot.error || "none"}</dd>
    </dl>
  </main>
</body>
</html>`;
}
app.get("/health", (_req, res) => {
  const payload = healthPayload();
  res.status(payload.ok ? 200 : bootState.error ? 503 : 200).json(payload);
});
app.get("/", (req, res) => {
  if (req.accepts("html")) {
    return res.type("html").status(200).send(healthHtml());
  }
  const payload = healthPayload();
  return res.status(payload.ok ? 200 : bootState.error ? 503 : 200).json(payload);
});
try {
  app.use((req, res, next) => {
    const start = Date.now();
    const reqPath = req.path;
    let capturedJsonResponse;
    const originalResJson = res.json;
    res.json = function(bodyJson, ...args) {
      capturedJsonResponse = bodyJson;
      if (req.method === "GET" && bodyJson && typeof bodyJson === "object") {
        try {
          if (bodyJson.data) {
            bodyJson = {
              ...bodyJson,
              data: convertTimestampsToPKT(bodyJson.data)
            };
          } else if (Array.isArray(bodyJson)) {
            bodyJson = convertTimestampsToPKT(bodyJson);
          } else {
            bodyJson = convertTimestampsToPKT(bodyJson);
          }
        } catch (error) {
          console.error("Error converting timestamps to PKT:", error);
        }
      }
      return originalResJson.apply(res, [bodyJson, ...args]);
    };
    res.on("finish", () => {
      const duration = Date.now() - start;
      if (reqPath.startsWith("/api")) {
        let logLine = `${req.method} ${reqPath} ${res.statusCode} in ${duration}ms`;
        if (capturedJsonResponse) {
          logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
        }
        if (logLine.length > 80) logLine = logLine.slice(0, 79) + "\u2026";
        console.log(logLine);
      }
    });
    next();
  });
  registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
  });
  bootState.ready = true;
  bootState.error = null;
} catch (error) {
  bootState.ready = false;
  bootState.error = error instanceof Error ? error.message : String(error || "unknown boot error");
  console.error("[boot] API failed to start:", bootState.error);
}
if (!isVercel2) {
  const server = (0, import_http.createServer)(app);
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen(port, "0.0.0.0", () => {
    console.log(`Backend API serving on port ${port}`);
  });
}
var main_default = app;
