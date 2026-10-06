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
  accountPayableProductionJunction: () => accountPayableProductionJunction,
  accountPayableProductionJunctionRelations: () => accountPayableProductionJunctionRelations,
  accountPayableStatusEnum: () => accountPayableStatusEnum,
  accountPayables: () => accountPayables,
  accountPayablesRelations: () => accountPayablesRelations,
  accountReceivableStatusEnum: () => accountReceivableStatusEnum,
  accountReceivables: () => accountReceivables,
  accountReceivablesRelations: () => accountReceivablesRelations,
  accountStatusEnum: () => accountStatusEnum,
  accountTypeEnum: () => accountTypeEnum,
  accounts: () => accounts,
  accountsRelations: () => accountsRelations,
  batchInventory: () => batchInventory,
  batchInventoryRelations: () => batchInventoryRelations,
  batchSaleJunction: () => batchSaleJunction,
  batchSaleJunctionRelations: () => batchSaleJunctionRelations,
  batchStatusEnum: () => batchStatusEnum,
  companies: () => companies,
  constructionCategoryEnum: () => constructionCategoryEnum,
  insertAccountPayableProductionJunctionSchema: () => insertAccountPayableProductionJunctionSchema,
  insertAccountPayableSchema: () => insertAccountPayableSchema,
  insertAccountReceivableSchema: () => insertAccountReceivableSchema,
  insertAccountSchema: () => insertAccountSchema,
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
import { pgTable, text, varchar, decimal, timestamp, pgEnum, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";
var accountStatusEnum, accountTypeEnum, accountPayableStatusEnum, accountReceivableStatusEnum, purchaserStatusEnum, invoiceStatusEnum, constructionCategoryEnum, transactionTypeEnum, modeOfPaymentEnum, payableStatusEnum, receivableStatusEnum, userRoleEnum, userStatusEnum, accounts, insertAccountSchema, users, refreshTokens, companies, insertUserSchema, insertCompanySchema, productsInventory, insertProductSchema, accountPayables, accountPayableProductionJunction, insertAccountPayableSchema, insertAccountPayableProductionJunctionSchema, accountPayablesRelations, accountPayableProductionJunctionRelations, accountReceivables, purchasers, purchasersProductJunction, invoices, invoiceProductJunction, purchaserAccountPayableJunction, transactions, batchStatusEnum, batchInventory, batchSaleJunction, transactionProductJunction, transactionProductSaleJunction, insertAccountReceivableSchema, insertPurchaserSchema, insertPurchasersProductJunctionSchema, insertInvoiceSchema, insertInvoiceProductJunctionSchema, insertPurchaserAccountPayableJunctionSchema, insertTransactionSchemaBase, insertTransactionSchema, insertTransactionSchemaPartial, insertBatchInventorySchema, insertBatchSaleJunctionSchema, insertTransactionProductJunctionSchema, insertTransactionProductSaleJunctionSchema, accountReceivablesRelations, purchasersRelations, purchasersProductJunctionRelations, invoicesRelations, invoiceProductJunctionRelations, purchaserAccountPayableJunctionRelations, transactionsRelations, accountsRelations, productsInventoryRelationsExtended, batchInventoryRelations, batchSaleJunctionRelations, transactionProductJunctionRelations;
var init_schema = __esm({
  "src/shared/schema.ts"() {
    "use strict";
    accountStatusEnum = pgEnum("account_status", ["active", "inactive"]);
    accountTypeEnum = pgEnum("account_type", ["petty", "bank", "cash"]);
    accountPayableStatusEnum = pgEnum("account_payable_status", ["active", "inactive"]);
    accountReceivableStatusEnum = pgEnum("account_receivable_status", ["active", "inactive"]);
    purchaserStatusEnum = pgEnum("purchaser_status", ["active", "inactive"]);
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
      "miscellaneous"
    ]);
    modeOfPaymentEnum = pgEnum("mode_of_payment", ["check", "cash", "bank_transfer", "pay_order"]);
    payableStatusEnum = pgEnum("payable_status", ["pending", "partial_pending", "paid"]);
    receivableStatusEnum = pgEnum("receivable_status", ["pending", "partial_pending", "paid"]);
    userRoleEnum = pgEnum("user_role", ["admin", "seller", "purchaser", "accountant"]);
    userStatusEnum = pgEnum("user_status", ["active", "inactive"]);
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
      balance: z.number().min(0, "Balance must be non-negative").optional(),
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
      status: z.enum(["active", "inactive"]).default("active")
    });
    insertCompanySchema = createInsertSchema(companies).omit({
      id: true,
      created_at: true,
      updated_at: true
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
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    });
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
      purchase_invoice_number: varchar("purchase_invoice_number", { length: 50 }),
      sale_invoice_number: varchar("sale_invoice_number", { length: 50 }),
      payment_invoice_number: varchar("payment_invoice_number", { length: 50 }),
      receipt_invoice_number: varchar("receipt_invoice_number", { length: 50 }),
      account_payable_id: varchar("account_payable_id").references(() => accountPayables.id),
      account_receivable_id: varchar("account_receivable_id").references(() => accountReceivables.id),
      purchaser_id: varchar("purchaser_id").references(() => purchasers.id),
      profit_loss: decimal("profit_loss", { precision: 15, scale: 2 }),
      user_id: varchar("user_id").references(() => users.id),
      created_at: timestamp("created_at").defaultNow().notNull(),
      updated_at: timestamp("updated_at").defaultNow().notNull()
    });
    batchStatusEnum = pgEnum("batch_status", ["active", "exhausted", "expired"]);
    batchInventory = pgTable("batch_inventory", {
      id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
      product_id: varchar("product_id").notNull().references(() => productsInventory.id, { onDelete: "cascade" }),
      batch_number: varchar("batch_number", { length: 100 }).notNull(),
      original_quantity: decimal("original_quantity", { precision: 15, scale: 2 }).notNull().default("0.00"),
      available_quantity: decimal("available_quantity", { precision: 15, scale: 2 }).notNull().default("0.00"),
      purchase_price_per_unit: decimal("purchase_price_per_unit", { precision: 15, scale: 2 }).notNull(),
      purchase_total_price: decimal("purchase_total_price", { precision: 15, scale: 2 }).notNull(),
      transaction_id: varchar("transaction_id").notNull().references(() => transactions.id),
      purchaser_id: varchar("purchaser_id").references(() => purchasers.id),
      purchase_date: timestamp("purchase_date").notNull(),
      status: batchStatusEnum("status").notNull().default("active"),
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
      company_name: varchar("company_name", { length: 200 }),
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
    insertAccountReceivableSchema = createInsertSchema(accountReceivables).omit({
      id: true,
      ar_id: true,
      balance: true,
      initial_balance: true,
      created_at: true,
      updated_at: true
    }).extend({
      name: z.string().min(1, "Account Receivable name is required").max(150, "Name must be 150 characters or less"),
      number: z.string().max(30, "Contact number must be 30 characters or less").optional(),
      cnic: z.string().max(25, "CNIC must be 25 characters or less").optional(),
      city: z.string().max(100, "City must be 100 characters or less").optional(),
      address: z.string().optional(),
      status: z.enum(["active", "inactive"]).default("active"),
      construction_category: z.enum(["grey", "finishing", "both"]).optional(),
      initial_balance: z.union([z.string(), z.number()]).optional().transform((val) => {
        if (val === void 0 || val === null || val === "") return void 0;
        return typeof val === "string" ? val : val.toString();
      })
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
        "miscellaneous"
      ], { required_error: "Transaction type is required" }),
      source_account_id: z.string().nullable().optional(),
      destination_account_id: z.string().nullable().optional(),
      total_amount: z.string().optional(),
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
      profit_loss: z.string().regex(/^-?\d+(\.\d{1,2})?$/, "Invalid profit/loss format").optional(),
      user_id: z.string().nullable().optional()
    });
    insertTransactionSchema = insertTransactionSchemaBase.superRefine((data, ctx) => {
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
      transaction_id: z.string().min(1, "Transaction ID is required"),
      purchaser_id: z.string().optional().nullable(),
      status: z.enum(["active", "exhausted", "expired"]).optional(),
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
      company_id: z.string().optional(),
      company_name: z.string().max(200, "Company name must be 200 characters or less").optional()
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
    accountReceivablesRelations = relations(accountReceivables, ({ many }) => ({
      invoices: many(invoices),
      transactions: many(transactions)
    }));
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
      }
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
          "transaction_product_junction_id"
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
import { eq as eq2, desc as desc2, sql as sql3, and as and2, or as or2, gt as gt2, asc } from "drizzle-orm";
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
            transaction_id: batchInventory.transaction_id,
            purchaser_id: batchInventory.purchaser_id,
            purchase_date: batchInventory.purchase_date,
            status: batchInventory.status,
            unit: batchInventory.unit,
            created_at: batchInventory.created_at,
            updated_at: batchInventory.updated_at,
            product_name: productsInventory.name
          }).from(batchInventory).leftJoin(productsInventory, eq2(batchInventory.product_id, productsInventory.id)).where(and2(...conditions)).orderBy(asc(batchInventory.purchase_price_per_unit), asc(batchInventory.purchase_date));
          return batches;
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
            // Account payable (vendor) details
            vendor_id: accountPayables.id,
            vendor_name: accountPayables.name,
            vendor_number: accountPayables.number,
            vendor_city: accountPayables.city,
            vendor_address: accountPayables.address,
            // Discount fields from transaction_product_junction
            discount: transactionProductJunction.discount,
            discount_per_unit: transactionProductJunction.discount_per_unit
          }).from(batchInventory).leftJoin(productsInventory, eq2(batchInventory.product_id, productsInventory.id)).leftJoin(transactions, eq2(batchInventory.transaction_id, transactions.id)).leftJoin(accountPayables, eq2(transactions.account_payable_id, accountPayables.id)).leftJoin(transactionProductJunction, eq2(batchInventory.id, transactionProductJunction.batch_id)).where(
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
          }).from(transactionProductSaleJunction).innerJoin(transactions, eq2(transactionProductSaleJunction.transaction_id, transactions.id)).leftJoin(batchInventory, eq2(transactionProductSaleJunction.batch_id, batchInventory.id)).leftJoin(productsInventory, eq2(transactionProductSaleJunction.product_id, productsInventory.id)).leftJoin(transactionProductJunction, eq2(transactionProductSaleJunction.transaction_product_id, transactionProductJunction.id)).where(eq2(transactionProductSaleJunction.transaction_id, transaction.id)).orderBy(asc(productsInventory.name));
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
      // Get available batches (quantity > 0) sorted by lowest price first
      async getAvailableBatches(productId) {
        try {
          const batches = await db.select().from(batchInventory).where(
            and2(
              eq2(batchInventory.product_id, productId),
              gt2(batchInventory.available_quantity, "0"),
              // PgNumeric is string; use gt() for proper decimal comparison
              eq2(batchInventory.status, "active")
              // Only get active batches (not exhausted)
            )
          ).orderBy(
            asc(batchInventory.purchase_price_per_unit),
            asc(batchInventory.purchase_date)
          );
          return batches;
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
      // Update product quantity from sum of all batches
      // Optional dbClient allows running inside an explicit transaction
      async updateProductQuantityFromBatches(productId, dbClient = db) {
        try {
          const [result] = await dbClient.select({
            totalQuantity: sql3`COALESCE(SUM(${batchInventory.available_quantity}), 0)`
          }).from(batchInventory).where(eq2(batchInventory.product_id, productId));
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

// src/services/transactionProductJunctionService.ts
var transactionProductJunctionService_exports = {};
__export(transactionProductJunctionService_exports, {
  transactionProductJunctionService: () => transactionProductJunctionService
});
import { eq as eq12, desc as desc12, and as and12 } from "drizzle-orm";
var transactionProductJunctionService;
var init_transactionProductJunctionService = __esm({
  "src/services/transactionProductJunctionService.ts"() {
    "use strict";
    init_schema();
    init_db();
    transactionProductJunctionService = {
      // Get all transaction product junctions with optional filtering and pagination
      async getAllTransactionProductJunctions(filters) {
        try {
          const conditions = [];
          if (filters?.transaction_id) {
            conditions.push(eq12(transactionProductJunction.transaction_id, filters.transaction_id));
          }
          if (filters?.product_id) {
            conditions.push(eq12(transactionProductJunction.product_id, filters.product_id));
          }
          const baseQuery = db.select({
            id: transactionProductJunction.id,
            transaction_id: transactionProductJunction.transaction_id,
            product_id: transactionProductJunction.product_id,
            // inventory_history_id removed - no longer used
            quantity: transactionProductJunction.quantity,
            quantity_before: transactionProductJunction.quantity_before,
            // NEW
            quantity_after: transactionProductJunction.quantity_after,
            // NEW
            unit: transactionProductJunction.unit,
            per_unit_rate: transactionProductJunction.per_unit_rate,
            unit_price: transactionProductJunction.unit_price,
            // NEW
            total_amount: transactionProductJunction.total_amount,
            batch_id: transactionProductJunction.batch_id,
            // NEW
            notes: transactionProductJunction.notes,
            // NEW
            type: transactionProductJunction.type,
            // NEW
            discount: transactionProductJunction.discount,
            // NEW
            discount_per_unit: transactionProductJunction.discount_per_unit,
            // NEW
            created_at: transactionProductJunction.created_at,
            updated_at: transactionProductJunction.updated_at,
            // Related data
            product_name: productsInventory.name,
            product_brand: productsInventory.brand,
            product_unit: productsInventory.unit,
            product_current_price: productsInventory.current_price
          }).from(transactionProductJunction).leftJoin(productsInventory, eq12(transactionProductJunction.product_id, productsInventory.id)).orderBy(desc12(transactionProductJunction.created_at));
          let junctions;
          if (conditions.length > 0) {
            junctions = await baseQuery.where(and12(...conditions));
          } else {
            junctions = await baseQuery;
          }
          if (filters?.page && filters?.limit) {
            const offset = (filters.page - 1) * filters.limit;
            const startIndex = offset;
            const endIndex = offset + filters.limit;
            junctions = junctions.slice(startIndex, endIndex);
          }
          return junctions;
        } catch (error) {
          console.error("Error in getAllTransactionProductJunctions service:", error);
          throw error;
        }
      },
      // Get transaction product junction by ID
      async getTransactionProductJunctionById(id) {
        try {
          const [junction] = await db.select().from(transactionProductJunction).where(eq12(transactionProductJunction.id, id));
          return junction || null;
        } catch (error) {
          console.error("Error in getTransactionProductJunctionById service:", error);
          throw error;
        }
      },
      // Get transaction product junctions by transaction ID
      async getTransactionProductJunctionsByTransactionId(transactionId) {
        try {
          const junctions = await db.select({
            id: transactionProductJunction.id,
            transaction_id: transactionProductJunction.transaction_id,
            product_id: transactionProductJunction.product_id,
            // inventory_history_id removed - no longer used
            quantity: transactionProductJunction.quantity,
            quantity_before: transactionProductJunction.quantity_before,
            // NEW
            quantity_after: transactionProductJunction.quantity_after,
            // NEW
            unit: transactionProductJunction.unit,
            per_unit_rate: transactionProductJunction.per_unit_rate,
            unit_price: transactionProductJunction.unit_price,
            // NEW
            total_amount: transactionProductJunction.total_amount,
            batch_id: transactionProductJunction.batch_id,
            // NEW
            notes: transactionProductJunction.notes,
            // NEW
            type: transactionProductJunction.type,
            // NEW
            discount: transactionProductJunction.discount,
            // NEW
            discount_per_unit: transactionProductJunction.discount_per_unit,
            // NEW
            created_at: transactionProductJunction.created_at,
            updated_at: transactionProductJunction.updated_at,
            // Related data
            product_name: productsInventory.name,
            product_brand: productsInventory.brand,
            product_unit: productsInventory.unit,
            product_current_price: productsInventory.current_price
          }).from(transactionProductJunction).leftJoin(productsInventory, eq12(transactionProductJunction.product_id, productsInventory.id)).where(eq12(transactionProductJunction.transaction_id, transactionId)).orderBy(desc12(transactionProductJunction.created_at));
          const junctionsWithBatches = await Promise.all(
            junctions.map(async (junction) => {
              const batchSales = await db.select({
                id: batchSaleJunction.id,
                batch_id: batchSaleJunction.batch_id,
                quantity_sold: batchSaleJunction.quantity_sold,
                purchase_price_used: batchSaleJunction.purchase_price_used,
                sale_price_per_unit: batchSaleJunction.sale_price_per_unit,
                total_sale_amount: batchSaleJunction.total_sale_amount,
                cogs_amount: batchSaleJunction.cogs_amount,
                profit_amount: batchSaleJunction.profit_amount,
                batch_number: batchInventory.batch_number,
                batch_purchase_date: batchInventory.purchase_date
              }).from(batchSaleJunction).leftJoin(batchInventory, eq12(batchSaleJunction.batch_id, batchInventory.id)).where(eq12(batchSaleJunction.transaction_product_junction_id, junction.id));
              return {
                ...junction,
                batchSales: batchSales || []
              };
            })
          );
          return junctionsWithBatches;
        } catch (error) {
          console.error("Error in getTransactionProductJunctionsByTransactionId service:", error);
          throw error;
        }
      },
      // Get transaction product junctions by product ID
      async getTransactionProductJunctionsByProductId(productId) {
        try {
          const junctions = await db.select({
            id: transactionProductJunction.id,
            transaction_id: transactionProductJunction.transaction_id,
            product_id: transactionProductJunction.product_id,
            // inventory_history_id removed - no longer used
            quantity: transactionProductJunction.quantity,
            quantity_before: transactionProductJunction.quantity_before,
            // NEW
            quantity_after: transactionProductJunction.quantity_after,
            // NEW
            unit: transactionProductJunction.unit,
            per_unit_rate: transactionProductJunction.per_unit_rate,
            unit_price: transactionProductJunction.unit_price,
            // NEW
            total_amount: transactionProductJunction.total_amount,
            batch_id: transactionProductJunction.batch_id,
            // NEW
            notes: transactionProductJunction.notes,
            // NEW
            type: transactionProductJunction.type,
            // NEW
            discount: transactionProductJunction.discount,
            // NEW
            discount_per_unit: transactionProductJunction.discount_per_unit,
            // NEW
            created_at: transactionProductJunction.created_at,
            updated_at: transactionProductJunction.updated_at,
            // Related data
            product_name: productsInventory.name,
            product_brand: productsInventory.brand,
            product_unit: productsInventory.unit,
            product_current_price: productsInventory.current_price
          }).from(transactionProductJunction).leftJoin(productsInventory, eq12(transactionProductJunction.product_id, productsInventory.id)).where(eq12(transactionProductJunction.product_id, productId)).orderBy(desc12(transactionProductJunction.created_at));
          return junctions;
        } catch (error) {
          console.error("Error in getTransactionProductJunctionsByProductId service:", error);
          throw error;
        }
      },
      // Create new transaction product junction
      async createTransactionProductJunction(junctionData) {
        try {
          const processedJunction = await insertWithDefaults("transaction_product_junction", junctionData);
          const [newJunction] = await db.insert(transactionProductJunction).values(processedJunction).returning();
          return newJunction;
        } catch (error) {
          console.error("Error in createTransactionProductJunction service:", error);
          throw error;
        }
      },
      // Create multiple transaction product junctions
      async createMultipleTransactionProductJunctions(transactionId, products) {
        try {
          const junctionData = products.map((product) => ({
            transaction_id: transactionId,
            product_id: product.product_id,
            quantity: product.quantity,
            unit: product.unit || "",
            per_unit_rate: product.per_unit_rate,
            total_amount: product.total_amount
            // inventory_history_id removed - no longer used
          }));
          const processedJunctions = await Promise.all(
            junctionData.map((data) => insertWithDefaults("transaction_product_junction", data))
          );
          const newJunctions = await db.insert(transactionProductJunction).values(processedJunctions).returning();
          return newJunctions;
        } catch (error) {
          console.error("Error in createMultipleTransactionProductJunctions service:", error);
          throw error;
        }
      },
      // Update transaction product junction
      async updateTransactionProductJunction(id, junctionData) {
        try {
          const processedJunction = await insertWithDefaults("transaction_product_junction", junctionData);
          const [updatedJunction] = await db.update(transactionProductJunction).set({
            ...processedJunction,
            updated_at: /* @__PURE__ */ new Date()
          }).where(eq12(transactionProductJunction.id, id)).returning();
          return updatedJunction || null;
        } catch (error) {
          console.error("Error in updateTransactionProductJunction service:", error);
          throw error;
        }
      },
      // Delete transaction product junction
      async deleteTransactionProductJunction(id) {
        try {
          const result = await db.delete(transactionProductJunction).where(eq12(transactionProductJunction.id, id));
          const deleted = (result.rowCount ?? 0) > 0;
          return {
            success: deleted,
            message: deleted ? "Transaction product junction deleted successfully" : "Transaction product junction not found"
          };
        } catch (error) {
          console.error("Error in deleteTransactionProductJunction service:", error);
          throw error;
        }
      },
      // Delete all transaction product junctions for a transaction
      async deleteTransactionProductJunctionsByTransactionId(transactionId) {
        try {
          const result = await db.delete(transactionProductJunction).where(eq12(transactionProductJunction.transaction_id, transactionId));
          const deletedCount = result.rowCount ?? 0;
          return {
            success: true,
            message: `Deleted ${deletedCount} transaction product junction(s)`,
            deletedCount
          };
        } catch (error) {
          console.error("Error in deleteTransactionProductJunctionsByTransactionId service:", error);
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
import { eq, desc, sql as sql2, count, and, or, like, inArray, gt, lt } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
var sourceAccounts = alias(accounts, "sourceAccounts");
var destAccounts = alias(accounts, "destAccounts");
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
          eq(transactions.destination_account_id, accountId)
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
          eq(transactions.destination_account_id, accountId)
        )
      ];
      const allTransactions = await db.select({
        id: transactions.id,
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
        destination_account_type: destAccounts.account_type
      }).from(transactions).leftJoin(sourceAccounts, eq(transactions.source_account_id, sourceAccounts.id)).leftJoin(destAccounts, eq(transactions.destination_account_id, destAccounts.id)).where(and(...conditions)).orderBy(desc(transactions.created_at));
      const filteredTransactions = allTransactions.filter((transaction) => {
        if (transaction.type === "transfer_in") {
          return transaction.destination_account_id === accountId;
        }
        if (transaction.type === "transfer_out") {
          return transaction.source_account_id === accountId;
        }
        return true;
      });
      return filteredTransactions;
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
      }).from(transactions).where(inArray(transactions.type, ["purchase", "advance_purchase_inventory"]));
      const purchaseReturns = await db.select({
        total: sql2`COALESCE(SUM(CAST(${transactions.total_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(eq(transactions.type, "purchase_return"));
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
      const totalPayroll = parseFloat(String(payrollExpenses[0]?.total || 0));
      const totalFixedUtility = parseFloat(String(fixedUtilityExpenses[0]?.total || 0));
      const totalFixedExpense = parseFloat(String(fixedExpenseExpenses[0]?.total || 0));
      const totalMiscellaneous = parseFloat(String(miscellaneousExpenses[0]?.total || 0));
      const totalOtherExpense = parseFloat(String(otherExpenses[0]?.total || 0));
      const totalLostAndDamage = parseFloat(String(lostAndDamageExpenses[0]?.total || 0));
      const totalExpenses = totalPayroll + totalFixedUtility + totalFixedExpense + totalMiscellaneous + totalOtherExpense + totalLostAndDamage;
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
      }).from(transactions).where(inArray(transactions.type, ["sale", "advance_sale_inventory"]));
      const saleReturns = await db.select({
        total: sql2`COALESCE(SUM(CAST(${transactions.total_amount} AS NUMERIC)), 0)`
      }).from(transactions).where(eq(transactions.type, "sale_return"));
      const totalSales = parseFloat(String(sales[0]?.total || 0));
      const totalSaleReturns = parseFloat(String(saleReturns[0]?.total || 0));
      const netSales = totalSales - totalSaleReturns;
      const totalDebit = totalBankCashDebit + totalARPositive + totalAdvanceToSuppliers + totalInventory + totalExpenses;
      const totalCredit = totalAPPositive + totalARNegative + totalDeposits + netSales;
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
              totalExpenses
            },
            creditComponents: {
              apPositive: totalAPPositive,
              arNegative: totalARNegative,
              capital: totalDeposits,
              sales: netSales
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
var accountsController = {
  // Get all accounts
  async getAllAccounts(req, res) {
    try {
      const accounts2 = await accountsService.getAllAccounts();
      res.json({
        success: true,
        data: accounts2,
        count: accounts2.length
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
  // Get account statistics
  async getAccountStats(req, res) {
    try {
      const stats = await accountsService.getAccountStats();
      res.json({
        success: true,
        data: stats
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
  // Get account by ID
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
        data: account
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
  // Create new account
  async createAccount(req, res) {
    try {
      const validatedData = insertAccountSchema.parse(req.body);
      const account = await accountsService.createAccount(validatedData);
      res.status(201).json({
        success: true,
        message: "Account created successfully",
        data: account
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
  // Update account
  async updateAccount(req, res) {
    try {
      const { id } = req.params;
      const validatedData = insertAccountSchema.partial().parse(req.body);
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
        data: account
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
  // Get account transactions
  async getAccountTransactions(req, res) {
    try {
      const { id } = req.params;
      const transactions3 = await accountsService.getAccountTransactions(id);
      res.json({
        success: true,
        data: transactions3,
        count: transactions3.length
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
  // Delete account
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
  // Get Trial Balance
  async getTrialBalance(req, res) {
    try {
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

// src/routes/accounts.ts
var router = Router();
router.get("/", accountsController.getAllAccounts);
router.get("/stats", accountsController.getAccountStats);
router.get("/trial-balance", accountsController.getTrialBalance);
router.get("/:id", accountsController.getAccountById);
router.get("/:id/transactions", accountsController.getAccountTransactions);
router.post("/", validateAccount, accountsController.createAccount);
router.put("/:id", validateAccount, accountsController.updateAccount);
router.delete("/:id", accountsController.deleteAccount);
var accounts_default = router;

// src/routes/products.ts
import { Router as Router2 } from "express";

// src/services/productsService.ts
init_schema();
init_db();
init_batchInventoryService();
import { eq as eq3, desc as desc3, sql as sql4, count as count2, and as and3, or as or3, like as like2, ilike, gt as gt3 } from "drizzle-orm";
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
      const { transactionProductJunction: transactionProductJunction2, transactions: transactions3 } = await Promise.resolve().then(() => (init_schema(), schema_exports));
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
        transaction_type: transactions3.type,
        transaction_date: transactions3.date
      }).from(transactionProductJunction2).leftJoin(transactions3, eq3(transactionProductJunction2.transaction_id, transactions3.id)).where(eq3(transactionProductJunction2.product_id, productId)).orderBy(desc3(transactionProductJunction2.created_at));
      return history;
    } catch (error) {
      console.error("Error in getProductInventoryHistory service:", error);
      throw error;
    }
  }
};

// src/controllers/productsController.ts
init_schema();
import { z as z4 } from "zod";
var productsController = {
  // Get all products
  async getAllProducts(req, res) {
    try {
      const filters = {
        ...req.query,
        page: req.query.page ? parseInt(req.query.page) : void 0,
        limit: req.query.limit ? parseInt(req.query.limit) : void 0,
        available_only: String(req.query.available_only) === "true"
      };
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
      const validatedData = insertProductSchema.parse(req.body);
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
      const validatedData = insertProductSchema.partial().parse(req.body);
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
import { eq as eq4, desc as desc4, sql as sql5, count as count3, or as or4, like as like3 } from "drizzle-orm";
var accountPayablesService = {
  // Get all account payables with optional filtering and pagination
  async getAllAccountPayables(filters) {
    try {
      let accountPayablesList = await db.select().from(accountPayables).orderBy(desc4(accountPayables.created_at));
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
      const [totalResult] = await db.select({ count: count3() }).from(accountPayables);
      const statusResult = await db.select({
        status: accountPayables.status,
        count: count3()
      }).from(accountPayables).groupBy(accountPayables.status);
      const cityResult = await db.select({
        city: accountPayables.city,
        count: count3()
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
      const [accountPayable] = await db.select().from(accountPayables).where(eq4(accountPayables.id, id));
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
      const [lastAccountPayable] = await db.select({ ap_id: accountPayables.ap_id }).from(accountPayables).orderBy(desc4(accountPayables.created_at), desc4(accountPayables.id)).limit(1);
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
        updated_at: sql5`now()`
      }).where(eq4(accountPayables.id, id)).returning();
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
      totalRemaining: sql5`
          COALESCE(
            SUM(CASE 
              WHEN ${transactions.type} IN ('purchase', 'payable_advance') 
              THEN COALESCE(${transactions.remaining_payment}, 0) 
              ELSE 0 
            END) - 
            SUM(CASE 
              WHEN ${transactions.type} = 'pay_able' 
              THEN COALESCE(${transactions.paid_amount}, 0) 
              ELSE 0 
            END) -
            SUM(CASE 
              WHEN ${transactions.type} = 'purchase_return' 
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
    }).from(transactions).where(eq4(transactions.account_payable_id, accountPayableId));
    const balance = parseFloat(result?.totalRemaining?.toString() || "0");
    await db.update(accountPayables).set({
      balance: balance.toFixed(2),
      updated_at: sql5`now()`
    }).where(eq4(accountPayables.id, accountPayableId));
  },
  // Delete account payable
  async deleteAccountPayable(id) {
    try {
      const result = await db.delete(accountPayables).where(eq4(accountPayables.id, id));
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
      const accountPayablesList = await db.select().from(accountPayables).where(eq4(accountPayables.city, city)).orderBy(desc4(accountPayables.created_at));
      return accountPayablesList;
    } catch (error) {
      console.error("Error in getAccountPayablesByCity service:", error);
      throw error;
    }
  },
  // Get account payables by status
  async getAccountPayablesByStatus(status) {
    try {
      const accountPayablesList = await db.select().from(accountPayables).where(eq4(accountPayables.status, status)).orderBy(desc4(accountPayables.created_at));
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
        or4(
          like3(accountPayables.name, `%${searchTerm}%`),
          like3(accountPayables.number, `%${searchTerm}%`),
          like3(accountPayables.address, `%${searchTerm}%`),
          like3(accountPayables.city, `%${searchTerm}%`)
        )
      ).orderBy(desc4(accountPayables.created_at));
      return accountPayablesList;
    } catch (error) {
      console.error("Error in searchAccountPayables service:", error);
      throw error;
    }
  }
};

// src/services/accountPayableProductsService.ts
init_schema();
init_db();
import { eq as eq5, desc as desc5, count as count4, and as and5, or as or5 } from "drizzle-orm";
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
      }).from(accountPayableProductionJunction).leftJoin(accountPayables, eq5(accountPayableProductionJunction.account_payable_id, accountPayables.id)).leftJoin(productsInventory, eq5(accountPayableProductionJunction.product_id, productsInventory.id)).orderBy(desc5(accountPayableProductionJunction.created_at)).$dynamic();
      if (filters?.accountPayableId) {
        query = query.where(eq5(accountPayableProductionJunction.account_payable_id, filters.accountPayableId));
      }
      if (filters?.productId) {
        query = query.where(eq5(accountPayableProductionJunction.product_id, filters.productId));
      }
      const relationships = await query;
      return relationships;
    } catch (error) {
      console.error("Error in getAllAccountPayableProducts service:", error);
      throw error;
    }
  },
  // Get products by account payable ID
  async getProductsByAccountPayable(accountPayableId) {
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
        junction_id: accountPayableProductionJunction.id,
        junction_created_at: accountPayableProductionJunction.created_at
      }).from(accountPayableProductionJunction).leftJoin(productsInventory, eq5(accountPayableProductionJunction.product_id, productsInventory.id)).where(eq5(accountPayableProductionJunction.account_payable_id, accountPayableId)).orderBy(desc5(accountPayableProductionJunction.created_at));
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
      }).from(accountPayableProductionJunction).leftJoin(accountPayables, eq5(accountPayableProductionJunction.account_payable_id, accountPayables.id)).where(eq5(accountPayableProductionJunction.product_id, productId)).orderBy(desc5(accountPayableProductionJunction.created_at));
      return accountPayablesList;
    } catch (error) {
      console.error("Error in getAccountPayablesByProduct service:", error);
      throw error;
    }
  },
  // Get account payable-product statistics
  async getAccountPayableProductStats() {
    try {
      const [totalRelationships] = await db.select({ count: count4() }).from(accountPayableProductionJunction);
      const accountPayableStats = await db.select({
        account_payable_id: accountPayableProductionJunction.account_payable_id,
        account_payable_name: accountPayables.name,
        product_count: count4(accountPayableProductionJunction.product_id)
      }).from(accountPayableProductionJunction).leftJoin(accountPayables, eq5(accountPayableProductionJunction.account_payable_id, accountPayables.id)).groupBy(accountPayableProductionJunction.account_payable_id, accountPayables.name).orderBy(desc5(count4(accountPayableProductionJunction.product_id)));
      const productStats = await db.select({
        product_id: accountPayableProductionJunction.product_id,
        product_name: productsInventory.name,
        account_payable_count: count4(accountPayableProductionJunction.account_payable_id)
      }).from(accountPayableProductionJunction).leftJoin(productsInventory, eq5(accountPayableProductionJunction.product_id, productsInventory.id)).groupBy(accountPayableProductionJunction.product_id, productsInventory.name).orderBy(desc5(count4(accountPayableProductionJunction.account_payable_id)));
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
      const result = await db.delete(accountPayableProductionJunction).where(eq5(accountPayableProductionJunction.id, id));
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
        and5(
          eq5(accountPayableProductionJunction.account_payable_id, accountPayableId),
          eq5(accountPayableProductionJunction.product_id, productId)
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
        and5(
          eq5(accountPayableProductionJunction.account_payable_id, accountPayableId),
          eq5(accountPayableProductionJunction.product_id, productId)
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
      }).from(accountPayableProductionJunction).leftJoin(accountPayables, eq5(accountPayableProductionJunction.account_payable_id, accountPayables.id)).where(
        or5(...productIds.map((productId) => eq5(accountPayableProductionJunction.product_id, productId)))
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
import { eq as eq6, desc as desc6, count as count5, and as and6 } from "drizzle-orm";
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
      }).from(purchaserAccountPayableJunction).leftJoin(purchasers, eq6(purchaserAccountPayableJunction.purchaser_id, purchasers.id)).leftJoin(accountPayables, eq6(purchaserAccountPayableJunction.account_payable_id, accountPayables.id)).orderBy(desc6(purchaserAccountPayableJunction.created_at)).$dynamic();
      if (filters?.purchaserId) {
        query = query.where(eq6(purchaserAccountPayableJunction.purchaser_id, filters.purchaserId));
      }
      if (filters?.accountPayableId) {
        query = query.where(eq6(purchaserAccountPayableJunction.account_payable_id, filters.accountPayableId));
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
      }).from(purchaserAccountPayableJunction).leftJoin(accountPayables, eq6(purchaserAccountPayableJunction.account_payable_id, accountPayables.id)).where(eq6(purchaserAccountPayableJunction.purchaser_id, purchaserId)).orderBy(desc6(purchaserAccountPayableJunction.created_at));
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
      }).from(purchaserAccountPayableJunction).leftJoin(purchasers, eq6(purchaserAccountPayableJunction.purchaser_id, purchasers.id)).where(eq6(purchaserAccountPayableJunction.account_payable_id, accountPayableId)).orderBy(desc6(purchaserAccountPayableJunction.created_at));
      return purchasers3;
    } catch (error) {
      console.error("Error in getPurchasersByAccountPayable service:", error);
      throw error;
    }
  },
  // Get purchaser-account payable statistics
  async getPurchaserAccountPayableStats() {
    try {
      const [totalRelationships] = await db.select({ count: count5() }).from(purchaserAccountPayableJunction);
      const purchaserStats = await db.select({
        purchaser_id: purchaserAccountPayableJunction.purchaser_id,
        purchaser_name: purchasers.name,
        account_payable_count: count5(purchaserAccountPayableJunction.account_payable_id)
      }).from(purchaserAccountPayableJunction).leftJoin(purchasers, eq6(purchaserAccountPayableJunction.purchaser_id, purchasers.id)).groupBy(purchaserAccountPayableJunction.purchaser_id, purchasers.name).orderBy(desc6(count5(purchaserAccountPayableJunction.account_payable_id)));
      const accountPayableStats = await db.select({
        account_payable_id: purchaserAccountPayableJunction.account_payable_id,
        account_payable_name: accountPayables.name,
        purchaser_count: count5(purchaserAccountPayableJunction.purchaser_id)
      }).from(purchaserAccountPayableJunction).leftJoin(accountPayables, eq6(purchaserAccountPayableJunction.account_payable_id, accountPayables.id)).groupBy(purchaserAccountPayableJunction.account_payable_id, accountPayables.name).orderBy(desc6(count5(purchaserAccountPayableJunction.purchaser_id)));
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
      const result = await db.delete(purchaserAccountPayableJunction).where(eq6(purchaserAccountPayableJunction.id, id));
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
        and6(
          eq6(purchaserAccountPayableJunction.purchaser_id, purchaserId),
          eq6(purchaserAccountPayableJunction.account_payable_id, accountPayableId)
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
        and6(
          eq6(purchaserAccountPayableJunction.purchaser_id, purchaserId),
          eq6(purchaserAccountPayableJunction.account_payable_id, accountPayableId)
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
      const accountPayables2 = await accountPayablesService.getAllAccountPayables(req.query);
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
  // Get products linked to an account payable
  async getProductsForAccountPayable(req, res) {
    try {
      const { id } = req.params;
      const products = await accountPayableProductsService.getProductsByAccountPayable(id);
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
router3.get("/", accountPayablesController.getAllAccountPayables);
router3.get("/stats", accountPayablesController.getAccountPayableStats);
router3.get("/:id/products", accountPayablesController.getProductsForAccountPayable);
router3.get("/:id/purchasers", accountPayablesController.getPurchasersForAccountPayable);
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
      const filters = {
        productId,
        transactionId,
        includeExhausted: includeExhausted === "true"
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
      const batches = await batchInventoryService.getAvailableBatches(productId);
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

// src/routes/batch-inventory.ts
var router4 = Router4();
router4.use(authenticateToken);
router4.get("/", batchInventoryController.getAllBatches);
router4.get("/:id", batchInventoryController.getBatchById);
router4.get("/product/:productId", batchInventoryController.getBatchesByProduct);
router4.get("/product/:productId/available", batchInventoryController.getAvailableBatches);
router4.get("/product/:productId/value", batchInventoryController.getProductValue);
router4.get("/product/:productId", batchInventoryController.getBatchesByProduct);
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
  // Get products by account payable ID
  async getProductsByAccountPayable(req, res) {
    try {
      const { accountPayableId } = req.params;
      const products = await accountPayableProductsService.getProductsByAccountPayable(accountPayableId);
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
import { eq as eq7, desc as desc7, sql as sql8, count as count6, or as or7, like as like4 } from "drizzle-orm";
var accountReceivablesService = {
  // Get all account receivables with filtering and pagination
  async getAllAccountReceivables(filters) {
    try {
      let query = db.select().from(accountReceivables).orderBy(desc7(accountReceivables.created_at)).$dynamic();
      if (filters?.search) {
        query = query.where(
          or7(
            like4(accountReceivables.name, `%${filters.search}%`),
            like4(accountReceivables.number, `%${filters.search}%`),
            like4(accountReceivables.cnic, `%${filters.search}%`),
            like4(accountReceivables.city, `%${filters.search}%`)
          )
        );
      }
      if (filters?.status) {
        query = query.where(eq7(accountReceivables.status, filters.status));
      }
      if (filters?.city) {
        query = query.where(eq7(accountReceivables.city, filters.city));
      }
      if (filters?.construction_category) {
        query = query.where(
          eq7(
            accountReceivables.construction_category,
            filters.construction_category
          )
        );
      }
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        query = query.limit(filters.limit).offset(offset);
      }
      const accountReceivablesList = await query;
      return accountReceivablesList;
    } catch (error) {
      console.error("Error in getAllAccountReceivables service:", error);
      throw error;
    }
  },
  // Get account receivable by ID
  async getAccountReceivableById(id) {
    try {
      const [accountReceivable] = await db.select().from(accountReceivables).where(eq7(accountReceivables.id, id));
      return accountReceivable || null;
    } catch (error) {
      console.error("Error in getAccountReceivableById service:", error);
      throw error;
    }
  },
  // Get account receivable statistics
  async getAccountReceivableStats() {
    try {
      const [totalAccountReceivables] = await db.select({ count: count6() }).from(accountReceivables);
      const statusBreakdown = await db.select({
        status: accountReceivables.status,
        count: count6(accountReceivables.id)
      }).from(accountReceivables).groupBy(accountReceivables.status);
      const cityBreakdown = await db.select({
        city: accountReceivables.city,
        count: count6(accountReceivables.id)
      }).from(accountReceivables).where(sql8`${accountReceivables.city} IS NOT NULL`).groupBy(accountReceivables.city).orderBy(desc7(count6(accountReceivables.id)));
      const constructionCategoryBreakdown = await db.select({
        construction_category: accountReceivables.construction_category,
        count: count6(accountReceivables.id)
      }).from(accountReceivables).where(sql8`${accountReceivables.construction_category} IS NOT NULL`).groupBy(accountReceivables.construction_category).orderBy(desc7(count6(accountReceivables.id)));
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
      const processedAccountReceivable = await insertWithDefaults("account_receivables", accountReceivableData);
      const [lastAccountReceivable] = await db.select({ ar_id: accountReceivables.ar_id }).from(accountReceivables).orderBy(desc7(accountReceivables.created_at), desc7(accountReceivables.id)).limit(1);
      let nextNumber = 1;
      if (lastAccountReceivable?.ar_id) {
        const numericPart = lastAccountReceivable.ar_id.replace(/\D/g, "");
        if (numericPart) {
          nextNumber = parseInt(numericPart, 10) + 1;
        }
      }
      const nextArId = nextNumber.toString().padStart(7, "0");
      const initialBalance = accountReceivableData.initial_balance;
      const balanceValue = initialBalance !== void 0 && initialBalance !== null && initialBalance !== "" ? initialBalance.toString() : "0.00";
      const [newAccountReceivable] = await db.insert(accountReceivables).values({
        ...processedAccountReceivable,
        ar_id: nextArId,
        balance: balanceValue,
        initial_balance: initialBalance !== void 0 && initialBalance !== null && initialBalance !== "" ? initialBalance.toString() : null
      }).returning();
      return newAccountReceivable;
    } catch (error) {
      console.error("Error in createAccountReceivable service:", error);
      throw error;
    }
  },
  // Update account receivable
  async updateAccountReceivable(id, accountReceivableData) {
    try {
      const processedAccountReceivable = await insertWithDefaults("account_receivables", accountReceivableData);
      const [updatedAccountReceivable] = await db.update(accountReceivables).set({ ...processedAccountReceivable, updated_at: /* @__PURE__ */ new Date() }).where(eq7(accountReceivables.id, id)).returning();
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
      totalRemaining: sql8`
          COALESCE(
            SUM(CASE 
              WHEN ${transactions.type} IN ('sale', 'receivable_advance') 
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
    }).from(transactions).where(eq7(transactions.account_receivable_id, accountReceivableId));
    const balance = parseFloat(result?.totalRemaining?.toString() || "0");
    await db.update(accountReceivables).set({
      balance: balance.toFixed(2),
      updated_at: sql8`now()`
    }).where(eq7(accountReceivables.id, accountReceivableId));
  },
  // Delete account receivable
  async deleteAccountReceivable(id) {
    try {
      const result = await db.delete(accountReceivables).where(eq7(accountReceivables.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      return {
        success: deleted,
        message: deleted ? "Account Receivable deleted successfully" : "Account Receivable not found"
      };
    } catch (error) {
      console.error("Error in deleteAccountReceivable service:", error);
      throw error;
    }
  }
};

// src/controllers/accountReceivablesController.ts
init_schema();
import { z as z7 } from "zod";
var accountReceivablesController = {
  // Get all account receivables
  async getAllAccountReceivables(req, res) {
    try {
      const accountReceivables2 = await accountReceivablesService.getAllAccountReceivables(req.query);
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
      res.status(500).json({
        success: false,
        message: "Failed to create account receivable",
        error: error instanceof Error ? error.message : "Unknown error"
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
  }
};

// src/routes/account-receivables.ts
init_schema();
var router6 = Router6();
router6.get("/", accountReceivablesController.getAllAccountReceivables);
router6.get("/stats", accountReceivablesController.getAccountReceivableStats);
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
import { eq as eq8, desc as desc8, sql as sql9, count as count7, or as or8, like as like5 } from "drizzle-orm";
var purchasersService = {
  // Get all purchasers with filtering and pagination
  async getAllPurchasers(filters) {
    try {
      let query = db.select().from(purchasers).orderBy(desc8(purchasers.created_at)).$dynamic();
      if (filters?.search) {
        query = query.where(
          or8(
            like5(purchasers.name, `%${filters.search}%`),
            like5(purchasers.number, `%${filters.search}%`),
            like5(purchasers.cnic, `%${filters.search}%`),
            like5(purchasers.city, `%${filters.search}%`)
          )
        );
      }
      if (filters?.status) {
        query = query.where(eq8(purchasers.status, filters.status));
      }
      if (filters?.city) {
        query = query.where(eq8(purchasers.city, filters.city));
      }
      if (filters?.page && filters?.limit) {
        const offset = (filters.page - 1) * filters.limit;
        query = query.limit(filters.limit).offset(offset);
      }
      const purchasersList = await query;
      return purchasersList;
    } catch (error) {
      console.error("Error in getAllPurchasers service:", error);
      throw error;
    }
  },
  // Get purchaser by ID
  async getPurchaserById(id) {
    try {
      const [purchaser] = await db.select().from(purchasers).where(eq8(purchasers.id, id));
      return purchaser || null;
    } catch (error) {
      console.error("Error in getPurchaserById service:", error);
      throw error;
    }
  },
  // Get purchaser statistics
  async getPurchaserStats() {
    try {
      const [totalPurchasers] = await db.select({ count: count7() }).from(purchasers);
      const statusBreakdown = await db.select({
        status: purchasers.status,
        count: count7(purchasers.id)
      }).from(purchasers).groupBy(purchasers.status);
      const cityBreakdown = await db.select({
        city: purchasers.city,
        count: count7(purchasers.id)
      }).from(purchasers).where(sql9`${purchasers.city} IS NOT NULL`).groupBy(purchasers.city).orderBy(desc8(count7(purchasers.id)));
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
  // Create new purchaser
  async createPurchaser(purchaserData) {
    try {
      const processedPurchaser = await insertWithDefaults("purchasers", purchaserData);
      const [newPurchaser] = await db.insert(purchasers).values(processedPurchaser).returning();
      return newPurchaser;
    } catch (error) {
      console.error("Error in createPurchaser service:", error);
      throw error;
    }
  },
  // Update purchaser
  async updatePurchaser(id, purchaserData) {
    try {
      const processedPurchaser = await insertWithDefaults("purchasers", purchaserData);
      const [updatedPurchaser] = await db.update(purchasers).set({ ...processedPurchaser, updated_at: /* @__PURE__ */ new Date() }).where(eq8(purchasers.id, id)).returning();
      return updatedPurchaser || null;
    } catch (error) {
      console.error("Error in updatePurchaser service:", error);
      throw error;
    }
  },
  // Delete purchaser
  async deletePurchaser(id) {
    try {
      const result = await db.delete(purchasers).where(eq8(purchasers.id, id));
      const deleted = (result.rowCount ?? 0) > 0;
      return {
        success: deleted,
        message: deleted ? "Purchaser deleted successfully" : "Purchaser not found"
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
  // Create new purchaser
  async createPurchaser(req, res) {
    try {
      const validatedData = insertPurchaserSchema.parse(req.body);
      const purchaser = await purchasersService.createPurchaser(validatedData);
      res.status(201).json({
        success: true,
        message: "Purchaser created successfully",
        data: purchaser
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
      res.status(500).json({
        success: false,
        message: "Failed to delete purchaser",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }
};

// src/routes/purchasers.ts
init_schema();
var router7 = Router7();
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
import { eq as eq9, desc as desc9, count as count8, and as and9, inArray as inArray2 } from "drizzle-orm";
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
      }).from(purchasersProductJunction).leftJoin(purchasers, eq9(purchasersProductJunction.purchaser_id, purchasers.id)).leftJoin(productsInventory, eq9(purchasersProductJunction.product_id, productsInventory.id)).orderBy(desc9(purchasersProductJunction.created_at)).$dynamic();
      if (filters?.purchaserId) {
        query = query.where(eq9(purchasersProductJunction.purchaser_id, filters.purchaserId));
      }
      if (filters?.productId) {
        query = query.where(eq9(purchasersProductJunction.product_id, filters.productId));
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
      }).from(purchasersProductJunction).leftJoin(productsInventory, eq9(purchasersProductJunction.product_id, productsInventory.id)).where(eq9(purchasersProductJunction.purchaser_id, purchaserId)).orderBy(desc9(purchasersProductJunction.created_at));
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
      }).from(purchasersProductJunction).leftJoin(purchasers, eq9(purchasersProductJunction.purchaser_id, purchasers.id)).where(eq9(purchasersProductJunction.product_id, productId)).orderBy(desc9(purchasersProductJunction.created_at));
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
      }).from(purchasersProductJunction).leftJoin(purchasers, eq9(purchasersProductJunction.purchaser_id, purchasers.id)).where(inArray2(purchasersProductJunction.product_id, productIds)).orderBy(purchasers.name);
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
      const [totalRelationships] = await db.select({ count: count8() }).from(purchasersProductJunction);
      const purchaserStats = await db.select({
        purchaser_id: purchasersProductJunction.purchaser_id,
        purchaser_name: purchasers.name,
        product_count: count8(purchasersProductJunction.product_id)
      }).from(purchasersProductJunction).leftJoin(purchasers, eq9(purchasersProductJunction.purchaser_id, purchasers.id)).groupBy(purchasersProductJunction.purchaser_id, purchasers.name).orderBy(desc9(count8(purchasersProductJunction.product_id)));
      const productStats = await db.select({
        product_id: purchasersProductJunction.product_id,
        product_name: productsInventory.name,
        purchaser_count: count8(purchasersProductJunction.purchaser_id)
      }).from(purchasersProductJunction).leftJoin(productsInventory, eq9(purchasersProductJunction.product_id, productsInventory.id)).groupBy(purchasersProductJunction.product_id, productsInventory.name).orderBy(desc9(count8(purchasersProductJunction.purchaser_id)));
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
      const result = await db.delete(purchasersProductJunction).where(eq9(purchasersProductJunction.id, id));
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
          eq9(purchasersProductJunction.purchaser_id, purchaserId),
          eq9(purchasersProductJunction.product_id, productId)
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
          eq9(purchasersProductJunction.purchaser_id, purchaserId),
          eq9(purchasersProductJunction.product_id, productId)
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
      const relationships = await purchaserProductsService.getAllPurchaserProducts(req.query);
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
      const { purchaserId } = req.params;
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
      const validatedData = insertPurchasersProductJunctionSchema.parse(req.body);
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
import { eq as eq10, desc as desc10, sql as sql11, count as count9, or as or10, like as like6 } from "drizzle-orm";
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
      }).from(invoices).leftJoin(accountReceivables, eq10(invoices.account_receivable_id, accountReceivables.id)).orderBy(desc10(invoices.created_at)).$dynamic();
      if (filters?.search) {
        query = query.where(
          or10(
            like6(invoices.invoice_number, `%${filters.search}%`),
            like6(accountReceivables.name, `%${filters.search}%`),
            like6(accountReceivables.number, `%${filters.search}%`)
          )
        );
      }
      if (filters?.status) {
        query = query.where(
          eq10(invoices.status, filters.status)
        );
      }
      if (filters?.account_receivable_id) {
        query = query.where(eq10(invoices.account_receivable_id, filters.account_receivable_id));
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
      }).from(invoices).leftJoin(accountReceivables, eq10(invoices.account_receivable_id, accountReceivables.id)).where(eq10(invoices.id, id));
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
      }).from(invoiceProductJunction).leftJoin(productsInventory, eq10(invoiceProductJunction.product_id, productsInventory.id)).where(eq10(invoiceProductJunction.invoice_id, id)).orderBy(desc10(invoiceProductJunction.created_at));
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
      const [totalInvoices] = await db.select({ count: count9() }).from(invoices);
      const statusBreakdown = await db.select({
        status: invoices.status,
        count: count9(invoices.id)
      }).from(invoices).groupBy(invoices.status);
      const totalAmount = await db.select({
        total: sql11`COALESCE(SUM(${invoices.total_amount}), 0)`
      }).from(invoices);
      const accountReceivableBreakdown = await db.select({
        account_receivable_id: invoices.account_receivable_id,
        account_receivable_name: accountReceivables.name,
        invoice_count: count9(invoices.id),
        total_amount: sql11`COALESCE(SUM(${invoices.total_amount}), 0)`
      }).from(invoices).leftJoin(accountReceivables, eq10(invoices.account_receivable_id, accountReceivables.id)).groupBy(invoices.account_receivable_id, accountReceivables.name).orderBy(desc10(count9(invoices.id)));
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
      const [updatedInvoice] = await db.update(invoices).set({ ...processedInvoice, updated_at: /* @__PURE__ */ new Date() }).where(eq10(invoices.id, id)).returning();
      return updatedInvoice || null;
    } catch (error) {
      console.error("Error in updateInvoice service:", error);
      throw error;
    }
  },
  // Delete invoice
  async deleteInvoice(id) {
    try {
      await db.delete(invoiceProductJunction).where(eq10(invoiceProductJunction.invoice_id, id));
      const result = await db.delete(invoices).where(eq10(invoices.id, id));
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
import { eq as eq11, desc as desc11, sql as sql12, count as count10, and as and11 } from "drizzle-orm";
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
      }).from(invoiceProductJunction).leftJoin(invoices, eq11(invoiceProductJunction.invoice_id, invoices.id)).leftJoin(accountReceivables, eq11(invoices.account_receivable_id, accountReceivables.id)).leftJoin(productsInventory, eq11(invoiceProductJunction.product_id, productsInventory.id)).orderBy(desc11(invoiceProductJunction.created_at)).$dynamic();
      if (filters?.invoiceId) {
        query = query.where(eq11(invoiceProductJunction.invoice_id, filters.invoiceId));
      }
      if (filters?.productId) {
        query = query.where(eq11(invoiceProductJunction.product_id, filters.productId));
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
      }).from(invoiceProductJunction).leftJoin(productsInventory, eq11(invoiceProductJunction.product_id, productsInventory.id)).where(eq11(invoiceProductJunction.invoice_id, invoiceId)).orderBy(desc11(invoiceProductJunction.created_at));
      return products;
    } catch (error) {
      console.error("Error in getProductsByInvoice service:", error);
      throw error;
    }
  },
  // Get invoice-product statistics
  async getInvoiceProductStats() {
    try {
      const [totalRelationships] = await db.select({ count: count10() }).from(invoiceProductJunction);
      const invoiceStats = await db.select({
        invoice_id: invoiceProductJunction.invoice_id,
        invoice_number: invoices.invoice_number,
        product_count: count10(invoiceProductJunction.product_id),
        total_amount: sql12`COALESCE(SUM(${invoiceProductJunction.amount_of_product}), 0)`
      }).from(invoiceProductJunction).leftJoin(invoices, eq11(invoiceProductJunction.invoice_id, invoices.id)).groupBy(invoiceProductJunction.invoice_id, invoices.invoice_number).orderBy(desc11(count10(invoiceProductJunction.product_id)));
      const productStats = await db.select({
        product_id: invoiceProductJunction.product_id,
        product_name: productsInventory.name,
        invoice_count: count10(invoiceProductJunction.invoice_id),
        total_units: sql12`COALESCE(SUM(${invoiceProductJunction.units_of_product}), 0)`,
        total_amount: sql12`COALESCE(SUM(${invoiceProductJunction.amount_of_product}), 0)`
      }).from(invoiceProductJunction).leftJoin(productsInventory, eq11(invoiceProductJunction.product_id, productsInventory.id)).groupBy(invoiceProductJunction.product_id, productsInventory.name).orderBy(desc11(count10(invoiceProductJunction.invoice_id)));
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
      const [updatedRelationship] = await db.update(invoiceProductJunction).set({ ...processedRelationship, updated_at: /* @__PURE__ */ new Date() }).where(eq11(invoiceProductJunction.id, id)).returning();
      return updatedRelationship || null;
    } catch (error) {
      console.error("Error in updateInvoiceProduct service:", error);
      throw error;
    }
  },
  // Delete invoice-product relationship by ID
  async deleteInvoiceProduct(id) {
    try {
      const result = await db.delete(invoiceProductJunction).where(eq11(invoiceProductJunction.id, id));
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
          eq11(invoiceProductJunction.invoice_id, invoiceId),
          eq11(invoiceProductJunction.product_id, productId)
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
          eq11(invoiceProductJunction.invoice_id, invoiceId),
          eq11(invoiceProductJunction.product_id, productId)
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
import { alias as alias2 } from "drizzle-orm/pg-core";
import { eq as eq13, desc as desc13, sql as sql13, count as count12, and as and13, or as or13, like as like8, gte as gte3, lte as lte2, inArray as inArray3 } from "drizzle-orm";
var sourceAccounts2 = alias2(accounts, "sourceAccounts");
var destAccounts2 = alias2(accounts, "destAccounts");
var transactionsService = {
  // Get all transactions with optional filtering and pagination
  async getAllTransactions(filters) {
    try {
      const conditions = [];
      if (filters?.type) {
        const types = filters.type.split(",").map((t) => t.trim()).filter((t) => t);
        if (types.length === 1) {
          conditions.push(eq13(transactions.type, types[0]));
        } else if (types.length > 1) {
          conditions.push(inArray3(transactions.type, types));
        }
      }
      if (filters?.account_payable_id) {
        conditions.push(eq13(transactions.account_payable_id, filters.account_payable_id));
      }
      if (filters?.account_receivable_id) {
        conditions.push(eq13(transactions.account_receivable_id, filters.account_receivable_id));
      }
      if (filters?.purchaser_id) {
        conditions.push(eq13(transactions.purchaser_id, filters.purchaser_id));
      }
      if (filters?.source_account_id) {
        conditions.push(eq13(transactions.source_account_id, filters.source_account_id));
      }
      if (filters?.destination_account_id) {
        conditions.push(eq13(transactions.destination_account_id, filters.destination_account_id));
      }
      if (filters?.mode_of_payment) {
        conditions.push(eq13(transactions.mode_of_payment, filters.mode_of_payment));
      }
      if (filters?.date_from) {
        conditions.push(gte3(transactions.date, new Date(filters.date_from)));
      }
      if (filters?.date_to) {
        conditions.push(lte2(transactions.date, new Date(filters.date_to)));
      }
      const baseQuery = db.select({
        id: transactions.id,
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
        profit_loss: transactions.profit_loss,
        // NEW
        user_id: transactions.user_id,
        // NEW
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
        // Related data
        source_account_name: sourceAccounts2.name,
        source_account_number: sourceAccounts2.account_number,
        source_account_type: sourceAccounts2.account_type,
        destination_account_name: destAccounts2.name,
        destination_account_number: destAccounts2.account_number,
        destination_account_type: destAccounts2.account_type,
        account_payable_name: accountPayables.name,
        account_receivable_name: accountReceivables.name,
        purchaser_name: purchasers.name
      }).from(transactions).leftJoin(sourceAccounts2, eq13(transactions.source_account_id, sourceAccounts2.id)).leftJoin(destAccounts2, eq13(transactions.destination_account_id, destAccounts2.id)).leftJoin(accountPayables, eq13(transactions.account_payable_id, accountPayables.id)).leftJoin(accountReceivables, eq13(transactions.account_receivable_id, accountReceivables.id)).leftJoin(purchasers, eq13(transactions.purchaser_id, purchasers.id)).orderBy(desc13(transactions.created_at));
      let transactionsList;
      if (conditions.length > 0) {
        transactionsList = await baseQuery.where(and13(...conditions));
      } else {
        transactionsList = await baseQuery;
      }
      if (filters?.search) {
        const searchTerm = filters.search.toLowerCase();
        transactionsList = transactionsList.filter((transaction) => {
          const textMatches = transaction.id?.toLowerCase().includes(searchTerm) || transaction.description?.toLowerCase().includes(searchTerm) || transaction.account_payable_name?.toLowerCase().includes(searchTerm) || transaction.account_receivable_name?.toLowerCase().includes(searchTerm) || transaction.purchaser_name?.toLowerCase().includes(searchTerm) || transaction.source_account_name?.toLowerCase().includes(searchTerm) || transaction.destination_account_name?.toLowerCase().includes(searchTerm) || transaction.source_account_number?.toLowerCase().includes(searchTerm) || transaction.destination_account_number?.toLowerCase().includes(searchTerm) || transaction.purchase_invoice_number?.toLowerCase().includes(searchTerm) || transaction.payment_invoice_number?.toLowerCase().includes(searchTerm) || transaction.receipt_invoice_number?.toLowerCase().includes(searchTerm) || transaction.sale_invoice_number?.toLowerCase().includes(searchTerm) || transaction.mode_of_payment?.toLowerCase().includes(searchTerm) || transaction.type?.toLowerCase().includes(searchTerm);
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
      const shouldFetchProductJunctions = filters?.type === "purchase" || filters?.type === "sale" || filters?.type === "advance_purchase_inventory" || filters?.type === "advance_sale_inventory" || !filters?.type && (transactionsList.some((t) => t.type === "purchase") || transactionsList.some((t) => t.type === "sale") || transactionsList.some((t) => t.type === "advance_purchase_inventory") || transactionsList.some((t) => t.type === "advance_sale_inventory"));
      if (shouldFetchProductJunctions) {
        const transactionIds = transactionsList.filter(
          (t) => t.type === "purchase" || t.type === "sale" || t.type === "purchase_return" || t.type === "sale_return" || t.type === "advance_purchase_inventory" || t.type === "advance_sale_inventory"
        ).map((t) => t.id);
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
            product_name: productsInventory.name,
            product_brand: productsInventory.brand,
            product_unit: productsInventory.unit,
            product_current_price: productsInventory.current_price,
            product_company_name: productsInventory.company_name
          }).from(transactionProductJunction).leftJoin(productsInventory, eq13(transactionProductJunction.product_id, productsInventory.id)).where(inArray3(transactionProductJunction.transaction_id, transactionIds));
          for (const junction of allProductJunctions) {
            if (!productJunctionsMap.has(junction.transaction_id)) {
              productJunctionsMap.set(junction.transaction_id, []);
            }
            productJunctionsMap.get(junction.transaction_id).push(junction);
          }
          transactionsList = transactionsList.map((transaction) => {
            if (transaction.type === "purchase" || transaction.type === "sale" || transaction.type === "purchase_return" || transaction.type === "sale_return" || transaction.type === "advance_purchase_inventory" || transaction.type === "advance_sale_inventory") {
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
      const [transaction] = await db.select().from(transactions).where(eq13(transactions.id, id));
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
        profit_loss: transactions.profit_loss,
        // NEW
        user_id: transactions.user_id,
        // NEW
        date: transactions.date,
        account_payable_id: transactions.account_payable_id,
        account_receivable_id: transactions.account_receivable_id,
        purchaser_id: transactions.purchaser_id,
        payment_invoice_number: transactions.payment_invoice_number,
        purchase_invoice_number: transactions.purchase_invoice_number,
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
        }
      }).from(transactions).leftJoin(sourceAccounts2, eq13(transactions.source_account_id, sourceAccounts2.id)).leftJoin(destAccounts2, eq13(transactions.destination_account_id, destAccounts2.id)).leftJoin(accountPayables, eq13(transactions.account_payable_id, accountPayables.id)).leftJoin(accountReceivables, eq13(transactions.account_receivable_id, accountReceivables.id)).leftJoin(purchasers, eq13(transactions.purchaser_id, purchasers.id)).where(eq13(transactions.id, id));
      if (!transaction) {
        return null;
      }
      if (transaction.type === "purchase" || transaction.type === "sale" || transaction.type === "purchase_return" || transaction.type === "sale_return" || transaction.type === "advance_purchase_inventory" || transaction.type === "advance_sale_inventory") {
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
          product_name: productsInventory.name,
          product_brand: productsInventory.brand,
          product_unit: productsInventory.unit,
          product_current_price: productsInventory.current_price,
          product_company_name: productsInventory.company_name
        }).from(transactionProductJunction).leftJoin(productsInventory, eq13(transactionProductJunction.product_id, productsInventory.id)).where(eq13(transactionProductJunction.transaction_id, id)).orderBy(transactionProductJunction.created_at);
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
  async createTransaction(transactionData) {
    try {
      const processedTransaction = await insertWithDefaults("transactions", transactionData);
      if (processedTransaction.total_amount && processedTransaction.paid_amount !== null && processedTransaction.paid_amount !== void 0) {
        const totalAmount = parseFloat(processedTransaction.total_amount.toString());
        const paidAmount = parseFloat(processedTransaction.paid_amount.toString());
        const remaining = totalAmount - paidAmount;
        processedTransaction.remaining_payment = remaining.toFixed(2);
      } else if (processedTransaction.total_amount) {
        processedTransaction.remaining_payment = processedTransaction.total_amount.toString();
      }
      if (processedTransaction.type === "transfer" && processedTransaction.source_account_id && processedTransaction.destination_account_id && processedTransaction.paid_amount) {
        const transferAmount = parseFloat(processedTransaction.paid_amount.toString());
        if (processedTransaction.source_account_id === processedTransaction.destination_account_id) {
          throw new Error("Source and destination accounts must be different for transfer transactions");
        }
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq13(accounts.id, processedTransaction.source_account_id));
        const [destAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq13(accounts.id, processedTransaction.destination_account_id));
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
            updated_at: sql13`now()`
          }).where(eq13(accounts.id, processedTransaction.source_account_id));
          await db.update(accounts).set({
            balance: newDestBalance,
            updated_at: sql13`now()`
          }).where(eq13(accounts.id, processedTransaction.destination_account_id));
          const [transferOutTransaction] = await db.insert(transactions).values(transferOutData).returning();
          const [transferInTransaction] = await db.insert(transactions).values(transferInData).returning();
          return transferOutTransaction;
        }
      }
      if (processedTransaction.type === "pay_able" && processedTransaction.source_account_id && processedTransaction.account_payable_id && processedTransaction.paid_amount) {
        const paymentAmount = parseFloat(processedTransaction.paid_amount.toString());
        const accountPayableBalance = parseFloat(processedTransaction.total_amount?.toString() || "0");
        const remainingAfterPayment = parseFloat(processedTransaction.remaining_payment?.toString() || "0");
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq13(accounts.id, processedTransaction.source_account_id));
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
          updated_at: sql13`now()`
        }).where(eq13(accounts.id, processedTransaction.source_account_id));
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
            and13(
              eq13(transactions.type, "pay_able"),
              sql13`${transactions.payment_invoice_number} IS NOT NULL`,
              sql13`${transactions.payment_invoice_number} != ''`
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
            updated_at: sql13`now()`
          }).where(eq13(transactions.id, newTransaction2.id));
        }
        newTransaction2.payment_invoice_number = finalPaymentInvoiceNumber || void 0;
        await db.update(transactions).set({
          total_amount: accountPayableBalance.toFixed(2),
          paid_amount: paymentAmount.toFixed(2),
          remaining_payment: remainingAfterPayment.toFixed(2),
          opening_balance: sourceBalance.toString(),
          closing_balance: newSourceBalance.toString(),
          updated_at: sql13`now()`
        }).where(eq13(transactions.id, newTransaction2.id));
        const [accountPayable] = await db.select({
          id: accountPayables.id,
          balance: accountPayables.balance
        }).from(accountPayables).where(eq13(accountPayables.id, processedTransaction.account_payable_id));
        const currentPayableBalance = accountPayable?.balance !== null && accountPayable?.balance !== void 0 ? parseFloat(accountPayable.balance.toString()) : 0;
        const newPayableBalance = currentPayableBalance - paymentAmount;
        await db.update(accountPayables).set({
          balance: newPayableBalance.toFixed(2),
          updated_at: sql13`now()`
        }).where(eq13(accountPayables.id, processedTransaction.account_payable_id));
        return newTransaction2;
      }
      if (processedTransaction.type === "pay_able_client" && processedTransaction.source_account_id && processedTransaction.account_receivable_id && processedTransaction.paid_amount) {
        const paymentAmount = parseFloat(processedTransaction.paid_amount.toString());
        const accountReceivableBalance = parseFloat(processedTransaction.total_amount?.toString() || "0");
        const remainingAfterPayment = parseFloat(processedTransaction.remaining_payment?.toString() || "0");
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq13(accounts.id, processedTransaction.source_account_id));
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
          updated_at: sql13`now()`
        }).where(eq13(accounts.id, processedTransaction.source_account_id));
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
            and13(
              or13(
                eq13(transactions.type, "pay_able"),
                eq13(transactions.type, "pay_able_client")
              ),
              sql13`${transactions.payment_invoice_number} IS NOT NULL`,
              sql13`${transactions.payment_invoice_number} != ''`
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
            updated_at: sql13`now()`
          }).where(eq13(transactions.id, newTransaction2.id));
        }
        newTransaction2.payment_invoice_number = finalPaymentInvoiceNumber || void 0;
        await db.update(transactions).set({
          total_amount: Math.abs(accountReceivableBalance).toFixed(2),
          // Store as positive
          paid_amount: paymentAmount.toFixed(2),
          remaining_payment: remainingAfterPayment.toFixed(2),
          opening_balance: sourceBalance.toString(),
          closing_balance: newSourceBalance.toString(),
          updated_at: sql13`now()`
        }).where(eq13(transactions.id, newTransaction2.id));
        const [accountReceivable] = await db.select({
          id: accountReceivables.id,
          balance: accountReceivables.balance
        }).from(accountReceivables).where(eq13(accountReceivables.id, processedTransaction.account_receivable_id));
        const currentReceivableBalance = accountReceivable?.balance !== null && accountReceivable?.balance !== void 0 ? parseFloat(accountReceivable.balance.toString()) : 0;
        const newReceivableBalance = currentReceivableBalance + paymentAmount;
        await db.update(accountReceivables).set({
          balance: newReceivableBalance.toFixed(2),
          updated_at: sql13`now()`
        }).where(eq13(accountReceivables.id, processedTransaction.account_receivable_id));
        return newTransaction2;
      }
      if (processedTransaction.type === "receive_able" && processedTransaction.destination_account_id && processedTransaction.account_receivable_id && processedTransaction.paid_amount) {
        const receiptAmount = parseFloat(processedTransaction.paid_amount.toString());
        const [destAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq13(accounts.id, processedTransaction.destination_account_id));
        if (!destAccount) {
          throw new Error("Destination account not found");
        }
        const destBalance = parseFloat(destAccount.balance.toString());
        const newDestBalance = destBalance + receiptAmount;
        const [accountReceivable] = await db.select({
          id: accountReceivables.id,
          balance: accountReceivables.balance
        }).from(accountReceivables).where(eq13(accountReceivables.id, processedTransaction.account_receivable_id));
        const currentReceivableBalance = accountReceivable?.balance !== null && accountReceivable?.balance !== void 0 ? parseFloat(accountReceivable.balance.toString()) : 0;
        const remainingAfterReceipt = currentReceivableBalance - receiptAmount;
        processedTransaction.total_amount = currentReceivableBalance.toFixed(2);
        processedTransaction.paid_amount = receiptAmount.toFixed(2);
        processedTransaction.remaining_payment = remainingAfterReceipt.toFixed(2);
        processedTransaction.opening_balance = destBalance.toString();
        processedTransaction.closing_balance = newDestBalance.toString();
        await db.update(accounts).set({
          balance: newDestBalance,
          updated_at: sql13`now()`
        }).where(eq13(accounts.id, processedTransaction.destination_account_id));
        const [newTransaction2] = await db.insert(transactions).values(processedTransaction).returning();
        const receiptInvoiceNumber = processedTransaction.receipt_invoice_number?.trim();
        let finalReceiptInvoiceNumber = receiptInvoiceNumber;
        if (!receiptInvoiceNumber || receiptInvoiceNumber === "") {
          const [lastReceipt] = await db.select({ receipt_invoice_number: transactions.receipt_invoice_number }).from(transactions).where(eq13(transactions.type, "receive_able")).orderBy(desc13(transactions.created_at), desc13(transactions.id)).limit(1);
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
            updated_at: sql13`now()`
          }).where(eq13(transactions.id, newTransaction2.id));
        }
        newTransaction2.receipt_invoice_number = finalReceiptInvoiceNumber || void 0;
        await db.update(transactions).set({
          total_amount: currentReceivableBalance.toFixed(2),
          paid_amount: receiptAmount.toFixed(2),
          remaining_payment: remainingAfterReceipt.toFixed(2),
          opening_balance: destBalance.toString(),
          closing_balance: newDestBalance.toString(),
          updated_at: sql13`now()`
        }).where(eq13(transactions.id, newTransaction2.id));
        await db.update(accountReceivables).set({
          balance: remainingAfterReceipt.toFixed(2),
          updated_at: sql13`now()`
        }).where(eq13(accountReceivables.id, processedTransaction.account_receivable_id));
        return newTransaction2;
      }
      if (processedTransaction.type === "receive_able_vendor" && processedTransaction.destination_account_id && processedTransaction.account_payable_id && processedTransaction.paid_amount) {
        const receiptAmount = parseFloat(processedTransaction.paid_amount.toString());
        const [destAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq13(accounts.id, processedTransaction.destination_account_id));
        if (!destAccount) {
          throw new Error("Destination account not found");
        }
        const destBalance = parseFloat(destAccount.balance.toString());
        const newDestBalance = destBalance + receiptAmount;
        const [accountPayable] = await db.select({
          id: accountPayables.id,
          balance: accountPayables.balance
        }).from(accountPayables).where(eq13(accountPayables.id, processedTransaction.account_payable_id));
        const currentPayableBalance = accountPayable?.balance !== null && accountPayable?.balance !== void 0 ? parseFloat(accountPayable.balance.toString()) : 0;
        const remainingAfterReceipt = currentPayableBalance + receiptAmount;
        processedTransaction.total_amount = Math.abs(currentPayableBalance).toFixed(2);
        processedTransaction.paid_amount = receiptAmount.toFixed(2);
        processedTransaction.remaining_payment = remainingAfterReceipt.toFixed(2);
        processedTransaction.opening_balance = destBalance.toString();
        processedTransaction.closing_balance = newDestBalance.toString();
        await db.update(accounts).set({
          balance: newDestBalance,
          updated_at: sql13`now()`
        }).where(eq13(accounts.id, processedTransaction.destination_account_id));
        const [newTransaction2] = await db.insert(transactions).values(processedTransaction).returning();
        const receiptInvoiceNumber = processedTransaction.receipt_invoice_number?.trim();
        let finalReceiptInvoiceNumber = receiptInvoiceNumber;
        if (!receiptInvoiceNumber || receiptInvoiceNumber === "") {
          const allReceipts = await db.select({ receipt_invoice_number: transactions.receipt_invoice_number }).from(transactions).where(
            and13(
              or13(
                eq13(transactions.type, "receive_able"),
                eq13(transactions.type, "receive_able_vendor")
              ),
              sql13`${transactions.receipt_invoice_number} IS NOT NULL`,
              sql13`${transactions.receipt_invoice_number} != ''`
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
            updated_at: sql13`now()`
          }).where(eq13(transactions.id, newTransaction2.id));
        }
        newTransaction2.receipt_invoice_number = finalReceiptInvoiceNumber || void 0;
        await db.update(transactions).set({
          total_amount: Math.abs(currentPayableBalance).toFixed(2),
          // Store as positive
          paid_amount: receiptAmount.toFixed(2),
          remaining_payment: remainingAfterReceipt.toFixed(2),
          opening_balance: destBalance.toString(),
          closing_balance: newDestBalance.toString(),
          updated_at: sql13`now()`
        }).where(eq13(transactions.id, newTransaction2.id));
        await db.update(accountPayables).set({
          balance: remainingAfterReceipt.toFixed(2),
          updated_at: sql13`now()`
        }).where(eq13(accountPayables.id, processedTransaction.account_payable_id));
        return newTransaction2;
      }
      if (processedTransaction.type === "advance_purchase_payment" && processedTransaction.source_account_id && processedTransaction.account_payable_id && processedTransaction.paid_amount) {
        const paymentAmount = parseFloat(processedTransaction.paid_amount.toString());
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq13(accounts.id, processedTransaction.source_account_id));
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
        processedTransaction.total_amount = paymentAmount.toFixed(2);
        processedTransaction.paid_amount = paymentAmount.toFixed(2);
        processedTransaction.remaining_payment = "0.00";
        await db.update(accounts).set({
          balance: newSourceBalance,
          updated_at: sql13`now()`
        }).where(eq13(accounts.id, processedTransaction.source_account_id));
        const [newTransaction2] = await db.insert(transactions).values(processedTransaction).returning();
        const [accountPayable] = await db.select({
          id: accountPayables.id,
          balance: accountPayables.balance
        }).from(accountPayables).where(eq13(accountPayables.id, processedTransaction.account_payable_id));
        const currentPayableBalance = accountPayable?.balance !== null && accountPayable?.balance !== void 0 ? parseFloat(accountPayable.balance.toString()) : 0;
        const newPayableBalance = currentPayableBalance - paymentAmount;
        await db.update(accountPayables).set({
          balance: newPayableBalance.toFixed(2),
          updated_at: sql13`now()`
        }).where(eq13(accountPayables.id, processedTransaction.account_payable_id));
        return newTransaction2;
      }
      if (processedTransaction.type === "advance_sale_payment" && processedTransaction.destination_account_id && processedTransaction.account_receivable_id && processedTransaction.paid_amount) {
        const receiptAmount = parseFloat(processedTransaction.paid_amount.toString());
        const [destAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq13(accounts.id, processedTransaction.destination_account_id));
        if (!destAccount) {
          throw new Error("Destination account not found");
        }
        const destBalance = parseFloat(destAccount.balance.toString());
        const newDestBalance = destBalance + receiptAmount;
        const [accountReceivable] = await db.select({
          id: accountReceivables.id,
          balance: accountReceivables.balance
        }).from(accountReceivables).where(eq13(accountReceivables.id, processedTransaction.account_receivable_id));
        const currentReceivableBalance = accountReceivable?.balance !== null && accountReceivable?.balance !== void 0 ? parseFloat(accountReceivable.balance.toString()) : 0;
        const remainingAfterReceipt = currentReceivableBalance - receiptAmount;
        processedTransaction.total_amount = receiptAmount.toFixed(2);
        processedTransaction.paid_amount = receiptAmount.toFixed(2);
        processedTransaction.remaining_payment = "0.00";
        processedTransaction.opening_balance = destBalance.toString();
        processedTransaction.closing_balance = newDestBalance.toString();
        await db.update(accounts).set({
          balance: newDestBalance,
          updated_at: sql13`now()`
        }).where(eq13(accounts.id, processedTransaction.destination_account_id));
        const [newTransaction2] = await db.insert(transactions).values(processedTransaction).returning();
        const receiptInvoiceNumber = processedTransaction.receipt_invoice_number?.trim();
        let finalReceiptInvoiceNumber = receiptInvoiceNumber;
        if (!receiptInvoiceNumber || receiptInvoiceNumber === "") {
          const allReceipts = await db.select({ receipt_invoice_number: transactions.receipt_invoice_number }).from(transactions).where(
            and13(
              eq13(transactions.type, "advance_sale_payment"),
              sql13`${transactions.receipt_invoice_number} IS NOT NULL`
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
            updated_at: sql13`now()`
          }).where(eq13(transactions.id, newTransaction2.id));
          newTransaction2.receipt_invoice_number = finalReceiptInvoiceNumber;
        }
        await db.update(accountReceivables).set({
          balance: remainingAfterReceipt.toFixed(2),
          updated_at: sql13`now()`
        }).where(eq13(accountReceivables.id, processedTransaction.account_receivable_id));
        return newTransaction2;
      }
      const expenseTypes = ["payroll", "fixed_utility", "fixed_expense", "miscellaneous"];
      if (expenseTypes.includes(processedTransaction.type) && processedTransaction.source_account_id && processedTransaction.paid_amount) {
        const expenseAmount = parseFloat(processedTransaction.paid_amount.toString());
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq13(accounts.id, processedTransaction.source_account_id));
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
          updated_at: sql13`now()`
        }).where(eq13(accounts.id, processedTransaction.source_account_id));
        const [newTransaction2] = await db.insert(transactions).values(processedTransaction).returning();
        return newTransaction2;
      }
      if (processedTransaction.type === "deposit" && processedTransaction.destination_account_id && processedTransaction.paid_amount) {
        const depositAmount = parseFloat(processedTransaction.paid_amount.toString());
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq13(accounts.id, processedTransaction.destination_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const newBalance = currentBalance + depositAmount;
          processedTransaction.opening_balance = currentBalance.toString();
          processedTransaction.closing_balance = newBalance.toString();
          processedTransaction.total_amount = processedTransaction.paid_amount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql13`now()`
          }).where(eq13(accounts.id, processedTransaction.destination_account_id));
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
      const [existingTransaction] = await db.select().from(transactions).where(eq13(transactions.id, id));
      if (!existingTransaction) {
        return null;
      }
      if (existingTransaction.type === "transfer_out" || existingTransaction.type === "transfer_in") {
        throw new Error("Transfer transactions cannot be updated. Please delete and recreate the transfer.");
      }
      await this.reverseTransactionBalance(existingTransaction);
      const processedTransaction = await insertWithDefaults("transactions", transactionData);
      if (transactionData.total_amount !== void 0 || transactionData.paid_amount !== void 0) {
        const totalAmount = parseFloat(
          (transactionData.total_amount || processedTransaction.total_amount || existingTransaction.total_amount || "0").toString()
        );
        const paidAmount = parseFloat(
          (transactionData.paid_amount !== void 0 ? transactionData.paid_amount : processedTransaction.paid_amount !== void 0 ? processedTransaction.paid_amount : existingTransaction.paid_amount || "0").toString()
        );
        const remaining = totalAmount - paidAmount;
        processedTransaction.remaining = remaining.toFixed(2);
      }
      if (processedTransaction.type === "deposit" && processedTransaction.destination_account_id && processedTransaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq13(accounts.id, processedTransaction.destination_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const depositAmount = parseFloat(processedTransaction.paid_amount.toString());
          const newBalance = currentBalance + depositAmount;
          processedTransaction.opening_balance = currentBalance.toString();
          processedTransaction.closing_balance = newBalance.toString();
          processedTransaction.total_amount = processedTransaction.paid_amount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql13`now()`
          }).where(eq13(accounts.id, processedTransaction.destination_account_id));
        }
      }
      const expenseTypes = ["payroll", "fixed_utility", "fixed_expense", "miscellaneous"];
      if (expenseTypes.includes(processedTransaction.type) && processedTransaction.source_account_id && processedTransaction.paid_amount) {
        const expenseAmount = parseFloat(processedTransaction.paid_amount.toString());
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance, name: accounts.name }).from(accounts).where(eq13(accounts.id, processedTransaction.source_account_id));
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
          updated_at: sql13`now()`
        }).where(eq13(accounts.id, processedTransaction.source_account_id));
      }
      if (processedTransaction.type === "transfer" && processedTransaction.source_account_id && processedTransaction.destination_account_id && processedTransaction.paid_amount) {
        const transferAmount = parseFloat(processedTransaction.paid_amount.toString());
        const [sourceAccount] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq13(accounts.id, processedTransaction.source_account_id));
        const [destAccount] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq13(accounts.id, processedTransaction.destination_account_id));
        if (sourceAccount && destAccount) {
          const sourceBalance = parseFloat(sourceAccount.balance.toString());
          const destBalance = parseFloat(destAccount.balance.toString());
          const newSourceBalance = sourceBalance - transferAmount;
          const newDestBalance = destBalance + transferAmount;
          processedTransaction.opening_balance = sourceBalance.toString();
          processedTransaction.closing_balance = newSourceBalance.toString();
          await db.update(accounts).set({
            balance: newSourceBalance,
            updated_at: sql13`now()`
          }).where(eq13(accounts.id, processedTransaction.source_account_id));
          await db.update(accounts).set({
            balance: newDestBalance,
            updated_at: sql13`now()`
          }).where(eq13(accounts.id, processedTransaction.destination_account_id));
        }
      }
      const [updatedTransaction] = await db.update(transactions).set({
        ...processedTransaction,
        updated_at: sql13`now()`
      }).where(eq13(transactions.id, id)).returning();
      return updatedTransaction || null;
    } catch (error) {
      console.error("Error in updateTransaction service:", error);
      throw error;
    }
  },
  // Delete transaction
  async deleteTransaction(id) {
    try {
      const [existingTransaction] = await db.select().from(transactions).where(eq13(transactions.id, id));
      if (!existingTransaction) {
        return {
          success: false,
          message: "Transaction not found"
        };
      }
      if (existingTransaction.type === "transfer_out" || existingTransaction.type === "transfer_in") {
        const relatedTransactionType = existingTransaction.type === "transfer_out" ? "transfer_in" : "transfer_out";
        const whereConditions = [eq13(transactions.type, relatedTransactionType)];
        if (existingTransaction.total_amount) {
          whereConditions.push(eq13(transactions.total_amount, existingTransaction.total_amount));
        }
        if (existingTransaction.date) {
          whereConditions.push(eq13(transactions.date, existingTransaction.date));
        }
        const [relatedTransaction] = whereConditions.length > 1 ? await db.select().from(transactions).where(and13(...whereConditions)) : await db.select().from(transactions).where(whereConditions[0]);
        if (relatedTransaction) {
          await this.reverseTransactionBalance(existingTransaction);
          await this.reverseTransactionBalance(relatedTransaction);
          await db.delete(transactions).where(eq13(transactions.id, id));
          await db.delete(transactions).where(eq13(transactions.id, relatedTransaction.id));
          return {
            success: true,
            message: "Transfer transaction deleted successfully (both transfer out and transfer in)"
          };
        } else {
          await this.reverseTransactionBalance(existingTransaction);
          const result2 = await db.delete(transactions).where(eq13(transactions.id, id));
          const deleted2 = (result2.rowCount ?? 0) > 0;
          return {
            success: deleted2,
            message: deleted2 ? "Transfer transaction deleted successfully" : "Transaction not found"
          };
        }
      }
      await this.reverseTransactionBalance(existingTransaction);
      const result = await db.delete(transactions).where(eq13(transactions.id, id));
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
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq13(accounts.id, transaction.destination_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const depositAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance - depositAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql13`now()`
          }).where(eq13(accounts.id, transaction.destination_account_id));
        }
      }
      if (transaction.type === "deposit" && transaction.source_account_id && transaction.paid_amount && !transaction.destination_account_id) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq13(accounts.id, transaction.source_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const depositAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance - depositAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql13`now()`
          }).where(eq13(accounts.id, transaction.source_account_id));
        }
      }
      if (transaction.type === "deposit" && transaction.destination_account_id && transaction.total_amount && !transaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq13(accounts.id, transaction.destination_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const depositAmount = parseFloat(transaction.total_amount.toString());
          const newBalance = currentBalance - depositAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql13`now()`
          }).where(eq13(accounts.id, transaction.destination_account_id));
        }
      }
      if (transaction.type === "transfer_out" && transaction.source_account_id && transaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq13(accounts.id, transaction.source_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const transferAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance + transferAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql13`now()`
          }).where(eq13(accounts.id, transaction.source_account_id));
        }
      }
      if (transaction.type === "transfer_in" && transaction.destination_account_id && transaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq13(accounts.id, transaction.destination_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const transferAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance - transferAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql13`now()`
          }).where(eq13(accounts.id, transaction.destination_account_id));
        }
      }
      if (transaction.type === "advance_purchase_payment" && transaction.source_account_id && transaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq13(accounts.id, transaction.source_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const paymentAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance + paymentAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql13`now()`
          }).where(eq13(accounts.id, transaction.source_account_id));
        }
        if (transaction.account_payable_id) {
          const [accountPayable] = await db.select({ id: accountPayables.id, balance: accountPayables.balance }).from(accountPayables).where(eq13(accountPayables.id, transaction.account_payable_id));
          if (accountPayable) {
            const currentPayableBalance = parseFloat(accountPayable.balance.toString());
            const paymentAmount = parseFloat(transaction.paid_amount.toString());
            const newPayableBalance = currentPayableBalance + paymentAmount;
            await db.update(accountPayables).set({
              balance: newPayableBalance.toFixed(2),
              updated_at: sql13`now()`
            }).where(eq13(accountPayables.id, transaction.account_payable_id));
          }
        }
      }
      if (transaction.type === "advance_sale_payment" && transaction.destination_account_id && transaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq13(accounts.id, transaction.destination_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const receiptAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance - receiptAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql13`now()`
          }).where(eq13(accounts.id, transaction.destination_account_id));
        }
        if (transaction.account_receivable_id) {
          const [accountReceivable] = await db.select({ id: accountReceivables.id, balance: accountReceivables.balance }).from(accountReceivables).where(eq13(accountReceivables.id, transaction.account_receivable_id));
          if (accountReceivable) {
            const currentReceivableBalance = parseFloat(accountReceivable.balance.toString());
            const receiptAmount = parseFloat(transaction.paid_amount.toString());
            const newReceivableBalance = currentReceivableBalance + receiptAmount;
            await db.update(accountReceivables).set({
              balance: newReceivableBalance.toFixed(2),
              updated_at: sql13`now()`
            }).where(eq13(accountReceivables.id, transaction.account_receivable_id));
          }
        }
      }
      const expenseTypes = ["payroll", "fixed_utility", "fixed_expense", "miscellaneous"];
      if (expenseTypes.includes(transaction.type) && transaction.source_account_id && transaction.paid_amount) {
        const [account] = await db.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq13(accounts.id, transaction.source_account_id));
        if (account) {
          const currentBalance = parseFloat(account.balance.toString());
          const expenseAmount = parseFloat(transaction.paid_amount.toString());
          const newBalance = currentBalance + expenseAmount;
          await db.update(accounts).set({
            balance: newBalance,
            updated_at: sql13`now()`
          }).where(eq13(accounts.id, transaction.source_account_id));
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
      const transactionsList = await db.select().from(transactions).where(eq13(transactions.type, type)).orderBy(desc13(transactions.created_at));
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
          eq13(transactions.source_account_id, accountId),
          eq13(transactions.destination_account_id, accountId)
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
      const conditions = [eq13(transactions.type, "pay_able")];
      if (filters?.account_payable_id) {
        conditions.push(eq13(transactions.account_payable_id, filters.account_payable_id));
      }
      if (filters?.date_from) {
        conditions.push(gte3(transactions.date, new Date(filters.date_from)));
      }
      if (filters?.date_to) {
        const dateTo = new Date(filters.date_to);
        dateTo.setHours(23, 59, 59, 999);
        conditions.push(lte2(transactions.date, dateTo));
      }
      let query = db.select({
        id: transactions.id,
        type: transactions.type,
        account_payable_id: transactions.account_payable_id,
        source_account_id: transactions.source_account_id,
        total_amount: transactions.total_amount,
        paid_amount: transactions.paid_amount,
        remaining_payment: transactions.remaining_payment,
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
      }).from(transactions).leftJoin(accountPayables, eq13(transactions.account_payable_id, accountPayables.id)).where(and13(...conditions)).orderBy(desc13(transactions.date), desc13(transactions.created_at));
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
      const transactionsList = await db.select().from(transactions).where(eq13(transactions.account_receivable_id, accountReceivableId)).orderBy(desc13(transactions.created_at));
      return transactionsList;
    } catch (error) {
      console.error("Error in getTransactionsByAccountReceivable service:", error);
      throw error;
    }
  },
  // Get transactions by purchaser
  async getTransactionsByPurchaser(purchaserId) {
    try {
      const transactionsList = await db.select().from(transactions).where(eq13(transactions.purchaser_id, purchaserId)).orderBy(desc13(transactions.created_at));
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
          like8(transactions.description, `%${searchTerm}%`)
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
  async createSaleTransactionWithProducts(transactionData, products) {
    try {
      return await db.transaction(async (tx) => {
        const totalSaleAmount = products.reduce((sum, product) => {
          return sum + parseFloat(product.total_amount);
        }, 0);
        const advancePayment = parseFloat(transactionData.paid_amount?.toString() || "0");
        const totalBillAmount = parseFloat(transactionData.total_amount?.toString() || totalSaleAmount.toString());
        const remainingPayment = totalBillAmount - advancePayment;
        const destinationAccountId = transactionData.destination_account_id || null;
        const transactionType = transactionData.type === "advance_sale_inventory" || transactionData.type === "sale" ? transactionData.type : "sale";
        const processedTransaction = await insertWithDefaults("transactions", {
          ...transactionData,
          type: transactionType,
          total_amount: totalBillAmount.toString(),
          paid_amount: advancePayment.toString(),
          // CRITICAL: Set paid_amount correctly
          remaining_payment: remainingPayment.toFixed(2),
          destination_account_id: destinationAccountId
          // CRITICAL: Preserve destination_account_id
        });
        let currentBalance = 0;
        let newBalance = 0;
        if (advancePayment > 0 && destinationAccountId) {
          const [account] = await tx.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq13(accounts.id, destinationAccountId));
          if (!account) {
            throw new Error("Destination account not found");
          }
          currentBalance = parseFloat(account.balance.toString());
          newBalance = currentBalance + advancePayment;
        }
        processedTransaction.opening_balance = currentBalance.toString();
        processedTransaction.closing_balance = newBalance.toString();
        const [newTransaction] = await tx.insert(transactions).values(processedTransaction).returning();
        const saleInvoiceNumber = processedTransaction.sale_invoice_number?.trim();
        let finalSaleInvoiceNumber = saleInvoiceNumber;
        if (!saleInvoiceNumber || saleInvoiceNumber === "") {
          const allSales = await tx.select({ sale_invoice_number: transactions.sale_invoice_number }).from(transactions).where(
            and13(
              or13(
                eq13(transactions.type, "sale"),
                eq13(transactions.type, "advance_sale_inventory")
              ),
              sql13`${transactions.sale_invoice_number} IS NOT NULL`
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
            updated_at: sql13`now()`
          }).where(eq13(transactions.id, newTransaction.id));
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
          const [currentProduct] = await tx.select().from(productsInventory).where(eq13(productsInventory.id, product.product_id));
          if (!currentProduct) {
            throw new Error(`Product with ID ${product.product_id} not found`);
          }
          const currentQuantity = parseFloat(currentProduct.quantity.toString());
          const saleQuantity = totalQuantity;
          const salePricePerUnit = parseFloat(product.sale_price_per_unit);
          const discountPerUnit = product.discount_per_unit ? parseFloat(product.discount_per_unit) : 0;
          const discountedUnitPrice = salePricePerUnit - discountPerUnit;
          if (currentQuantity < saleQuantity) {
            throw new Error(`Insufficient inventory for product ${currentProduct.name}. Available: ${currentQuantity}, Required: ${saleQuantity}`);
          }
          for (const allocation of product.batchAllocations) {
            const [batch] = await tx.select().from(batchInventory).where(eq13(batchInventory.id, allocation.batch_id));
            if (!batch) {
              throw new Error(`Batch with ID ${allocation.batch_id} not found`);
            }
            if (batch.product_id !== product.product_id) {
              throw new Error(`Batch ${allocation.batch_id} does not belong to product ${product.product_id}`);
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
          const newQuantity = currentQuantity - saleQuantity;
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
            // Use the transaction type (sale or advance_sale_inventory)
            notes: `${transactionType === "advance_sale_inventory" ? "Advance sale inventory" : "Sale"} transaction - ${newTransaction.id}`,
            discount: product.discount || null,
            // NEW: Total discount amount
            discount_per_unit: product.discount_per_unit || null,
            // NEW: Discount per unit
            company_id: currentProduct.company_id || null,
            company_name: currentProduct.company_name || null
          };
          const processedJunction = await insertWithDefaults("transaction_product_junction", junctionData);
          const [productJunction] = await tx.insert(transactionProductJunction).values(processedJunction).returning();
          productJunctions.push(productJunction);
          let productProfitLoss = 0;
          for (const allocation of product.batchAllocations) {
            const [batch] = await tx.select().from(batchInventory).where(eq13(batchInventory.id, allocation.batch_id));
            if (!batch) {
              throw new Error(`Batch with ID ${allocation.batch_id} not found`);
            }
            const quantitySold = parseFloat(allocation.quantity);
            const purchasePrice = parseFloat(batch.purchase_price_per_unit.toString());
            const batchQBefore = parseFloat(batch.available_quantity.toString());
            const batchQAfter = batchQBefore - quantitySold;
            const profitLoss = (discountedUnitPrice - purchasePrice) * quantitySold;
            productProfitLoss += profitLoss;
            await batchInventoryService.updateBatchQuantity(batch.id, -quantitySold, tx);
            const saleJunctionData = {
              transaction_id: newTransaction.id,
              product_id: product.product_id,
              batch_id: batch.id,
              quantity: quantitySold.toFixed(2),
              q_before: batchQBefore.toFixed(2),
              q_after: batchQAfter.toFixed(2),
              purchase_price: purchasePrice.toFixed(2),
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
            updated_at: sql13`now()`
          }).where(eq13(transactions.id, newTransaction.id));
          newTransaction.profit_loss = totalProfitLoss.toFixed(2);
        }
        if (advancePayment > 0 && destinationAccountId && newBalance > 0) {
          await tx.update(accounts).set({
            balance: newBalance,
            // balance is a number/real type, not string
            updated_at: sql13`now()`
          }).where(eq13(accounts.id, destinationAccountId));
        }
        if (!processedTransaction.account_receivable_id) {
          throw new Error("Account Receivable ID is required for sale transactions");
        }
        const remainingAmount = remainingPayment;
        if (remainingAmount !== 0) {
          const [accountReceivable] = await tx.select({
            id: accountReceivables.id,
            balance: accountReceivables.balance
          }).from(accountReceivables).where(eq13(accountReceivables.id, processedTransaction.account_receivable_id));
          const currentReceivableBalance = accountReceivable?.balance !== null && accountReceivable?.balance !== void 0 ? parseFloat(accountReceivable.balance.toString()) : 0;
          const newReceivableBalance = currentReceivableBalance + remainingAmount;
          await tx.update(accountReceivables).set({
            balance: newReceivableBalance.toFixed(2),
            updated_at: sql13`now()`
          }).where(eq13(accountReceivables.id, processedTransaction.account_receivable_id));
        }
        return {
          transaction: newTransaction,
          productJunctions
          // inventoryHistory removed - no longer created
        };
      });
    } catch (error) {
      console.error("Error in createSaleTransactionWithProducts service:", error);
      throw error;
    }
  },
  // Create purchase transaction with multiple products
  async createPurchaseTransactionWithProducts(transactionData, products) {
    try {
      return await db.transaction(async (tx) => {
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
            discountedPerUnitRate,
            discountedTotalAmount
          };
        });
        const processedTransaction = await insertWithDefaults("transactions", transactionData);
        const totalBillAmount = totalDiscountedAmount;
        const advancePayment = parseFloat(processedTransaction.paid_amount?.toString() || "0");
        const remainingPayment = totalBillAmount - advancePayment;
        if (!advancePayment || advancePayment === 0) {
          processedTransaction.type = "advance_purchase_inventory";
        } else {
          processedTransaction.type = "purchase";
        }
        processedTransaction.total_amount = totalBillAmount.toString();
        processedTransaction.paid_amount = advancePayment.toString();
        processedTransaction.remaining_payment = remainingPayment.toFixed(2);
        processedTransaction.remaining = remainingPayment.toFixed(2);
        let currentBalance = 0;
        let newBalance = 0;
        if (advancePayment > 0 && processedTransaction.source_account_id) {
          const [account] = await tx.select({ id: accounts.id, balance: accounts.balance }).from(accounts).where(eq13(accounts.id, processedTransaction.source_account_id));
          if (!account) {
            throw new Error("Source account not found");
          }
          currentBalance = parseFloat(account.balance.toString());
          newBalance = currentBalance - advancePayment;
          if (newBalance < 0) {
            throw new Error("Insufficient balance in the selected account");
          }
        }
        processedTransaction.opening_balance = currentBalance.toString();
        processedTransaction.closing_balance = newBalance.toString();
        const [newTransaction] = await tx.insert(transactions).values(processedTransaction).returning();
        const purchaseInvoiceNumber = processedTransaction.purchase_invoice_number?.trim();
        let finalPurchaseInvoiceNumber = purchaseInvoiceNumber;
        if ((!purchaseInvoiceNumber || purchaseInvoiceNumber === "") && newTransaction.id) {
          const transactionId = newTransaction.id.replace(/-/g, "");
          const last7Digits = transactionId.slice(-7).padStart(7).padStart(7, "0");
          finalPurchaseInvoiceNumber = `PI_${last7Digits}`;
          await tx.update(transactions).set({
            purchase_invoice_number: finalPurchaseInvoiceNumber,
            updated_at: sql13`now()`
          }).where(eq13(transactions.id, newTransaction.id));
        }
        newTransaction.purchase_invoice_number = finalPurchaseInvoiceNumber || void 0;
        if (advancePayment > 0 && processedTransaction.source_account_id) {
          await tx.update(accounts).set({
            balance: newBalance,
            updated_at: sql13`now()`
          }).where(eq13(accounts.id, processedTransaction.source_account_id));
        }
        const productJunctions = [];
        for (const productCalc of productDiscountCalculations) {
          const [currentProduct] = await tx.select().from(productsInventory).where(eq13(productsInventory.id, productCalc.product_id));
          if (!currentProduct) {
            throw new Error(`Product with ID ${productCalc.product_id} not found`);
          }
          const currentQuantity = parseFloat(currentProduct.quantity.toString());
          const purchaseQuantity = parseFloat(productCalc.quantity);
          const discountedPerUnitRate = productCalc.discountedPerUnitRate;
          const discountedTotalAmount = productCalc.discountedTotalAmount;
          const newQuantity = currentQuantity + purchaseQuantity;
          const batchNumber = await batchInventoryService.generateBatchNumber(productCalc.product_id);
          const batchData = {
            product_id: productCalc.product_id,
            batch_number: batchNumber,
            original_quantity: purchaseQuantity.toString(),
            available_quantity: purchaseQuantity.toString(),
            purchase_price_per_unit: discountedPerUnitRate.toFixed(2),
            purchase_total_price: discountedTotalAmount.toFixed(2),
            transaction_id: newTransaction.id,
            purchaser_id: processedTransaction.purchaser_id || null,
            purchase_date: processedTransaction.date || (/* @__PURE__ */ new Date()).toISOString(),
            status: "active",
            unit: currentProduct.unit || void 0
          };
          const newBatch = await batchInventoryService.createBatch(batchData, tx);
          await tx.update(productsInventory).set({
            quantity: newQuantity,
            updated_at: sql13`now()`
          }).where(eq13(productsInventory.id, productCalc.product_id));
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
            notes: `Purchase transaction - ${newTransaction.id} - Batch: ${batchNumber}`,
            // NEW
            type: "purchase",
            // NEW
            discount: productCalc.discount || null,
            // NEW: Total discount amount
            discount_per_unit: productCalc.discount_per_unit || null,
            // NEW: Discount per unit
            company_id: currentProduct.company_id || null,
            company_name: currentProduct.company_name || null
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
          }).from(accountPayables).where(eq13(accountPayables.id, processedTransaction.account_payable_id));
          const currentBalance2 = accountPayable?.balance !== null && accountPayable?.balance !== void 0 ? parseFloat(accountPayable.balance.toString()) : 0;
          const newBalance2 = currentBalance2 + remainingAmount;
          await tx.update(accountPayables).set({
            balance: newBalance2.toFixed(2),
            updated_at: sql13`now()`
          }).where(eq13(accountPayables.id, processedTransaction.account_payable_id));
        }
        return {
          transaction: newTransaction,
          productJunctions
          // inventoryHistory removed - no longer created
        };
      });
    } catch (error) {
      console.error("Error in createPurchaseTransactionWithProducts service:", error);
      throw error;
    }
  },
  // Get transaction statistics
  async getTransactionStats() {
    try {
      const [totalCountResult] = await db.select({ count: count12() }).from(transactions);
      const [totalAmountResult] = await db.select({
        totalAmount: sql13`COALESCE(SUM(${transactions.total_amount}), 0)`,
        averageAmount: sql13`COALESCE(AVG(${transactions.total_amount}), 0)`,
        maxAmount: sql13`COALESCE(MAX(${transactions.total_amount}), 0)`,
        minAmount: sql13`COALESCE(MIN(${transactions.total_amount}), 0)`
      }).from(transactions);
      const typeStats = await db.select({
        type: transactions.type,
        count: count12(),
        totalAmount: sql13`COALESCE(SUM(${transactions.total_amount}), 0)`
      }).from(transactions).groupBy(transactions.type).orderBy(desc13(count12()));
      const modeStats = await db.select({
        mode_of_payment: transactions.mode_of_payment,
        count: count12(),
        totalAmount: sql13`COALESCE(SUM(${transactions.total_amount}), 0)`
      }).from(transactions).where(sql13`${transactions.mode_of_payment} IS NOT NULL`).groupBy(transactions.mode_of_payment).orderBy(desc13(count12()));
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
        }))
      };
    } catch (error) {
      console.error("Error in getTransactionStats service:", error);
      throw error;
    }
  },
  // Create purchase return transaction
  async createPurchaseReturnTransaction(transactionData, returns) {
    const { batchInventoryService: batchInventoryService2 } = await Promise.resolve().then(() => (init_batchInventoryService(), batchInventoryService_exports));
    const { transactionProductJunctionService: transactionProductJunctionService2 } = await Promise.resolve().then(() => (init_transactionProductJunctionService(), transactionProductJunctionService_exports));
    return await db.transaction(async (tx) => {
      try {
        if (!transactionData.destination_account_id) {
          throw new Error("Destination account is required for purchase return");
        }
        if (!returns || returns.length === 0) {
          throw new Error("At least one product return is required");
        }
        const [destinationAccount] = await tx.select().from(accounts).where(eq13(accounts.id, transactionData.destination_account_id));
        if (!destinationAccount) {
          throw new Error("Destination account not found");
        }
        const processedTransaction = await insertWithDefaults("transactions", {
          ...transactionData,
          type: "purchase_return",
          paid_amount: transactionData.paid_amount || "0.00"
        });
        const totalAmount = parseFloat(processedTransaction.total_amount?.toString() || "0");
        const paidAmount = parseFloat(processedTransaction.paid_amount?.toString() || "0");
        processedTransaction.remaining_payment = (totalAmount - paidAmount).toFixed(2);
        const currentDestBalance = parseFloat(destinationAccount.balance.toString());
        const newDestBalance = currentDestBalance + paidAmount;
        processedTransaction.opening_balance = currentDestBalance.toString();
        processedTransaction.closing_balance = newDestBalance.toString();
        const [newTransaction] = await tx.insert(transactions).values(processedTransaction).returning();
        let accountPayableId = null;
        const productJunctions = [];
        const notesParts = [];
        let totalProfitLoss = 0;
        for (const returnItem of returns) {
          const [batch] = await tx.select().from(batchInventory).where(eq13(batchInventory.id, returnItem.batch_id));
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
          const [purchaseTransaction] = await tx.select({ account_payable_id: transactions.account_payable_id }).from(transactions).where(eq13(transactions.id, batch.transaction_id));
          if (!purchaseTransaction) {
            throw new Error(`Original purchase transaction not found for batch ${batch.batch_number}`);
          }
          if (!accountPayableId) {
            accountPayableId = purchaseTransaction.account_payable_id;
          } else if (accountPayableId !== purchaseTransaction.account_payable_id) {
            throw new Error("All batches must be from the same vendor for a single return transaction");
          }
          const [product] = await tx.select().from(productsInventory).where(eq13(productsInventory.id, batch.product_id));
          if (!product) {
            throw new Error(`Product with ID ${batch.product_id} not found`);
          }
          const currentProductQty = parseFloat(product.quantity.toString());
          const newProductQty = currentProductQty - returnQty;
          const currentBatchQty = parseFloat(batch.available_quantity.toString());
          const newBatchQty = currentBatchQty - returnQty;
          await batchInventoryService2.reduceBatchQuantity(returnItem.batch_id, returnQty, tx);
          await tx.update(productsInventory).set({
            quantity: newProductQty,
            updated_at: sql13`now()`
          }).where(eq13(productsInventory.id, batch.product_id));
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
            type: "purchase_return",
            discount: returnItem.discount || null,
            discount_per_unit: returnItem.discount_per_unit || null,
            company_id: product.company_id || null,
            company_name: product.company_name || null
          };
          const processedJunction = await insertWithDefaults("transaction_product_junction", junctionData);
          const [newJunction] = await tx.insert(transactionProductJunction).values(processedJunction).returning();
          productJunctions.push(newJunction);
          const productNote = `Purchase return of ${product.name} | ${returnQty} | ${returnItem.price_per_unit}/unit | ${returnItem.total_amount}`;
          notesParts.push(productNote);
        }
        const baseNote = notesParts.join("\n");
        const finalNote = transactionData.description ? `${baseNote}
${transactionData.description}` : baseNote;
        await tx.update(transactions).set({
          account_payable_id: accountPayableId,
          description: finalNote,
          updated_at: sql13`now()`
        }).where(eq13(transactions.id, newTransaction.id));
        if (accountPayableId) {
          const [accountPayable] = await tx.select().from(accountPayables).where(eq13(accountPayables.id, accountPayableId));
          if (accountPayable) {
            const currentBalance = parseFloat(accountPayable.balance.toString());
            const returnAmount = parseFloat(processedTransaction.remaining_payment?.toString() || "0");
            const newBalance = currentBalance - returnAmount;
            await tx.update(accountPayables).set({
              balance: newBalance.toFixed(2),
              updated_at: sql13`now()`
            }).where(eq13(accountPayables.id, accountPayableId));
          }
        }
        await tx.update(accounts).set({
          balance: newDestBalance,
          updated_at: sql13`now()`
        }).where(eq13(accounts.id, transactionData.destination_account_id));
        if (totalProfitLoss !== 0) {
          await tx.update(transactions).set({
            profit_loss: totalProfitLoss.toFixed(2),
            updated_at: sql13`now()`
          }).where(eq13(transactions.id, newTransaction.id));
        }
        const [updatedTransaction] = await tx.select().from(transactions).where(eq13(transactions.id, newTransaction.id));
        return {
          ...updatedTransaction,
          productJunctions
        };
      } catch (error) {
        console.error("Error in createPurchaseReturnTransaction service:", error);
        throw error;
      }
    });
  },
  // Create sale return transaction (inverse of purchase return)
  async createSaleReturnTransaction(transactionData, returns) {
    const { batchInventoryService: batchInventoryService2 } = await Promise.resolve().then(() => (init_batchInventoryService(), batchInventoryService_exports));
    const { transactionProductJunctionService: transactionProductJunctionService2 } = await Promise.resolve().then(() => (init_transactionProductJunctionService(), transactionProductJunctionService_exports));
    return await db.transaction(async (tx) => {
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
        const [sourceAccount] = await tx.select().from(accounts).where(eq13(accounts.id, transactionData.source_account_id));
        if (!sourceAccount) {
          throw new Error("Source account not found");
        }
        const processedTransaction = await insertWithDefaults("transactions", {
          ...transactionData,
          type: "sale_return",
          paid_amount: transactionData.paid_amount || "0.00"
        });
        const totalAmount = parseFloat(processedTransaction.total_amount?.toString() || "0");
        const paidAmount = parseFloat(processedTransaction.paid_amount?.toString() || "0");
        processedTransaction.remaining_payment = (totalAmount - paidAmount).toFixed(2);
        const currentSourceBalance = parseFloat(sourceAccount.balance.toString());
        const newSourceBalance = currentSourceBalance - paidAmount;
        if (newSourceBalance < 0) {
          throw new Error(`Insufficient balance in source account. Available: ${currentSourceBalance}, Required: ${paidAmount}`);
        }
        processedTransaction.opening_balance = currentSourceBalance.toString();
        processedTransaction.closing_balance = newSourceBalance.toString();
        const [newTransaction] = await tx.insert(transactions).values(processedTransaction).returning();
        const saleReturnInvoiceNumber = processedTransaction.sale_invoice_number?.trim();
        let finalSaleReturnInvoiceNumber = saleReturnInvoiceNumber;
        if (!saleReturnInvoiceNumber || saleReturnInvoiceNumber === "") {
          const allSaleReturns = await tx.select({ sale_invoice_number: transactions.sale_invoice_number }).from(transactions).where(
            and13(
              eq13(transactions.type, "sale_return"),
              sql13`${transactions.sale_invoice_number} IS NOT NULL`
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
            updated_at: sql13`now()`
          }).where(eq13(transactions.id, newTransaction.id));
          newTransaction.sale_invoice_number = finalSaleReturnInvoiceNumber;
        }
        const productJunctions = [];
        const notesParts = [];
        let totalProfitLoss = 0;
        for (const returnItem of returns) {
          const [batch] = await tx.select().from(batchInventory).where(eq13(batchInventory.id, returnItem.batch_id));
          if (!batch) {
            throw new Error(`Batch with ID ${returnItem.batch_id} not found`);
          }
          const returnQty = parseFloat(returnItem.quantity);
          const [saleJunction] = await tx.select().from(transactionProductSaleJunction).where(
            and13(
              eq13(transactionProductSaleJunction.batch_id, returnItem.batch_id),
              eq13(transactionProductSaleJunction.transaction_id, returnItem.transaction_id)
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
          const purchasePricePerUnit = parseFloat(batch.purchase_price_per_unit.toString());
          const itemProfitLoss = (purchasePricePerUnit - returnPricePerUnit) * returnQty;
          totalProfitLoss += itemProfitLoss;
          const [product] = await tx.select().from(productsInventory).where(eq13(productsInventory.id, batch.product_id));
          if (!product) {
            throw new Error(`Product with ID ${batch.product_id} not found`);
          }
          const currentProductQty = parseFloat(product.quantity.toString());
          const newProductQty = currentProductQty + returnQty;
          const currentBatchQty = parseFloat(batch.available_quantity.toString());
          const newBatchQty = currentBatchQty + returnQty;
          await batchInventoryService2.increaseBatchQuantity(returnItem.batch_id, returnQty, tx);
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
            type: "sale_return",
            discount: returnItem.discount || null,
            discount_per_unit: returnItem.discount_per_unit || null,
            company_id: product.company_id || null,
            company_name: product.company_name || null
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
            purchase_price: purchasePricePerUnit.toFixed(2),
            sale_price: returnPricePerUnit.toFixed(2),
            // Return price (what we're refunding)
            profit_loss: itemProfitLoss.toFixed(2),
            // Can be negative
            type: "sale_return",
            transaction_product_id: newJunction.id
          };
          const processedSaleReturnJunction = await insertWithDefaults("transaction_product_sale_junction", saleReturnJunctionData);
          await tx.insert(transactionProductSaleJunction).values(processedSaleReturnJunction);
          const productNote = `Sale return of ${product.name} | ${returnQty} | ${returnItem.price_per_unit}/unit | ${returnItem.total_amount}`;
          notesParts.push(productNote);
        }
        const baseNote = notesParts.join("\n");
        const finalNote = transactionData.description ? `${baseNote}
${transactionData.description}` : baseNote;
        await tx.update(transactions).set({
          description: finalNote,
          updated_at: sql13`now()`
        }).where(eq13(transactions.id, newTransaction.id));
        if (processedTransaction.account_receivable_id) {
          const [accountReceivable] = await tx.select().from(accountReceivables).where(eq13(accountReceivables.id, processedTransaction.account_receivable_id));
          if (accountReceivable) {
            const currentBalance = parseFloat(accountReceivable.balance.toString());
            const returnAmount = parseFloat(processedTransaction.remaining_payment?.toString() || "0");
            const newBalance = currentBalance - returnAmount;
            await tx.update(accountReceivables).set({
              balance: newBalance.toFixed(2),
              updated_at: sql13`now()`
            }).where(eq13(accountReceivables.id, processedTransaction.account_receivable_id));
          }
        }
        await tx.update(accounts).set({
          balance: newSourceBalance,
          updated_at: sql13`now()`
        }).where(eq13(accounts.id, transactionData.source_account_id));
        if (totalProfitLoss !== 0) {
          await tx.update(transactions).set({
            profit_loss: totalProfitLoss.toFixed(2),
            updated_at: sql13`now()`
          }).where(eq13(transactions.id, newTransaction.id));
        }
        const [updatedTransaction] = await tx.select().from(transactions).where(eq13(transactions.id, newTransaction.id));
        return {
          ...updatedTransaction,
          productJunctions
        };
      } catch (error) {
        console.error("Error in createSaleReturnTransaction service:", error);
        throw error;
      }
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
      const filters = {
        search: req.query.search,
        type: req.query.type,
        account_payable_id: req.query.account_payable_id,
        account_receivable_id: req.query.account_receivable_id,
        purchaser_id: req.query.purchaser_id,
        source_account_id: req.query.source_account_id,
        destination_account_id: req.query.destination_account_id,
        mode_of_payment: req.query.mode_of_payment,
        date_from: req.query.date_from,
        date_to: req.query.date_to,
        page: req.query.page ? parseInt(req.query.page) : void 0,
        limit: req.query.limit ? parseInt(req.query.limit) : void 0
      };
      const transactions3 = await transactionsService.getAllTransactions(filters);
      res.json({
        success: true,
        data: transactions3,
        count: transactions3.length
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
      const stats = await transactionsService.getTransactionStats();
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
      const validatedData = insertTransactionSchema.parse(req.body);
      const transaction = await transactionsService.createTransaction(validatedData);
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
      const transactions3 = await transactionsService.getTransactionsByType(type);
      res.json({
        success: true,
        data: transactions3,
        count: transactions3.length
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
      const transactions3 = await transactionsService.getTransactionsByAccount(accountId);
      res.json({
        success: true,
        data: transactions3,
        count: transactions3.length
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
      const transactions3 = await transactionsService.getTransactionsByAccountPayable(
        accountPayableId,
        type
      );
      res.json({
        success: true,
        data: transactions3,
        count: transactions3.length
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
      const transactions3 = await transactionsService.getTransactionsByAccountReceivable(accountReceivableId);
      res.json({
        success: true,
        data: transactions3,
        count: transactions3.length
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
      const { purchaserId } = req.params;
      const transactions3 = await transactionsService.getTransactionsByPurchaser(purchaserId);
      res.json({
        success: true,
        data: transactions3,
        count: transactions3.length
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
      const transactions3 = await transactionsService.searchTransactions(q);
      res.json({
        success: true,
        data: transactions3,
        count: transactions3.length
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
      const transactions3 = await transactionsService.getRecentTransactions(limit);
      res.json({
        success: true,
        data: transactions3,
        count: transactions3.length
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
      const result = await transactionsService.createPurchaseReturnTransaction(transactionData, normalizedReturns);
      res.status(201).json({
        success: true,
        data: result,
        message: "Purchase return transaction created successfully"
      });
    } catch (error) {
      console.error("Error creating purchase return transaction:", error);
      res.status(500).json({
        success: false,
        message: "Failed to create purchase return transaction",
        error: error instanceof Error ? error.message : "Unknown error"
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
      const result = await transactionsService.createSaleReturnTransaction(transactionData, normalizedReturns);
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
      res.status(500).json({
        success: false,
        message: "Failed to create sale return transaction",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  },
  // Create purchase transaction with multiple products
  async createPurchaseTransactionWithProducts(req, res) {
    try {
      const { transaction, products } = req.body;
      if (!transaction || !products || !Array.isArray(products) || products.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Transaction data and products array are required"
        });
      }
      const validatedTransaction = insertTransactionSchema.parse(transaction);
      const result = await transactionsService.createPurchaseTransactionWithProducts(validatedTransaction, products);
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
router12.get("/sale-by-invoice", transactionsController.getSaleByInvoiceNumber);
router12.get("/:id/relations", transactionsController.getTransactionWithRelations);
router12.get("/:id", transactionsController.getTransactionById);
router12.post("/", validateTransaction, transactionsController.createTransaction);
router12.post("/purchase-return", transactionsController.createPurchaseReturnTransaction);
router12.post("/sale-return", transactionsController.createSaleReturnTransaction);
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
import { eq as eq14, and as and14, gte as gte4 } from "drizzle-orm";

// src/utils/password.ts
import bcrypt from "bcryptjs";
var SALT_ROUNDS = 10;
async function hashPassword(password) {
  return bcrypt.hash(password, SALT_ROUNDS);
}
async function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}

// src/services/authService.ts
var authService = {
  // Login with email or phone
  async login(identifier, password) {
    try {
      let [user] = await db.select().from(users).where(eq14(users.email, identifier)).limit(1);
      if (!user) {
        [user] = await db.select().from(users).where(eq14(users.phone, identifier)).limit(1);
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
        and14(
          eq14(refreshTokens.token, refreshToken),
          eq14(refreshTokens.user_id, payload.userId),
          gte4(refreshTokens.expires_at, /* @__PURE__ */ new Date())
        )
      ).limit(1);
      if (!tokenRecord) {
        return null;
      }
      const [user] = await db.select().from(users).where(eq14(users.id, payload.userId)).limit(1);
      if (!user || user.status !== "active") {
        await db.delete(refreshTokens).where(eq14(refreshTokens.token, refreshToken));
        return null;
      }
      const tokenPayload = {
        userId: user.id,
        email: user.email,
        role: user.role
      };
      const newTokenPair = generateTokenPair(tokenPayload);
      await db.delete(refreshTokens).where(eq14(refreshTokens.token, refreshToken));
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
      await db.delete(refreshTokens).where(eq14(refreshTokens.token, refreshToken));
      return true;
    } catch (error) {
      console.error("Error in logout service:", error);
      throw error;
    }
  },
  // Get current user
  async getCurrentUser(userId) {
    try {
      const [user] = await db.select().from(users).where(eq14(users.id, userId)).limit(1);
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
      console.error("Error in login controller:", error);
      if (error instanceof z14.ZodError) {
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: error.errors
        });
      }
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
import { eq as eq15, desc as desc14, sql as sql14, count as count13, or as or15, like as like9 } from "drizzle-orm";
var usersService = {
  // Get all users with optional filtering
  async getAllUsers(filters) {
    try {
      let query = db.select().from(users).orderBy(desc14(users.created_at)).$dynamic();
      if (filters?.search) {
        query = query.where(
          or15(
            like9(users.name, `%${filters.search}%`),
            like9(users.email, `%${filters.search}%`),
            like9(users.phone, `%${filters.search}%`)
          )
        );
      }
      if (filters?.status) {
        query = query.where(eq15(users.status, filters.status));
      }
      if (filters?.role) {
        query = query.where(eq15(users.role, filters.role));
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
      const [activeResult] = await db.select({ count: count13() }).from(users).where(eq15(users.status, "active"));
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
      const [user] = await db.select().from(users).where(eq15(users.id, id));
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
      const userToInsert = {
        name: userData.name,
        email: userData.email,
        phone: userData.phone || null,
        password: hashedPassword,
        role: userData.role || "accountant",
        status: userData.status || "active"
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
        updated_at: sql14`now()`
      };
      if (password && password.trim() !== "") {
        updateData.password = await hashPassword(password);
      }
      const [updatedUser] = await db.update(users).set(updateData).where(eq15(users.id, id)).returning();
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
      await db.delete(users).where(eq15(users.id, id));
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

// src/services/companiesService.ts
init_schema();
init_db();
import { eq as eq16 } from "drizzle-orm";
var companiesService = {
  // Get all companies
  async getAllCompanies() {
    try {
      const companiesList = await db.select().from(companies).orderBy(companies.company_name);
      return companiesList;
    } catch (error) {
      console.error("Error in getAllCompanies service:", error);
      throw error;
    }
  },
  // Get company by ID
  async getCompanyById(id) {
    try {
      const [company] = await db.select().from(companies).where(eq16(companies.id, id));
      return company || null;
    } catch (error) {
      console.error("Error in getCompanyById service:", error);
      throw error;
    }
  }
};

// src/controllers/companiesController.ts
var companiesController = {
  // Get all companies
  async getAllCompanies(req, res) {
    try {
      const companiesList = await companiesService.getAllCompanies();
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
  // Get company by ID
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
  }
};

// src/routes/companies.ts
var router15 = Router15();
router15.get("/", companiesController.getAllCompanies);
router15.get("/:id", companiesController.getCompanyById);
var companies_default = router15;

// src/routes.ts
function registerRoutes(app2) {
  app2.use("/api/auth", auth_default);
  app2.use("/api/users", users_default);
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
