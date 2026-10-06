ALTER TABLE "transactions" DROP CONSTRAINT "transactions_product_id_products_inventory_id_fk";
--> statement-breakpoint
ALTER TABLE "transactions" DROP CONSTRAINT "transactions_inventory_history_id_inventory_history_id_fk";
--> statement-breakpoint
ALTER TABLE "transactions" DROP COLUMN "quantity";--> statement-breakpoint
ALTER TABLE "transactions" DROP COLUMN "unit";--> statement-breakpoint
ALTER TABLE "transactions" DROP COLUMN "per_unit_rate";--> statement-breakpoint
ALTER TABLE "transactions" DROP COLUMN "product_id";--> statement-breakpoint
ALTER TABLE "transactions" DROP COLUMN "inventory_history_id";--> statement-breakpoint
ALTER TABLE "transactions" DROP COLUMN "sale_profit";