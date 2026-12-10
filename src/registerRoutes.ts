import type { Express } from "express";

import accountsRoutes from "./routes/accounts";
import productsRoutes from "./routes/products";
import productNominalsRoutes from "./routes/product-nominals";
import accountPayablesRoutes from "./routes/account-payables";
import batchInventoryRoutes from "./routes/batch-inventory";
import accountPayableProductsRoutes from "./routes/account-payable-products";
import accountReceivablesRoutes from "./routes/account-receivables";
import purchasersRoutes from "./routes/purchasers";
import purchaserProductsRoutes from "./routes/purchaser-products";
import purchaserAccountPayablesRoutes from "./routes/purchaser-account-payables";
import invoicesRoutes from "./routes/invoices";
import invoiceProductsRoutes from "./routes/invoice-products";
import transactionsRoutes from "./routes/transactions";
import authRoutes from "./routes/auth";
import usersRoutes from "./routes/users";
import companiesRoutes from "./routes/companies";
import agenciesRoutes from "./routes/agencies";
import dashboardRoutes from "./routes/dashboard";
import adminMigrationRoutes from "./routes/admin-migration";

import siteOpsSiteRoutes from "./site-ops/routes/site";
import siteOpsRequestRoutes from "./site-ops/routes/request";
import siteOpsDailyUpdateRoutes from "./site-ops/routes/dailyUpdate";
import siteOpsMaterialTotalRoutes from "./site-ops/routes/materialTotal";
import siteOpsStageMaterialRoutes from "./site-ops/routes/stageMaterial";
import siteOpsStageRoutes from "./site-ops/routes/stage";
import siteOpsProductRoutes from "./site-ops/routes/product";
import siteOpsExtraMaterialRoutes from "./site-ops/routes/extraMaterial";
import siteOpsContractorDataRoutes from "./site-ops/routes/contractorData";
import siteOpsAgreementDataRoutes from "./site-ops/routes/agreementData";
import siteOpsFileRoutes from "./site-ops/routes/file";
import siteOpsNotificationRoutes from "./site-ops/routes/notification";

/** Registers all API routes on the Express app. Used for both local server and Vercel serverless. */
export function registerRoutes(app: Express): void {
  app.use("/api/auth", authRoutes);
  app.use("/api/users", usersRoutes);
  app.use("/api/admin/migration", adminMigrationRoutes);
  app.use("/api/accounts", accountsRoutes);
  app.use("/api/products", productsRoutes);
  app.use("/api/product-nominals", productNominalsRoutes);
  app.use("/api/account-payables", accountPayablesRoutes);
  app.use("/api/batch-inventory", batchInventoryRoutes);
  app.use("/api/account-payable-products", accountPayableProductsRoutes);
  app.use("/api/account-receivables", accountReceivablesRoutes);
  app.use("/api/purchasers", purchasersRoutes);
  app.use("/api/purchaser-products", purchaserProductsRoutes);
  app.use("/api/purchaser-account-payables", purchaserAccountPayablesRoutes);
  app.use("/api/invoices", invoicesRoutes);
  app.use("/api/invoice-products", invoiceProductsRoutes);
  app.use("/api/transactions", transactionsRoutes);
  app.use("/api/companies", companiesRoutes);
  app.use("/api/agencies", agenciesRoutes);
  app.use("/api/dashboard", dashboardRoutes);

  /** Site Tracking site-domain APIs (BOM/requests use products_inventory SKUs) */
  app.use("/api/v1/site", siteOpsSiteRoutes);
  app.use("/api/v1/request", siteOpsRequestRoutes);
  app.use("/api/v1/dailyUpdate", siteOpsDailyUpdateRoutes);
  app.use("/api/v1/materialTotal", siteOpsMaterialTotalRoutes);
  app.use("/api/v1/stageMaterial", siteOpsStageMaterialRoutes);
  app.use("/api/v1/stage", siteOpsStageRoutes);
  app.use("/api/v1/product", siteOpsProductRoutes);
  app.use("/api/v1/extraMaterial", siteOpsExtraMaterialRoutes);
  app.use("/api/v1/contractorData", siteOpsContractorDataRoutes);
  app.use("/api/v1/agreementData", siteOpsAgreementDataRoutes);
  app.use("/api/v1/file", siteOpsFileRoutes);
  app.use("/api/v1/notification", siteOpsNotificationRoutes);
}
