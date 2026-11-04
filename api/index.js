var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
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
  batchInventory: () => batchInventory,
  batchInventoryRelations: () => batchInventoryRelations,
  batchLocationEnum: () => batchLocationEnum,
  batchSaleJunction: () => batchSaleJunction,
  batchSaleJunctionRelations: () => batchSaleJunctionRelations,
  batchStatusEnum: () => batchStatusEnum,
  companies: () => companies,
  constructionCategoryEnum: () => constructionCategoryEnum,
  createPurchaserWithUserSchema: () => createPurchaserWithUserSchema,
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
  modeOfPaymentEnum: () => modeOfPaymentEnum,
  payableStatusEnum: () => payableStatusEnum,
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
import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, timestamp, pgEnum, integer, real, boolean, index, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";
var accountStatusEnum, accountTypeEnum, accountPayableStatusEnum, accountReceivableStatusEnum, purchaserStatusEnum, agencyStatusEnum, invoiceStatusEnum, constructionCategoryEnum, transactionTypeEnum, modeOfPaymentEnum, payableStatusEnum, receivableStatusEnum, userRoleEnum, userStatusEnum, stockDestinationEnum, batchLocationEnum, accounts, insertAccountSchema, users, refreshTokens, companies, insertUserSchema, insertCompanySchema, agencies, insertAgencySchema, productsInventory, insertProductSchema, accountPayables, accountPayableProductionJunction, insertAccountPayableSchema, insertAccountPayableProductionJunctionSchema, accountPayablesRelations, accountPayableProductionJunctionRelations, accountReceivables, accountReceivableCompanyBalances, accountPayableDestinationBalances, purchasers, purchasersProductJunction, invoices, invoiceProductJunction, purchaserAccountPayableJunction, transactions, batchStatusEnum, batchInventory, batchSaleJunction, transactionProductJunction, transactionProductSaleJunction, arCompanyBalanceEntrySchema, insertAccountReceivableSchema, insertPurchaserSchema, createPurchaserWithUserSchema, insertPurchasersProductJunctionSchema, insertInvoiceSchema, insertInvoiceProductJunctionSchema, insertPurchaserAccountPayableJunctionSchema, insertTransactionSchemaBase, insertTransactionSchema, insertTransactionSchemaPartial, insertBatchInventorySchema, insertBatchSaleJunctionSchema, insertTransactionProductJunctionSchema, insertTransactionProductSaleJunctionSchema, agenciesRelations, accountReceivablesRelations, accountReceivableCompanyBalancesRelations, accountPayableDestinationBalancesRelations, purchasersRelations, purchasersProductJunctionRelations, invoicesRelations, invoiceProductJunctionRelations, purchaserAccountPayableJunctionRelations, transactionsRelations, accountsRelations, productsInventoryRelationsExtended, batchInventoryRelations, batchSaleJunctionRelations, transactionProductJunctionRelations;
var init_schema = __esm({
  "src/shared/schema.ts"() {
    "use strict";
    accountStatusEnum = pgEnum("account_status", ["active", "inactive"]);
    accountTypeEnum = pgEnum("account_type", ["petty", "bank", "cash"]);
    accountPayableStatusEnum = pgEnum("account_payable_status", ["active", "inactive"]);
    accountReceivableStatusEnum = pgEnum("account_receivable_status", ["active", "inactive"]);
    purchaserStatusEnum = pgEnum("purchaser_status", ["active", "inactive"]);
    agencyStatusEnum = pgEnum("agency_status", ["active", "inactive"]);
    invoiceStatusEnum = pgEnum("invoice_status", ["pending", "paid", "cancelled"]);
    constructionCategoryEnum = pgEnum("construction_category", ["grey", "finishing", "both"]);
    transactionTypeEnum = pgEnum("transaction_type", [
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
    modeOfPaymentEnum = pgEnum("mode_of_payment", ["check", "cash", "bank_transfer", "pay_order"]);
    payableStatusEnum = pgEnum("payable_status", ["pending", "partial_pending", "paid"]);
    receivableStatusEnum = pgEnum("receivable_status", ["pending", "partial_pending", "paid"]);
    userRoleEnum = pgEnum("user_role", ["admin", "seller", "purchaser", "accountant"]);
    userStatusEnum = pgEnum("user_status", ["active", "inactive"]);
    stockDestinationEnum = pgEnum("stock_destination", ["warehouse", "client"]);
    batchLocationEnum = pgEnum("batch_location", ["warehouse", "at_client"]);
    accounts = pgTable("accounts", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      name: varchar("name", { length: 100 }).notNull(),
      account_number: varchar("account_number", { length: 50 }).notNull().unique(),
      handler: varchar("handler", { length: 100 }),
      account_type: accountTypeEnum("account_type").notNull(),
      balance: real("balance").default(0).notNull(),
      status: accountStatusEnum("status").default("active").notNull(),
      city: varchar("city", { length: 100 }),
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    });
    insertAccountSchema = createInsertSchema(accounts).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      name: z.string().min(1, "Account name is required").max(100, "Name must be 100 characters or less"),
      account_number: z.string().min(1, "Account number is required").max(50, "Account number must be 50 characters or less"),
      handler: z.string().max(100, "Handler must be 100 characters or less").optional(),
      account_type: z.enum(["petty", "bank", "cash"], { required_error: "Account type is required" }),
      balance: z.number({ required_error: "Initial balance is required" }).min(0, "Balance must be non-negative"),
      status: z.enum(["active", "inactive"]).default("active"),
      city: z.string().min(1, "City is required").max(100, "City must be 100 characters or less")
    });
    users = pgTable("users", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      name: varchar("name", { length: 150 }).notNull(),
      email: varchar("email", { length: 255 }).notNull().unique(),
      phone: varchar("phone", { length: 30 }),
      password: text("password").notNull(),
      role: userRoleEnum("role").default("accountant").notNull(),
      status: userStatusEnum("status").default("active").notNull(),
      /** Optional 1:1 link when role=purchaser (FK enforced in DB) */
      purchaser_id: varchar("purchaser_id").unique(),
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    });
    refreshTokens = pgTable("refresh_tokens", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      user_id: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
      token: text("token").notNull().unique(),
      expires_at: timestamp("expires_at").notNull(),
      created_at: timestamp("created_at").defaultNow().notNull()
    });
    companies = pgTable("companies", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      company_name: varchar("company_name", { length: 200 }).notNull(),
      company_address: text("company_address"),
      city: varchar("city", { length: 100 }),
      tax_number: varchar("tax_number", { length: 50 }),
      /** Optional folder key under /images/{letterhead_key}/ for print letterheads */
      letterhead_key: varchar("letterhead_key", { length: 100 }),
      /** Optional link: many companies may share one purchaser; each company has at most one */
      purchaser_id: varchar("purchaser_id"),
      /** Optional link: many companies may share one accountant; each company has at most one */
      accountant_id: varchar("accountant_id"),
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    });
    insertUserSchema = createInsertSchema(users).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      name: z.string().min(1, "Name is required").max(150, "Name must be 150 characters or less"),
      email: z.string().email("Invalid email format").min(1, "Email is required").max(255, "Email must be 255 characters or less"),
      phone: z.string().max(30, "Phone number must be 30 characters or less").optional().or(z.literal("")),
      password: z.string().min(8, "Password must be at least 8 characters"),
      role: z.enum(["admin", "seller", "purchaser", "accountant"]).default("accountant"),
      status: z.enum(["active", "inactive"]).default("active"),
      purchaser_id: z.string().uuid("Invalid purchaser").optional().nullable().or(z.literal(""))
    });
    insertCompanySchema = createInsertSchema(companies).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      company_name: z.string().min(1, "Company name is required").max(200),
      company_address: z.string().optional().nullable().or(z.literal("")),
      city: z.string().max(100).optional().nullable().or(z.literal("")),
      tax_number: z.string().max(50).optional().nullable().or(z.literal("")),
      letterhead_key: z.string().max(100).optional().nullable().or(z.literal("")),
      purchaser_id: z.string().uuid("Invalid purchaser").optional().nullable().or(z.literal("")),
      accountant_id: z.string().uuid("Invalid accountant").optional().nullable().or(z.literal(""))
    });
    agencies = pgTable("agencies", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      agency_name: varchar("agency_name", { length: 200 }).notNull(),
      address: text("address"),
      city: varchar("city", { length: 100 }),
      phone: varchar("phone", { length: 30 }),
      status: agencyStatusEnum("status").default("active").notNull(),
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    });
    insertAgencySchema = createInsertSchema(agencies).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      agency_name: z.string().min(1, "Agency name is required").max(200),
      address: z.string().optional().nullable().or(z.literal("")),
      city: z.string().max(100).optional().nullable().or(z.literal("")),
      phone: z.string().max(30).optional().nullable().or(z.literal("")),
      status: z.enum(["active", "inactive"]).default("active")
    });
    productsInventory = pgTable("products_inventory", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      name: varchar("name", { length: 150 }).notNull(),
      brand: varchar("brand", { length: 100 }),
      unit: varchar("unit", { length: 50 }),
      quantity: real("quantity").default(0).notNull(),
      current_price: real("current_price").default(0).notNull(),
      product_category: varchar("product_category", { length: 100 }),
      construction_category: constructionCategoryEnum("construction_category"),
      company_id: varchar("company_id").references(() => companies.id),
      company_name: varchar("company_name", { length: 200 }),
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    });
    insertProductSchema = createInsertSchema(productsInventory).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      name: z.string().min(1, "Product name is required").max(150, "Name must be 150 characters or less"),
      brand: z.string().max(100, "Brand must be 100 characters or less").optional(),
      unit: z.string().max(50, "Unit must be 50 characters or less").optional(),
      quantity: z.number().min(0, "Quantity must be non-negative").default(0),
      current_price: z.number().min(0, "Price must be non-negative").optional(),
      product_category: z.string().max(100, "Product category must be 100 characters or less").optional(),
      construction_category: z.enum(["grey", "finishing", "both"]).optional(),
      company_id: z.string().optional(),
      company_name: z.string().max(200, "Company name must be 200 characters or less").optional()
    });
    accountPayables = pgTable("account_payables", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      ap_id: varchar("ap_id", { length: 20 }).notNull().unique(),
      name: varchar("name", { length: 150 }).notNull(),
      number: varchar("number", { length: 30 }),
      email: varchar("email", { length: 255 }),
      address: text("address"),
      city: varchar("city", { length: 100 }),
      status: accountPayableStatusEnum("status").default("active").notNull(),
      balance: decimal("balance", { precision: 15, scale: 2 }).default("0.00").notNull(),
      initial_balance: decimal("initial_balance", { precision: 15, scale: 2 }),
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    });
    accountPayableProductionJunction = pgTable("account_payable_production_junction", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      account_payable_id: varchar("account_payable_id").notNull().references(() => accountPayables.id),
      product_id: varchar("product_id").notNull().references(() => productsInventory.id),
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    });
    insertAccountPayableSchema = createInsertSchema(accountPayables).omit({
      id: true,
      ap_id: true,
      balance: true,
      initial_balance: true,
      created_at: true,
      updated_at: true
    }).extend({
      name: z.string().min(1, "Account Payable name is required").max(150, "Name must be 150 characters or less"),
      number: z.string().max(30, "Contact number must be 30 characters or less").optional(),
      email: z.string().email("Invalid email").max(255).optional().or(z.literal("")),
      address: z.string().optional(),
      city: z.string().max(100, "City must be 100 characters or less").optional(),
      status: z.enum(["active", "inactive"]).default("active"),
      initial_balance: z.union([z.string(), z.number()]).optional().transform((val) => {
        if (val === void 0 || val === null || val === "") return void 0;
        return typeof val === "string" ? val : val.toString();
      })
    });
    insertAccountPayableProductionJunctionSchema = createInsertSchema(accountPayableProductionJunction).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      account_payable_id: z.string().min(1, "Account Payable ID is required"),
      product_id: z.string().min(1, "Product ID is required")
    });
    accountPayablesRelations = relations(accountPayables, ({ many }) => ({
      accountPayableProductionJunction: many(accountPayableProductionJunction),
      purchaserAccountPayableJunction: many(purchaserAccountPayableJunction),
      transactions: many(transactions)
      // payables table removed - use transactions table instead
      // destinationBalances linked in accountPayableDestinationBalancesRelations below
    }));
    accountPayableProductionJunctionRelations = relations(accountPayableProductionJunction, ({ one }) => ({
      accountPayable: one(accountPayables, {
        fields: [accountPayableProductionJunction.account_payable_id],
        references: [accountPayables.id]
      }),
      product: one(productsInventory, {
        fields: [accountPayableProductionJunction.product_id],
        references: [productsInventory.id]
      })
    }));
    accountReceivables = pgTable("account_receivables", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      ar_id: varchar("ar_id", { length: 20 }).notNull().unique(),
      name: varchar("name", { length: 150 }).notNull(),
      number: varchar("number", { length: 30 }),
      cnic: varchar("cnic", { length: 25 }),
      city: varchar("city", { length: 100 }),
      address: text("address"),
      status: accountReceivableStatusEnum("status").default("active").notNull(),
      balance: decimal("balance", { precision: 15, scale: 2 }).default("0.00").notNull(),
      initial_balance: decimal("initial_balance", { precision: 15, scale: 2 }),
      construction_category: constructionCategoryEnum("construction_category"),
      agency_id: varchar("agency_id").references(() => agencies.id),
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    });
    accountReceivableCompanyBalances = pgTable(
      "account_receivable_company_balances",
      {
        id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
        account_receivable_id: varchar("account_receivable_id").notNull().references(() => accountReceivables.id, { onDelete: "cascade" }),
        company_id: varchar("company_id").notNull().references(() => companies.id),
        initial_balance: decimal("initial_balance", { precision: 15, scale: 2 }).default("0.00").notNull(),
        balance: decimal("balance", { precision: 15, scale: 2 }).default("0.00").notNull(),
        created_at: timestamp("created_at").defaultNow().notNull(),
        updated_at: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => ({
        arCompanyUnique: uniqueIndex("ar_company_balances_ar_company_uidx").on(
          table.account_receivable_id,
          table.company_id
        ),
        arIdIdx: index("ar_company_balances_ar_id_idx").on(table.account_receivable_id),
        companyIdIdx: index("ar_company_balances_company_id_idx").on(table.company_id)
      })
    );
    accountPayableDestinationBalances = pgTable(
      "account_payable_destination_balances",
      {
        id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
        account_payable_id: varchar("account_payable_id").notNull().references(() => accountPayables.id, { onDelete: "cascade" }),
        destination: varchar("destination", { length: 20 }).notNull(),
        account_receivable_id: varchar("account_receivable_id").references(
          () => accountReceivables.id,
          { onDelete: "cascade" }
        ),
        initial_balance: decimal("initial_balance", { precision: 15, scale: 2 }).default("0.00").notNull(),
        balance: decimal("balance", { precision: 15, scale: 2 }).default("0.00").notNull(),
        created_at: timestamp("created_at").defaultNow().notNull(),
        updated_at: timestamp("updated_at").defaultNow().notNull()
      },
      (table) => ({
        apIdIdx: index("ap_dest_balances_ap_id_idx").on(table.account_payable_id),
        arIdIdx: index("ap_dest_balances_ar_id_idx").on(table.account_receivable_id)
      })
    );
    purchasers = pgTable("purchasers", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      name: varchar("name", { length: 150 }).notNull(),
      number: varchar("number", { length: 30 }),
      cnic: varchar("cnic", { length: 25 }),
      city: varchar("city", { length: 100 }),
      status: purchaserStatusEnum("status").default("active").notNull(),
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    });
    purchasersProductJunction = pgTable("purchasers_product_junction", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      purchaser_id: varchar("purchaser_id").notNull().references(() => purchasers.id),
      product_id: varchar("product_id").notNull().references(() => productsInventory.id),
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    });
    invoices = pgTable("invoices", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      account_receivable_id: varchar("account_receivable_id").notNull().references(() => accountReceivables.id),
      invoice_number: varchar("invoice_number", { length: 50 }).notNull().unique(),
      total_amount: decimal("total_amount", { precision: 12, scale: 2 }).default("0.00").notNull(),
      status: invoiceStatusEnum("status").default("pending").notNull(),
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    });
    invoiceProductJunction = pgTable("invoice_product_junction", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      invoice_id: varchar("invoice_id").notNull().references(() => invoices.id),
      product_id: varchar("product_id").notNull().references(() => productsInventory.id),
      units_of_product: integer("units_of_product").notNull(),
      amount_of_product: decimal("amount_of_product", { precision: 12, scale: 2 }).default("0.00").notNull(),
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    });
    purchaserAccountPayableJunction = pgTable("purchaser_account_payable_junction", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      purchaser_id: varchar("purchaser_id").notNull().references(() => purchasers.id),
      account_payable_id: varchar("account_payable_id").notNull().references(() => accountPayables.id),
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    });
    transactions = pgTable("transactions", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      /** Human-readable UID: txn-26oct2026-000000 (date rolls daily; seq per day). Filled by DB trigger. */
      txn_uid: varchar("txn_uid", { length: 32 }).notNull(),
      type: transactionTypeEnum("type").notNull(),
      source_account_id: varchar("source_account_id").references(() => accounts.id),
      destination_account_id: varchar("destination_account_id").references(() => accounts.id),
      total_amount: decimal("total_amount", { precision: 15, scale: 2 }),
      opening_balance: decimal("opening_balance", { precision: 15, scale: 2 }),
      closing_balance: decimal("closing_balance", { precision: 15, scale: 2 }),
      description: text("description"),
      mode_of_payment: modeOfPaymentEnum("mode_of_payment"),
      paid_amount: decimal("paid_amount", { precision: 15, scale: 2 }),
      remaining_payment: decimal("remaining_payment", { precision: 15, scale: 2 }),
      date: timestamp("date"),
      // Logistics / freight tracking
      freight_amount: decimal("freight_amount", { precision: 15, scale: 2 }).default("0.00").notNull(),
      // When true, freight is considered fully paid and should NOT be added to AP/AR outstanding.
      freight_paid: boolean("freight_paid").default(false).notNull(),
      /**
       * Freight slice still unpaid on this bill (payment/receipt allocation).
       * Separate from freight_amount so TB can still count vendor freight via freight_paid=false.
       */
      freight_remaining: decimal("freight_remaining", { precision: 15, scale: 2 }).default("0.00").notNull(),
      /** Cash/bank account that paid freight when freight_paid is true */
      freight_source_account_id: varchar("freight_source_account_id").references(() => accounts.id),
      purchase_invoice_number: varchar("purchase_invoice_number", { length: 50 }),
      sale_invoice_number: varchar("sale_invoice_number", { length: 50 }),
      payment_invoice_number: varchar("payment_invoice_number", { length: 50 }),
      receipt_invoice_number: varchar("receipt_invoice_number", { length: 50 }),
      account_payable_id: varchar("account_payable_id").references(() => accountPayables.id),
      account_receivable_id: varchar("account_receivable_id").references(() => accountReceivables.id),
      purchaser_id: varchar("purchaser_id").references(() => purchasers.id),
      /** Company scope for purchases (purchaser may cover many companies) */
      company_id: varchar("company_id").references(() => companies.id),
      // Stock destination for purchase logistics: warehouse preserve vs dispatch to client
      stock_destination: stockDestinationEnum("stock_destination").notNull().default("warehouse"),
      profit_loss: decimal("profit_loss", { precision: 15, scale: 2 }),
      user_id: varchar("user_id").references(() => users.id),
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    }, (table) => ({
      txnUidUnique: uniqueIndex("transactions_txn_uid_unique").on(table.txn_uid),
      userIdIdx: index("transactions_user_id_idx").on(table.user_id),
      companyIdIdx: index("transactions_company_id_idx").on(table.company_id)
    }));
    batchStatusEnum = pgEnum("batch_status", ["active", "exhausted", "expired"]);
    batchInventory = pgTable("batch_inventory", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      product_id: varchar("product_id").notNull().references(() => productsInventory.id, { onDelete: "cascade" }),
      batch_number: varchar("batch_number", { length: 100 }).notNull(),
      original_quantity: decimal("original_quantity", { precision: 15, scale: 2 }).notNull().default("0.00"),
      available_quantity: decimal("available_quantity", { precision: 15, scale: 2 }).notNull().default("0.00"),
      purchase_price_per_unit: decimal("purchase_price_per_unit", { precision: 15, scale: 2 }).notNull(),
      purchase_total_price: decimal("purchase_total_price", { precision: 15, scale: 2 }).notNull(),
      /** Line discount per unit (original = purchase_price_per_unit + discount_per_unit). */
      discount_per_unit: decimal("discount_per_unit", { precision: 15, scale: 2 }).default("0.00").notNull(),
      /** Purchase freight allocated to this batch, per unit. */
      freight_per_unit: decimal("freight_per_unit", { precision: 15, scale: 4 }).default("0.00").notNull(),
      /** Purchase freight allocated to this batch (total). */
      freight_amount: decimal("freight_amount", { precision: 15, scale: 2 }).default("0.00").notNull(),
      transaction_id: varchar("transaction_id").notNull().references(() => transactions.id),
      purchaser_id: varchar("purchaser_id").references(() => purchasers.id),
      purchase_date: timestamp("purchase_date").notNull(),
      status: batchStatusEnum("status").notNull().default("active"),
      location: batchLocationEnum("location").notNull().default("warehouse"),
      location_account_receivable_id: varchar("location_account_receivable_id").references(() => accountReceivables.id),
      unit: varchar("unit", { length: 50 }),
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    });
    batchSaleJunction = pgTable("batch_sale_junction", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      transaction_product_junction_id: varchar("transaction_product_junction_id").notNull().references(() => transactionProductJunction.id, { onDelete: "cascade" }),
      batch_id: varchar("batch_id").notNull().references(() => batchInventory.id, { onDelete: "cascade" }),
      quantity_sold: decimal("quantity_sold", { precision: 15, scale: 2 }).notNull(),
      purchase_price_used: decimal("purchase_price_used", { precision: 15, scale: 2 }).notNull(),
      sale_price_per_unit: decimal("sale_price_per_unit", { precision: 15, scale: 2 }).notNull(),
      total_sale_amount: decimal("total_sale_amount", { precision: 15, scale: 2 }).notNull(),
      cogs_amount: decimal("cogs_amount", { precision: 15, scale: 2 }).notNull(),
      profit_amount: decimal("profit_amount", { precision: 15, scale: 2 }).notNull(),
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    });
    transactionProductJunction = pgTable("transaction_product_junction", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      transaction_id: varchar("transaction_id").notNull().references(() => transactions.id),
      product_id: varchar("product_id").notNull().references(() => productsInventory.id),
      quantity: decimal("quantity", { precision: 15, scale: 2 }).notNull(),
      quantity_before: decimal("quantity_before", { precision: 15, scale: 2 }),
      quantity_after: decimal("quantity_after", { precision: 15, scale: 2 }),
      unit: varchar("unit", { length: 50 }),
      per_unit_rate: decimal("per_unit_rate", { precision: 15, scale: 2 }),
      unit_price: decimal("unit_price", { precision: 15, scale: 2 }),
      total_amount: decimal("total_amount", { precision: 15, scale: 2 }),
      batch_id: varchar("batch_id").references(() => batchInventory.id),
      notes: text("notes"),
      type: varchar("type", { length: 50 }),
      discount: decimal("discount", { precision: 15, scale: 2 }),
      discount_per_unit: decimal("discount_per_unit", { precision: 15, scale: 2 }),
      company_id: varchar("company_id").references(() => companies.id),
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    });
    transactionProductSaleJunction = pgTable("transaction_product_sale_junction", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      transaction_id: varchar("transaction_id").notNull().references(() => transactions.id),
      product_id: varchar("product_id").notNull().references(() => productsInventory.id),
      batch_id: varchar("batch_id").notNull().references(() => batchInventory.id),
      quantity: decimal("quantity", { precision: 15, scale: 2 }).notNull(),
      q_before: decimal("q_before", { precision: 15, scale: 2 }).notNull(),
      q_after: decimal("q_after", { precision: 15, scale: 2 }).notNull(),
      purchase_price: decimal("purchase_price", { precision: 15, scale: 2 }).notNull(),
      sale_price: decimal("sale_price", { precision: 15, scale: 2 }).notNull(),
      profit_loss: decimal("profit_loss", { precision: 15, scale: 2 }).notNull(),
      // Can be negative for losses
      type: varchar("type", { length: 50 }),
      transaction_product_id: varchar("transaction_product_id").notNull().references(() => transactionProductJunction.id),
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    });
    arCompanyBalanceEntrySchema = z.object({
      company_id: z.string().min(1, "Company is required"),
      initial_balance: z.union([z.string(), z.number()]).transform((val) => {
        if (val === void 0 || val === null || val === "") return "0.00";
        return typeof val === "string" ? val : val.toString();
      })
    });
    insertAccountReceivableSchema = createInsertSchema(accountReceivables).omit({
      id: true,
      ar_id: true,
      balance: true,
      initial_balance: true,
      cnic: true,
      created_at: true,
      updated_at: true
    }).extend({
      name: z.string().min(1, "Account Receivable name is required").max(150, "Name must be 150 characters or less"),
      number: z.string().max(30, "Contact number must be 30 characters or less").optional(),
      city: z.string().max(100, "City must be 100 characters or less").optional(),
      address: z.string().optional(),
      status: z.enum(["active", "inactive"]).default("active"),
      construction_category: z.enum(["grey", "finishing", "both"]).optional(),
      /** Derived server-side from company_balances on create; kept for edit / legacy payloads */
      initial_balance: z.union([z.string(), z.number()]).optional().transform((val) => {
        if (val === void 0 || val === null || val === "") return void 0;
        return typeof val === "string" ? val : val.toString();
      }),
      agency_id: z.string().uuid("Invalid agency").optional().nullable().or(z.literal("")),
      company_balances: z.array(arCompanyBalanceEntrySchema).optional()
    });
    insertPurchaserSchema = createInsertSchema(purchasers).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      name: z.string().min(1, "Purchaser name is required").max(150, "Name must be 150 characters or less"),
      number: z.string().max(30, "Contact number must be 30 characters or less").optional(),
      cnic: z.string().max(25, "CNIC must be 25 characters or less").optional(),
      city: z.string().max(100, "City must be 100 characters or less").optional(),
      status: z.enum(["active", "inactive"]).default("active")
    });
    createPurchaserWithUserSchema = insertPurchaserSchema.extend({
      email: z.string().email("Invalid email format").max(255, "Email must be 255 characters or less").optional().or(z.literal(""))
    });
    insertPurchasersProductJunctionSchema = createInsertSchema(purchasersProductJunction).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      purchaser_id: z.string().min(1, "Purchaser ID is required"),
      product_id: z.string().min(1, "Product ID is required")
    });
    insertInvoiceSchema = createInsertSchema(invoices).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      account_receivable_id: z.string().min(1, "Account Receivable ID is required"),
      invoice_number: z.string().min(1, "Invoice number is required").max(50, "Invoice number must be 50 characters or less"),
      total_amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format").optional(),
      status: z.enum(["pending", "paid", "cancelled"]).default("pending")
    });
    insertInvoiceProductJunctionSchema = createInsertSchema(invoiceProductJunction).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      invoice_id: z.string().min(1, "Invoice ID is required"),
      product_id: z.string().min(1, "Product ID is required"),
      units_of_product: z.number().int().min(1, "Units must be at least 1"),
      amount_of_product: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format").optional()
    });
    insertPurchaserAccountPayableJunctionSchema = createInsertSchema(purchaserAccountPayableJunction).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      purchaser_id: z.string().min(1, "Purchaser ID is required"),
      account_payable_id: z.string().min(1, "Account Payable ID is required")
    });
    insertTransactionSchemaBase = createInsertSchema(transactions).omit({
      id: true,
      txn_uid: true,
      created_at: true,
      updated_at: true
    }).extend({
      type: z.enum([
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
      source_account_id: z.string().nullable().optional(),
      destination_account_id: z.string().nullable().optional(),
      total_amount: z.string().optional(),
      freight_amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid freight amount format").optional(),
      freight_paid: z.boolean().optional(),
      freight_remaining: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid freight remaining format").optional(),
      freight_source_account_id: z.string().nullable().optional(),
      opening_balance: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid opening balance format").optional(),
      closing_balance: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid closing balance format").optional(),
      description: z.string().optional(),
      mode_of_payment: z.enum(["check", "cash", "bank_transfer", "pay_order"]).optional(),
      paid_amount: z.string().refine((val) => {
        if (!val || val.trim() === "") return true;
        return /^-?\d+(\.\d{1,2})?$/.test(val);
      }, "Invalid paid amount format").optional(),
      remaining_payment: z.string().regex(/^-?\d+(\.\d{1,2})?$/, "Invalid remaining payment format").optional(),
      // Allow negative values for overpayments
      date: z.string().refine((val) => {
        if (!val) return true;
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        const datetimeRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?$/;
        return dateRegex.test(val) || datetimeRegex.test(val) || !isNaN(Date.parse(val));
      }, "Invalid date format. Use YYYY-MM-DD or ISO datetime format").optional(),
      purchase_invoice_number: z.string().max(50, "Purchase invoice number must be 50 characters or less").optional(),
      sale_invoice_number: z.string().max(50, "Sale invoice number must be 50 characters or less").optional(),
      payment_invoice_number: z.string().max(50, "Payment invoice number must be 50 characters or less").optional(),
      receipt_invoice_number: z.string().max(50, "Receipt invoice number must be 50 characters or less").optional(),
      account_payable_id: z.string().nullable().optional(),
      account_receivable_id: z.string().nullable().optional(),
      purchaser_id: z.string().nullable().optional(),
      company_id: z.string().nullable().optional(),
      stock_destination: z.enum(["warehouse", "client"]).optional(),
      profit_loss: z.string().regex(/^-?\d+(\.\d{1,2})?$/, "Invalid profit/loss format").optional(),
      user_id: z.string().nullable().optional()
    });
    insertTransactionSchema = insertTransactionSchemaBase.superRefine((data, ctx) => {
      const destination = data.stock_destination || "warehouse";
      if (destination === "client" && !data.account_receivable_id) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Account receivable is required when stock destination is client",
          path: ["account_receivable_id"]
        });
      }
      if (data.total_amount && data.total_amount.trim() !== "") {
        if (data.type === "pay_able_client" || data.type === "receive_able_vendor") {
          if (!/^-?\d+(\.\d{1,2})?$/.test(data.total_amount)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "Invalid total amount format",
              path: ["total_amount"]
            });
          }
        } else {
          if (!/^\d+(\.\d{1,2})?$/.test(data.total_amount)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: "Invalid total amount format",
              path: ["total_amount"]
            });
          }
        }
      }
    });
    insertTransactionSchemaPartial = insertTransactionSchemaBase.partial();
    insertBatchInventorySchema = createInsertSchema(batchInventory).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      product_id: z.string().min(1, "Product ID is required"),
      batch_number: z.string().min(1, "Batch number is required").max(100, "Batch number must be 100 characters or less"),
      original_quantity: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid original quantity format").optional(),
      available_quantity: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid available quantity format").optional(),
      purchase_price_per_unit: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid purchase price format"),
      purchase_total_price: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid total price format"),
      discount_per_unit: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid discount per unit format").optional(),
      freight_per_unit: z.string().regex(/^\d+(\.\d{1,4})?$/, "Invalid freight per unit format").optional(),
      freight_amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid freight amount format").optional(),
      transaction_id: z.string().min(1, "Transaction ID is required"),
      purchaser_id: z.string().optional().nullable(),
      status: z.enum(["active", "exhausted", "expired"]).optional(),
      location: z.enum(["warehouse", "at_client"]).optional(),
      location_account_receivable_id: z.string().optional().nullable(),
      unit: z.string().max(50, "Unit must be 50 characters or less").optional(),
      purchase_date: z.string().refine((val) => {
        if (!val) return true;
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        const datetimeRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z?$/;
        return dateRegex.test(val) || datetimeRegex.test(val) || !isNaN(Date.parse(val));
      }, "Invalid date format").optional()
    });
    insertBatchSaleJunctionSchema = createInsertSchema(batchSaleJunction).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      transaction_product_junction_id: z.string().min(1, "Transaction Product Junction ID is required"),
      batch_id: z.string().min(1, "Batch ID is required"),
      quantity_sold: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid quantity sold format"),
      purchase_price_used: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid purchase price format"),
      sale_price_per_unit: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid sale price format"),
      total_sale_amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid total sale amount format"),
      cogs_amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid COGS amount format"),
      profit_amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid profit amount format")
    });
    insertTransactionProductJunctionSchema = createInsertSchema(transactionProductJunction).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      transaction_id: z.string().min(1, "Transaction ID is required"),
      product_id: z.string().min(1, "Product ID is required"),
      quantity: z.string().regex(/^-?\d+(\.\d{1,2})?$/, "Invalid quantity format"),
      quantity_before: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid quantity before format").optional(),
      quantity_after: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid quantity after format").optional(),
      unit: z.string().max(50, "Unit must be 50 characters or less").optional(),
      per_unit_rate: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid per unit rate format").optional(),
      unit_price: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid unit price format").optional(),
      total_amount: z.string().regex(/^-?\d+(\.\d{1,2})?$/, "Invalid total amount format").optional(),
      batch_id: z.string().optional(),
      notes: z.string().optional(),
      type: z.string().max(50, "Type must be 50 characters or less").optional(),
      discount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid discount format").optional(),
      discount_per_unit: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid discount per unit format").optional(),
      company_id: z.string().optional().nullable()
    });
    insertTransactionProductSaleJunctionSchema = createInsertSchema(transactionProductSaleJunction).omit({
      id: true,
      created_at: true,
      updated_at: true
    }).extend({
      transaction_id: z.string().min(1, "Transaction ID is required"),
      product_id: z.string().min(1, "Product ID is required"),
      batch_id: z.string().min(1, "Batch ID is required"),
      quantity: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid quantity format"),
      q_before: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid quantity before format"),
      q_after: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid quantity after format"),
      purchase_price: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid purchase price format"),
      sale_price: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid sale price format"),
      profit_loss: z.string().regex(/^-?\d+(\.\d{1,2})?$/, "Invalid profit/loss format"),
      // Can be negative
      type: z.string().max(50, "Type must be 50 characters or less").optional(),
      transaction_product_id: z.string().min(1, "Transaction Product ID is required")
    });
    agenciesRelations = relations(agencies, ({ many }) => ({
      accountReceivables: many(accountReceivables)
    }));
    accountReceivablesRelations = relations(accountReceivables, ({ one, many }) => ({
      agency: one(agencies, {
        fields: [accountReceivables.agency_id],
        references: [agencies.id]
      }),
      invoices: many(invoices),
      transactions: many(transactions),
      companyBalances: many(accountReceivableCompanyBalances)
    }));
    accountReceivableCompanyBalancesRelations = relations(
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
    accountPayableDestinationBalancesRelations = relations(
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
    purchasersRelations = relations(purchasers, ({ many }) => ({
      purchasersProductJunction: many(purchasersProductJunction),
      purchaserAccountPayableJunction: many(purchaserAccountPayableJunction),
      transactions: many(transactions)
    }));
    purchasersProductJunctionRelations = relations(purchasersProductJunction, ({ one }) => ({
      purchaser: one(purchasers, {
        fields: [purchasersProductJunction.purchaser_id],
        references: [purchasers.id]
      }),
      product: one(productsInventory, {
        fields: [purchasersProductJunction.product_id],
        references: [productsInventory.id]
      })
    }));
    invoicesRelations = relations(invoices, ({ one, many }) => ({
      accountReceivable: one(accountReceivables, {
        fields: [invoices.account_receivable_id],
        references: [accountReceivables.id]
      }),
      invoiceProductJunction: many(invoiceProductJunction)
    }));
    invoiceProductJunctionRelations = relations(invoiceProductJunction, ({ one }) => ({
      invoice: one(invoices, {
        fields: [invoiceProductJunction.invoice_id],
        references: [invoices.id]
      }),
      product: one(productsInventory, {
        fields: [invoiceProductJunction.product_id],
        references: [productsInventory.id]
      })
    }));
    purchaserAccountPayableJunctionRelations = relations(purchaserAccountPayableJunction, ({ one }) => ({
      purchaser: one(purchasers, {
        fields: [purchaserAccountPayableJunction.purchaser_id],
        references: [purchasers.id]
      }),
      accountPayable: one(accountPayables, {
        fields: [purchaserAccountPayableJunction.account_payable_id],
        references: [accountPayables.id]
      })
    }));
    transactionsRelations = relations(transactions, ({ one, many }) => ({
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
    accountsRelations = relations(accounts, ({ many }) => ({
      sourceTransactions: many(transactions, { relationName: "sourceAccount" }),
      destinationTransactions: many(transactions, { relationName: "destinationAccount" })
    }));
    productsInventoryRelationsExtended = relations(productsInventory, ({ many }) => ({
      accountPayableProductionJunction: many(accountPayableProductionJunction),
      purchasersProductJunction: many(purchasersProductJunction),
      invoiceProductJunction: many(invoiceProductJunction),
      transactionProductJunction: many(transactionProductJunction),
      batchInventory: many(batchInventory)
    }));
    batchInventoryRelations = relations(batchInventory, ({ one, many }) => ({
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
    batchSaleJunctionRelations = relations(batchSaleJunction, ({ one }) => ({
      transactionProductJunction: one(transactionProductJunction, {
        fields: [batchSaleJunction.transaction_product_junction_id],
        references: [transactionProductJunction.id]
      }),
      batch: one(batchInventory, {
        fields: [batchSaleJunction.batch_id],
        references: [batchInventory.id]
      })
    }));
    transactionProductJunctionRelations = relations(transactionProductJunction, ({ one, many }) => ({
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
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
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
var __filename, __dirname, envPath, getDatabaseUrl, DATABASE_URL, pool, db, dbConfig;
var init_db = __esm({
  "src/db.ts"() {
    "use strict";
    init_schema();
    __filename = fileURLToPath(import.meta.url);
    __dirname = path.dirname(__filename);
    envPath = path.join(__dirname, "..", ".env");
    dotenv.config({ path: envPath });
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
    pool = new Pool({
      connectionString: DATABASE_URL,
      ssl: {
        rejectUnauthorized: false
        // This allows self-signed or expired certificates
      },
      max: 10,
      idleTimeoutMillis: 3e5,
      connectionTimeoutMillis: 1e4,
      keepAlive: true,
      keepAliveInitialDelayMillis: 1e4
    });
    pool.on("error", (err) => {
      console.error("Unexpected idle DB client error (pool will replace client):", err.message);
    });
    db = drizzle({ client: pool, schema: schema_exports });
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

// src/services/batchInventoryService.ts
var batchInventoryService_exports = {};
__export(batchInventoryService_exports, {
  batchInventoryService: () => batchInventoryService
});
import { eq as eq2, desc as desc2, sql as sql3, and as and2, or as or2, gt as gt2, asc as asc2, inArray as inArray2 } from "drizzle-orm";
import { alias as alias2 } from "drizzle-orm/pg-core";
var batchInventoryService;
var init_batchInventoryService = __esm({
  "src/services/batchInventoryService.ts"() {
    "use strict";
    init_schema();
    init_db();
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
      // Generate batch number for a product
      async generateBatchNumber(productId) {
        try {
          const [product] = await db.select({ name: productsInventory.name }).from(productsInventory).where(eq2(productsInventory.id, productId));
          if (!product) {
            throw new Error("Product not found");
          }
          const productCode = product.name.substring(0, 3).toUpperCase().replace(/\s/g, "");
          const existingBatches = await db.select({ batch_number: batchInventory.batch_number }).from(batchInventory).where(eq2(batchInventory.product_id, productId)).orderBy(desc2(batchInventory.created_at));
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
          const conditions = [eq2(batchInventory.product_id, productId)];
          if (!includeExhausted) {
            conditions.push(sql3`${batchInventory.available_quantity} > 0`);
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
          }).from(batchInventory).leftJoin(productsInventory, eq2(batchInventory.product_id, productsInventory.id)).leftJoin(
            accountReceivables,
            eq2(batchInventory.location_account_receivable_id, accountReceivables.id)
          ).leftJoin(transactions, eq2(batchInventory.transaction_id, transactions.id)).leftJoin(
            transactionProductJunction,
            and2(
              eq2(batchInventory.id, transactionProductJunction.batch_id),
              or2(
                eq2(transactionProductJunction.type, "purchase"),
                eq2(transactionProductJunction.type, "advance_purchase_inventory"),
                eq2(transactionProductJunction.type, "dispatch_purchase"),
                sql3`${transactionProductJunction.type} IS NULL`
              )
            )
          ).where(and2(...conditions)).orderBy(asc2(batchInventory.purchase_price_per_unit), asc2(batchInventory.purchase_date));
          const purchaseIds = Array.from(
            new Set(batches.map((b) => b.transaction_id).filter(Boolean))
          );
          const purchaseQtyMap = /* @__PURE__ */ new Map();
          if (purchaseIds.length > 0) {
            const qtyRows = await db.select({
              transaction_id: batchInventory.transaction_id,
              total_qty: sql3`COALESCE(SUM(${batchInventory.original_quantity}::numeric), 0)`
            }).from(batchInventory).where(inArray2(batchInventory.transaction_id, purchaseIds)).groupBy(batchInventory.transaction_id);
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
          }).from(batchInventory).leftJoin(productsInventory, eq2(batchInventory.product_id, productsInventory.id)).leftJoin(transactions, eq2(batchInventory.transaction_id, transactions.id)).leftJoin(accountPayables, eq2(transactions.account_payable_id, accountPayables.id)).leftJoin(
            transactionProductJunction,
            and2(
              eq2(batchInventory.id, transactionProductJunction.batch_id),
              or2(
                eq2(transactionProductJunction.type, "purchase"),
                eq2(transactionProductJunction.type, "advance_purchase_inventory"),
                sql3`${transactionProductJunction.type} IS NULL`
              )
            )
          ).where(
            and2(
              eq2(batchInventory.product_id, productId),
              sql3`${batchInventory.available_quantity} > 0`,
              eq2(batchInventory.status, "active")
            )
          ).orderBy(desc2(batchInventory.purchase_date));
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
          }).from(transactionProductSaleJunction).innerJoin(transactions, eq2(transactionProductSaleJunction.transaction_id, transactions.id)).leftJoin(batchInventory, eq2(transactionProductSaleJunction.batch_id, batchInventory.id)).leftJoin(productsInventory, eq2(transactionProductSaleJunction.product_id, productsInventory.id)).leftJoin(accountReceivables, eq2(transactions.account_receivable_id, accountReceivables.id)).leftJoin(transactionProductJunction, eq2(transactionProductSaleJunction.transaction_product_id, transactionProductJunction.id)).where(
            and2(
              eq2(transactionProductSaleJunction.product_id, productId),
              eq2(transactions.type, "sale")
            )
          ).orderBy(desc2(transactions.date));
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
          }).from(transactions).leftJoin(accountReceivables, eq2(transactions.account_receivable_id, accountReceivables.id)).where(
            and2(
              or2(
                eq2(transactions.sale_invoice_number, invoiceNumber),
                eq2(transactions.receipt_invoice_number, invoiceNumber)
              ),
              or2(
                eq2(transactions.type, "sale"),
                eq2(transactions.type, "advance_sale_inventory"),
                eq2(transactions.type, "advance_sale_payment")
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
          }).from(transactionProductSaleJunction).innerJoin(transactions, eq2(transactionProductSaleJunction.transaction_id, transactions.id)).leftJoin(batchInventory, eq2(transactionProductSaleJunction.batch_id, batchInventory.id)).leftJoin(productsInventory, eq2(transactionProductSaleJunction.product_id, productsInventory.id)).leftJoin(transactionProductJunction, eq2(transactionProductSaleJunction.transaction_product_id, transactionProductJunction.id)).where(eq2(transactionProductSaleJunction.transaction_id, transaction.id)).orderBy(asc2(productsInventory.name));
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
          const [batch] = await dbClient.select().from(batchInventory).where(eq2(batchInventory.id, batchId));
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
            updated_at: sql3`now()`
          }).where(eq2(batchInventory.id, batchId));
          await this.updateProductQuantityFromBatches(batch.product_id, dbClient);
        } catch (error) {
          console.error("Error in reduceBatchQuantity service:", error);
          throw error;
        }
      },
      // Increase batch quantity (for sale return - items coming back)
      async increaseBatchQuantity(batchId, returnQuantity, dbClient = db) {
        try {
          const [batch] = await dbClient.select().from(batchInventory).where(eq2(batchInventory.id, batchId));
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
            updated_at: sql3`now()`
          }).where(eq2(batchInventory.id, batchId));
          await this.updateProductQuantityFromBatches(batch.product_id, dbClient);
        } catch (error) {
          console.error("Error in increaseBatchQuantity service:", error);
          throw error;
        }
      },
      /** Move an at_client (or any) batch back to warehouse and refresh warehouse product qty. */
      async moveBatchToWarehouse(batchId, dbClient = db) {
        try {
          const [batch] = await dbClient.select().from(batchInventory).where(eq2(batchInventory.id, batchId));
          if (!batch) {
            throw new Error(`Batch with ID ${batchId} not found`);
          }
          const [updated] = await dbClient.update(batchInventory).set({
            location: "warehouse",
            location_account_receivable_id: null,
            updated_at: sql3`now()`
          }).where(eq2(batchInventory.id, batchId)).returning();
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
          const [batch] = await dbClient.select().from(batchInventory).where(eq2(batchInventory.id, batchId));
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
            updated_at: sql3`now()`
          }).where(eq2(batchInventory.id, batchId));
          let warehouseBatchNumber = `${batch.batch_number}-R`;
          const existingWithPrefix = await dbClient.select({ batch_number: batchInventory.batch_number }).from(batchInventory).where(sql3`${batchInventory.batch_number} LIKE ${`${batch.batch_number}-R%`}`);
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
          const [sourceBatch] = await dbClient.select().from(batchInventory).where(eq2(batchInventory.id, batchId));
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
            const saleWhere = invoice ? and2(
              eq2(transactions.sale_invoice_number, invoice),
              inArray2(transactions.type, [
                "dispatch_sale",
                "advance_sale_inventory",
                "sale"
              ])
            ) : and2(
              eq2(transactions.id, saleTransactionId),
              inArray2(transactions.type, [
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
              eq2(transactions.account_receivable_id, accountReceivables.id)
            ).where(saleWhere).orderBy(
              // Prefer dedicated dispatch_sale when invoice collides with legacy types
              sql3`CASE WHEN ${transactions.type} = 'dispatch_sale' THEN 0 ELSE 1 END`,
              desc2(transactions.date)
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
            kind: sql3`'consign'`.as("kind")
          }).from(batchInventory).leftJoin(productsInventory, eq2(batchInventory.product_id, productsInventory.id)).leftJoin(transactions, eq2(batchInventory.transaction_id, transactions.id)).leftJoin(accountPayables, eq2(transactions.account_payable_id, accountPayables.id)).where(
            and2(
              eq2(batchInventory.location, "at_client"),
              eq2(batchInventory.location_account_receivable_id, accountReceivableId),
              sql3`${batchInventory.available_quantity} > 0`
            )
          ).orderBy(desc2(batchInventory.purchase_date));
          const purchaseTx = alias2(transactions, "purchase_tx");
          const soldFilters = [
            // Client dispatch writes dispatch_sale; legacy unpaid path used advance_sale_inventory
            inArray2(transactions.type, [
              "sale",
              "advance_sale_inventory",
              "dispatch_sale"
            ]),
            eq2(transactions.account_receivable_id, accountReceivableId),
            or2(
              inArray2(transactionProductSaleJunction.type, [
                "sale",
                "advance_sale_inventory",
                "dispatch_sale"
              ]),
              sql3`${transactionProductSaleJunction.type} IS NULL`
            ),
            or2(
              eq2(batchInventory.location, "at_client"),
              eq2(batchInventory.location_account_receivable_id, accountReceivableId),
              eq2(purchaseTx.stock_destination, "client")
            )
          ];
          if (saleTransactionId) {
            soldFilters.push(
              eq2(transactionProductSaleJunction.transaction_id, saleTransactionId)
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
            kind: sql3`'sold'`.as("kind")
          }).from(transactionProductSaleJunction).innerJoin(transactions, eq2(transactionProductSaleJunction.transaction_id, transactions.id)).innerJoin(batchInventory, eq2(transactionProductSaleJunction.batch_id, batchInventory.id)).leftJoin(productsInventory, eq2(transactionProductSaleJunction.product_id, productsInventory.id)).leftJoin(purchaseTx, eq2(batchInventory.transaction_id, purchaseTx.id)).leftJoin(accountPayables, eq2(purchaseTx.account_payable_id, accountPayables.id)).where(and2(...soldFilters)).orderBy(desc2(transactions.date));
          const purchaseIds = Array.from(
            new Set(
              soldLines.map((l) => l.purchase_transaction_id).filter((id) => !!id)
            )
          );
          const purchaseQtyMap = /* @__PURE__ */ new Map();
          if (purchaseIds.length > 0) {
            const qtyRows = await db.select({
              transaction_id: transactionProductJunction.transaction_id,
              total_qty: sql3`COALESCE(SUM(${transactionProductJunction.quantity}::numeric), 0)`
            }).from(transactionProductJunction).where(inArray2(transactionProductJunction.transaction_id, purchaseIds)).groupBy(transactionProductJunction.transaction_id);
            for (const row of qtyRows) {
              purchaseQtyMap.set(row.transaction_id, Number(row.total_qty) || 0);
            }
          }
          const soldWithRemaining = [];
          for (const line of soldLines) {
            const priorReturns = await db.select({
              returned: sql3`COALESCE(SUM(${transactionProductSaleJunction.quantity}::numeric), 0)`
            }).from(transactionProductSaleJunction).innerJoin(transactions, eq2(transactionProductSaleJunction.transaction_id, transactions.id)).where(
              and2(
                eq2(transactionProductSaleJunction.batch_id, line.batch_id),
                inArray2(transactions.type, ["sale_return", "dispatch_sale_return"]),
                eq2(transactions.account_receivable_id, accountReceivableId)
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
            eq2(batchInventory.status, "active"),
            gt2(batchInventory.available_quantity, "0")
          ];
          if (options?.account_receivable_id) {
            conditions.push(
              or2(
                eq2(batchInventory.location, "warehouse"),
                and2(
                  eq2(batchInventory.location, "at_client"),
                  eq2(
                    batchInventory.location_account_receivable_id,
                    options.account_receivable_id
                  )
                )
              )
            );
          } else {
            conditions.push(eq2(batchInventory.location, "warehouse"));
          }
          if (options?.company_id) {
            conditions.push(eq2(productsInventory.company_id, options.company_id));
          }
          const rows = await db.select({
            product_id: batchInventory.product_id,
            available_quantity: sql3`COALESCE(SUM(${batchInventory.available_quantity}::numeric), 0)::text`
          }).from(batchInventory).innerJoin(
            productsInventory,
            eq2(batchInventory.product_id, productsInventory.id)
          ).where(and2(...conditions)).groupBy(batchInventory.product_id);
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
            eq2(batchInventory.product_id, productId),
            gt2(batchInventory.available_quantity, "0"),
            eq2(batchInventory.status, "active")
          ];
          if (locationFilter === "warehouse") {
            conditions.push(eq2(batchInventory.location, "warehouse"));
          } else if (locationFilter === "at_client") {
            conditions.push(eq2(batchInventory.location, "at_client"));
            if (options?.account_receivable_id) {
              conditions.push(eq2(batchInventory.location_account_receivable_id, options.account_receivable_id));
            }
          } else if (locationFilter === "all") {
            if (options?.account_receivable_id) {
              conditions.push(
                or2(
                  eq2(batchInventory.location, "warehouse"),
                  and2(
                    eq2(batchInventory.location, "at_client"),
                    eq2(batchInventory.location_account_receivable_id, options.account_receivable_id)
                  )
                )
              );
            } else {
              conditions.push(eq2(batchInventory.location, "warehouse"));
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
          }).from(batchInventory).leftJoin(transactions, eq2(batchInventory.transaction_id, transactions.id)).where(and2(...conditions)).orderBy(
            asc2(batchInventory.purchase_price_per_unit),
            asc2(batchInventory.purchase_date)
          );
          const purchaseIds = Array.from(
            new Set(batches.map((b) => b.transaction_id).filter(Boolean))
          );
          const purchaseQtyMap = /* @__PURE__ */ new Map();
          if (purchaseIds.length > 0) {
            const qtyRows = await db.select({
              transaction_id: batchInventory.transaction_id,
              total_qty: sql3`COALESCE(SUM(${batchInventory.original_quantity}::numeric), 0)`
            }).from(batchInventory).where(inArray2(batchInventory.transaction_id, purchaseIds)).groupBy(batchInventory.transaction_id);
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
          const [batch] = await dbClient.select().from(batchInventory).where(eq2(batchInventory.id, batchId));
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
            updated_at: sql3`now()`
          }).where(eq2(batchInventory.id, batchId)).returning();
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
            totalQuantity: sql3`COALESCE(SUM(${batchInventory.available_quantity}), 0)`
          }).from(batchInventory).where(
            and2(
              eq2(batchInventory.product_id, productId),
              eq2(batchInventory.location, "warehouse")
            )
          );
          const totalQuantity = result?.totalQuantity || 0;
          await dbClient.update(productsInventory).set({
            quantity: totalQuantity,
            updated_at: sql3`now()`
          }).where(eq2(productsInventory.id, productId));
        } catch (error) {
          console.error("Error in updateProductQuantityFromBatches service:", error);
          throw error;
        }
      },
      // Calculate product value from batches
      async calculateProductValue(productId) {
        try {
          const [result] = await db.select({
            totalValue: sql3`COALESCE(SUM(${batchInventory.available_quantity} * ${batchInventory.purchase_price_per_unit}), 0)`
          }).from(batchInventory).where(eq2(batchInventory.product_id, productId));
          return result?.totalValue || 0;
        } catch (error) {
          console.error("Error in calculateProductValue service:", error);
          throw error;
        }
      },
      // Get batch by ID
      async getBatchById(batchId) {
        try {
          const [batch] = await db.select().from(batchInventory).where(eq2(batchInventory.id, batchId));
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
            conditions.push(eq2(batchInventory.product_id, filters.productId));
          }
          if (filters?.transactionId) {
            conditions.push(eq2(batchInventory.transaction_id, filters.transactionId));
          }
          if (!filters?.includeExhausted) {
            conditions.push(sql3`${batchInventory.available_quantity} > 0`);
          }
          if (filters?.company_ids && filters.company_ids.length > 0) {
            conditions.push(inArray2(productsInventory.company_id, filters.company_ids));
          }
          if (filters?.purchaser_id) {
            conditions.push(eq2(batchInventory.purchaser_id, filters.purchaser_id));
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
          }).from(batchInventory).leftJoin(productsInventory, eq2(batchInventory.product_id, productsInventory.id)).where(conditions.length > 0 ? and2(...conditions) : void 0).orderBy(desc2(batchInventory.created_at));
          return batches;
        } catch (error) {
          console.error("Error in getAllBatches service:", error);
          throw error;
        }
      }
    };
  }
});

