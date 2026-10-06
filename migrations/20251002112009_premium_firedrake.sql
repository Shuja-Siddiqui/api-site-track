CREATE TABLE "transaction_product_junction" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"transaction_id" varchar NOT NULL,
	"product_id" varchar NOT NULL,
	"inventory_history_id" varchar,
	"quantity" numeric(15, 2) NOT NULL,
	"unit" varchar(50),
	"per_unit_rate" numeric(15, 2),
	"total_amount" numeric(15, 2),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "transaction_product_junction" ADD CONSTRAINT "transaction_product_junction_transaction_id_transactions_id_fk" FOREIGN KEY ("transaction_id") REFERENCES "public"."transactions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transaction_product_junction" ADD CONSTRAINT "transaction_product_junction_product_id_products_inventory_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products_inventory"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transaction_product_junction" ADD CONSTRAINT "transaction_product_junction_inventory_history_id_inventory_history_id_fk" FOREIGN KEY ("inventory_history_id") REFERENCES "public"."inventory_history"("id") ON DELETE no action ON UPDATE no action;