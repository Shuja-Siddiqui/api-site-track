ALTER TABLE "receivables" DROP CONSTRAINT "receivables_account_payable_id_account_payables_id_fk";
--> statement-breakpoint
ALTER TABLE "receivables" DROP CONSTRAINT "receivables_product_id_products_inventory_id_fk";
--> statement-breakpoint
ALTER TABLE "receivables" DROP CONSTRAINT "receivables_purchaser_id_purchasers_id_fk";
--> statement-breakpoint
ALTER TABLE "receivables" DROP CONSTRAINT "receivables_inventory_history_id_inventory_history_id_fk";
--> statement-breakpoint
ALTER TABLE "receivables" ALTER COLUMN "status" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "receivables" ALTER COLUMN "status" SET DEFAULT 'pending'::text;--> statement-breakpoint
DROP TYPE "public"."receivable_status";--> statement-breakpoint
CREATE TYPE "public"."receivable_status" AS ENUM('pending', 'partial_pending', 'paid');--> statement-breakpoint
ALTER TABLE "receivables" ALTER COLUMN "status" SET DEFAULT 'pending'::"public"."receivable_status";--> statement-breakpoint
ALTER TABLE "receivables" ALTER COLUMN "status" SET DATA TYPE "public"."receivable_status" USING "status"::"public"."receivable_status";--> statement-breakpoint
ALTER TABLE "receivables" ALTER COLUMN "account_receivable_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "receivables" ALTER COLUMN "total_payment" SET DEFAULT '0.00';--> statement-breakpoint
ALTER TABLE "receivables" ALTER COLUMN "remaining_payment" SET DEFAULT '0.00';--> statement-breakpoint
ALTER TABLE "receivables" ALTER COLUMN "transaction_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "receivables" ALTER COLUMN "due_date" SET DATA TYPE date;--> statement-breakpoint
ALTER TABLE "receivables" DROP COLUMN "account_payable_id";--> statement-breakpoint
ALTER TABLE "receivables" DROP COLUMN "product_id";--> statement-breakpoint
ALTER TABLE "receivables" DROP COLUMN "purchaser_id";--> statement-breakpoint
ALTER TABLE "receivables" DROP COLUMN "inventory_history_id";