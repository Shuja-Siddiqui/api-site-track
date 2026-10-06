ALTER TABLE "products_inventory" ADD COLUMN "company_id" varchar;
ALTER TABLE "products_inventory" ADD COLUMN "company_name" varchar(200);
ALTER TABLE "products_inventory" ADD CONSTRAINT "products_inventory_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE no action ON UPDATE no action;

