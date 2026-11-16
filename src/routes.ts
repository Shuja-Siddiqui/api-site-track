import type { Express } from "express";

import accountsRoutes from "./routes/accounts";
import productsRoutes from "./routes/products";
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

/** Registers all API routes on the Express app. Used for both local server and Vercel serverless. */
export function registerRoutes(app: Express): void {
  app.use("/api/auth", authRoutes);
  app.use("/api/users", usersRoutes);
  app.use("/api/admin/migration", adminMigrationRoutes);
  app.use("/api/accounts", accountsRoutes);
  app.use("/api/products", productsRoutes);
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
}
