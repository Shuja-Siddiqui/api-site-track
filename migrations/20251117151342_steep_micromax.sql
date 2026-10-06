ALTER TYPE "public"."vendor_status" RENAME TO "account_payable_status";--> statement-breakpoint
ALTER TABLE "vendor_production_junction" RENAME TO "account_payable_production_junction";--> statement-breakpoint
ALTER TABLE "vendors" RENAME TO "account_payables";--> statement-breakpoint
ALTER TABLE "purchaser_vendor_junction" RENAME TO "purchaser_account_payable_junction";--> statement-breakpoint
ALTER TABLE "payables" RENAME COLUMN "vendor_id" TO "account_payable_id";--> statement-breakpoint
ALTER TABLE "purchaser_account_payable_junction" RENAME COLUMN "vendor_id" TO "account_payable_id";--> statement-breakpoint
ALTER TABLE "receivables" RENAME COLUMN "vendor_id" TO "account_payable_id";--> statement-breakpoint
ALTER TABLE "transactions" RENAME COLUMN "vendor_id" TO "account_payable_id";--> statement-breakpoint
ALTER TABLE "account_payable_production_junction" RENAME COLUMN "vendor_id" TO "account_payable_id";--> statement-breakpoint
ALTER TABLE "payables" DROP CONSTRAINT "payables_vendor_id_vendors_id_fk";
--> statement-breakpoint
ALTER TABLE "purchaser_account_payable_junction" DROP CONSTRAINT "purchaser_vendor_junction_purchaser_id_purchasers_id_fk";
--> statement-breakpoint
ALTER TABLE "purchaser_account_payable_junction" DROP CONSTRAINT "purchaser_vendor_junction_vendor_id_vendors_id_fk";
--> statement-breakpoint
ALTER TABLE "receivables" DROP CONSTRAINT "receivables_vendor_id_vendors_id_fk";
--> statement-breakpoint
ALTER TABLE "transactions" DROP CONSTRAINT "transactions_vendor_id_vendors_id_fk";
--> statement-breakpoint
ALTER TABLE "account_payable_production_junction" DROP CONSTRAINT "vendor_production_junction_vendor_id_vendors_id_fk";
--> statement-breakpoint
ALTER TABLE "account_payable_production_junction" DROP CONSTRAINT "vendor_production_junction_product_id_products_inventory_id_fk";
--> statement-breakpoint
ALTER TABLE "transactions" ALTER COLUMN "type" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."transaction_type";--> statement-breakpoint
CREATE TYPE "public"."transaction_type" AS ENUM('deposit', 'transfer', 'transfer_out', 'transfer_in', 'purchase', 'purchase_return', 'sale', 'sale_return', 'advance_inventory', 'advance_account_receivable_payment', 'advance_account_payable_payment', 'advance_account_receivable_inventory', 'asset_purchase', 'loan', 'loan_return', 'other_expense', 'lost_and_damage', 'pay_able', 'receive_able');--> statement-breakpoint
ALTER TABLE "transactions" ALTER COLUMN "type" SET DATA TYPE "public"."transaction_type" USING "type"::"public"."transaction_type";--> statement-breakpoint
ALTER TABLE "payables" ADD CONSTRAINT "payables_account_payable_id_account_payables_id_fk" FOREIGN KEY ("account_payable_id") REFERENCES "public"."account_payables"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchaser_account_payable_junction" ADD CONSTRAINT "purchaser_account_payable_junction_purchaser_id_purchasers_id_fk" FOREIGN KEY ("purchaser_id") REFERENCES "public"."purchasers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "purchaser_account_payable_junction" ADD CONSTRAINT "purchaser_account_payable_junction_account_payable_id_account_payables_id_fk" FOREIGN KEY ("account_payable_id") REFERENCES "public"."account_payables"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "receivables" ADD CONSTRAINT "receivables_account_payable_id_account_payables_id_fk" FOREIGN KEY ("account_payable_id") REFERENCES "public"."account_payables"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_account_payable_id_account_payables_id_fk" FOREIGN KEY ("account_payable_id") REFERENCES "public"."account_payables"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "account_payable_production_junction" ADD CONSTRAINT "account_payable_production_junction_account_payable_id_account_payables_id_fk" FOREIGN KEY ("account_payable_id") REFERENCES "public"."account_payables"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "account_payable_production_junction" ADD CONSTRAINT "account_payable_production_junction_product_id_products_inventory_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products_inventory"("id") ON DELETE no action ON UPDATE no action;