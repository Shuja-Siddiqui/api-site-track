ALTER TABLE "inventory_history" ADD COLUMN "transaction_id" varchar NOT NULL;--> statement-breakpoint
ALTER TABLE "inventory_history" ADD COLUMN "type" varchar(50) NOT NULL;--> statement-breakpoint
ALTER TABLE "inventory_history" ADD COLUMN "quantity_change" numeric(15, 2) NOT NULL;--> statement-breakpoint
ALTER TABLE "inventory_history" ADD COLUMN "quantity_before" numeric(15, 2) NOT NULL;--> statement-breakpoint
ALTER TABLE "inventory_history" ADD COLUMN "quantity_after" numeric(15, 2) NOT NULL;--> statement-breakpoint
ALTER TABLE "inventory_history" ADD COLUMN "price_per_unit" numeric(15, 2);--> statement-breakpoint
ALTER TABLE "inventory_history" ADD COLUMN "total_amount" numeric(15, 2);--> statement-breakpoint
ALTER TABLE "inventory_history" ADD COLUMN "notes" text;--> statement-breakpoint
ALTER TABLE "inventory_history" ADD COLUMN "updated_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "inventory_history" ADD CONSTRAINT "inventory_history_transaction_id_transactions_id_fk" FOREIGN KEY ("transaction_id") REFERENCES "public"."transactions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_history" DROP COLUMN "quantity";--> statement-breakpoint
ALTER TABLE "inventory_history" DROP COLUMN "opening_quantity";--> statement-breakpoint
ALTER TABLE "inventory_history" DROP COLUMN "closing_quantity";--> statement-breakpoint
ALTER TABLE "inventory_history" DROP COLUMN "amount";--> statement-breakpoint
ALTER TABLE "inventory_history" DROP COLUMN "unit_rate";