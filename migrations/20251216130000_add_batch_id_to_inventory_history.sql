ALTER TABLE "inventory_history" ADD COLUMN "batch_id" varchar;--> statement-breakpoint
ALTER TABLE "inventory_history" ADD CONSTRAINT "inventory_history_batch_id_batch_inventory_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batch_inventory"("id") ON DELETE no action ON UPDATE no action;


