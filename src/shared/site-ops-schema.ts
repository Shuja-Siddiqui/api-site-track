/**
 * Site Tracking (ST) site-domain tables for Procure Accounting.
 * Product identity: site ask may use product_nominals; fulfillment uses
 * Procure `products_inventory` (company-scoped SKUs).
 * Assignee / actor FKs use Procure `users.id` (varchar uuid).
 */
import { relations, sql } from "drizzle-orm";
import {
  boolean,
  customType,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";
import {
  accountReceivables,
  productNominals,
  productsInventory,
  transactions,
  users,
} from "./schema";

/** Binary column (photos / request images). */
export const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

export const stRequestStatusEnum = pgEnum("st_request_status", [
  "PENDING",
  "IN_PROGRESS",
  "APPROVED",
  "REJECTED",
  "COMPLETED",
  "CONFLICT",
]);

export const stStageNameEnum = pgEnum("st_stage_name", [
  "QA",
  "ACCOUNT",
  "PURCHASER",
  "SUPERVISOR",
  "RECEIVING",
  "PURCHASER_REISSUE",
  "RECEIVING_REISSUE",
]);

/** Conceptual map of ST `Site`. */
export const constructionSites = pgTable(
  "construction_sites",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    address: text("address").notNull(),
    client_name: text("client_name").notNull(),
    city: text("city").notNull(),
    province: text("province").notNull(),
    plot_size: text("plot_size").notNull(),
    status: text("status").notNull(),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    updated_by: varchar("updated_by").references(() => users.id, { onDelete: "set null" }),
    currentStage: text("current_stage").default("").notNull(),
    locationUrl: text("location_url"),
    coveredArea: text("covered_area"),
    marketingPersonName: text("marketing_person_name"),
    marketingPersonPhone: text("marketing_person_phone"),
    startDate: timestamp("start_date", { withTimezone: true }),
    endDate: timestamp("end_date", { withTimezone: true }),
    /** Optional Procure inventory SKU link (legacy site-level product). */
    productId: varchar("product_id").references(() => productsInventory.id, {
      onDelete: "set null",
    }),
    /** Link to Procure client (AR) so purchase stock_destination=client works unchanged. */
    accountReceivableId: varchar("account_receivable_id").references(
      () => accountReceivables.id,
      { onDelete: "set null" },
    ),
  },
  (t) => ({
    productIdx: index("construction_sites_product_id_idx").on(t.productId),
    arIdx: index("construction_sites_account_receivable_id_idx").on(t.accountReceivableId),
  }),
);

export const plotSizes = pgTable("plot_sizes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  sortOrder: integer("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const stages = pgTable(
  "stages",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    plotSizeId: integer("plot_size_id").references(() => plotSizes.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    namePlotUnique: uniqueIndex("stages_name_plot_size_uidx").on(t.name, t.plotSizeId),
    plotSizeIdx: index("stages_plot_size_id_idx").on(t.plotSizeId),
  }),
);

