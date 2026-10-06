ALTER TABLE "transaction_product_junction" ADD COLUMN "company_id" varchar;
ALTER TABLE "transaction_product_junction" ADD COLUMN "company_name" varchar(200);
ALTER TABLE "transaction_product_junction" ADD CONSTRAINT "transaction_product_junction_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE no action ON UPDATE no action;

