ALTER TYPE "public"."client_status" RENAME TO "account_receivable_status";--> statement-breakpoint
ALTER TABLE "clients" RENAME TO "account_receivables";--> statement-breakpoint
ALTER TABLE "invoices" RENAME COLUMN "client_id" TO "account_receivable_id";--> statement-breakpoint
ALTER TABLE "payables" RENAME COLUMN "client_id" TO "account_receivable_id";--> statement-breakpoint
ALTER TABLE "receivables" RENAME COLUMN "client_id" TO "account_receivable_id";--> statement-breakpoint
ALTER TABLE "transactions" RENAME COLUMN "client_id" TO "account_receivable_id";--> statement-breakpoint
ALTER TABLE "invoices" DROP CONSTRAINT "invoices_client_id_clients_id_fk";
--> statement-breakpoint
ALTER TABLE "payables" DROP CONSTRAINT "payables_client_id_clients_id_fk";
--> statement-breakpoint
ALTER TABLE "receivables" DROP CONSTRAINT "receivables_client_id_clients_id_fk";
--> statement-breakpoint
ALTER TABLE "transactions" DROP CONSTRAINT "transactions_client_id_clients_id_fk";
--> statement-breakpoint
ALTER TABLE "transactions" ALTER COLUMN "type" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."transaction_type";--> statement-breakpoint
CREATE TYPE "public"."transaction_type" AS ENUM('deposit', 'transfer', 'transfer_out', 'transfer_in', 'purchase', 'purchase_return', 'sale', 'sale_return', 'advance_inventory', 'advance_account_receivable_payment', 'advance_vendor_payment', 'advance_account_receivable_inventory', 'asset_purchase', 'loan', 'loan_return', 'other_expense', 'lost_and_damage', 'pay_able', 'receive_able');--> statement-breakpoint
ALTER TABLE "transactions" ALTER COLUMN "type" SET DATA TYPE "public"."transaction_type" USING "type"::"public"."transaction_type";--> statement-breakpoint
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_account_receivable_id_account_receivables_id_fk" FOREIGN KEY ("account_receivable_id") REFERENCES "public"."account_receivables"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payables" ADD CONSTRAINT "payables_account_receivable_id_account_receivables_id_fk" FOREIGN KEY ("account_receivable_id") REFERENCES "public"."account_receivables"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "receivables" ADD CONSTRAINT "receivables_account_receivable_id_account_receivables_id_fk" FOREIGN KEY ("account_receivable_id") REFERENCES "public"."account_receivables"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_account_receivable_id_account_receivables_id_fk" FOREIGN KEY ("account_receivable_id") REFERENCES "public"."account_receivables"("id") ON DELETE no action ON UPDATE no action;