export const stageItems = pgTable("stage_items", {
  id: serial("id").primaryKey(),
  stageId: integer("stage_id")
    .notNull()
    .references(() => stages.id, { onDelete: "cascade" }),
  productId: varchar("product_id")
    .notNull()
    .references(() => productsInventory.id, { onDelete: "cascade" }),
  qty: doublePrecision("qty").default(0).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const siteSupervisors = pgTable(
  "site_supervisors",
  {
    id: serial("id").primaryKey(),
    siteId: integer("site_id")
      .notNull()
      .references(() => constructionSites.id, { onDelete: "cascade" }),
    userId: varchar("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (t) => ({
    siteUserUnique: uniqueIndex("site_supervisors_site_user_uidx").on(t.siteId, t.userId),
  }),
);

/** Site membership only — product entitlement lives in Procure junctions. */
export const sitePurchasers = pgTable(
  "site_purchasers",
  {
    id: serial("id").primaryKey(),
    siteId: integer("site_id")
      .notNull()
      .references(() => constructionSites.id, { onDelete: "cascade" }),
    userId: varchar("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    status: text("status").default("active").notNull(),
  },
  (t) => ({
    siteUserUnique: uniqueIndex("site_purchasers_site_user_uidx").on(t.siteId, t.userId),
  }),
);

export const siteSeniorEngineers = pgTable(
  "site_senior_engineers",
  {
    id: serial("id").primaryKey(),
    siteId: integer("site_id")
      .notNull()
      .references(() => constructionSites.id, { onDelete: "cascade" }),
    userId: varchar("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (t) => ({
    siteUserUnique: uniqueIndex("site_senior_engineers_site_user_uidx").on(t.siteId, t.userId),
  }),
);

export const materialTotals = pgTable("material_totals", {
  id: serial("id").primaryKey(),
  data: jsonb("data").notNull(),
  file_name: text("file_name").default("File").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  siteId: integer("site_id")
    .notNull()
    .unique()
    .references(() => constructionSites.id, { onDelete: "cascade" }),
});

export const stageMaterials = pgTable("stage_materials", {
  id: serial("id").primaryKey(),
  data: jsonb("data").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  siteId: integer("site_id")
    .notNull()
    .unique()
    .references(() => constructionSites.id, { onDelete: "cascade" }),
});

export const extraMaterials = pgTable("extra_materials", {
  id: serial("id").primaryKey(),
  siteId: integer("site_id")
    .notNull()
    .references(() => constructionSites.id, { onDelete: "cascade" }),
  productId: varchar("product_id")
    .notNull()
    .references(() => productsInventory.id),
  purchase_qty: doublePrecision("purchase_qty").default(0).notNull(),
  rate: doublePrecision("rate"),
  amount: doublePrecision("amount"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

/** ST `Request` — table renamed to avoid SQL keyword issues. */
export const materialRequests = pgTable(
  "material_requests",
  {
    id: serial("id").primaryKey(),
    siteRequestId: integer("site_request_id").default(0).notNull(),
    qty: doublePrecision("qty").notNull(),
    priority: text("priority").default("medium").notNull(),
    releasedQty: doublePrecision("released_qty"),
    receivedQty: doublePrecision("received_qty").default(0),
    status: stRequestStatusEnum("status").default("PENDING").notNull(),
    siteId: integer("site_id")
      .notNull()
      .references(() => constructionSites.id),
    stageName: stStageNameEnum("stage_name"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    /** Fulfillment SKU (set on purchaser release). Nullable when asked by nominal only. */
    productId: varchar("product_id").references(() => productsInventory.id),
    /** Generic ask (Cement). Purchaser releases any child inventory SKU. */
    nominalId: integer("nominal_id").references(() => productNominals.id, {
      onDelete: "set null",
    }),
    /** Optional multi-SKU release: [{ productId, qty }]. */
    releaseAllocations: jsonb("release_allocations"),
    steelItes: jsonb("steel_ites"),
    sanitaryImage: jsonb("sanitary_image"),
    stageWiseQty: jsonb("stage_wise_qty"),
    /** Receiving-issue / reissue fields (ST FE expects these to round-trip). */
    reReleasedQty: doublePrecision("re_released_qty"),
    reReceivedQty: doublePrecision("re_received_qty"),
    receivedInGoodCondition: boolean("received_in_good_condition"),
    receivingIssueReason: text("receiving_issue_reason"),
    extraStageWiseQty: jsonb("extra_stage_wise_qty"),
  },
  (t) => ({
    siteCreatedIdx: index("material_requests_site_created_idx").on(t.siteId, t.createdAt),
    siteStatusIdx: index("material_requests_site_status_idx").on(t.siteId, t.status),
    siteStageIdx: index("material_requests_site_stage_idx").on(t.siteId, t.stageName),
    productCreatedIdx: index("material_requests_product_created_idx").on(t.productId, t.createdAt),
    nominalIdx: index("material_requests_nominal_id_idx").on(t.nominalId),
  }),
);

/**
 * Links a material request to a Procure Direct Delivery (dispatch_purchase).
 * Expandable for partials: many rows per request.
 */
export const materialRequestFulfillments = pgTable(
  "material_request_fulfillments",
  {
    id: serial("id").primaryKey(),
    materialRequestId: integer("material_request_id")
      .notNull()
      .references(() => materialRequests.id, { onDelete: "cascade" }),
    transactionId: varchar("transaction_id")
      .notNull()
      .references(() => transactions.id, { onDelete: "restrict" }),
    saleTransactionId: varchar("sale_transaction_id").references(
      () => transactions.id,
      { onDelete: "set null" },
    ),
    status: text("status").default("posted").notNull(),
    note: text("note"),
    createdBy: varchar("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    txnUnique: uniqueIndex("material_request_fulfillments_txn_uidx").on(
      t.transactionId,
    ),
    mrIdx: index("material_request_fulfillments_mr_idx").on(t.materialRequestId),
    saleTxnIdx: index("material_request_fulfillments_sale_txn_idx").on(
      t.saleTransactionId,
    ),
  }),
);

export const requestImages = pgTable("request_images", {
  id: serial("id").primaryKey(),
  fileName: text("file_name").notNull(),
  mimeType: text("mime_type").default("image/webp").notNull(),
  size: integer("size").default(0).notNull(),
  data: bytea("data").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const requestStages = pgTable(
  "request_stages",
  {
    id: serial("id").primaryKey(),
    requestId: integer("request_id")
      .notNull()
      .references(() => materialRequests.id, { onDelete: "cascade" }),
    stageName: stStageNameEnum("stage_name").notNull(),
    status: text("status").notNull(),
    comment: text("comment"),
    userId: varchar("user_id")
      .notNull()
      .references(() => users.id),
    receivedAt: timestamp("received_at", { withTimezone: true }),
    forwardAt: timestamp("forward_at", { withTimezone: true }),
    stageImageId: integer("stage_image_id").references(() => requestImages.id),
  },
  (t) => ({
    requestStageUnique: uniqueIndex("request_stages_request_stage_uidx").on(
      t.requestId,
      t.stageName,
    ),
    requestIdx: index("request_stages_request_id_idx").on(t.requestId),
  }),
);

export const dailyMaterialUpdates = pgTable(
  "daily_material_updates",
  {
    id: serial("id").primaryKey(),
    siteId: integer("site_id")
      .notNull()
      .references(() => constructionSites.id, { onDelete: "cascade" }),
    date: timestamp("date", { withTimezone: true }).notNull(),
    updatedBy: varchar("updated_by"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    rows: jsonb("rows").default([]).notNull(),
    createdBy: varchar("created_by"),
    createdByName: text("created_by_name"),
    updatedByName: text("updated_by_name"),
  },
  (t) => ({
    siteDateUnique: uniqueIndex("daily_material_updates_site_date_uidx").on(t.siteId, t.date),
    siteDateIdx: index("daily_material_updates_site_date_idx").on(t.siteId, t.date),
  }),
);

export const dailyIssueUpdates = pgTable(
  "daily_issue_updates",
  {
    id: serial("id").primaryKey(),
    siteId: integer("site_id")
      .notNull()
      .references(() => constructionSites.id, { onDelete: "cascade" }),
    date: timestamp("date", { withTimezone: true }).notNull(),
    rows: jsonb("rows").default([]).notNull(),
    createdBy: varchar("created_by"),
    createdByName: text("created_by_name"),
    updatedBy: varchar("updated_by"),
    updatedByName: text("updated_by_name"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    siteDateUnique: uniqueIndex("daily_issue_updates_site_date_uidx").on(t.siteId, t.date),
    siteDateIdx: index("daily_issue_updates_site_date_idx").on(t.siteId, t.date),
  }),
);

export const dailySiteProgressUpdates = pgTable(
  "daily_site_progress_updates",
  {
    id: serial("id").primaryKey(),
    siteId: integer("site_id")
      .notNull()
      .references(() => constructionSites.id, { onDelete: "cascade" }),
    date: timestamp("date", { withTimezone: true }).notNull(),
    stage: text("stage").default("").notNull(),
    workSummary: text("work_summary").default("").notNull(),
    createdBy: varchar("created_by"),
    createdByName: text("created_by_name"),
    updatedBy: varchar("updated_by"),
    updatedByName: text("updated_by_name"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    siteDateUnique: uniqueIndex("daily_site_progress_updates_site_date_uidx").on(
      t.siteId,
      t.date,
    ),
    siteDateIdx: index("daily_site_progress_updates_site_date_idx").on(t.siteId, t.date),
  }),
);

export const dailyUpdatePhotos = pgTable(
  "daily_update_photos",
  {
    id: serial("id").primaryKey(),
    siteId: integer("site_id")
      .notNull()
      .references(() => constructionSites.id, { onDelete: "cascade" }),
    date: timestamp("date", { withTimezone: true }).notNull(),
    category: text("category").default("site_progress").notNull(),
    caption: text("caption"),
    issueId: text("issue_id"),
    fileName: text("file_name").notNull(),
    mimeType: text("mime_type").default("image/webp").notNull(),
    size: integer("size").default(0).notNull(),
    data: bytea("data").notNull(),
    uploadedBy: varchar("uploaded_by"),
    uploadedByName: text("uploaded_by_name"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    siteDateIdx: index("daily_update_photos_site_date_idx").on(t.siteId, t.date),
    siteDateCatIdx: index("daily_update_photos_site_date_cat_idx").on(
      t.siteId,
      t.date,
      t.category,
    ),
    issueIdx: index("daily_update_photos_issue_id_idx").on(t.issueId),
  }),
);

export const contractorData = pgTable("contractor_data", {
  id: serial("id").primaryKey(),
  data: jsonb("data").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  siteId: integer("site_id")
    .notNull()
    .unique()
    .references(() => constructionSites.id, { onDelete: "cascade" }),
});

export const agreementData = pgTable(
  "agreement_data",
  {
    id: serial("id").primaryKey(),
    data: jsonb("data").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    siteId: integer("site_id")
      .notNull()
      .references(() => constructionSites.id, { onDelete: "cascade" }),
  },
  (t) => ({
    siteCreatedIdx: index("agreement_data_site_created_idx").on(t.siteId, t.createdAt),
  }),
);

// --- Relations (optional, helpful for typed joins) ---

export const constructionSitesRelations = relations(constructionSites, ({ one, many }) => ({
  updatedByUser: one(users, {
    fields: [constructionSites.updated_by],
    references: [users.id],
  }),
  product: one(productsInventory, {
    fields: [constructionSites.productId],
    references: [productsInventory.id],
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
  dailyUpdatePhotos: many(dailyUpdatePhotos),
}));

export const plotSizesRelations = relations(plotSizes, ({ many }) => ({
  stages: many(stages),
}));

export const stagesRelations = relations(stages, ({ one, many }) => ({
  plotSize: one(plotSizes, {
    fields: [stages.plotSizeId],
    references: [plotSizes.id],
  }),
  items: many(stageItems),
}));

export const stageItemsRelations = relations(stageItems, ({ one }) => ({
  stage: one(stages, {
    fields: [stageItems.stageId],
    references: [stages.id],
  }),
  product: one(productsInventory, {
    fields: [stageItems.productId],
    references: [productsInventory.id],
  }),
}));

export const siteSupervisorsRelations = relations(siteSupervisors, ({ one }) => ({
  site: one(constructionSites, {
    fields: [siteSupervisors.siteId],
    references: [constructionSites.id],
  }),
  user: one(users, {
    fields: [siteSupervisors.userId],
    references: [users.id],
  }),
}));

export const sitePurchasersRelations = relations(sitePurchasers, ({ one }) => ({
  site: one(constructionSites, {
    fields: [sitePurchasers.siteId],
    references: [constructionSites.id],
  }),
  user: one(users, {
    fields: [sitePurchasers.userId],
    references: [users.id],
  }),
}));

export const siteSeniorEngineersRelations = relations(siteSeniorEngineers, ({ one }) => ({
  site: one(constructionSites, {
    fields: [siteSeniorEngineers.siteId],
    references: [constructionSites.id],
  }),
  user: one(users, {
    fields: [siteSeniorEngineers.userId],
    references: [users.id],
  }),
}));

export const materialRequestsRelations = relations(materialRequests, ({ one, many }) => ({
  site: one(constructionSites, {
    fields: [materialRequests.siteId],
    references: [constructionSites.id],
  }),
  product: one(productsInventory, {
    fields: [materialRequests.productId],
    references: [productsInventory.id],
  }),
  stages: many(requestStages),
  fulfillments: many(materialRequestFulfillments),
}));

export const materialRequestFulfillmentsRelations = relations(
  materialRequestFulfillments,
  ({ one }) => ({
    request: one(materialRequests, {
      fields: [materialRequestFulfillments.materialRequestId],
      references: [materialRequests.id],
    }),
    transaction: one(transactions, {
      fields: [materialRequestFulfillments.transactionId],
      references: [transactions.id],
    }),
    saleTransaction: one(transactions, {
      fields: [materialRequestFulfillments.saleTransactionId],
      references: [transactions.id],
    }),
    createdByUser: one(users, {
      fields: [materialRequestFulfillments.createdBy],
      references: [users.id],
    }),
  }),
);

export const requestStagesRelations = relations(requestStages, ({ one }) => ({
  request: one(materialRequests, {
    fields: [requestStages.requestId],
    references: [materialRequests.id],
  }),
  user: one(users, {
    fields: [requestStages.userId],
    references: [users.id],
  }),
  stageImage: one(requestImages, {
    fields: [requestStages.stageImageId],
    references: [requestImages.id],
  }),
}));