// src/index.ts
import dotenv2 from "dotenv";
import path2 from "path";
import { fileURLToPath as fileURLToPath2 } from "url";
import express from "express";
import cors from "cors";
import { createServer } from "http";

// src/routes/accounts.ts
import { Router } from "express";

// src/services/accountsService.ts
init_schema();
init_db();
import { eq, desc, asc, sql as sql2, count, and, or, like, inArray, gt, lt } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
var sourceAccounts = alias(accounts, "sourceAccounts");
var destAccounts = alias(accounts, "destAccounts");
var freightSourceAccounts = alias(accounts, "freightSourceAccounts");
var accountsService = {
  // Get all accounts with optional filtering and pagination
  async getAllAccounts(filters) {
    try {
      let accountsList = await db.select().from(accounts).orderBy(desc(accounts.created_at));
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
      const [totalResult] = await db.select({ count: count() }).from(accounts);
      const [activeResult] = await db.select({ count: count() }).from(accounts).where(eq(accounts.status, "active"));
      const balanceResult = await db.select({
        totalBalance: sql2`SUM(${accounts.balance})`,
        averageBalance: sql2`AVG(${accounts.balance})`,
        maxBalance: sql2`MAX(${accounts.balance})`,
        minBalance: sql2`MIN(${accounts.balance})`
      }).from(accounts);
      const accountTypesResult = await db.select({
        account_type: accounts.account_type,
        count: count()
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
      const [account] = await db.select().from(accounts).where(eq(accounts.id, id));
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
        updated_at: sql2`now()`
      }).where(eq(accounts.id, id)).returning();
      return updatedAccount || null;
    } catch (error) {
      console.error("Error in updateAccount service:", error);
      throw error;
    }
  },
  // Check if account has transactions
  async hasTransactions(accountId) {
    try {
      const [result] = await db.select({ count: count() }).from(transactions).where(
        or(
          eq(transactions.source_account_id, accountId),
          eq(transactions.destination_account_id, accountId),
          eq(transactions.freight_source_account_id, accountId)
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
      const result = await db.delete(accounts).where(eq(accounts.id, id));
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
      const accountsList = await db.select().from(accounts).where(eq(accounts.account_type, accountType)).orderBy(desc(accounts.created_at));
      return accountsList;
    } catch (error) {
      console.error("Error in getAccountsByType service:", error);
      throw error;
    }
  },
  // Get accounts by status
  async getAccountsByStatus(status) {
    try {
      const accountsList = await db.select().from(accounts).where(eq(accounts.status, status)).orderBy(desc(accounts.created_at));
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
        or(
          like(accounts.name, `%${searchTerm}%`),
          like(accounts.account_number, `%${searchTerm}%`),
          like(accounts.handler, `%${searchTerm}%`)
        )
      ).orderBy(desc(accounts.created_at));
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
        or(
          eq(transactions.source_account_id, accountId),
          eq(transactions.destination_account_id, accountId),
          eq(transactions.freight_source_account_id, accountId)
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
      }).from(transactions).leftJoin(sourceAccounts, eq(transactions.source_account_id, sourceAccounts.id)).leftJoin(destAccounts, eq(transactions.destination_account_id, destAccounts.id)).leftJoin(
        freightSourceAccounts,
        eq(transactions.freight_source_account_id, freightSourceAccounts.id)
      ).where(and(...conditions)).orderBy(asc(transactions.created_at), asc(transactions.id));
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
      }).from(accounts).where(eq(accounts.status, "active"));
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
      }).from(accountReceivables).where(and(
        eq(accountReceivables.status, "active"),
        gt(sql2`CAST(${accountReceivables.balance} AS NUMERIC)`, 0)
      ));
      const totalARPositive = accountReceivablesPositive.reduce((sum, ar) => sum + parseFloat(String(ar.balance || 0)), 0);
      const accountPayablesNegative = await db.select({
        id: accountPayables.id,
        name: accountPayables.name,
        balance: accountPayables.balance
      }).from(accountPayables).where(and(
        eq(accountPayables.status, "active"),
        lt(sql2`CAST(${accountPayables.balance} AS NUMERIC)`, 0)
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
        total: sql2`COALESCE(SUM(CAST(${transactions.total_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(
        inArray(transactions.type, [
          "purchase",
          "advance_purchase_inventory",
          "dispatch_purchase"
        ])
      );
      const purchaseReturns = await db.select({
        total: sql2`COALESCE(SUM(CAST(${transactions.total_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(
        inArray(transactions.type, ["purchase_return", "dispatch_purchase_return"])
      );
      const totalPurchases = parseFloat(String(purchases[0]?.total || 0));
      const totalPurchaseReturns = parseFloat(String(purchaseReturns[0]?.total || 0));
      const totalInventory = totalPurchases - totalPurchaseReturns;
      const payrollExpenses = await db.select({
        total: sql2`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(eq(transactions.type, "payroll"));
      const fixedUtilityExpenses = await db.select({
        total: sql2`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(eq(transactions.type, "fixed_utility"));
      const fixedExpenseExpenses = await db.select({
        total: sql2`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(eq(transactions.type, "fixed_expense"));
      const miscellaneousExpenses = await db.select({
        total: sql2`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(eq(transactions.type, "miscellaneous"));
      const otherExpenses = await db.select({
        total: sql2`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(eq(transactions.type, "other_expense"));
      const lostAndDamageExpenses = await db.select({
        total: sql2`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(eq(transactions.type, "lost_and_damage"));
      const freightPaidResult = await db.select({
        total: sql2`COALESCE(SUM(CAST(${transactions.freight_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(
        and(
          sql2`COALESCE(${transactions.freight_amount}, 0) > 0`,
          sql2`(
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
        total: sql2`COALESCE(SUM(ABS(CAST(${transactions.profit_loss} AS NUMERIC))), 0)`
      }).from(transactions).where(
        and(
          sql2`CAST(${transactions.profit_loss} AS NUMERIC) < 0`,
          sql2`${transactions.type} IN (
              'dispatch_return_freight_settlement',
              'dispatch_outbound_freight_settlement'
            )`
        )
      );
      const freightRecoveredResult = await db.select({
        total: sql2`COALESCE(SUM(CAST(${transactions.freight_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(
        and(
          sql2`COALESCE(${transactions.freight_amount}, 0) > 0`,
          inArray(transactions.type, [
            "sale",
            "advance_sale_inventory",
            "dispatch_sale"
          ]),
          sql2`(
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
      }).from(accountPayables).where(and(
        eq(accountPayables.status, "active"),
        gt(sql2`CAST(${accountPayables.balance} AS NUMERIC)`, 0)
      ));
      const totalAPPositive = accountPayablesPositive.reduce((sum, ap) => sum + parseFloat(String(ap.balance || 0)), 0);
      const accountReceivablesNegative = await db.select({
        id: accountReceivables.id,
        name: accountReceivables.name,
        balance: accountReceivables.balance
      }).from(accountReceivables).where(and(
        eq(accountReceivables.status, "active"),
        lt(sql2`CAST(${accountReceivables.balance} AS NUMERIC)`, 0)
      ));
      const totalARNegative = accountReceivablesNegative.reduce((sum, ar) => sum + Math.abs(parseFloat(String(ar.balance || 0))), 0);
      const deposits = await db.select({
        total: sql2`COALESCE(SUM(CAST(${transactions.paid_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(eq(transactions.type, "deposit"));
      const totalDeposits = parseFloat(String(deposits[0]?.total || 0));
      const sales = await db.select({
        total: sql2`COALESCE(SUM(CAST(${transactions.total_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(
        inArray(transactions.type, [
          "sale",
          "advance_sale_inventory",
          "dispatch_sale"
        ])
      );
      const saleReturns = await db.select({
        total: sql2`COALESCE(SUM(CAST(${transactions.total_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(inArray(transactions.type, ["sale_return", "dispatch_sale_return"]));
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
import { z as z2 } from "zod";

// src/utils/roleAccess.ts
var ROLE_API = {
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

// src/controllers/accountsController.ts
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
      if (error instanceof z2.ZodError) {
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
      if (error instanceof z2.ZodError) {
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
import { z as z3 } from "zod";
var validateAccount = (req, res, next) => {
  try {
    if (req.method === "POST") {
      insertAccountSchema.parse(req.body);
    } else if (req.method === "PUT") {
      insertAccountSchema.partial().parse(req.body);
    }
    next();
  } catch (error) {
    if (error instanceof z3.ZodError) {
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
      if (error instanceof z3.ZodError) {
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
    if (error instanceof z3.ZodError) {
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
var validateUser = (req, res, next) => {
  try {
    if (req.method === "POST") {
      insertUserSchema.parse(req.body);
    } else if (req.method === "PUT") {
      const updateSchema = insertUserSchema.partial().extend({
        password: z3.string().min(8, "Password must be at least 8 characters").optional().or(z3.literal(""))
      });
      updateSchema.parse(req.body);
    }
    next();
  } catch (error) {
    if (error instanceof z3.ZodError) {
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

// src/utils/jwt.ts
import jwt from "jsonwebtoken";
var JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";
var JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "your-refresh-secret-key-change-in-production";
function generateAccessToken(payload) {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: "15m"
  });
}
function generateRefreshToken(payload) {
  return jwt.sign(payload, JWT_REFRESH_SECRET, {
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
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}
function verifyRefreshToken(token) {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET);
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

// src/routes/accounts.ts
var router = Router();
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
import { Router as Router2 } from "express";

// src/services/productsService.ts
init_schema();
init_db();
init_batchInventoryService();
import { eq as eq3, desc as desc3, sql as sql4, count as count2, and as and3, or as or3, like as like2, ilike, gt as gt3, inArray as inArray3 } from "drizzle-orm";
var productsService = {
  // Get all products with optional filtering and pagination
  async getAllProducts(filters) {
    try {
      const conditions = [];
      if (filters?.search) {
        const searchPattern = `%${filters.search}%`;
        conditions.push(
          or3(
            ilike(productsInventory.name, searchPattern),
            ilike(productsInventory.brand, searchPattern),
            ilike(productsInventory.product_category, searchPattern),
            ilike(productsInventory.company_name, searchPattern)
          )
        );
      }
      if (filters?.company_id) {
        conditions.push(eq3(productsInventory.company_id, filters.company_id));
      } else if (filters?.company_ids) {
        if (filters.company_ids.length === 0) {
          return { data: [], totalCount: 0 };
        }
        conditions.push(inArray3(productsInventory.company_id, filters.company_ids));
      }
      if (filters?.construction_category) {
        conditions.push(
          eq3(
            productsInventory.construction_category,
            filters.construction_category
          )
        );
      }
      if (filters?.available_only) {
        conditions.push(gt3(productsInventory.quantity, 0));
      }
      let query = db.select().from(productsInventory).$dynamic();
      if (conditions.length > 0) {
        query = query.where(and3(...conditions));
      }
      query = query.orderBy(desc3(productsInventory.created_at));
      let countQuery = db.select({ count: count2() }).from(productsInventory).$dynamic();
      if (conditions.length > 0) {
        countQuery = countQuery.where(and3(...conditions));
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
      const [totalResult] = await db.select({ count: count2() }).from(productsInventory);
      const { batchInventory: batchInventory3 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
      const [valueResult] = await db.select({
        totalValue: sql4`COALESCE(SUM(${batchInventory3.available_quantity} * ${batchInventory3.purchase_price_per_unit}), 0)`
      }).from(batchInventory3);
      const quantityResult = await db.select({
        totalQuantity: sql4`SUM(${productsInventory.quantity})`,
        averageQuantity: sql4`AVG(${productsInventory.quantity})`
      }).from(productsInventory);
      const categoriesResult = await db.select({
        product_category: productsInventory.product_category,
        count: count2()
      }).from(productsInventory).groupBy(productsInventory.product_category);
      const constructionCategoriesResult = await db.select({
        construction_category: productsInventory.construction_category,
        count: count2()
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
      const [product] = await db.select().from(productsInventory).where(eq3(productsInventory.id, id));
      if (product) {
        await batchInventoryService.updateProductQuantityFromBatches(id);
        const [updatedProduct] = await db.select().from(productsInventory).where(eq3(productsInventory.id, id));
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
      const processedProduct = await insertWithDefaults("products_inventory", productData);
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
      const [updatedProduct] = await db.update(productsInventory).set({
        ...productData,
        updated_at: sql4`now()`
      }).where(eq3(productsInventory.id, id)).returning();
      return updatedProduct || null;
    } catch (error) {
      console.error("Error in updateProduct service:", error);
      throw error;
    }
  },
  // Delete product
  async deleteProduct(id) {
    try {
      const result = await db.delete(productsInventory).where(eq3(productsInventory.id, id));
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
      const productsList = await db.select().from(productsInventory).where(eq3(productsInventory.product_category, category)).orderBy(desc3(productsInventory.created_at));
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
        eq3(
          productsInventory.construction_category,
          category
        )
      ).orderBy(desc3(productsInventory.created_at));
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
        or3(
          like2(productsInventory.name, `%${searchTerm}%`),
          like2(productsInventory.brand, `%${searchTerm}%`),
          like2(productsInventory.product_category, `%${searchTerm}%`)
        )
      ).orderBy(desc3(productsInventory.created_at));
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
      }).from(transactionProductJunction2).leftJoin(transactions2, eq3(transactionProductJunction2.transaction_id, transactions2.id)).where(eq3(transactionProductJunction2.product_id, productId)).orderBy(desc3(transactionProductJunction2.created_at));
      const purchaseTxnIds = [
        ...new Set(
          history.filter((row) => (row.type === "purchase" || row.type === "dispatch_purchase") && row.transaction_id).map((row) => row.transaction_id)
        )
      ];
      const purchaseQtyByTxn = /* @__PURE__ */ new Map();
      if (purchaseTxnIds.length > 0) {
        const qtyRows = await db.select({
          transaction_id: transactionProductJunction2.transaction_id,
          total_qty: sql4`coalesce(sum(abs(${transactionProductJunction2.quantity}::numeric)), 0)`
        }).from(transactionProductJunction2).where(
          and3(
            inArray3(transactionProductJunction2.transaction_id, purchaseTxnIds),
            inArray3(transactionProductJunction2.type, ["purchase", "dispatch_purchase"])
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
import { z as z4 } from "zod";

// src/utils/purchaserScope.ts
init_db();
init_schema();
import { eq as eq5 } from "drizzle-orm";

// src/services/companiesService.ts
init_schema();
init_db();
import { eq as eq4, or as or4, and as and4, ilike as ilike2, desc as desc4, count as count3, sql as sql5, isNotNull, inArray as inArray4, ne } from "drizzle-orm";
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
          or4(
            ilike2(companies.company_name, pattern),
            ilike2(companies.city, pattern),
            ilike2(companies.tax_number, pattern)
          )
        );
      }
      if (filters?.city) {
        conditions.push(eq4(companies.city, filters.city));
      }
      if (filters?.purchaser_id) {
        conditions.push(eq4(companies.purchaser_id, filters.purchaser_id));
      }
      if (filters?.accountant_id) {
        conditions.push(eq4(companies.accountant_id, filters.accountant_id));
      }
      if (filters?.company_ids) {
        if (filters.company_ids.length === 0) {
          return [];
        }
        conditions.push(inArray4(companies.id, filters.company_ids));
      }
      if (conditions.length === 1) {
        query = query.where(conditions[0]);
      } else if (conditions.length > 1) {
        query = query.where(and4(...conditions));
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
      const [company] = await db.select().from(companies).where(eq4(companies.id, id));
      return company || null;
    } catch (error) {
      console.error("Error in getCompanyById service:", error);
      throw error;
    }
  },
  async getCompanyByPurchaserId(purchaserId) {
    try {
      const [company] = await db.select().from(companies).where(eq4(companies.purchaser_id, purchaserId));
      return company || null;
    } catch (error) {
      console.error("Error in getCompanyByPurchaserId service:", error);
      throw error;
    }
  },
  async getCompaniesByPurchaserId(purchaserId) {
    try {
      return await db.select().from(companies).where(eq4(companies.purchaser_id, purchaserId)).orderBy(companies.company_name);
    } catch (error) {
      console.error("Error in getCompaniesByPurchaserId service:", error);
      throw error;
    }
  },
  async getCompaniesByAccountantId(accountantId) {
    try {
      return await db.select().from(companies).where(eq4(companies.accountant_id, accountantId)).orderBy(companies.company_name);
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
    const companyProducts = await db.select({ id: productsInventory.id }).from(productsInventory).where(eq4(productsInventory.company_id, companyId));
    const productIds = companyProducts.map((p) => p.id);
    if (productIds.length === 0) return 0;
    await db.delete(purchasersProductJunction).where(inArray4(purchasersProductJunction.product_id, productIds));
    return productIds.length;
  },
  async getCompanyStats() {
    try {
      const [totalCompanies] = await db.select({ count: count3() }).from(companies);
      const [withPurchaser] = await db.select({ count: count3() }).from(companies).where(isNotNull(companies.purchaser_id));
      const [withAccountant] = await db.select({ count: count3() }).from(companies).where(isNotNull(companies.accountant_id));
      const cityBreakdown = await db.select({
        city: companies.city,
        count: count3(companies.id)
      }).from(companies).where(sql5`${companies.city} IS NOT NULL`).groupBy(companies.city).orderBy(desc4(count3(companies.id)));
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
    const [purchaser] = await db.select({ id: purchasers.id }).from(purchasers).where(eq4(purchasers.id, purchaserId));
    if (!purchaser) {
      throw new Error("Purchaser not found");
    }
  },
  async assertAccountantExists(accountantId) {
    if (!accountantId) return;
    const [user] = await db.select({ id: users.id, role: users.role }).from(users).where(eq4(users.id, accountantId));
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
    const companyProducts = await db.select({ id: productsInventory.id }).from(productsInventory).where(eq4(productsInventory.company_id, companyId));
    const productIds = companyProducts.map((p) => p.id);
    if (productIds.length === 0) return 0;
    await db.delete(purchasersProductJunction).where(
      and4(
        inArray4(purchasersProductJunction.product_id, productIds),
        ne(purchasersProductJunction.purchaser_id, purchaserId)
      )
    );
    const existing = await db.select({ product_id: purchasersProductJunction.product_id }).from(purchasersProductJunction).where(
      and4(
        eq4(purchasersProductJunction.purchaser_id, purchaserId),
        inArray4(purchasersProductJunction.product_id, productIds)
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
      const [updatedCompany] = await db.update(companies).set({ ...processed, updated_at: /* @__PURE__ */ new Date() }).where(eq4(companies.id, id)).returning();
      if (!updatedCompany) return null;
      if (processed.company_name) {
        await db.update(productsInventory).set({ company_name: processed.company_name, updated_at: /* @__PURE__ */ new Date() }).where(eq4(productsInventory.company_id, id));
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
      const [linkedProduct] = await db.select({ id: productsInventory.id }).from(productsInventory).where(eq4(productsInventory.company_id, id)).limit(1);
      if (linkedProduct) {
        return {
          success: false,
          message: "Cannot delete company while products are linked to it. Reassign or remove those products first."
        };
      }
      const result = await db.delete(companies).where(eq4(companies.id, id));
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
  const [row] = await db.select({ purchaser_id: users.purchaser_id }).from(users).where(eq5(users.id, user.userId)).limit(1);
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
      if (error instanceof z4.ZodError) {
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
      if (error instanceof z4.ZodError) {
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
var router2 = Router2();
router2.use(authenticateToken);
router2.get("/", productsController.getAllProducts);
router2.get("/stats", productsController.getProductStats);
router2.get("/:id", productsController.getProductById);
router2.get("/:id/inventory-history", productsController.getProductInventoryHistory);
router2.post("/", createValidationMiddleware(insertProductSchema), productsController.createProduct);
router2.put("/:id", createValidationMiddleware(insertProductSchema.partial()), productsController.updateProduct);
router2.delete("/:id", productsController.deleteProduct);
var products_default = router2;

// src/routes/account-payables.ts
import { Router as Router3 } from "express";

// src/services/accountPayablesService.ts
init_schema();
init_db();
import { eq as eq6, desc as desc5, sql as sql6, count as count4, and as and5, or as or5, like as like3, inArray as inArray5, isNull } from "drizzle-orm";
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
  const where = params.destination === "warehouse" ? and5(
    eq6(accountPayableDestinationBalances.account_payable_id, params.accountPayableId),
    eq6(accountPayableDestinationBalances.destination, "warehouse"),
    isNull(accountPayableDestinationBalances.account_receivable_id)
  ) : and5(
    eq6(accountPayableDestinationBalances.account_payable_id, params.accountPayableId),
    eq6(accountPayableDestinationBalances.destination, "site"),
    eq6(accountPayableDestinationBalances.account_receivable_id, arId)
  );
  const [existing] = await dbCtx.select().from(accountPayableDestinationBalances).where(where).limit(1);
  if (existing) {
    const next = Math.round((parseMoney(existing.balance) + delta) * 100) / 100;
    const [updated] = await dbCtx.update(accountPayableDestinationBalances).set({
      balance: next.toFixed(2),
      updated_at: sql6`now()`
    }).where(eq6(accountPayableDestinationBalances.id, existing.id)).returning();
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
  const where = params.destination === "warehouse" ? and5(
    eq6(accountPayableDestinationBalances.account_payable_id, params.accountPayableId),
    eq6(accountPayableDestinationBalances.destination, "warehouse"),
    isNull(accountPayableDestinationBalances.account_receivable_id)
  ) : and5(
    eq6(accountPayableDestinationBalances.account_payable_id, params.accountPayableId),
    eq6(accountPayableDestinationBalances.destination, "site"),
    eq6(accountPayableDestinationBalances.account_receivable_id, arId)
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
      let accountPayablesList = await db.select().from(accountPayables).orderBy(desc5(accountPayables.created_at));
      if (filters?.company_ids && filters.company_ids.length > 0) {
        const viaProducts = await db.selectDistinct({ id: accountPayableProductionJunction.account_payable_id }).from(accountPayableProductionJunction).innerJoin(
          productsInventory,
          eq6(accountPayableProductionJunction.product_id, productsInventory.id)
        ).where(inArray5(productsInventory.company_id, filters.company_ids));
        const viaTx = await db.selectDistinct({ id: transactions.account_payable_id }).from(transactions).where(
          and5(
            inArray5(transactions.company_id, filters.company_ids),
            sql6`${transactions.account_payable_id} IS NOT NULL`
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
      const [totalResult] = await db.select({ count: count4() }).from(accountPayables);
      const statusResult = await db.select({
        status: accountPayables.status,
        count: count4()
      }).from(accountPayables).groupBy(accountPayables.status);
      const cityResult = await db.select({
        city: accountPayables.city,
        count: count4()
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
      const [accountPayable] = await db.select().from(accountPayables).where(eq6(accountPayables.id, id));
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
      const [lastAccountPayable] = await db.select({ ap_id: accountPayables.ap_id }).from(accountPayables).orderBy(desc5(accountPayables.created_at), desc5(accountPayables.id)).limit(1);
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
        updated_at: sql6`now()`
      }).where(eq6(accountPayables.id, id)).returning();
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
      totalRemaining: sql6`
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
    }).from(transactions).where(eq6(transactions.account_payable_id, accountPayableId));
    const balance = parseFloat(result?.totalRemaining?.toString() || "0");
    await db.update(accountPayables).set({
      balance: balance.toFixed(2),
      updated_at: sql6`now()`
    }).where(eq6(accountPayables.id, accountPayableId));
  },
  // Delete account payable
  async deleteAccountPayable(id) {
    try {
      const result = await db.delete(accountPayables).where(eq6(accountPayables.id, id));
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
      const accountPayablesList = await db.select().from(accountPayables).where(eq6(accountPayables.city, city)).orderBy(desc5(accountPayables.created_at));
      return accountPayablesList;
    } catch (error) {
      console.error("Error in getAccountPayablesByCity service:", error);
      throw error;
    }
  },
  // Get account payables by status
  async getAccountPayablesByStatus(status) {
    try {
      const accountPayablesList = await db.select().from(accountPayables).where(eq6(accountPayables.status, status)).orderBy(desc5(accountPayables.created_at));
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
        or5(
          like3(accountPayables.name, `%${searchTerm}%`),
          like3(accountPayables.number, `%${searchTerm}%`),
          like3(accountPayables.address, `%${searchTerm}%`),
          like3(accountPayables.city, `%${searchTerm}%`)
        )
      ).orderBy(desc5(accountPayables.created_at));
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
      eq6(accountPayableDestinationBalances.account_receivable_id, accountReceivables.id)
    ).where(eq6(accountPayableDestinationBalances.account_payable_id, accountPayableId));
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
        and5(
          eq6(transactions.account_payable_id, accountPayableId),
          inArray5(transactions.type, [...purchaseTypes])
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
import { eq as eq7, desc as desc6, count as count5, and as and6, or as or6 } from "drizzle-orm";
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
      }).from(accountPayableProductionJunction).leftJoin(accountPayables, eq7(accountPayableProductionJunction.account_payable_id, accountPayables.id)).leftJoin(productsInventory, eq7(accountPayableProductionJunction.product_id, productsInventory.id)).orderBy(desc6(accountPayableProductionJunction.created_at)).$dynamic();
      if (filters?.accountPayableId) {
        query = query.where(eq7(accountPayableProductionJunction.account_payable_id, filters.accountPayableId));
      }
      if (filters?.productId) {
        query = query.where(eq7(accountPayableProductionJunction.product_id, filters.productId));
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
        eq7(accountPayableProductionJunction.account_payable_id, accountPayableId)
      ];
      if (companyId) {
        conditions.push(eq7(productsInventory.company_id, companyId));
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
        created_at: productsInventory.created_at,
        updated_at: productsInventory.updated_at,
        junction_id: accountPayableProductionJunction.id,
        junction_created_at: accountPayableProductionJunction.created_at
      }).from(accountPayableProductionJunction).leftJoin(productsInventory, eq7(accountPayableProductionJunction.product_id, productsInventory.id)).where(and6(...conditions)).orderBy(desc6(accountPayableProductionJunction.created_at));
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
      }).from(accountPayableProductionJunction).leftJoin(accountPayables, eq7(accountPayableProductionJunction.account_payable_id, accountPayables.id)).where(eq7(accountPayableProductionJunction.product_id, productId)).orderBy(desc6(accountPayableProductionJunction.created_at));
      return accountPayablesList;
    } catch (error) {
      console.error("Error in getAccountPayablesByProduct service:", error);
      throw error;
    }
  },
  // Get account payable-product statistics
  async getAccountPayableProductStats() {
    try {
      const [totalRelationships] = await db.select({ count: count5() }).from(accountPayableProductionJunction);
      const accountPayableStats = await db.select({
        account_payable_id: accountPayableProductionJunction.account_payable_id,
        account_payable_name: accountPayables.name,
        product_count: count5(accountPayableProductionJunction.product_id)
      }).from(accountPayableProductionJunction).leftJoin(accountPayables, eq7(accountPayableProductionJunction.account_payable_id, accountPayables.id)).groupBy(accountPayableProductionJunction.account_payable_id, accountPayables.name).orderBy(desc6(count5(accountPayableProductionJunction.product_id)));
      const productStats = await db.select({
        product_id: accountPayableProductionJunction.product_id,
        product_name: productsInventory.name,
        account_payable_count: count5(accountPayableProductionJunction.account_payable_id)
      }).from(accountPayableProductionJunction).leftJoin(productsInventory, eq7(accountPayableProductionJunction.product_id, productsInventory.id)).groupBy(accountPayableProductionJunction.product_id, productsInventory.name).orderBy(desc6(count5(accountPayableProductionJunction.account_payable_id)));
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
      const result = await db.delete(accountPayableProductionJunction).where(eq7(accountPayableProductionJunction.id, id));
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
        and6(
          eq7(accountPayableProductionJunction.account_payable_id, accountPayableId),
          eq7(accountPayableProductionJunction.product_id, productId)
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
        and6(
          eq7(accountPayableProductionJunction.account_payable_id, accountPayableId),
          eq7(accountPayableProductionJunction.product_id, productId)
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
      }).from(accountPayableProductionJunction).leftJoin(accountPayables, eq7(accountPayableProductionJunction.account_payable_id, accountPayables.id)).where(
        or6(...productIds.map((productId) => eq7(accountPayableProductionJunction.product_id, productId)))
      ).orderBy(accountPayables.name);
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
import { eq as eq8, desc as desc7, count as count6, and as and7 } from "drizzle-orm";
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
      }).from(purchaserAccountPayableJunction).leftJoin(purchasers, eq8(purchaserAccountPayableJunction.purchaser_id, purchasers.id)).leftJoin(accountPayables, eq8(purchaserAccountPayableJunction.account_payable_id, accountPayables.id)).orderBy(desc7(purchaserAccountPayableJunction.created_at)).$dynamic();
      if (filters?.purchaserId) {
        query = query.where(eq8(purchaserAccountPayableJunction.purchaser_id, filters.purchaserId));
      }
      if (filters?.accountPayableId) {
        query = query.where(eq8(purchaserAccountPayableJunction.account_payable_id, filters.accountPayableId));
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
      }).from(purchaserAccountPayableJunction).leftJoin(accountPayables, eq8(purchaserAccountPayableJunction.account_payable_id, accountPayables.id)).where(eq8(purchaserAccountPayableJunction.purchaser_id, purchaserId)).orderBy(desc7(purchaserAccountPayableJunction.created_at));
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
      }).from(purchaserAccountPayableJunction).leftJoin(purchasers, eq8(purchaserAccountPayableJunction.purchaser_id, purchasers.id)).where(eq8(purchaserAccountPayableJunction.account_payable_id, accountPayableId)).orderBy(desc7(purchaserAccountPayableJunction.created_at));
      return purchasers3;
    } catch (error) {
      console.error("Error in getPurchasersByAccountPayable service:", error);
      throw error;
    }
  },
  // Get purchaser-account payable statistics
  async getPurchaserAccountPayableStats() {
    try {
      const [totalRelationships] = await db.select({ count: count6() }).from(purchaserAccountPayableJunction);
      const purchaserStats = await db.select({
        purchaser_id: purchaserAccountPayableJunction.purchaser_id,
        purchaser_name: purchasers.name,
        account_payable_count: count6(purchaserAccountPayableJunction.account_payable_id)
      }).from(purchaserAccountPayableJunction).leftJoin(purchasers, eq8(purchaserAccountPayableJunction.purchaser_id, purchasers.id)).groupBy(purchaserAccountPayableJunction.purchaser_id, purchasers.name).orderBy(desc7(count6(purchaserAccountPayableJunction.account_payable_id)));
      const accountPayableStats = await db.select({
        account_payable_id: purchaserAccountPayableJunction.account_payable_id,
        account_payable_name: accountPayables.name,
        purchaser_count: count6(purchaserAccountPayableJunction.purchaser_id)
      }).from(purchaserAccountPayableJunction).leftJoin(accountPayables, eq8(purchaserAccountPayableJunction.account_payable_id, accountPayables.id)).groupBy(purchaserAccountPayableJunction.account_payable_id, accountPayables.name).orderBy(desc7(count6(purchaserAccountPayableJunction.purchaser_id)));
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
      const result = await db.delete(purchaserAccountPayableJunction).where(eq8(purchaserAccountPayableJunction.id, id));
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
        and7(
          eq8(purchaserAccountPayableJunction.purchaser_id, purchaserId),
          eq8(purchaserAccountPayableJunction.account_payable_id, accountPayableId)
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
        and7(
          eq8(purchaserAccountPayableJunction.purchaser_id, purchaserId),
          eq8(purchaserAccountPayableJunction.account_payable_id, accountPayableId)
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
import { z as z5 } from "zod";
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
      if (error instanceof z5.ZodError) {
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
      if (error instanceof z5.ZodError) {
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
var router3 = Router3();
router3.use(authenticateToken);
router3.get("/", accountPayablesController.getAllAccountPayables);
router3.get("/stats", accountPayablesController.getAccountPayableStats);
router3.get("/:id/products", accountPayablesController.getProductsForAccountPayable);
router3.get("/:id/purchasers", accountPayablesController.getPurchasersForAccountPayable);
router3.get("/:id/payment-buckets", accountPayablesController.getPaymentBuckets);
router3.get("/:id", accountPayablesController.getAccountPayableById);
router3.post("/", createValidationMiddleware(insertAccountPayableSchema), accountPayablesController.createAccountPayable);
router3.put("/:id", createValidationMiddleware(insertAccountPayableSchema.partial()), accountPayablesController.updateAccountPayable);
router3.delete("/:id", accountPayablesController.deleteAccountPayable);
var account_payables_default = router3;

// src/routes/batch-inventory.ts
import { Router as Router4 } from "express";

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
var router4 = Router4();
router4.use(authenticateToken);
router4.get("/", batchInventoryController.getAllBatches);
router4.get("/sellable-quantities", batchInventoryController.getSellableQuantities);
router4.get("/product/:productId/available", batchInventoryController.getAvailableBatches);
router4.get("/product/:productId/value", batchInventoryController.getProductValue);
router4.get("/product/:productId", batchInventoryController.getBatchesByProduct);
router4.get("/:id", batchInventoryController.getBatchById);
var batch_inventory_default = router4;

// src/routes/account-payable-products.ts
import { Router as Router5 } from "express";

// src/controllers/accountPayableProductsController.ts
init_schema();
import { z as z6 } from "zod";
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
      if (error instanceof z6.ZodError) {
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
var router5 = Router5();
router5.use(authenticateToken);
router5.get("/", accountPayableProductsController.getAllAccountPayableProducts);
router5.get("/account-payable/:accountPayableId", accountPayableProductsController.getProductsByAccountPayable);
router5.get("/product/:productId", accountPayableProductsController.getAccountPayablesByProduct);
router5.get("/stats", accountPayableProductsController.getAccountPayableProductStats);
router5.post("/", createValidationMiddleware(insertAccountPayableProductionJunctionSchema), accountPayableProductsController.createAccountPayableProduct);
router5.post("/account-payables-by-products", accountPayableProductsController.getAccountPayablesByProductIds);
router5.delete("/:id", accountPayableProductsController.deleteAccountPayableProduct);
router5.delete("/account-payable/:accountPayableId/product/:productId", accountPayableProductsController.deleteAccountPayableProductByIds);
var account_payable_products_default = router5;

// src/routes/account-receivables.ts
import { Router as Router6 } from "express";

// src/services/accountReceivablesService.ts
init_schema();
init_db();
import { eq as eq9, desc as desc8, sql as sql9, count as count7, and as and8, or as or8, like as like4, inArray as inArray6 } from "drizzle-orm";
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
    and8(
      eq9(accountReceivableCompanyBalances.account_receivable_id, params.accountReceivableId),
      eq9(accountReceivableCompanyBalances.company_id, params.companyId)
    )
  ).limit(1);
  if (existing) {
    const next = Math.round((parseMoney2(existing.balance) + delta) * 100) / 100;
    const [updated] = await dbCtx.update(accountReceivableCompanyBalances).set({
      balance: next.toFixed(2),
      updated_at: sql9`now()`
    }).where(eq9(accountReceivableCompanyBalances.id, existing.id)).returning();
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
    and8(
      eq9(accountReceivableCompanyBalances.account_receivable_id, accountReceivableId),
      eq9(accountReceivableCompanyBalances.company_id, companyId)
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
  }).from(accountReceivableCompanyBalances).leftJoin(companies, eq9(accountReceivableCompanyBalances.company_id, companies.id)).where(eq9(accountReceivableCompanyBalances.account_receivable_id, accountReceivableId)).orderBy(companies.company_name);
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
      }).from(accountReceivables).leftJoin(agencies, eq9(accountReceivables.agency_id, agencies.id)).orderBy(desc8(accountReceivables.created_at)).$dynamic();
      if (filters?.search) {
        query = query.where(
          or8(
            like4(accountReceivables.name, `%${filters.search}%`),
            like4(accountReceivables.number, `%${filters.search}%`),
            like4(accountReceivables.cnic, `%${filters.search}%`),
            like4(accountReceivables.city, `%${filters.search}%`)
          )
        );
      }
      if (filters?.status) {
        query = query.where(eq9(accountReceivables.status, filters.status));
      }
      if (filters?.city) {
        query = query.where(eq9(accountReceivables.city, filters.city));
      }
      if (filters?.construction_category) {
        query = query.where(
          eq9(
            accountReceivables.construction_category,
            filters.construction_category
          )
        );
      }
      if (filters?.agency_id) {
        query = query.where(eq9(accountReceivables.agency_id, filters.agency_id));
      }
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        query = query.limit(filters.limit).offset(offset);
      }
      let accountReceivablesList = await query;
      if (filters?.company_ids && filters.company_ids.length > 0) {
        const viaBalances = await db.selectDistinct({ id: accountReceivableCompanyBalances.account_receivable_id }).from(accountReceivableCompanyBalances).where(inArray6(accountReceivableCompanyBalances.company_id, filters.company_ids));
        const viaTx = await db.selectDistinct({ id: transactions.account_receivable_id }).from(transactions).where(
          and8(
            inArray6(transactions.company_id, filters.company_ids),
            sql9`${transactions.account_receivable_id} IS NOT NULL`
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
      }).from(accountReceivables).leftJoin(agencies, eq9(accountReceivables.agency_id, agencies.id)).where(eq9(accountReceivables.id, id));
      return accountReceivable || null;
    } catch (error) {
      console.error("Error in getAccountReceivableById service:", error);
      throw error;
    }
  },
  // Get account receivable statistics
  async getAccountReceivableStats() {
    try {
      const [totalAccountReceivables] = await db.select({ count: count7() }).from(accountReceivables);
      const statusBreakdown = await db.select({
        status: accountReceivables.status,
        count: count7(accountReceivables.id)
      }).from(accountReceivables).groupBy(accountReceivables.status);
      const cityBreakdown = await db.select({
        city: accountReceivables.city,
        count: count7(accountReceivables.id)
      }).from(accountReceivables).where(sql9`${accountReceivables.city} IS NOT NULL`).groupBy(accountReceivables.city).orderBy(desc8(count7(accountReceivables.id)));
      const constructionCategoryBreakdown = await db.select({
        construction_category: accountReceivables.construction_category,
        count: count7(accountReceivables.id)
      }).from(accountReceivables).where(sql9`${accountReceivables.construction_category} IS NOT NULL`).groupBy(accountReceivables.construction_category).orderBy(desc8(count7(accountReceivables.id)));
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
      const existingCompanies = await db.select({ id: companies.id }).from(companies).where(inArray6(companies.id, companyIds));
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
      const [lastAccountReceivable] = await db.select({ ar_id: accountReceivables.ar_id }).from(accountReceivables).orderBy(desc8(accountReceivables.created_at), desc8(accountReceivables.id)).limit(1);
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
      const [updatedAccountReceivable] = await db.update(accountReceivables).set({ ...processedAccountReceivable, updated_at: /* @__PURE__ */ new Date() }).where(eq9(accountReceivables.id, id)).returning();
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
      totalRemaining: sql9`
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
    }).from(transactions).where(eq9(transactions.account_receivable_id, accountReceivableId));
    const balance = parseFloat(result?.totalRemaining?.toString() || "0");
    await db.update(accountReceivables).set({
      balance: balance.toFixed(2),
      updated_at: sql9`now()`
    }).where(eq9(accountReceivables.id, accountReceivableId));
  },
  // Delete account receivable
  async deleteAccountReceivable(id) {
    try {
      const result = await db.delete(accountReceivables).where(eq9(accountReceivables.id, id));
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
        eq9(transactionProductJunction.transaction_id, transactions.id)
      ).leftJoin(
        productsInventory,
        eq9(transactionProductJunction.product_id, productsInventory.id)
      ).where(eq9(transactions.account_receivable_id, accountReceivableId)).orderBy(desc8(transactionProductJunction.created_at));
      const purchaseTxnIds = [
        ...new Set(
          history.filter((row) => (row.type === "purchase" || row.type === "dispatch_purchase") && row.transaction_id).map((row) => row.transaction_id)
        )
      ];
      const purchaseQtyByTxn = /* @__PURE__ */ new Map();
      if (purchaseTxnIds.length > 0) {
        const qtyRows = await db.select({
          transaction_id: transactionProductJunction.transaction_id,
          total_qty: sql9`coalesce(sum(abs(${transactionProductJunction.quantity}::numeric)), 0)`
        }).from(transactionProductJunction).where(
          and8(
            inArray6(transactionProductJunction.transaction_id, purchaseTxnIds),
            inArray6(transactionProductJunction.type, ["purchase", "dispatch_purchase"])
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
import { z as z7 } from "zod";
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
      if (error instanceof z7.ZodError) {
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
      if (error instanceof z7.ZodError) {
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
var router6 = Router6();
router6.use(authenticateToken);
router6.get("/", accountReceivablesController.getAllAccountReceivables);
router6.get("/stats", accountReceivablesController.getAccountReceivableStats);
router6.get("/:id/inventory-history", accountReceivablesController.getInventoryHistory);
router6.get("/:id/company-balances", accountReceivablesController.getCompanyBalances);
router6.get("/:id", accountReceivablesController.getAccountReceivableById);
router6.post("/", createValidationMiddleware(insertAccountReceivableSchema), accountReceivablesController.createAccountReceivable);
router6.put("/:id", createValidationMiddleware(insertAccountReceivableSchema.partial()), accountReceivablesController.updateAccountReceivable);
router6.delete("/:id", accountReceivablesController.deleteAccountReceivable);
var account_receivables_default = router6;

// src/routes/purchasers.ts
import { Router as Router7 } from "express";

// src/services/purchasersService.ts
init_schema();
init_db();
import { eq as eq10, desc as desc9, sql as sql10, count as count8, or as or9, like as like5 } from "drizzle-orm";
import { randomBytes } from "crypto";

// src/utils/password.ts
import bcrypt from "bcryptjs";
var SALT_ROUNDS = 10;
async function hashPassword(password) {
  return bcrypt.hash(password, SALT_ROUNDS);
}
async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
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
      let query = db.select(purchaserWithCompanySelect).from(purchasers).leftJoin(companies, eq10(companies.purchaser_id, purchasers.id)).orderBy(desc9(purchasers.created_at)).$dynamic();
      if (filters?.search) {
        query = query.where(
          or9(
            like5(purchasers.name, `%${filters.search}%`),
            like5(purchasers.number, `%${filters.search}%`),
            like5(purchasers.cnic, `%${filters.search}%`),
            like5(purchasers.city, `%${filters.search}%`)
          )
        );
      }
      if (filters?.status) {
        query = query.where(eq10(purchasers.status, filters.status));
      }
      if (filters?.city) {
        query = query.where(eq10(purchasers.city, filters.city));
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
      const rows = await db.select(purchaserWithCompanySelect).from(purchasers).leftJoin(companies, eq10(companies.purchaser_id, purchasers.id)).where(eq10(purchasers.id, id));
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
      const [totalPurchasers] = await db.select({ count: count8() }).from(purchasers);
      const statusBreakdown = await db.select({
        status: purchasers.status,
        count: count8(purchasers.id)
      }).from(purchasers).groupBy(purchasers.status);
      const cityBreakdown = await db.select({
        city: purchasers.city,
        count: count8(purchasers.id)
      }).from(purchasers).where(sql10`${purchasers.city} IS NOT NULL`).groupBy(purchasers.city).orderBy(desc9(count8(purchasers.id)));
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
        const [existingUser] = await tx.select({ id: users.id }).from(users).where(eq10(users.email, email)).limit(1);
        if (existingUser) {
          const err = new Error("A user with this email already exists");
          err.statusCode = 409;
          err.code = "EMAIL_EXISTS";
          throw err;
        }
        const tempPassword = randomBytes(24).toString("base64url");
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
      const [updatedPurchaser] = await db.update(purchasers).set({ ...processedPurchaser, updated_at: /* @__PURE__ */ new Date() }).where(eq10(purchasers.id, id)).returning();
      return updatedPurchaser || null;
    } catch (error) {
      console.error("Error in updatePurchaser service:", error);
      throw error;
    }
  },
  // Delete purchaser
  async deletePurchaser(id) {
    try {
      const [existing] = await db.select({ id: purchasers.id, name: purchasers.name }).from(purchasers).where(eq10(purchasers.id, id)).limit(1);
      if (!existing) {
        return { success: false, message: "Purchaser not found" };
      }
      const [txCount] = await db.select({ n: count8() }).from(transactions).where(eq10(transactions.purchaser_id, id));
      const [batchCount] = await db.select({ n: count8() }).from(batchInventory).where(eq10(batchInventory.purchaser_id, id));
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
      await db.delete(purchasersProductJunction).where(eq10(purchasersProductJunction.purchaser_id, id));
      await db.delete(purchaserAccountPayableJunction).where(eq10(purchaserAccountPayableJunction.purchaser_id, id));
      const linkedUsers = await db.select({ id: users.id }).from(users).where(eq10(users.purchaser_id, id));
      if (linkedUsers.length > 0) {
        await db.delete(users).where(eq10(users.purchaser_id, id));
      }
      const result = await db.delete(purchasers).where(eq10(purchasers.id, id));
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
import { z as z8 } from "zod";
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
      if (error instanceof z8.ZodError) {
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
      if (error instanceof z8.ZodError) {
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
var router7 = Router7();
router7.use(authenticateToken);
router7.get("/", purchasersController.getAllPurchasers);
router7.get("/stats", purchasersController.getPurchaserStats);
router7.get("/:id", purchasersController.getPurchaserById);
router7.post("/", createValidationMiddleware(insertPurchaserSchema), purchasersController.createPurchaser);
router7.put("/:id", createValidationMiddleware(insertPurchaserSchema.partial()), purchasersController.updatePurchaser);
router7.delete("/:id", purchasersController.deletePurchaser);
var purchasers_default = router7;

// src/routes/purchaser-products.ts
import { Router as Router8 } from "express";

// src/services/purchaserProductsService.ts
init_schema();
init_db();
import { eq as eq11, desc as desc10, count as count9, and as and9, inArray as inArray7 } from "drizzle-orm";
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
      }).from(purchasersProductJunction).leftJoin(purchasers, eq11(purchasersProductJunction.purchaser_id, purchasers.id)).leftJoin(productsInventory, eq11(purchasersProductJunction.product_id, productsInventory.id)).orderBy(desc10(purchasersProductJunction.created_at)).$dynamic();
      if (filters?.purchaserId) {
        query = query.where(eq11(purchasersProductJunction.purchaser_id, filters.purchaserId));
      }
      if (filters?.productId) {
        query = query.where(eq11(purchasersProductJunction.product_id, filters.productId));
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
      }).from(purchasersProductJunction).leftJoin(productsInventory, eq11(purchasersProductJunction.product_id, productsInventory.id)).where(eq11(purchasersProductJunction.purchaser_id, purchaserId)).orderBy(desc10(purchasersProductJunction.created_at));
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
      }).from(purchasersProductJunction).leftJoin(purchasers, eq11(purchasersProductJunction.purchaser_id, purchasers.id)).where(eq11(purchasersProductJunction.product_id, productId)).orderBy(desc10(purchasersProductJunction.created_at));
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
      }).from(purchasersProductJunction).leftJoin(purchasers, eq11(purchasersProductJunction.purchaser_id, purchasers.id)).where(inArray7(purchasersProductJunction.product_id, productIds)).orderBy(purchasers.name);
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
      const [totalRelationships] = await db.select({ count: count9() }).from(purchasersProductJunction);
      const purchaserStats = await db.select({
        purchaser_id: purchasersProductJunction.purchaser_id,
        purchaser_name: purchasers.name,
        product_count: count9(purchasersProductJunction.product_id)
      }).from(purchasersProductJunction).leftJoin(purchasers, eq11(purchasersProductJunction.purchaser_id, purchasers.id)).groupBy(purchasersProductJunction.purchaser_id, purchasers.name).orderBy(desc10(count9(purchasersProductJunction.product_id)));
      const productStats = await db.select({
        product_id: purchasersProductJunction.product_id,
        product_name: productsInventory.name,
        purchaser_count: count9(purchasersProductJunction.purchaser_id)
      }).from(purchasersProductJunction).leftJoin(productsInventory, eq11(purchasersProductJunction.product_id, productsInventory.id)).groupBy(purchasersProductJunction.product_id, productsInventory.name).orderBy(desc10(count9(purchasersProductJunction.purchaser_id)));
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
      await db.delete(purchasersProductJunction).where(eq11(purchasersProductJunction.product_id, relationshipData.product_id));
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
      const result = await db.delete(purchasersProductJunction).where(eq11(purchasersProductJunction.id, id));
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
        and9(
          eq11(purchasersProductJunction.purchaser_id, purchaserId),
          eq11(purchasersProductJunction.product_id, productId)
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
        and9(
          eq11(purchasersProductJunction.purchaser_id, purchaserId),
          eq11(purchasersProductJunction.product_id, productId)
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
import { z as z9 } from "zod";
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
      if (error instanceof z9.ZodError) {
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
var router8 = Router8();
router8.use(authenticateToken);
router8.get("/", purchaserProductsController.getAllPurchaserProducts);
router8.get("/purchaser/:purchaserId", purchaserProductsController.getProductsByPurchaser);
router8.get("/product/:productId", purchaserProductsController.getPurchasersByProduct);
router8.post("/purchasers-by-products", purchaserProductsController.getPurchasersByProductIds);
router8.get("/stats", purchaserProductsController.getPurchaserProductStats);
router8.post("/", createValidationMiddleware(insertPurchasersProductJunctionSchema), purchaserProductsController.createPurchaserProduct);
router8.delete("/:id", purchaserProductsController.deletePurchaserProduct);
router8.delete("/purchaser/:purchaserId/product/:productId", purchaserProductsController.deletePurchaserProductByIds);
var purchaser_products_default = router8;

// src/routes/purchaser-account-payables.ts
import { Router as Router9 } from "express";

// src/controllers/purchaserAccountPayablesController.ts
init_schema();
import { z as z10 } from "zod";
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
      if (error instanceof z10.ZodError) {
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
var router9 = Router9();
router9.use(authenticateToken);
router9.get("/", purchaserAccountPayablesController.getAllPurchaserAccountPayables);
router9.get("/purchaser/:purchaserId", purchaserAccountPayablesController.getAccountPayablesByPurchaser);
router9.get("/account-payable/:accountPayableId", purchaserAccountPayablesController.getPurchasersByAccountPayable);
router9.get("/stats", purchaserAccountPayablesController.getPurchaserAccountPayableStats);
router9.post("/", createValidationMiddleware(insertPurchaserAccountPayableJunctionSchema), purchaserAccountPayablesController.createPurchaserAccountPayable);
router9.delete("/:id", purchaserAccountPayablesController.deletePurchaserAccountPayable);
router9.delete("/purchaser/:purchaserId/account-payable/:accountPayableId", purchaserAccountPayablesController.deletePurchaserAccountPayableByIds);
var purchaser_account_payables_default = router9;

// src/routes/invoices.ts
import { Router as Router10 } from "express";

// src/services/invoicesService.ts
init_schema();
init_db();
import { eq as eq12, desc as desc11, sql as sql12, count as count10, or as or11, like as like6 } from "drizzle-orm";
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
      }).from(invoices).leftJoin(accountReceivables, eq12(invoices.account_receivable_id, accountReceivables.id)).orderBy(desc11(invoices.created_at)).$dynamic();
      if (filters?.search) {
        query = query.where(
          or11(
            like6(invoices.invoice_number, `%${filters.search}%`),
            like6(accountReceivables.name, `%${filters.search}%`),
            like6(accountReceivables.number, `%${filters.search}%`)
          )
        );
      }
      if (filters?.status) {
        query = query.where(
          eq12(invoices.status, filters.status)
        );
      }
      if (filters?.account_receivable_id) {
        query = query.where(eq12(invoices.account_receivable_id, filters.account_receivable_id));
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
      }).from(invoices).leftJoin(accountReceivables, eq12(invoices.account_receivable_id, accountReceivables.id)).where(eq12(invoices.id, id));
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
      }).from(invoiceProductJunction).leftJoin(productsInventory, eq12(invoiceProductJunction.product_id, productsInventory.id)).where(eq12(invoiceProductJunction.invoice_id, id)).orderBy(desc11(invoiceProductJunction.created_at));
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
      const [totalInvoices] = await db.select({ count: count10() }).from(invoices);
      const statusBreakdown = await db.select({
        status: invoices.status,
        count: count10(invoices.id)
      }).from(invoices).groupBy(invoices.status);
      const totalAmount = await db.select({
        total: sql12`COALESCE(SUM(${invoices.total_amount}), 0)`
      }).from(invoices);
      const accountReceivableBreakdown = await db.select({
        account_receivable_id: invoices.account_receivable_id,
        account_receivable_name: accountReceivables.name,
        invoice_count: count10(invoices.id),
        total_amount: sql12`COALESCE(SUM(${invoices.total_amount}), 0)`
      }).from(invoices).leftJoin(accountReceivables, eq12(invoices.account_receivable_id, accountReceivables.id)).groupBy(invoices.account_receivable_id, accountReceivables.name).orderBy(desc11(count10(invoices.id)));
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
      const [updatedInvoice] = await db.update(invoices).set({ ...processedInvoice, updated_at: /* @__PURE__ */ new Date() }).where(eq12(invoices.id, id)).returning();
      return updatedInvoice || null;
    } catch (error) {
      console.error("Error in updateInvoice service:", error);
      throw error;
    }
  },
  // Delete invoice
  async deleteInvoice(id) {
    try {
      await db.delete(invoiceProductJunction).where(eq12(invoiceProductJunction.invoice_id, id));
      const result = await db.delete(invoices).where(eq12(invoices.id, id));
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
import { z as z11 } from "zod";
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
      if (error instanceof z11.ZodError) {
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
      if (error instanceof z11.ZodError) {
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
var router10 = Router10();
router10.use(authenticateToken);
router10.get("/", invoicesController.getAllInvoices);
router10.get("/stats", invoicesController.getInvoiceStats);
router10.get("/:id", invoicesController.getInvoiceById);
router10.post("/", createValidationMiddleware(insertInvoiceSchema), invoicesController.createInvoice);
router10.put("/:id", createValidationMiddleware(insertInvoiceSchema.partial()), invoicesController.updateInvoice);
router10.delete("/:id", invoicesController.deleteInvoice);
var invoices_default = router10;

// src/routes/invoice-products.ts
import { Router as Router11 } from "express";

// src/services/invoiceProductsService.ts
init_schema();
init_db();
import { eq as eq13, desc as desc12, sql as sql13, count as count11, and as and11 } from "drizzle-orm";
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
      }).from(invoiceProductJunction).leftJoin(invoices, eq13(invoiceProductJunction.invoice_id, invoices.id)).leftJoin(accountReceivables, eq13(invoices.account_receivable_id, accountReceivables.id)).leftJoin(productsInventory, eq13(invoiceProductJunction.product_id, productsInventory.id)).orderBy(desc12(invoiceProductJunction.created_at)).$dynamic();
      if (filters?.invoiceId) {
        query = query.where(eq13(invoiceProductJunction.invoice_id, filters.invoiceId));
      }
      if (filters?.productId) {
        query = query.where(eq13(invoiceProductJunction.product_id, filters.productId));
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
      }).from(invoiceProductJunction).leftJoin(productsInventory, eq13(invoiceProductJunction.product_id, productsInventory.id)).where(eq13(invoiceProductJunction.invoice_id, invoiceId)).orderBy(desc12(invoiceProductJunction.created_at));
      return products;
    } catch (error) {
      console.error("Error in getProductsByInvoice service:", error);
      throw error;
    }
  },
  // Get invoice-product statistics
  async getInvoiceProductStats() {
    try {
      const [totalRelationships] = await db.select({ count: count11() }).from(invoiceProductJunction);
      const invoiceStats = await db.select({
        invoice_id: invoiceProductJunction.invoice_id,
        invoice_number: invoices.invoice_number,
        product_count: count11(invoiceProductJunction.product_id),
        total_amount: sql13`COALESCE(SUM(${invoiceProductJunction.amount_of_product}), 0)`
      }).from(invoiceProductJunction).leftJoin(invoices, eq13(invoiceProductJunction.invoice_id, invoices.id)).groupBy(invoiceProductJunction.invoice_id, invoices.invoice_number).orderBy(desc12(count11(invoiceProductJunction.product_id)));
      const productStats = await db.select({
        product_id: invoiceProductJunction.product_id,
        product_name: productsInventory.name,
        invoice_count: count11(invoiceProductJunction.invoice_id),
        total_units: sql13`COALESCE(SUM(${invoiceProductJunction.units_of_product}), 0)`,
        total_amount: sql13`COALESCE(SUM(${invoiceProductJunction.amount_of_product}), 0)`
      }).from(invoiceProductJunction).leftJoin(productsInventory, eq13(invoiceProductJunction.product_id, productsInventory.id)).groupBy(invoiceProductJunction.product_id, productsInventory.name).orderBy(desc12(count11(invoiceProductJunction.invoice_id)));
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
      const [updatedRelationship] = await db.update(invoiceProductJunction).set({ ...processedRelationship, updated_at: /* @__PURE__ */ new Date() }).where(eq13(invoiceProductJunction.id, id)).returning();
      return updatedRelationship || null;
    } catch (error) {
      console.error("Error in updateInvoiceProduct service:", error);
      throw error;
    }
  },
  // Delete invoice-product relationship by ID
  async deleteInvoiceProduct(id) {
    try {
      const result = await db.delete(invoiceProductJunction).where(eq13(invoiceProductJunction.id, id));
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
        and11(
          eq13(invoiceProductJunction.invoice_id, invoiceId),
          eq13(invoiceProductJunction.product_id, productId)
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
        and11(
          eq13(invoiceProductJunction.invoice_id, invoiceId),
          eq13(invoiceProductJunction.product_id, productId)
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
import { z as z12 } from "zod";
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
      if (error instanceof z12.ZodError) {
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
      if (error instanceof z12.ZodError) {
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
var router11 = Router11();
router11.use(authenticateToken);
router11.get("/", invoiceProductsController.getAllInvoiceProducts);
router11.get("/invoice/:invoiceId", invoiceProductsController.getProductsByInvoice);
router11.get("/stats", invoiceProductsController.getInvoiceProductStats);
router11.post("/", createValidationMiddleware(insertInvoiceProductJunctionSchema), invoiceProductsController.createInvoiceProduct);
router11.put("/:id", createValidationMiddleware(insertInvoiceProductJunctionSchema.partial()), invoiceProductsController.updateInvoiceProduct);
router11.delete("/:id", invoiceProductsController.deleteInvoiceProduct);
router11.delete("/invoice/:invoiceId/product/:productId", invoiceProductsController.deleteInvoiceProductByInvoiceAndProduct);
var invoice_products_default = router11;

// src/routes/transactions.ts
import { Router as Router12 } from "express";

// src/services/transactionsService.ts
init_schema();
init_batchInventoryService();
init_db();
import { alias as alias3 } from "drizzle-orm/pg-core";
import { eq as eq14, desc as desc13, asc as asc3, sql as sql14, count as count12, and as and12, or as or13, like as like7, gte as gte2, lte, inArray as inArray8, isNotNull as isNotNull2, isNull as isNull2, ne as ne2 } from "drizzle-orm";
var sourceAccounts2 = alias3(accounts, "sourceAccounts");
var destAccounts2 = alias3(accounts, "destAccounts");
var freightSourceAccounts2 = alias3(accounts, "freightSourceAccounts");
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
  return or13(
    inArray8(transactions.company_id, companyIds),
    and12(
      isNull2(transactions.company_id),
      inArray8(transactions.type, [...PAYMENT_TYPES_FOR_SCOPE]),
      or13(
        sql14`${transactions.account_payable_id} IN (
          SELECT DISTINCT t2.account_payable_id FROM transactions t2
          WHERE t2.company_id IN (${sql14.join(
          companyIds.map((id) => sql14`${id}`),
          sql14`, `
        )})
            AND t2.account_payable_id IS NOT NULL
        )`,
        sql14`${transactions.account_payable_id} IN (
          SELECT DISTINCT app.account_payable_id
          FROM account_payable_production_junction app
          INNER JOIN products_inventory p ON p.id = app.product_id
          WHERE p.company_id IN (${sql14.join(
          companyIds.map((id) => sql14`${id}`),
          sql14`, `
        )})
        )`,
        sql14`${transactions.account_receivable_id} IN (
          SELECT DISTINCT t2.account_receivable_id FROM transactions t2
          WHERE t2.company_id IN (${sql14.join(
          companyIds.map((id) => sql14`${id}`),
          sql14`, `
        )})
            AND t2.account_receivable_id IS NOT NULL
        )`,
        sql14`${transactions.account_receivable_id} IN (
          SELECT DISTINCT arc.account_receivable_id
          FROM account_receivable_company_balances arc
          WHERE arc.company_id IN (${sql14.join(
          companyIds.map((id) => sql14`${id}`),
          sql14`, `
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
    eq14(transactions.account_payable_id, params.accountPayableId),
    inArray8(transactions.type, [...AP_BILL_TYPES]),
    sql14`CAST(${transactions.remaining_payment} AS NUMERIC) > 0`
  ];
  if (params.stockDestination === "warehouse") {
    filters.push(eq14(transactions.stock_destination, "warehouse"));
  } else if (params.accountReceivableId) {
    filters.push(eq14(transactions.account_receivable_id, params.accountReceivableId));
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
  }).from(transactions).where(and12(...filters)).orderBy(asc3(transactions.created_at), asc3(transactions.id));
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
      updated_at: sql14`now()`
    }).where(eq14(transactions.id, bill.id));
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
      updated_at: sql14`now()`
    }).where(eq14(transactions.id, bill.id));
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
  const companyFilter = params.companyId ? eq14(transactions.company_id, params.companyId) : void 0;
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
    and12(
      eq14(transactions.account_receivable_id, params.accountReceivableId),
      inArray8(transactions.type, [...AR_BILL_TYPES]),
      sql14`CAST(${transactions.remaining_payment} AS NUMERIC) > 0`,
      companyFilter
    )
  ).orderBy(asc3(transactions.created_at), asc3(transactions.id));
  const settlements = await dbCtx.select({
    id: transactions.id,
    remaining_payment: transactions.remaining_payment,
    created_at: transactions.created_at
  }).from(transactions).where(
    and12(
      eq14(transactions.account_receivable_id, params.accountReceivableId),
      inArray8(transactions.type, [...AR_FREIGHT_SETTLEMENT_TYPES]),
      sql14`CAST(${transactions.remaining_payment} AS NUMERIC) > 0`,
      companyFilter
    )
  ).orderBy(asc3(transactions.created_at), asc3(transactions.id));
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
      updated_at: sql14`now()`
    }).where(eq14(transactions.id, bill.id));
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
      updated_at: sql14`now()`
    }).where(eq14(transactions.id, bill.id));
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
      updated_at: sql14`now()`
    }).where(eq14(transactions.id, row.id));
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
          conditions.push(eq14(transactions.type, types[0]));
        } else if (types.length > 1) {
          conditions.push(inArray8(transactions.type, types));
        }
        if (!types.includes(MIGRATION_OPENING_TYPE)) {
          conditions.push(ne2(transactions.type, MIGRATION_OPENING_TYPE));
        }
      } else {
        conditions.push(ne2(transactions.type, MIGRATION_OPENING_TYPE));
      }
      if (filters?.account_payable_id) {
        conditions.push(eq14(transactions.account_payable_id, filters.account_payable_id));
      }
      if (filters?.account_receivable_id) {
        conditions.push(eq14(transactions.account_receivable_id, filters.account_receivable_id));
      }
      if (filters?.company_id) {
        conditions.push(eq14(transactions.company_id, filters.company_id));
      } else if (filters?.company_ids) {
        if (filters.company_ids.length === 0) {
          return [];
        }
        conditions.push(companyIdsScopeCondition(filters.company_ids));
      }
      if (filters?.agency_id) {
        conditions.push(
          sql14`${transactions.account_receivable_id} IN (
            SELECT ${accountReceivables.id} FROM ${accountReceivables}
            WHERE ${accountReceivables.agency_id} = ${filters.agency_id}
          )`
        );
      }
      if (filters?.product_id) {
        conditions.push(
          sql14`EXISTS (
            SELECT 1 FROM ${transactionProductJunction}
            WHERE ${transactionProductJunction.transaction_id} = ${transactions.id}
              AND ${transactionProductJunction.product_id} = ${filters.product_id}
          )`
        );
      }
      if (filters?.site_purchases === "true") {
        conditions.push(isNotNull2(transactions.account_receivable_id));
        conditions.push(
          inArray8(transactions.type, [
            "purchase",
            "advance_purchase_inventory",
            "dispatch_purchase"
          ])
        );
      }
      if (filters?.stock_destination) {
        if (filters.stock_destination === "client") {
          conditions.push(
            or13(
              eq14(transactions.stock_destination, "client"),
              and12(
                inArray8(transactions.type, [
                  "sale_return",
                  "purchase_return",
                  "dispatch_sale_return",
                  "dispatch_purchase_return"
                ]),
                sql14`(${transactions.description} ILIKE ${"%Client dispatch%"} OR ${transactions.description} ILIKE ${"%dispatch%"})`
              )
            )
          );
        } else {
          conditions.push(
            eq14(transactions.stock_destination, filters.stock_destination)
          );
        }
      }
      if (filters?.purchaser_id) {
        conditions.push(eq14(transactions.purchaser_id, filters.purchaser_id));
      }
      if (filters?.source_account_id) {
        conditions.push(eq14(transactions.source_account_id, filters.source_account_id));
      }
      if (filters?.destination_account_id) {
        conditions.push(eq14(transactions.destination_account_id, filters.destination_account_id));
      }
      if (filters?.mode_of_payment) {
        conditions.push(eq14(transactions.mode_of_payment, filters.mode_of_payment));
      }
      if (filters?.date_from) {
        conditions.push(gte2(transactions.date, new Date(filters.date_from)));
      }
      if (filters?.date_to) {
        conditions.push(lte(transactions.date, new Date(filters.date_to)));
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
      }).from(transactions).leftJoin(sourceAccounts2, eq14(transactions.source_account_id, sourceAccounts2.id)).leftJoin(destAccounts2, eq14(transactions.destination_account_id, destAccounts2.id)).leftJoin(freightSourceAccounts2, eq14(transactions.freight_source_account_id, freightSourceAccounts2.id)).leftJoin(accountPayables, eq14(transactions.account_payable_id, accountPayables.id)).leftJoin(accountReceivables, eq14(transactions.account_receivable_id, accountReceivables.id)).leftJoin(purchasers, eq14(transactions.purchaser_id, purchasers.id)).leftJoin(users, eq14(transactions.user_id, users.id)).orderBy(desc13(transactions.created_at));
      let transactionsList;
      if (conditions.length > 0) {
        transactionsList = await baseQuery.where(and12(...conditions));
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
          }).from(transactionProductJunction).leftJoin(productsInventory, eq14(transactionProductJunction.product_id, productsInventory.id)).leftJoin(companies, eq14(transactionProductJunction.company_id, companies.id)).where(inArray8(transactionProductJunction.transaction_id, transactionIds));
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
      const [transaction] = await db.select().from(transactions).where(eq14(transactions.id, id));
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
      }).from(transactions).leftJoin(sourceAccounts2, eq14(transactions.source_account_id, sourceAccounts2.id)).leftJoin(destAccounts2, eq14(transactions.destination_account_id, destAccounts2.id)).leftJoin(freightSourceAccounts2, eq14(transactions.freight_source_account_id, freightSourceAccounts2.id)).leftJoin(accountPayables, eq14(transactions.account_payable_id, accountPayables.id)).leftJoin(accountReceivables, eq14(transactions.account_receivable_id, accountReceivables.id)).leftJoin(purchasers, eq14(transactions.purchaser_id, purchasers.id)).leftJoin(users, eq14(transactions.user_id, users.id)).where(eq14(transactions.id, id));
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
        }).from(transactionProductJunction).leftJoin(productsInventory, eq14(transactionProductJunction.product_id, productsInventory.id)).leftJoin(companies, eq14(transactionProductJunction.company_id, companies.id)).where(eq14(transactionProductJunction.transaction_id, id)).orderBy(transactionProductJunction.created_at);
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
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq14(accounts.id, processedTransaction.source_account_id));
        const [destAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq14(accounts.id, processedTransaction.destination_account_id));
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
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, processedTransaction.source_account_id));
          await db.update(accounts).set({
            balance: newDestBalance,
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, processedTransaction.destination_account_id));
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
            eq14(transactions.account_payable_id, processedTransaction.account_payable_id),
            inArray8(transactions.type, [...AP_BILL_TYPES]),
            isNotNull2(transactions.company_id)
          ];
          if (payWarehouse) {
            billCompanyFilters.push(eq14(transactions.stock_destination, "warehouse"));
          } else if (paySite) {
            billCompanyFilters.push(eq14(transactions.account_receivable_id, payArId));
          }
          const [bucketBill] = await db.select({ company_id: transactions.company_id }).from(transactions).where(and12(...billCompanyFilters)).orderBy(desc13(transactions.created_at)).limit(1);
          let resolvedCompanyId = bucketBill?.company_id ? String(bucketBill.company_id).trim() : "";
          if (!resolvedCompanyId) {
            const [anyBill] = await db.select({ company_id: transactions.company_id }).from(transactions).where(
              and12(
                eq14(
                  transactions.account_payable_id,
                  processedTransaction.account_payable_id
                ),
                isNotNull2(transactions.company_id)
              )
            ).orderBy(desc13(transactions.created_at)).limit(1);
            resolvedCompanyId = anyBill?.company_id ? String(anyBill.company_id).trim() : "";
          }
          if (resolvedCompanyId) {
            processedTransaction.company_id = resolvedCompanyId;
          }
        }
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq14(accounts.id, processedTransaction.source_account_id));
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
          updated_at: sql14`now()`
        }).where(eq14(accounts.id, processedTransaction.source_account_id));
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
            and12(
              inArray8(transactions.type, [
                "pay_able",
                "pay_able_client",
                "advance_purchase_payment"
              ]),
              sql14`${transactions.payment_invoice_number} IS NOT NULL`,
              sql14`${transactions.payment_invoice_number} != ''`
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
            updated_at: sql14`now()`
          }).where(eq14(transactions.id, newTransaction2.id));
        }
        newTransaction2.payment_invoice_number = finalPaymentInvoiceNumber || void 0;
        await db.update(transactions).set({
          total_amount: accountPayableBalance.toFixed(2),
          paid_amount: paymentAmount.toFixed(2),
          remaining_payment: remainingAfterPayment.toFixed(2),
          opening_balance: sourceBalance.toString(),
          closing_balance: newSourceBalance.toString(),
          updated_at: sql14`now()`
        }).where(eq14(transactions.id, newTransaction2.id));
        const [accountPayable] = await db.select({
          id: accountPayables.id,
          balance: accountPayables.balance
        }).from(accountPayables).where(eq14(accountPayables.id, processedTransaction.account_payable_id));
        const currentPayableBalance = accountPayable?.balance !== null && accountPayable?.balance !== void 0 ? parseFloat(accountPayable.balance.toString()) : 0;
        const newPayableBalance = currentPayableBalance - paymentAmount;
        await db.update(accountPayables).set({
          balance: newPayableBalance.toFixed(2),
          updated_at: sql14`now()`
        }).where(eq14(accountPayables.id, processedTransaction.account_payable_id));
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
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq14(accounts.id, processedTransaction.source_account_id));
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
          updated_at: sql14`now()`
        }).where(eq14(accounts.id, processedTransaction.source_account_id));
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
            and12(
              inArray8(transactions.type, [
                "pay_able",
                "pay_able_client",
                "advance_purchase_payment"
              ]),
              sql14`${transactions.payment_invoice_number} IS NOT NULL`,
              sql14`${transactions.payment_invoice_number} != ''`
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
            updated_at: sql14`now()`
          }).where(eq14(transactions.id, newTransaction2.id));
        }
        newTransaction2.payment_invoice_number = finalPaymentInvoiceNumber || void 0;
        await db.update(transactions).set({
          total_amount: Math.abs(accountReceivableBalance).toFixed(2),
          // Store as positive
          paid_amount: paymentAmount.toFixed(2),
          remaining_payment: remainingAfterPayment.toFixed(2),
          opening_balance: sourceBalance.toString(),
          closing_balance: newSourceBalance.toString(),
          updated_at: sql14`now()`
        }).where(eq14(transactions.id, newTransaction2.id));
        const [accountReceivable] = await db.select({
          id: accountReceivables.id,
          balance: accountReceivables.balance
        }).from(accountReceivables).where(eq14(accountReceivables.id, processedTransaction.account_receivable_id));
        const currentReceivableBalance = accountReceivable?.balance !== null && accountReceivable?.balance !== void 0 ? parseFloat(accountReceivable.balance.toString()) : 0;
        const newReceivableBalance = currentReceivableBalance + paymentAmount;
        await db.update(accountReceivables).set({
          balance: newReceivableBalance.toFixed(2),
          updated_at: sql14`now()`
        }).where(eq14(accountReceivables.id, processedTransaction.account_receivable_id));
        return newTransaction2;
      }
      if (processedTransaction.type === "receive_able" && processedTransaction.destination_account_id && processedTransaction.account_receivable_id && processedTransaction.paid_amount) {
        const receiptAmount = parseFloat(processedTransaction.paid_amount.toString());
        const receiptCompanyId = typeof processedTransaction.company_id === "string" ? processedTransaction.company_id.trim() : "";
        if (!receiptCompanyId) {
          throw new Error("Company is required for client receipts");
        }
        const [receiptCompany] = await db.select({ id: companies.id }).from(companies).where(eq14(companies.id, receiptCompanyId));
        if (!receiptCompany) {
          throw new Error("Selected company was not found");
        }
        processedTransaction.company_id = receiptCompanyId;
        const [destAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq14(accounts.id, processedTransaction.destination_account_id));
        if (!destAccount) {
          throw new Error("Destination account not found");
        }
        const destBalance = parseFloat(destAccount.balance.toString());
        const newDestBalance = destBalance + receiptAmount;
        const [accountReceivable] = await db.select({
          id: accountReceivables.id,
          balance: accountReceivables.balance
        }).from(accountReceivables).where(eq14(accountReceivables.id, processedTransaction.account_receivable_id));
        const currentReceivableBalance = accountReceivable?.balance !== null && accountReceivable?.balance !== void 0 ? parseFloat(accountReceivable.balance.toString()) : 0;
        const remainingAfterReceipt = currentReceivableBalance - receiptAmount;
        processedTransaction.total_amount = currentReceivableBalance.toFixed(2);
        processedTransaction.paid_amount = receiptAmount.toFixed(2);
        processedTransaction.remaining_payment = remainingAfterReceipt.toFixed(2);
        processedTransaction.opening_balance = destBalance.toString();
        processedTransaction.closing_balance = newDestBalance.toString();
        await db.update(accounts).set({
          balance: newDestBalance,
          updated_at: sql14`now()`
        }).where(eq14(accounts.id, processedTransaction.destination_account_id));
        const [newTransaction2] = await db.insert(transactions).values(processedTransaction).returning();
        const receiptInvoiceNumber = processedTransaction.receipt_invoice_number?.trim();
        let finalReceiptInvoiceNumber = receiptInvoiceNumber;
        if (!receiptInvoiceNumber || receiptInvoiceNumber === "") {
          const [lastReceipt] = await db.select({ receipt_invoice_number: transactions.receipt_invoice_number }).from(transactions).where(eq14(transactions.type, "receive_able")).orderBy(desc13(transactions.created_at), desc13(transactions.id)).limit(1);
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
            updated_at: sql14`now()`
          }).where(eq14(transactions.id, newTransaction2.id));
        }
        newTransaction2.receipt_invoice_number = finalReceiptInvoiceNumber || void 0;
        await db.update(transactions).set({
          total_amount: currentReceivableBalance.toFixed(2),
          paid_amount: receiptAmount.toFixed(2),
          remaining_payment: remainingAfterReceipt.toFixed(2),
          opening_balance: destBalance.toString(),
          closing_balance: newDestBalance.toString(),
          company_id: receiptCompanyId,
          updated_at: sql14`now()`
        }).where(eq14(transactions.id, newTransaction2.id));
        await db.update(accountReceivables).set({
          balance: remainingAfterReceipt.toFixed(2),
          updated_at: sql14`now()`
        }).where(eq14(accountReceivables.id, processedTransaction.account_receivable_id));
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
        const [destAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq14(accounts.id, processedTransaction.destination_account_id));
        if (!destAccount) {
          throw new Error("Destination account not found");
        }
        const destBalance = parseFloat(destAccount.balance.toString());
        const newDestBalance = destBalance + receiptAmount;
        const [accountPayable] = await db.select({
          id: accountPayables.id,
          balance: accountPayables.balance
        }).from(accountPayables).where(eq14(accountPayables.id, processedTransaction.account_payable_id));
        const currentPayableBalance = accountPayable?.balance !== null && accountPayable?.balance !== void 0 ? parseFloat(accountPayable.balance.toString()) : 0;
        const remainingAfterReceipt = currentPayableBalance + receiptAmount;
        processedTransaction.total_amount = Math.abs(currentPayableBalance).toFixed(2);
        processedTransaction.paid_amount = receiptAmount.toFixed(2);
        processedTransaction.remaining_payment = remainingAfterReceipt.toFixed(2);
        processedTransaction.opening_balance = destBalance.toString();
        processedTransaction.closing_balance = newDestBalance.toString();
        await db.update(accounts).set({
          balance: newDestBalance,
          updated_at: sql14`now()`
        }).where(eq14(accounts.id, processedTransaction.destination_account_id));
        const [newTransaction2] = await db.insert(transactions).values(processedTransaction).returning();
        const receiptInvoiceNumber = processedTransaction.receipt_invoice_number?.trim();
        let finalReceiptInvoiceNumber = receiptInvoiceNumber;
        if (!receiptInvoiceNumber || receiptInvoiceNumber === "") {
          const allReceipts = await db.select({ receipt_invoice_number: transactions.receipt_invoice_number }).from(transactions).where(
            and12(
              or13(
                eq14(transactions.type, "receive_able"),
                eq14(transactions.type, "receive_able_vendor")
              ),
              sql14`${transactions.receipt_invoice_number} IS NOT NULL`,
              sql14`${transactions.receipt_invoice_number} != ''`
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
            updated_at: sql14`now()`
          }).where(eq14(transactions.id, newTransaction2.id));
        }
        newTransaction2.receipt_invoice_number = finalReceiptInvoiceNumber || void 0;
        await db.update(transactions).set({
          total_amount: Math.abs(currentPayableBalance).toFixed(2),
          // Store as positive
          paid_amount: receiptAmount.toFixed(2),
          remaining_payment: remainingAfterReceipt.toFixed(2),
          opening_balance: destBalance.toString(),
          closing_balance: newDestBalance.toString(),
          updated_at: sql14`now()`
        }).where(eq14(transactions.id, newTransaction2.id));
        await db.update(accountPayables).set({
          balance: remainingAfterReceipt.toFixed(2),
          updated_at: sql14`now()`
        }).where(eq14(accountPayables.id, processedTransaction.account_payable_id));
        return newTransaction2;
      }
      if (processedTransaction.type === "advance_purchase_payment" && processedTransaction.source_account_id && processedTransaction.account_payable_id && processedTransaction.paid_amount) {
        if (!processedTransaction.account_receivable_id) {
          throw new Error("Account receivable is required for advance purchase payment");
        }
        const paymentAmount = parseFloat(processedTransaction.paid_amount.toString());
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq14(accounts.id, processedTransaction.source_account_id));
        if (!sourceAccount) {
          throw new Error("Source account not found");
        }
        const [taggedReceivable] = await db.select({ id: accountReceivables.id }).from(accountReceivables).where(eq14(accountReceivables.id, processedTransaction.account_receivable_id));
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
          updated_at: sql14`now()`
        }).where(eq14(accounts.id, processedTransaction.source_account_id));
        const [newTransaction2] = await db.insert(transactions).values(processedTransaction).returning();
        const paymentInvoiceNumber = processedTransaction.payment_invoice_number?.trim();
        let finalPaymentInvoiceNumber = paymentInvoiceNumber;
        if (!paymentInvoiceNumber || paymentInvoiceNumber === "") {
          const allPayments = await db.select({ payment_invoice_number: transactions.payment_invoice_number }).from(transactions).where(
            and12(
              inArray8(transactions.type, [
                "pay_able",
                "pay_able_client",
                "advance_purchase_payment"
              ]),
              sql14`${transactions.payment_invoice_number} IS NOT NULL`,
              sql14`${transactions.payment_invoice_number} != ''`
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
            updated_at: sql14`now()`
          }).where(eq14(transactions.id, newTransaction2.id));
        }
        newTransaction2.payment_invoice_number = finalPaymentInvoiceNumber || void 0;
        const [accountPayable] = await db.select({
          id: accountPayables.id,
          balance: accountPayables.balance
        }).from(accountPayables).where(eq14(accountPayables.id, processedTransaction.account_payable_id));
        const currentPayableBalance = accountPayable?.balance !== null && accountPayable?.balance !== void 0 ? parseFloat(accountPayable.balance.toString()) : 0;
        const newPayableBalance = currentPayableBalance - paymentAmount;
        await db.update(accountPayables).set({
          balance: newPayableBalance.toFixed(2),
          updated_at: sql14`now()`
        }).where(eq14(accountPayables.id, processedTransaction.account_payable_id));
        return newTransaction2;
      }
      if (processedTransaction.type === "advance_sale_payment" && processedTransaction.destination_account_id && processedTransaction.account_receivable_id && processedTransaction.paid_amount) {
        const receiptAmount = parseFloat(processedTransaction.paid_amount.toString());
        const advanceCompanyId = typeof processedTransaction.company_id === "string" ? processedTransaction.company_id.trim() : "";
        if (!advanceCompanyId) {
          throw new Error("Company is required for advance payment from client");
        }
        const [advanceCompany] = await db.select({ id: companies.id }).from(companies).where(eq14(companies.id, advanceCompanyId));
        if (!advanceCompany) {
          throw new Error("Selected company was not found");
        }
        processedTransaction.company_id = advanceCompanyId;
        const [destAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq14(accounts.id, processedTransaction.destination_account_id));
        if (!destAccount) {
          throw new Error("Destination account not found");
        }
        const destBalance = parseFloat(destAccount.balance.toString());
        const newDestBalance = destBalance + receiptAmount;
        const [accountReceivable] = await db.select({
          id: accountReceivables.id,
          balance: accountReceivables.balance
        }).from(accountReceivables).where(eq14(accountReceivables.id, processedTransaction.account_receivable_id));
        const currentReceivableBalance = accountReceivable?.balance !== null && accountReceivable?.balance !== void 0 ? parseFloat(accountReceivable.balance.toString()) : 0;
        const remainingAfterReceipt = currentReceivableBalance - receiptAmount;
        processedTransaction.total_amount = receiptAmount.toFixed(2);
        processedTransaction.paid_amount = receiptAmount.toFixed(2);
        processedTransaction.remaining_payment = "0.00";
        processedTransaction.opening_balance = destBalance.toString();
        processedTransaction.closing_balance = newDestBalance.toString();
        await db.update(accounts).set({
          balance: newDestBalance,
          updated_at: sql14`now()`
        }).where(eq14(accounts.id, processedTransaction.destination_account_id));
        const [newTransaction2] = await db.insert(transactions).values(processedTransaction).returning();
        const receiptInvoiceNumber = processedTransaction.receipt_invoice_number?.trim();
        let finalReceiptInvoiceNumber = receiptInvoiceNumber;
        if (!receiptInvoiceNumber || receiptInvoiceNumber === "") {
          const allReceipts = await db.select({ receipt_invoice_number: transactions.receipt_invoice_number }).from(transactions).where(
            and12(
              eq14(transactions.type, "advance_sale_payment"),
              sql14`${transactions.receipt_invoice_number} IS NOT NULL`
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
            updated_at: sql14`now()`
          }).where(eq14(transactions.id, newTransaction2.id));
          newTransaction2.receipt_invoice_number = finalReceiptInvoiceNumber;
        }
        await db.update(accountReceivables).set({
          balance: remainingAfterReceipt.toFixed(2),
          updated_at: sql14`now()`
        }).where(eq14(accountReceivables.id, processedTransaction.account_receivable_id));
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
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq14(accounts.id, processedTransaction.source_account_id));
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
          updated_at: sql14`now()`
        }).where(eq14(accounts.id, processedTransaction.source_account_id));
        const [newTransaction2] = await db.insert(transactions).values(processedTransaction).returning();
        return newTransaction2;
      }
      if (processedTransaction.type === "deposit" && processedTransaction.destination_account_id && processedTransaction.paid_amount) {
        const depositAmount = parseFloat(processedTransaction.paid_amount.toString());
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq14(accounts.id, processedTransaction.destination_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const newBalance = currentBalance + depositAmount;
          processedTransaction.opening_balance = currentBalance.toString();
          processedTransaction.closing_balance = newBalance.toString();
          processedTransaction.total_amount = processedTransaction.paid_amount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, processedTransaction.destination_account_id));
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
      const [existingTransaction] = await db.select().from(transactions).where(eq14(transactions.id, id));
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
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq14(accounts.id, processedTransaction.destination_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const depositAmount = parseFloat(processedTransaction.paid_amount.toString());
          const newBalance = currentBalance + depositAmount;
          processedTransaction.opening_balance = currentBalance.toString();
          processedTransaction.closing_balance = newBalance.toString();
          processedTransaction.total_amount = processedTransaction.paid_amount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, processedTransaction.destination_account_id));
        }
      }
      const expenseTypes = ["payroll", "fixed_utility", "fixed_expense", "miscellaneous"];
      if (expenseTypes.includes(processedTransaction.type) && processedTransaction.source_account_id && processedTransaction.paid_amount) {
        const expenseAmount = parseFloat(processedTransaction.paid_amount.toString());
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq14(accounts.id, processedTransaction.source_account_id));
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
          updated_at: sql14`now()`
        }).where(eq14(accounts.id, processedTransaction.source_account_id));
      }
      if (processedTransaction.type === "transfer" && processedTransaction.source_account_id && processedTransaction.destination_account_id && processedTransaction.paid_amount) {
        const transferAmount = parseFloat(processedTransaction.paid_amount.toString());
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq14(accounts.id, processedTransaction.source_account_id));
        const [destAccount] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq14(accounts.id, processedTransaction.destination_account_id));
        if (sourceAccount && destAccount) {
          const sourceBalance = parseFloat(sourceAccount.balance.toString());
          const destBalance = parseFloat(destAccount.balance.toString());
          const newSourceBalance = sourceBalance - transferAmount;
          const newDestBalance = destBalance + transferAmount;
          processedTransaction.opening_balance = sourceBalance.toString();
          processedTransaction.closing_balance = newSourceBalance.toString();
          await db.update(accounts).set({
            balance: newSourceBalance,
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, processedTransaction.source_account_id));
          await db.update(accounts).set({
            balance: newDestBalance,
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, processedTransaction.destination_account_id));
        }
      }
      const [updatedTransaction] = await db.update(transactions).set({
        ...processedTransaction,
        updated_at: sql14`now()`
      }).where(eq14(transactions.id, id)).returning();
      return updatedTransaction || null;
    } catch (error) {
      console.error("Error in updateTransaction service:", error);
      throw error;
    }
  },
  // Delete transaction
  async deleteTransaction(id) {
    try {
      const [existingTransaction] = await db.select().from(transactions).where(eq14(transactions.id, id));
      if (!existingTransaction) {
        return {
          success: false,
          message: "Transaction not found"
        };
      }
      if (existingTransaction.type === "transfer_out" || existingTransaction.type === "transfer_in") {
        const relatedTransactionType = existingTransaction.type === "transfer_out" ? "transfer_in" : "transfer_out";
        const whereConditions = [eq14(transactions.type, relatedTransactionType)];
        if (existingTransaction.total_amount) {
          whereConditions.push(eq14(transactions.total_amount, existingTransaction.total_amount));
        }
        if (existingTransaction.date) {
          whereConditions.push(eq14(transactions.date, existingTransaction.date));
        }
        const [relatedTransaction] = whereConditions.length > 1 ? await db.select().from(transactions).where(and12(...whereConditions)) : await db.select().from(transactions).where(whereConditions[0]);
        if (relatedTransaction) {
          await this.reverseTransactionBalance(existingTransaction);
          await this.reverseTransactionBalance(relatedTransaction);
          await db.delete(transactions).where(eq14(transactions.id, id));
          await db.delete(transactions).where(eq14(transactions.id, relatedTransaction.id));
          return {
            success: true,
            message: "Transfer transaction deleted successfully (both transfer out and transfer in)"
          };
        } else {
          await this.reverseTransactionBalance(existingTransaction);
          const result2 = await db.delete(transactions).where(eq14(transactions.id, id));
          const deleted2 = (result2.rowCount ?? 0) > 0;
          return {
            success: deleted2,
            message: deleted2 ? "Transfer transaction deleted successfully" : "Transaction not found"
          };
        }
      }
      await this.reverseTransactionBalance(existingTransaction);
      const result = await db.delete(transactions).where(eq14(transactions.id, id));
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
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq14(accounts.id, transaction.destination_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const depositAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance - depositAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, transaction.destination_account_id));
        }
      }
      if (transaction.type === "deposit" && transaction.source_account_id && transaction.paid_amount && !transaction.destination_account_id) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq14(accounts.id, transaction.source_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const depositAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance - depositAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, transaction.source_account_id));
        }
      }
      if (transaction.type === "deposit" && transaction.destination_account_id && transaction.total_amount && !transaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq14(accounts.id, transaction.destination_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const depositAmount = parseFloat(transaction.total_amount.toString());
          const newBalance = currentBalance - depositAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, transaction.destination_account_id));
        }
      }
      if (transaction.type === "transfer_out" && transaction.source_account_id && transaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq14(accounts.id, transaction.source_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const transferAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance + transferAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, transaction.source_account_id));
        }
      }
      if (transaction.type === "transfer_in" && transaction.destination_account_id && transaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq14(accounts.id, transaction.destination_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const transferAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance - transferAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, transaction.destination_account_id));
        }
      }
      if (transaction.type === "advance_purchase_payment" && transaction.source_account_id && transaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq14(accounts.id, transaction.source_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const paymentAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance + paymentAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, transaction.source_account_id));
        }
        if (transaction.account_payable_id) {
          const [accountPayable] = await db.select({ id: accountPayables.id, balance: accountPayables.balance }).from(accountPayables).where(eq14(accountPayables.id, transaction.account_payable_id));
          if (accountPayable) {
            const currentPayableBalance = parseFloat(accountPayable.balance.toString());
            const paymentAmount = parseFloat(transaction.paid_amount.toString());
            const newPayableBalance = currentPayableBalance + paymentAmount;
            await db.update(accountPayables).set({
              balance: newPayableBalance.toFixed(2),
              updated_at: sql14`now()`
            }).where(eq14(accountPayables.id, transaction.account_payable_id));
          }
        }
      }
      if (transaction.type === "advance_sale_payment" && transaction.destination_account_id && transaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq14(accounts.id, transaction.destination_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const receiptAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance - receiptAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, transaction.destination_account_id));
        }
        if (transaction.account_receivable_id) {
          const [accountReceivable] = await db.select({ id: accountReceivables.id, balance: accountReceivables.balance }).from(accountReceivables).where(eq14(accountReceivables.id, transaction.account_receivable_id));
          if (accountReceivable) {
            const currentReceivableBalance = parseFloat(accountReceivable.balance.toString());
            const receiptAmount = parseFloat(transaction.paid_amount.toString());
            const newReceivableBalance = currentReceivableBalance + receiptAmount;
            await db.update(accountReceivables).set({
              balance: newReceivableBalance.toFixed(2),
              updated_at: sql14`now()`
            }).where(eq14(accountReceivables.id, transaction.account_receivable_id));
          }
        }
      }
      const expenseTypes = ["payroll", "fixed_utility", "fixed_expense", "miscellaneous"];
      if (expenseTypes.includes(transaction.type) && transaction.source_account_id && transaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq14(accounts.id, transaction.source_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const expenseAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance + expenseAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, transaction.source_account_id));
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
      const transactionsList = await db.select().from(transactions).where(eq14(transactions.type, type)).orderBy(desc13(transactions.created_at));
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
        or13(
          eq14(transactions.source_account_id, accountId),
          eq14(transactions.destination_account_id, accountId)
        )
      ).orderBy(desc13(transactions.created_at));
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
      const conditions = [eq14(transactions.type, "pay_able")];
      if (filters?.account_payable_id) {
        conditions.push(eq14(transactions.account_payable_id, filters.account_payable_id));
      }
      if (filters?.date_from) {
        conditions.push(gte2(transactions.date, new Date(filters.date_from)));
      }
      if (filters?.date_to) {
        const dateTo = new Date(filters.date_to);
        dateTo.setHours(23, 59, 59, 999);
        conditions.push(lte(transactions.date, dateTo));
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
      }).from(transactions).leftJoin(accountPayables, eq14(transactions.account_payable_id, accountPayables.id)).where(and12(...conditions)).orderBy(desc13(transactions.date), desc13(transactions.created_at));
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
      const transactionsList = await db.select().from(transactions).where(eq14(transactions.account_receivable_id, accountReceivableId)).orderBy(desc13(transactions.created_at));
      return transactionsList;
    } catch (error) {
      console.error("Error in getTransactionsByAccountReceivable service:", error);
      throw error;
    }
  },
  // Get transactions by purchaser
  async getTransactionsByPurchaser(purchaserId) {
    try {
      const transactionsList = await db.select().from(transactions).where(eq14(transactions.purchaser_id, purchaserId)).orderBy(desc13(transactions.created_at));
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
        or13(
          like7(transactions.description, `%${searchTerm}%`)
        )
      ).orderBy(desc13(transactions.created_at));
      return transactionsList;
    } catch (error) {
      console.error("Error in searchTransactions service:", error);
      throw error;
    }
  },
  // Get recent transactions
  async getRecentTransactions(limit = 10) {
    try {
      const transactionsList = await db.select().from(transactions).orderBy(desc13(transactions.created_at)).limit(limit);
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
        const [saleCompanyRow] = await tx.select({ id: companies.id }).from(companies).where(eq14(companies.id, saleCompanyId));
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
          const [account] = await tx.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq14(accounts.id, destinationAccountId));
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
          const [freightAccount] = await tx.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq14(accounts.id, freightSourceAccountId));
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
            and12(
              or13(
                eq14(transactions.type, "sale"),
                eq14(transactions.type, "advance_sale_inventory"),
                eq14(transactions.type, "dispatch_sale")
              ),
              sql14`${transactions.sale_invoice_number} IS NOT NULL`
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
            updated_at: sql14`now()`
          }).where(eq14(transactions.id, newTransaction.id));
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
          const [currentProduct] = await tx.select().from(productsInventory).where(eq14(productsInventory.id, product.product_id));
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
            const [batch] = await tx.select().from(batchInventory).where(eq14(batchInventory.id, allocation.batch_id));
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
            const [batch] = await tx.select().from(batchInventory).where(eq14(batchInventory.id, allocation.batch_id));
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
            updated_at: sql14`now()`
          }).where(eq14(transactions.id, newTransaction.id));
          newTransaction.profit_loss = totalProfitLoss.toFixed(2);
        }
        if (advancePayment > 0 && destinationAccountId) {
          await tx.update(accounts).set({
            balance: newBalance,
            // balance is a number/real type, not string
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, destinationAccountId));
        }
        if (freightPaid && freightAmount > 0 && freightSourceAccountId && !(freightSourceAccountId === destinationAccountId && advancePayment > 0)) {
          await tx.update(accounts).set({
            balance: freightAccountClosing,
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, freightSourceAccountId));
        }
        if (!processedTransaction.account_receivable_id) {
          throw new Error("Account Receivable ID is required for sale transactions");
        }
        const remainingAmount = remainingPayment;
        if (remainingAmount !== 0) {
          const [accountReceivable] = await tx.select({
            id: accountReceivables.id,
            balance: accountReceivables.balance
          }).from(accountReceivables).where(eq14(accountReceivables.id, processedTransaction.account_receivable_id));
          const currentReceivableBalance = accountReceivable?.balance !== null && accountReceivable?.balance !== void 0 ? parseFloat(accountReceivable.balance.toString()) : 0;
          const newReceivableBalance = currentReceivableBalance + remainingAmount;
          await tx.update(accountReceivables).set({
            balance: newReceivableBalance.toFixed(2),
            updated_at: sql14`now()`
          }).where(eq14(accountReceivables.id, processedTransaction.account_receivable_id));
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
        }).from(companies).where(eq14(companies.id, companyId));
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
          const [account] = await tx.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq14(accounts.id, processedTransaction.source_account_id));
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
          const [freightAccount] = await tx.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq14(accounts.id, freightSourceAccountId));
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
            updated_at: sql14`now()`
          }).where(eq14(transactions.id, newTransaction.id));
        }
        newTransaction.purchase_invoice_number = finalPurchaseInvoiceNumber || void 0;
        if (advancePayment > 0 && processedTransaction.source_account_id) {
          await tx.update(accounts).set({
            balance: newBalance,
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, processedTransaction.source_account_id));
        }
        if (freightPaid && freightAmount > 0 && freightSourceAccountId && !(freightSourceAccountId === processedTransaction.source_account_id && advancePayment > 0)) {
          await tx.update(accounts).set({
            balance: freightAccountClosing,
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, freightSourceAccountId));
        }
        const productJunctions = [];
        const createdBatches = [];
        const purchaseTotalQty = productDiscountCalculations.reduce(
          (sum, p) => sum + parseFloat(p.quantity || "0"),
          0
        );
        const freightPerUnitAll = freightAmount > 0 && purchaseTotalQty > 0 ? freightAmount / purchaseTotalQty : 0;
        for (const productCalc of productDiscountCalculations) {
          const [currentProduct] = await tx.select().from(productsInventory).where(eq14(productsInventory.id, productCalc.product_id));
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
          const batchNumber = await batchInventoryService.generateBatchNumber(productCalc.product_id);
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
          }).from(accountPayables).where(eq14(accountPayables.id, processedTransaction.account_payable_id));
          const currentBalance2 = accountPayable?.balance !== null && accountPayable?.balance !== void 0 ? parseFloat(accountPayable.balance.toString()) : 0;
          const newBalance2 = currentBalance2 + remainingAmount;
          await tx.update(accountPayables).set({
            balance: newBalance2.toFixed(2),
            updated_at: sql14`now()`
          }).where(eq14(accountPayables.id, processedTransaction.account_payable_id));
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
      const scopeParts = [ne2(transactions.type, MIGRATION_OPENING_TYPE)];
      if (filters?.company_ids && filters.company_ids.length > 0) {
        scopeParts.push(inArray8(transactions.company_id, filters.company_ids));
      }
      if (filters?.purchaser_id) {
        scopeParts.push(eq14(transactions.purchaser_id, filters.purchaser_id));
      }
      const companyScope = scopeParts.length === 1 ? scopeParts[0] : and12(...scopeParts);
      const [totalCountResult] = await db.select({ count: count12() }).from(transactions).where(companyScope);
      const [totalAmountResult] = await db.select({
        totalAmount: sql14`COALESCE(SUM(${transactions.total_amount}), 0)`,
        averageAmount: sql14`COALESCE(AVG(${transactions.total_amount}), 0)`,
        maxAmount: sql14`COALESCE(MAX(${transactions.total_amount}), 0)`,
        minAmount: sql14`COALESCE(MIN(${transactions.total_amount}), 0)`
      }).from(transactions).where(companyScope);
      const typeStats = await db.select({
        type: transactions.type,
        count: count12(),
        totalAmount: sql14`COALESCE(SUM(${transactions.total_amount}), 0)`
      }).from(transactions).where(companyScope).groupBy(transactions.type).orderBy(desc13(count12()));
      const modeStats = await db.select({
        mode_of_payment: transactions.mode_of_payment,
        count: count12(),
        totalAmount: sql14`COALESCE(SUM(${transactions.total_amount}), 0)`
      }).from(transactions).where(
        companyScope ? and12(sql14`${transactions.mode_of_payment} IS NOT NULL`, companyScope) : sql14`${transactions.mode_of_payment} IS NOT NULL`
      ).groupBy(transactions.mode_of_payment).orderBy(desc13(count12()));
      const [freightPaidGrossResult] = await db.select({
        count: count12(),
        totalAmount: sql14`COALESCE(SUM(${transactions.freight_amount}), 0)`
      }).from(transactions).where(
        and12(
          sql14`COALESCE(${transactions.freight_amount}, 0) > 0`,
          sql14`(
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
        count: count12(),
        totalAmount: sql14`COALESCE(SUM(ABS(CAST(${transactions.profit_loss} AS NUMERIC))), 0)`
      }).from(transactions).where(
        and12(
          sql14`CAST(${transactions.profit_loss} AS NUMERIC) < 0`,
          sql14`${transactions.type} IN (
              'dispatch_return_freight_settlement',
              'dispatch_outbound_freight_settlement'
            )`,
          companyScope
        )
      );
      const [freightRecoveredResult] = await db.select({
        totalAmount: sql14`COALESCE(SUM(${transactions.freight_amount}), 0)`
      }).from(transactions).where(
        and12(
          sql14`COALESCE(${transactions.freight_amount}, 0) > 0`,
          inArray8(transactions.type, [
            "sale",
            "advance_sale_inventory",
            "dispatch_sale"
          ]),
          sql14`(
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
          }).from(batchInventory).where(eq14(batchInventory.id, returns[0].batch_id)).limit(1);
          if (batchRow?.purchase_transaction_id) {
            const [origPurchase] = await tx.select({ company_id: transactions.company_id }).from(transactions).where(eq14(transactions.id, batchRow.purchase_transaction_id)).limit(1);
            if (origPurchase?.company_id) {
              returnCompanyId = String(origPurchase.company_id).trim();
            }
          }
          if (!returnCompanyId && batchRow?.product_id) {
            const [prod] = await tx.select({ company_id: productsInventory.company_id }).from(productsInventory).where(eq14(productsInventory.id, batchRow.product_id)).limit(1);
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
        const [destinationAccount] = await tx.select().from(accounts).where(eq14(accounts.id, transactionData.destination_account_id));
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
            const [freightAccount] = await tx.select({ id: accounts.id, name: accounts.name, balance: accounts.balance }).from(accounts).where(eq14(accounts.id, freightSourceAccountId));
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
            and12(
              or13(
                eq14(transactions.type, "purchase_return"),
                eq14(transactions.type, "dispatch_purchase_return")
              ),
              sql14`${transactions.purchase_invoice_number} IS NOT NULL`,
              sql14`${transactions.purchase_invoice_number} != ''`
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
            updated_at: sql14`now()`
          }).where(eq14(transactions.id, newTransaction.id));
          newTransaction.purchase_invoice_number = finalPurchaseReturnInvoiceNumber;
        }
        let accountPayableId = null;
        const productJunctions = [];
        const notesParts = [];
        let totalProfitLoss = 0;
        let inboundFreightLoss = 0;
        for (const returnItem of returns) {
          const [batch] = await tx.select().from(batchInventory).where(eq14(batchInventory.id, returnItem.batch_id));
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
          }).from(transactions).where(eq14(transactions.id, batch.transaction_id));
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
                total_qty: sql14`COALESCE(SUM(${batchInventory.original_quantity}::numeric), 0)`
              }).from(batchInventory).where(eq14(batchInventory.transaction_id, batch.transaction_id));
              const purchaseQty = Number(qtyRow?.total_qty) || 0;
              if (purchaseQty > 0) {
                inboundFreightLoss += purchaseFreightAmt * (returnQty / purchaseQty);
              }
            }
          }
          const [product] = await tx.select().from(productsInventory).where(eq14(productsInventory.id, batch.product_id));
          if (!product) {
            throw new Error(`Product with ID ${batch.product_id} not found`);
          }
          const currentProductQty = parseFloat(product.quantity.toString());
          await batchInventoryService2.reduceBatchQuantity(returnItem.batch_id, returnQty, tx);
          const [productAfter] = await tx.select({ quantity: productsInventory.quantity }).from(productsInventory).where(eq14(productsInventory.id, batch.product_id));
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
          updated_at: sql14`now()`
        }).where(eq14(transactions.id, newTransaction.id));
        if (accountPayableId) {
          const [accountPayable] = await tx.select().from(accountPayables).where(eq14(accountPayables.id, accountPayableId));
          if (accountPayable) {
            const currentBalance = parseFloat(accountPayable.balance.toString());
            const returnAmount = parseFloat(processedTransaction.remaining_payment?.toString() || "0");
            const newBalance = currentBalance - returnAmount;
            await tx.update(accountPayables).set({
              balance: newBalance.toFixed(2),
              updated_at: sql14`now()`
            }).where(eq14(accountPayables.id, accountPayableId));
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
          updated_at: sql14`now()`
        }).where(eq14(accounts.id, transactionData.destination_account_id));
        if (freightCashMoved && freightSourceAccountId && freightSourceAccountId !== transactionData.destination_account_id) {
          await tx.update(accounts).set({
            balance: freightAccountClosing.toFixed(2),
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, freightSourceAccountId));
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
            updated_at: sql14`now()`
          }).where(eq14(transactions.id, newTransaction.id));
        }
        const [updatedTransaction] = await tx.select().from(transactions).where(eq14(transactions.id, newTransaction.id));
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
          const [origSale] = await tx.select({ company_id: transactions.company_id }).from(transactions).where(eq14(transactions.id, returns[0].transaction_id)).limit(1);
          if (origSale?.company_id) {
            returnCompanyId = String(origSale.company_id).trim();
          }
        }
        if (!returnCompanyId && returns[0]?.batch_id) {
          const [batchRow] = await tx.select({ product_id: batchInventory.product_id }).from(batchInventory).where(eq14(batchInventory.id, returns[0].batch_id)).limit(1);
          if (batchRow?.product_id) {
            const [prod] = await tx.select({ company_id: productsInventory.company_id }).from(productsInventory).where(eq14(productsInventory.id, batchRow.product_id)).limit(1);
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
        const [sourceAccount] = await tx.select().from(accounts).where(eq14(accounts.id, transactionData.source_account_id));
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
            const [freightAccount] = await tx.select({ id: accounts.id, name: accounts.name, balance: accounts.balance }).from(accounts).where(eq14(accounts.id, freightSourceAccountId));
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
            and12(
              or13(
                eq14(transactions.type, "sale_return"),
                eq14(transactions.type, "dispatch_sale_return")
              ),
              sql14`${transactions.sale_invoice_number} IS NOT NULL`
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
            updated_at: sql14`now()`
          }).where(eq14(transactions.id, newTransaction.id));
          newTransaction.sale_invoice_number = finalSaleReturnInvoiceNumber;
        }
        const productJunctions = [];
        const notesParts = [];
        let totalProfitLoss = 0;
        for (const returnItem of returns) {
          const [batch] = await tx.select().from(batchInventory).where(eq14(batchInventory.id, returnItem.batch_id));
          if (!batch) {
            throw new Error(`Batch with ID ${returnItem.batch_id} not found`);
          }
          const returnQty = parseFloat(returnItem.quantity);
          const [saleJunction] = await tx.select().from(transactionProductSaleJunction).where(
            and12(
              eq14(transactionProductSaleJunction.batch_id, returnItem.batch_id),
              eq14(transactionProductSaleJunction.transaction_id, returnItem.transaction_id)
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
          const [product] = await tx.select().from(productsInventory).where(eq14(productsInventory.id, batch.product_id));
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
          const [productAfterReturn] = await tx.select({ quantity: productsInventory.quantity }).from(productsInventory).where(eq14(productsInventory.id, batch.product_id));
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
          updated_at: sql14`now()`
        }).where(eq14(transactions.id, newTransaction.id));
        if (processedTransaction.account_receivable_id) {
          const [accountReceivable] = await tx.select().from(accountReceivables).where(eq14(accountReceivables.id, processedTransaction.account_receivable_id));
          if (accountReceivable) {
            const currentBalance = parseFloat(accountReceivable.balance.toString());
            const returnAmount = parseFloat(processedTransaction.remaining_payment?.toString() || "0");
            const newBalance = currentBalance - returnAmount;
            await tx.update(accountReceivables).set({
              balance: newBalance.toFixed(2),
              updated_at: sql14`now()`
            }).where(eq14(accountReceivables.id, processedTransaction.account_receivable_id));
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
          updated_at: sql14`now()`
        }).where(eq14(accounts.id, transactionData.source_account_id));
        if (freightCashMoved && freightSourceAccountId && freightSourceAccountId !== transactionData.source_account_id) {
          await tx.update(accounts).set({
            balance: freightAccountClosing.toFixed(2),
            updated_at: sql14`now()`
          }).where(eq14(accounts.id, freightSourceAccountId));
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
            updated_at: sql14`now()`
          }).where(eq14(transactions.id, newTransaction.id));
        }
        const [updatedTransaction] = await tx.select().from(transactions).where(eq14(transactions.id, newTransaction.id));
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
          const [origSale] = await tx.select({ company_id: transactions.company_id }).from(transactions).where(eq14(transactions.id, payload.sale_return.returns[0].transaction_id)).limit(1);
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
          updated_at: sql14`now()`
        }).where(eq14(transactions.id, saleReturnResult.id));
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
          const [batch] = await tx.select().from(batchInventory).where(eq14(batchInventory.id, batchId));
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
          }).from(batchInventory).where(eq14(batchInventory.id, remappedPurchaseReturns[0].batch_id)).limit(1);
          if (batchRow?.purchase_transaction_id) {
            const [origPurchase] = await tx.select({ company_id: transactions.company_id }).from(transactions).where(eq14(transactions.id, batchRow.purchase_transaction_id)).limit(1);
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
          updated_at: sql14`now()`
        }).where(eq14(transactions.id, purchaseReturnResult.id));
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
          and12(
            or13(
              eq14(transactions.type, "sale_return"),
              eq14(transactions.type, "dispatch_sale_return")
            ),
            sql14`${transactions.sale_invoice_number} IS NOT NULL`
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
        await tx.update(transactions).set({ sale_invoice_number: srNumber, updated_at: sql14`now()` }).where(eq14(transactions.id, auditTxn.id));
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
        const [batch] = await tx.select({ transaction_id: batchInventory.transaction_id }).from(batchInventory).where(eq14(batchInventory.id, sampleBatchId));
        if (!batch?.transaction_id) return null;
        const [purchaseTxRow] = await tx.select({
          account_payable_id: transactions.account_payable_id,
          freight_amount: transactions.freight_amount,
          freight_paid: transactions.freight_paid,
          freight_source_account_id: transactions.freight_source_account_id
        }).from(transactions).where(eq14(transactions.id, batch.transaction_id));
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
          const [bankAcc] = await tx.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq14(accounts.id, sourceId));
          if (!bankAcc) throw new Error("Freight payment account not found");
          opening = parseFloat(bankAcc.balance.toString());
          closing = opening + bankDelta;
          if (closing < -1e-5) {
            throw new Error("Insufficient balance in the freight payment account");
          }
          await tx.update(accounts).set({ balance: closing.toFixed(2), updated_at: sql14`now()` }).where(eq14(accounts.id, sourceId));
        }
        if (Math.abs(apDelta) > 1e-5 && accountPayableId) {
          const [ap] = await tx.select({ id: accountPayables.id, balance: accountPayables.balance }).from(accountPayables).where(eq14(accountPayables.id, accountPayableId));
          if (!ap) throw new Error("Account payable not found for freight settlement");
          await tx.update(accountPayables).set({
            balance: (parseFloat(ap.balance.toString()) + apDelta).toFixed(2),
            updated_at: sql14`now()`
          }).where(eq14(accountPayables.id, accountPayableId));
        }
        let settlementCompanyId = saleReturnResult?.company_id ? String(saleReturnResult.company_id).trim() : "";
        if (!settlementCompanyId && payload.sale_return?.returns?.[0]?.transaction_id) {
          const [origSale] = await tx.select({ company_id: transactions.company_id }).from(transactions).where(eq14(transactions.id, payload.sale_return.returns[0].transaction_id)).limit(1);
          if (origSale?.company_id) {
            settlementCompanyId = String(origSale.company_id).trim();
          }
        }
        if (Math.abs(arDelta) > 1e-5) {
          const [ar] = await tx.select({ id: accountReceivables.id, balance: accountReceivables.balance }).from(accountReceivables).where(eq14(accountReceivables.id, payload.account_receivable_id));
          if (!ar) throw new Error("Account receivable not found for freight settlement");
          await tx.update(accountReceivables).set({
            balance: (parseFloat(ar.balance.toString()) + arDelta).toFixed(2),
            updated_at: sql14`now()`
          }).where(eq14(accountReceivables.id, payload.account_receivable_id));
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
        const desc17 = [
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
          description: desc17,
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
import { z as z13 } from "zod";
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
      if (error instanceof z13.ZodError) {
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
      if (error instanceof z13.ZodError) {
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
      if (error instanceof z13.ZodError) {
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
      const returnsSchema = z13.object({
        returns: z13.array(z13.object({
          batch_id: z13.string().min(1, "Batch ID is required"),
          quantity: z13.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid quantity format"),
          price_per_unit: z13.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid price per unit format"),
          total_amount: z13.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid total amount format"),
          discount: z13.union([z13.string().regex(/^\d+(\.\d{1,2})?$/), z13.null(), z13.undefined()]).optional(),
          discount_per_unit: z13.union([z13.string().regex(/^\d+(\.\d{1,2})?$/), z13.null(), z13.undefined()]).optional()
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
      const returnsSchema = z13.object({
        returns: z13.array(z13.object({
          batch_id: z13.string().min(1, "Batch ID is required"),
          quantity: z13.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid quantity format"),
          price_per_unit: z13.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid price per unit format"),
          total_amount: z13.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid total amount format"),
          discount: z13.union([z13.string().regex(/^\d+(\.\d{1,2})?$/), z13.null(), z13.undefined()]).optional(),
          discount_per_unit: z13.union([z13.string().regex(/^\d+(\.\d{1,2})?$/), z13.null(), z13.undefined()]).optional(),
          transaction_id: z13.string().min(1, "Transaction ID is required")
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
      if (error instanceof z13.ZodError) {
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
      const bodySchema = z13.object({
        account_receivable_id: z13.string().min(1),
        date: z13.string().min(1),
        destination: z13.enum(["warehouse", "vendor", "warehouse_then_vendor"]),
        description: z13.string().optional().nullable(),
        user_id: z13.string().optional().nullable(),
        mode_of_payment: z13.string().optional().nullable(),
        freight_amount: z13.union([z13.string(), z13.number()]).optional().nullable(),
        freight_paid: z13.boolean().optional().nullable(),
        freight_source_account_id: z13.string().optional().nullable(),
        absorb_freight_as_loss: z13.boolean().optional().nullable(),
        outbound_freight: z13.object({
          amount: z13.union([z13.string(), z13.number()]),
          company: z13.union([z13.string(), z13.number()]),
          client: z13.union([z13.string(), z13.number()]),
          vendor: z13.union([z13.string(), z13.number()]),
          company_pay: z13.enum(["bank", "ap"]).optional().nullable(),
          source_account_id: z13.string().optional().nullable()
        }).optional().nullable(),
        return_freight: z13.object({
          amount: z13.union([z13.string(), z13.number()]),
          company: z13.union([z13.string(), z13.number()]),
          client: z13.union([z13.string(), z13.number()]),
          vendor: z13.union([z13.string(), z13.number()]),
          company_pay: z13.enum(["bank", "ap"]).optional().nullable(),
          source_account_id: z13.string().optional().nullable()
        }).optional().nullable(),
        consign_items: z13.array(
          z13.object({
            batch_id: z13.string().min(1),
            quantity: z13.string().optional()
          })
        ).optional(),
        sale_return: z13.object({
          source_account_id: z13.string().min(1),
          paid_amount: z13.string().optional(),
          total_amount: z13.string().min(1),
          mode_of_payment: z13.string().optional().nullable(),
          description: z13.string().optional().nullable(),
          returns: z13.array(
            z13.object({
              batch_id: z13.string().min(1),
              quantity: z13.string().min(1),
              price_per_unit: z13.string().min(1),
              total_amount: z13.string().min(1),
              discount: z13.string().optional(),
              discount_per_unit: z13.string().optional(),
              transaction_id: z13.string().min(1)
            })
          ).min(1)
        }).optional(),
        purchase_return: z13.object({
          destination_account_id: z13.string().min(1),
          paid_amount: z13.string().optional(),
          total_amount: z13.string().min(1),
          mode_of_payment: z13.string().optional().nullable(),
          description: z13.string().optional().nullable(),
          returns: z13.array(
            z13.object({
              batch_id: z13.string().min(1),
              quantity: z13.string().min(1),
              price_per_unit: z13.string().min(1),
              total_amount: z13.string().min(1),
              discount: z13.string().optional(),
              discount_per_unit: z13.string().optional()
            })
          ).min(1)
        }).optional()
      }).superRefine((data, ctx) => {
        const checkFreight = (leg, path3) => {
          if (!leg) return;
          const amount = parseFloat(String(leg.amount ?? 0)) || 0;
          if (!(amount > 0)) return;
          const company = parseFloat(String(leg.company ?? 0)) || 0;
          const client = parseFloat(String(leg.client ?? 0)) || 0;
          const vendor = parseFloat(String(leg.vendor ?? 0)) || 0;
          if (Math.abs(company + client + vendor - amount) > 0.02) {
            ctx.addIssue({
              code: z13.ZodIssueCode.custom,
              path: [path3],
              message: `${path3}: company+client+vendor must equal amount`
            });
          }
          if (company > 1e-5 && (leg.company_pay === "bank" || !leg.company_pay) && !leg.source_account_id) {
            ctx.addIssue({
              code: z13.ZodIssueCode.custom,
              path: [path3, "source_account_id"],
              message: `${path3}: source_account_id required when company pays from bank`
            });
          }
        };
        checkFreight(data.outbound_freight, "outbound_freight");
        checkFreight(data.return_freight, "return_freight");
        if (data.destination === "vendor" && data.sale_return) {
          if (!data.sale_return.returns?.length) {
            ctx.addIssue({
              code: z13.ZodIssueCode.custom,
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
      if (error instanceof z13.ZodError) {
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
      if (error instanceof z13.ZodError) {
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
var router12 = Router12();
router12.use(authenticateToken);
router12.get("/", transactionsController.getAllTransactions);
router12.get("/stats", transactionsController.getTransactionStats);
router12.get("/recent", transactionsController.getRecentTransactions);
router12.get("/search", transactionsController.searchTransactions);
router12.get("/type/:type", transactionsController.getTransactionsByType);
router12.get("/account/:accountId", transactionsController.getTransactionsByAccount);
router12.get("/account-payable/:accountPayableId", transactionsController.getTransactionsByAccountPayable);
router12.get("/account-receivable/:accountReceivableId", transactionsController.getTransactionsByAccountReceivable);
router12.get("/purchaser/:purchaserId", transactionsController.getTransactionsByPurchaser);
router12.get("/payments", transactionsController.getPaymentTransactions);
router12.get("/batches/purchase-details", transactionsController.getBatchesWithPurchaseDetails);
router12.get("/batches/sale-details", transactionsController.getBatchesWithSaleDetails);
router12.get("/client-dispatch-returnable", transactionsController.getClientDispatchReturnable);
router12.get("/sale-by-invoice", transactionsController.getSaleByInvoiceNumber);
router12.get("/:id/relations", transactionsController.getTransactionWithRelations);
router12.get("/:id", transactionsController.getTransactionById);
router12.post("/", validateTransaction, transactionsController.createTransaction);
router12.post("/purchase-return", transactionsController.createPurchaseReturnTransaction);
router12.post("/sale-return", transactionsController.createSaleReturnTransaction);
router12.post("/client-dispatch-return", transactionsController.createClientDispatchReturn);
router12.post("/purchase-with-products", transactionsController.createPurchaseTransactionWithProducts);
router12.post("/sale-with-products", transactionsController.createSaleTransactionWithProducts);
router12.put("/:id", validateTransaction, transactionsController.updateTransaction);
router12.delete("/:id", transactionsController.deleteTransaction);
var transactions_default = router12;

// src/routes/auth.ts
import { Router as Router13 } from "express";

// src/services/authService.ts
init_db();
init_schema();
import { eq as eq15, and as and13, gte as gte3 } from "drizzle-orm";
var authService = {
  // Login with email or phone
  async login(identifier, password) {
    try {
      let [user] = await db.select().from(users).where(eq15(users.email, identifier)).limit(1);
      if (!user) {
        [user] = await db.select().from(users).where(eq15(users.phone, identifier)).limit(1);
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
        and13(
          eq15(refreshTokens.token, refreshToken),
          eq15(refreshTokens.user_id, payload.userId),
          gte3(refreshTokens.expires_at, /* @__PURE__ */ new Date())
        )
      ).limit(1);
      if (!tokenRecord) {
        return null;
      }
      const [user] = await db.select().from(users).where(eq15(users.id, payload.userId)).limit(1);
      if (!user || user.status !== "active") {
        await db.delete(refreshTokens).where(eq15(refreshTokens.token, refreshToken));
        return null;
      }
      const tokenPayload = {
        userId: user.id,
        email: user.email,
        role: user.role
      };
      const newTokenPair = generateTokenPair(tokenPayload);
      await db.delete(refreshTokens).where(eq15(refreshTokens.token, refreshToken));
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
      await db.delete(refreshTokens).where(eq15(refreshTokens.token, refreshToken));
      return true;
    } catch (error) {
      console.error("Error in logout service:", error);
      throw error;
    }
  },
  // Get current user
  async getCurrentUser(userId) {
    try {
      const [user] = await db.select().from(users).where(eq15(users.id, userId)).limit(1);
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
import { z as z14 } from "zod";
var loginSchema = z14.object({
  identifier: z14.string().min(1, "Email or phone number is required"),
  password: z14.string().min(1, "Password is required")
});
var refreshTokenSchema = z14.object({
  refreshToken: z14.string().min(1, "Refresh token is required")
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
      if (error instanceof z14.ZodError) {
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
      if (error instanceof z14.ZodError) {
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
      if (error instanceof z14.ZodError) {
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
var router13 = Router13();
router13.post("/login", authController.login);
router13.post("/refresh", authController.refreshToken);
router13.post("/logout", authController.logout);
router13.get("/me", authenticateToken, authController.getCurrentUser);
var auth_default = router13;

// src/routes/users.ts
import { Router as Router14 } from "express";

// src/services/usersService.ts
init_schema();
init_db();
import { eq as eq16, desc as desc14, sql as sql15, count as count13, or as or15, like as like8 } from "drizzle-orm";
var usersService = {
  // Get all users with optional filtering
  async getAllUsers(filters) {
    try {
      let query = db.select().from(users).orderBy(desc14(users.created_at)).$dynamic();
      if (filters?.search) {
        query = query.where(
          or15(
            like8(users.name, `%${filters.search}%`),
            like8(users.email, `%${filters.search}%`),
            like8(users.phone, `%${filters.search}%`)
          )
        );
      }
      if (filters?.status) {
        query = query.where(eq16(users.status, filters.status));
      }
      if (filters?.role) {
        query = query.where(eq16(users.role, filters.role));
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
      const [totalResult] = await db.select({ count: count13() }).from(users);
      const [activeResult] = await db.select({ count: count13() }).from(users).where(eq16(users.status, "active"));
      const roleBreakdown = await db.select({
        role: users.role,
        count: count13()
      }).from(users).groupBy(users.role);
      const statusBreakdown = await db.select({
        status: users.status,
        count: count13()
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
      const [user] = await db.select().from(users).where(eq16(users.id, id));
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
      const userToInsert = {
        name: userData.name,
        email: userData.email,
        phone: userData.phone || null,
        password: hashedPassword,
        role: userData.role || "accountant",
        status: userData.status || "active",
        purchaser_id: purchaserId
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
        updated_at: sql15`now()`
      };
      if (password && password.trim() !== "") {
        updateData.password = await hashPassword(password);
      }
      const [updatedUser] = await db.update(users).set(updateData).where(eq16(users.id, id)).returning();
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
      await db.delete(users).where(eq16(users.id, id));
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
import { z as z15 } from "zod";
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
      const validatedData = insertUserSchema.parse(req.body);
      const user = await usersService.createUser(validatedData);
      res.status(201).json({
        success: true,
        message: "User created successfully",
        data: user
      });
    } catch (error) {
      console.error("Error creating user:", error);
      if (error instanceof z15.ZodError) {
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
        password: insertUserSchema.shape.password.optional().or(z15.literal(""))
      });
      const validatedData = updateSchema.parse(req.body);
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
      if (error instanceof z15.ZodError) {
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
var router14 = Router14();
router14.get(
  "/accountants",
  authenticateToken,
  requireResource("masters"),
  usersController.getAccountants
);
router14.use(authenticateToken);
router14.use(requireAdmin);
router14.get("/", usersController.getAllUsers);
router14.get("/stats", usersController.getUserStats);
router14.get("/:id", usersController.getUserById);
router14.post("/", validateUser, usersController.createUser);
router14.put("/:id", validateUser, usersController.updateUser);
router14.delete("/:id", usersController.deleteUser);
var users_default = router14;

// src/routes/companies.ts
import { Router as Router15 } from "express";

// src/controllers/companiesController.ts
init_schema();
import { z as z16 } from "zod";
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
      if (error instanceof z16.ZodError) {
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
      if (error instanceof z16.ZodError) {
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
var router15 = Router15();
router15.use(authenticateToken);
router15.get("/", companiesController.getAllCompanies);
router15.get("/stats", companiesController.getCompanyStats);
router15.get("/:id", companiesController.getCompanyById);
router15.post("/", requireResource("masters"), createValidationMiddleware(insertCompanySchema), companiesController.createCompany);
router15.put("/:id", requireResource("masters"), createValidationMiddleware(insertCompanySchema.partial()), companiesController.updateCompany);
router15.delete("/:id", requireResource("masters"), companiesController.deleteCompany);
var companies_default = router15;

// src/routes/agencies.ts
import { Router as Router16 } from "express";

// src/services/agenciesService.ts
init_schema();
init_db();
import { eq as eq17, or as or16, like as like9, desc as desc15, count as count14, sql as sql16, isNotNull as isNotNull3 } from "drizzle-orm";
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
          or16(
            like9(agencies.agency_name, `%${filters.search}%`),
            like9(agencies.city, `%${filters.search}%`),
            like9(agencies.phone, `%${filters.search}%`)
          )
        );
      }
      if (filters?.status) {
        query = query.where(eq17(agencies.status, filters.status));
      }
      if (filters?.city) {
        query = query.where(eq17(agencies.city, filters.city));
      }
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        query = query.limit(filters.limit).offset(offset);
      }
      const agenciesList = await query;
      const arCounts = await db.select({
        agency_id: accountReceivables.agency_id,
        ar_count: count14(accountReceivables.id)
      }).from(accountReceivables).where(isNotNull3(accountReceivables.agency_id)).groupBy(accountReceivables.agency_id);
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
      const [agency] = await db.select().from(agencies).where(eq17(agencies.id, id));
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
      }).from(accountReceivables).where(eq17(accountReceivables.agency_id, id)).orderBy(accountReceivables.name);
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
      const [totalAgencies] = await db.select({ count: count14() }).from(agencies);
      const [activeAgencies] = await db.select({ count: count14() }).from(agencies).where(eq17(agencies.status, "active"));
      const [linkedSites] = await db.select({ count: count14() }).from(accountReceivables).where(isNotNull3(accountReceivables.agency_id));
      const cityBreakdown = await db.select({
        city: agencies.city,
        count: count14(agencies.id)
      }).from(agencies).where(sql16`${agencies.city} IS NOT NULL`).groupBy(agencies.city).orderBy(desc15(count14(agencies.id)));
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
      const [updatedAgency] = await db.update(agencies).set({ ...processed, updated_at: /* @__PURE__ */ new Date() }).where(eq17(agencies.id, id)).returning();
      return updatedAgency || null;
    } catch (error) {
      console.error("Error in updateAgency service:", error);
      throw error;
    }
  },
  async deleteAgency(id) {
    try {
      const [linkedAr] = await db.select({ id: accountReceivables.id }).from(accountReceivables).where(eq17(accountReceivables.agency_id, id)).limit(1);
      if (linkedAr) {
        return {
          success: false,
          message: "Cannot delete agency while account receivable sites are linked. Unlink or reassign those sites first."
        };
      }
      const result = await db.delete(agencies).where(eq17(agencies.id, id));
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
import { z as z17 } from "zod";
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
      if (error instanceof z17.ZodError) {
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
      if (error instanceof z17.ZodError) {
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
var router16 = Router16();
router16.use(authenticateToken);
router16.get("/", agenciesController.getAllAgencies);
router16.get("/stats", agenciesController.getAgencyStats);
router16.get("/:id/detail", agenciesController.getAgencyDetail);
router16.get("/:id", agenciesController.getAgencyById);
router16.post("/", requireResource("masters"), createValidationMiddleware(insertAgencySchema), agenciesController.createAgency);
router16.put("/:id", requireResource("masters"), createValidationMiddleware(insertAgencySchema.partial()), agenciesController.updateAgency);
router16.delete("/:id", requireResource("masters"), agenciesController.deleteAgency);
var agencies_default = router16;

// src/routes/dashboard.ts
import { Router as Router17 } from "express";

// src/services/dashboardFinancialService.ts
init_schema();
init_db();
import { and as and15, inArray as inArray9, sql as sql17, gt as gt4 } from "drizzle-orm";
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
    total: sql17`COALESCE(SUM(${accountReceivableCompanyBalances.balance}), 0)`,
    ar_count: sql17`COUNT(DISTINCT ${accountReceivableCompanyBalances.account_receivable_id})`
  }).from(accountReceivableCompanyBalances).where(inArray9(accountReceivableCompanyBalances.company_id, ids)).groupBy(accountReceivableCompanyBalances.company_id);
  const apRows = await db.select({
    company_id: transactions.company_id,
    total: sql17`COALESCE(SUM(CAST(${transactions.remaining_payment} AS NUMERIC)), 0)`,
    ap_count: sql17`COUNT(DISTINCT ${transactions.account_payable_id})`
  }).from(transactions).where(
    and15(
      inArray9(transactions.company_id, ids),
      inArray9(transactions.type, AP_OPEN_TYPES),
      sql17`${transactions.account_payable_id} IS NOT NULL`,
      gt4(sql17`CAST(${transactions.remaining_payment} AS NUMERIC)`, 0)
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
    n: sql17`COUNT(DISTINCT ${accountReceivableCompanyBalances.account_receivable_id})`
  }).from(accountReceivableCompanyBalances).where(inArray9(accountReceivableCompanyBalances.company_id, ids));
  const apCountRow = await db.select({
    n: sql17`COUNT(DISTINCT ${transactions.account_payable_id})`
  }).from(transactions).where(
    and15(
      inArray9(transactions.company_id, ids),
      inArray9(transactions.type, AP_OPEN_TYPES),
      sql17`${transactions.account_payable_id} IS NOT NULL`,
      gt4(sql17`CAST(${transactions.remaining_payment} AS NUMERIC)`, 0)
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
var router17 = Router17();
router17.use(authenticateToken);
router17.get("/company-party-balances", dashboardController.getCompanyPartyBalances);
var dashboard_default = router17;

// src/routes/admin-migration.ts
import { Router as Router18 } from "express";

// src/services/migrationBalancesService.ts
init_schema();
init_db();
import { eq as eq19, and as and16, isNull as isNull3, sql as sql18 } from "drizzle-orm";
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
    }).from(accountPayables).where(eq19(accountPayables.id, accountPayableId)).limit(1);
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
      eq19(accountPayableDestinationBalances.account_receivable_id, accountReceivables.id)
    ).where(eq19(accountPayableDestinationBalances.account_payable_id, accountPayableId));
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
    const ap = await db.select({ id: accountPayables.id }).from(accountPayables).where(eq19(accountPayables.id, accountPayableId)).limit(1);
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
      const existing = await tx.select().from(accountPayableDestinationBalances).where(eq19(accountPayableDestinationBalances.account_payable_id, accountPayableId));
      for (const row of existing) {
        if (row.destination === "site" && row.account_receivable_id) {
          if (!keepSiteIds.has(row.account_receivable_id)) {
            await tx.delete(accountPayableDestinationBalances).where(eq19(accountPayableDestinationBalances.id, row.id));
          }
        }
      }
      for (const d of normalized) {
        const ib = money2(parseMoney3(d.initial_balance));
        const bal = money2(parseMoney3(d.balance));
        if (d.destination === "warehouse") {
          const [wh] = await tx.select().from(accountPayableDestinationBalances).where(
            and16(
              eq19(accountPayableDestinationBalances.account_payable_id, accountPayableId),
              eq19(accountPayableDestinationBalances.destination, "warehouse"),
              isNull3(accountPayableDestinationBalances.account_receivable_id)
            )
          ).limit(1);
          if (wh) {
            await tx.update(accountPayableDestinationBalances).set({
              initial_balance: ib,
              balance: bal,
              updated_at: sql18`now()`
            }).where(eq19(accountPayableDestinationBalances.id, wh.id));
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
            and16(
              eq19(accountPayableDestinationBalances.account_payable_id, accountPayableId),
              eq19(accountPayableDestinationBalances.destination, "site"),
              eq19(accountPayableDestinationBalances.account_receivable_id, arId)
            )
          ).limit(1);
          if (site) {
            await tx.update(accountPayableDestinationBalances).set({
              initial_balance: ib,
              balance: bal,
              updated_at: sql18`now()`
            }).where(eq19(accountPayableDestinationBalances.id, site.id));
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
        bal: sql18`COALESCE(SUM(${accountPayableDestinationBalances.balance}), 0)`,
        ib: sql18`COALESCE(SUM(${accountPayableDestinationBalances.initial_balance}), 0)`
      }).from(accountPayableDestinationBalances).where(eq19(accountPayableDestinationBalances.account_payable_id, accountPayableId));
      await tx.update(accountPayables).set({
        balance: money2(parseMoney3(sumRows[0]?.bal)),
        initial_balance: money2(parseMoney3(sumRows[0]?.ib)),
        updated_at: sql18`now()`
      }).where(eq19(accountPayables.id, accountPayableId));
    });
    return this.listApDestinations(accountPayableId);
  },
  async listArCompanyBalancesForMigration(accountReceivableId) {
    const ar = await db.select({
      id: accountReceivables.id,
      name: accountReceivables.name,
      balance: accountReceivables.balance,
      initial_balance: accountReceivables.initial_balance
    }).from(accountReceivables).where(eq19(accountReceivables.id, accountReceivableId)).limit(1);
    if (!ar[0]) throw new Error("Account Receivable not found");
    const rows = await listArCompanyBalances(accountReceivableId);
    return {
      account_receivable: ar[0],
      companies: rows
    };
  },
  async putArCompanyBalances(accountReceivableId, companyBalances) {
    const ar = await db.select({ id: accountReceivables.id }).from(accountReceivables).where(eq19(accountReceivables.id, accountReceivableId)).limit(1);
    if (!ar[0]) throw new Error("Account Receivable not found");
    const keep = new Set(
      companyBalances.map((c) => String(c.company_id).trim()).filter(Boolean)
    );
    if (keep.size !== companyBalances.length) {
      throw new Error("Each row needs a company_id");
    }
    await db.transaction(async (tx) => {
      const existing = await tx.select().from(accountReceivableCompanyBalances).where(
        eq19(accountReceivableCompanyBalances.account_receivable_id, accountReceivableId)
      );
      for (const row of existing) {
        if (!keep.has(row.company_id)) {
          await tx.delete(accountReceivableCompanyBalances).where(eq19(accountReceivableCompanyBalances.id, row.id));
        }
      }
      for (const c of companyBalances) {
        const companyId = String(c.company_id).trim();
        const ib = money2(parseMoney3(c.initial_balance));
        const bal = money2(parseMoney3(c.balance));
        const [found] = await tx.select().from(accountReceivableCompanyBalances).where(
          and16(
            eq19(accountReceivableCompanyBalances.account_receivable_id, accountReceivableId),
            eq19(accountReceivableCompanyBalances.company_id, companyId)
          )
        ).limit(1);
        if (found) {
          await tx.update(accountReceivableCompanyBalances).set({
            initial_balance: ib,
            balance: bal,
            updated_at: sql18`now()`
          }).where(eq19(accountReceivableCompanyBalances.id, found.id));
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
        bal: sql18`COALESCE(SUM(${accountReceivableCompanyBalances.balance}), 0)`,
        ib: sql18`COALESCE(SUM(${accountReceivableCompanyBalances.initial_balance}), 0)`
      }).from(accountReceivableCompanyBalances).where(
        eq19(accountReceivableCompanyBalances.account_receivable_id, accountReceivableId)
      );
      await tx.update(accountReceivables).set({
        balance: money2(parseMoney3(sumRows[0]?.bal)),
        initial_balance: money2(parseMoney3(sumRows[0]?.ib)),
        updated_at: sql18`now()`
      }).where(eq19(accountReceivables.id, accountReceivableId));
    });
    return this.listArCompanyBalancesForMigration(accountReceivableId);
  }
};

// src/services/migrationCutoverService.ts
init_schema();
init_db();
import { eq as eq20, desc as desc16, sql as sql19, asc as asc4 } from "drizzle-orm";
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
    }).from(accounts).orderBy(asc4(accounts.name));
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
          updated_at: sql19`now()`
        }).where(eq20(accounts.id, id)).returning({ id: accounts.id });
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
    }).from(productsInventory).leftJoin(companies, eq20(productsInventory.company_id, companies.id)).where(eq20(productsInventory.id, productId)).limit(1);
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
    }).from(batchInventory).where(eq20(batchInventory.product_id, productId)).orderBy(desc16(batchInventory.created_at));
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
          const [existing] = await tx.select().from(batchInventory).where(eq20(batchInventory.id, batchId)).limit(1);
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
            updated_at: sql19`now()`
          }).where(eq20(batchInventory.id, batchId));
          continue;
        }
        const [product] = await tx.select({
          id: productsInventory.id,
          company_id: productsInventory.company_id,
          unit: productsInventory.unit
        }).from(productsInventory).where(eq20(productsInventory.id, productId)).limit(1);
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
    const accountantUsers = await db.select({ id: users.id, name: users.name, email: users.email }).from(users).where(eq20(users.role, "accountant")).orderBy(asc4(users.name));
    const purchaserRows = await db.select({ id: purchasers.id, name: purchasers.name }).from(purchasers).orderBy(asc4(purchasers.name));
    const companyRows = await db.select({
      id: companies.id,
      company_name: companies.company_name,
      accountant_id: companies.accountant_id,
      purchaser_id: companies.purchaser_id
    }).from(companies).orderBy(asc4(companies.company_name));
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
    }).from(productsInventory).leftJoin(companies, eq20(productsInventory.company_id, companies.id)).orderBy(asc4(productsInventory.name));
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
          const [co] = await tx.select({ company_name: companies.company_name }).from(companies).where(eq20(companies.id, companyId)).limit(1);
          if (!co) throw new Error(`Company not found: ${companyId}`);
          companyName = co.company_name;
        }
        const [updated] = await tx.update(productsInventory).set({
          company_id: companyId,
          company_name: companyName,
          updated_at: sql19`now()`
        }).where(eq20(productsInventory.id, id)).returning({ id: productsInventory.id });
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
var router18 = Router18();
router18.use(authenticateToken);
router18.use(requireAdmin);
router18.get("/ap/:id/destinations", migrationBalancesController.getApDestinations);
router18.put("/ap/:id/destinations", migrationBalancesController.putApDestinations);
router18.get("/ar/:id/company-balances", migrationBalancesController.getArCompanyBalances);
router18.put("/ar/:id/company-balances", migrationBalancesController.putArCompanyBalances);
router18.get("/accounts", migrationBalancesController.getAccounts);
router18.put("/accounts", migrationBalancesController.putAccounts);
router18.get("/products/:id/batches", migrationBalancesController.getProductBatches);
router18.put("/batches", migrationBalancesController.putBatches);
router18.get("/companies-assign", migrationBalancesController.getCompaniesAssign);
router18.put("/companies/:id", migrationBalancesController.putCompanyAssign);
router18.get("/products-company", migrationBalancesController.getProductsCompany);
router18.put("/products-company", migrationBalancesController.putProductsCompany);
var admin_migration_default = router18;

// src/routes.ts
function registerRoutes(app2) {
  app2.use("/api/auth", auth_default);
  app2.use("/api/users", users_default);
  app2.use("/api/admin/migration", admin_migration_default);
  app2.use("/api/accounts", accounts_default);
  app2.use("/api/products", products_default);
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
}

// src/utils/timezone.ts
function convertUTCToPKT(date2) {
  if (!date2) return null;
  const pktOffsetMs = 5 * 60 * 60 * 1e3;
  const utcTime = date2.getTime();
  const pktTime = new Date(utcTime + pktOffsetMs);
  return pktTime;
}
function convertUTCStringToPKT(timestamp2) {
  if (!timestamp2) return null;
  const utcDate = new Date(timestamp2);
  if (isNaN(utcDate.getTime())) {
    return null;
  }
  return convertUTCToPKT(utcDate);
}
function toPKT(timestamp2) {
  if (!timestamp2) return null;
  if (timestamp2 instanceof Date) {
    return convertUTCToPKT(timestamp2);
  }
  if (typeof timestamp2 === "string") {
    return convertUTCStringToPKT(timestamp2);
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

// src/index.ts
var __filename2 = fileURLToPath2(import.meta.url);
var __dirname2 = path2.dirname(__filename2);
var envPath2 = path2.join(__dirname2, "..", ".env");
dotenv2.config({ path: envPath2 });
var app = express();
var corsOrigins = process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(",").map((o) => o.trim()).filter(Boolean) : ["http://localhost:3000", "http://localhost:5173"];
var corsOptions = {
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    if (corsOrigins.includes(origin)) return cb(null, true);
    const allowAny = !process.env.FRONTEND_URL && process.env.NODE_ENV !== "production";
    cb(null, allowAny);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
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
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) logLine = logLine.slice(0, 79) + "\u2026";
      console.log(logLine);
    }
  });
  next();
});
app.get("/", (_req, res) => {
  res.json({ success: true, message: "Procure Accounting API", version: "1.0" });
});
registerRoutes(app);
app.use((err, _req, res, _next) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  res.status(status).json({ message });
});
var isVercel = process.env.VERCEL === "1";
if (!isVercel) {
  const server = createServer(app);
  const originalListen = server.listen.bind(server);
  server.listen = ((port2, hostname, listeningListener) => {
    const p = typeof port2 === "number" ? port2 : void 0;
    const host = typeof hostname === "string" ? hostname : "0.0.0.0";
    const cb = typeof hostname === "function" ? hostname : listeningListener;
    return originalListen(p, host, cb);
  });
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen(port, () => {
    console.log(`Backend API serving on port ${port}`);
  });
}
var src_default = app;

// api/index.ts
var index_default = src_default;
export {
  index_default as default
};
