ALTER TABLE "payables" DROP CONSTRAINT "payables_account_receivable_id_account_receivables_id_fk";
--> statement-breakpoint
ALTER TABLE "payables" DROP CONSTRAINT "payables_product_id_products_inventory_id_fk";
--> statement-breakpoint
ALTER TABLE "payables" DROP CONSTRAINT "payables_purchaser_id_purchasers_id_fk";
--> statement-breakpoint
ALTER TABLE "payables" DROP CONSTRAINT "payables_inventory_history_id_inventory_history_id_fk";
--> statement-breakpoint
ALTER TABLE "payables" ALTER COLUMN "status" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "payables" ALTER COLUMN "status" SET DEFAULT 'pending'::text;--> statement-breakpoint
DROP TYPE "public"."payable_status";--> statement-breakpoint
CREATE TYPE "public"."payable_status" AS ENUM('pending', 'partial_pending', 'paid');--> statement-breakpoint
ALTER TABLE "payables" ALTER COLUMN "status" SET DEFAULT 'pending'::"public"."payable_status";--> statement-breakpoint
ALTER TABLE "payables" ALTER COLUMN "status" SET DATA TYPE "public"."payable_status" USING "status"::"public"."payable_status";--> statement-breakpoint
ALTER TABLE "payables" ALTER COLUMN "account_payable_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "payables" ALTER COLUMN "transaction_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "payables" ALTER COLUMN "due_date" SET DATA TYPE date;--> statement-breakpoint
ALTER TABLE "payables" ALTER COLUMN "total_payment" SET DEFAULT '0.00';--> statement-breakpoint
ALTER TABLE "payables" ALTER COLUMN "remaining_payment" SET DEFAULT '0.00';--> statement-breakpoint
ALTER TABLE "payables" DROP COLUMN "account_receivable_id";--> statement-breakpoint
ALTER TABLE "payables" DROP COLUMN "product_id";--> statement-breakpoint
ALTER TABLE "payables" DROP COLUMN "purchaser_id";--> statement-breakpoint
ALTER TABLE "payables" DROP COLUMN "inventory_history_id";