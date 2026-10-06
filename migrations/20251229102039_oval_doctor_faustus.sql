CREATE TYPE "public"."batch_status" AS ENUM('active', 'exhausted', 'expired');--> statement-breakpoint
CREATE TABLE "batch_inventory" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" varchar NOT NULL,
	"batch_number" varchar(100) NOT NULL,
	"original_quantity" numeric(15, 2) DEFAULT '0.00' NOT NULL,
	"available_quantity" numeric(15, 2) DEFAULT '0.00' NOT NULL,
	"purchase_price_per_unit" numeric(15, 2) NOT NULL,
	"purchase_total_price" numeric(15, 2) NOT NULL,
	"transaction_id" varchar NOT NULL,
	"purchaser_id" varchar,
	"purchase_date" timestamp NOT NULL,
	"status" "batch_status" DEFAULT 'active' NOT NULL,
	"unit" varchar(50),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "batch_sale_junction" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"transaction_product_junction_id" varchar NOT NULL,
	"batch_id" varchar NOT NULL,
	"quantity_sold" numeric(15, 2) NOT NULL,
	"purchase_price_used" numeric(15, 2) NOT NULL,
	"sale_price_per_unit" numeric(15, 2) NOT NULL,
	"total_sale_amount" numeric(15, 2) NOT NULL,
	"cogs_amount" numeric(15, 2) NOT NULL,
	"profit_amount" numeric(15, 2) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "refresh_tokens" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" varchar NOT NULL,
	"token" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "refresh_tokens_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "transaction_product_sale_junction" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"transaction_id" varchar NOT NULL,
	"product_id" varchar NOT NULL,
	"batch_id" varchar NOT NULL,
	"quantity" numeric(15, 2) NOT NULL,
	"q_before" numeric(15, 2) NOT NULL,
	"q_after" numeric(15, 2) NOT NULL,
	"purchase_price" numeric(15, 2) NOT NULL,
	"sale_price" numeric(15, 2) NOT NULL,
	"profit_loss" numeric(15, 2) NOT NULL,
	"type" varchar(50),
	"transaction_product_id" varchar NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_management" DISABLE ROW LEVEL SECURITY;--> statement-breakpoint
DROP TABLE "user_management" CASCADE;--> statement-breakpoint
ALTER TABLE "payables" RENAME COLUMN "amount" TO "total_amount";--> statement-breakpoint
ALTER TABLE "payables" RENAME COLUMN "total_payment" TO "paid_amount";--> statement-breakpoint
ALTER TABLE "receivables" RENAME COLUMN "amount" TO "total_amount";--> statement-breakpoint
ALTER TABLE "receivables" RENAME COLUMN "total_payment" TO "paid_amount";--> statement-breakpoint
ALTER TABLE "users" RENAME COLUMN "username" TO "email";--> statement-breakpoint
ALTER TABLE "users" DROP CONSTRAINT "users_username_unique";--> statement-breakpoint
ALTER TABLE "transactions" ALTER COLUMN "type" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."transaction_type";--> statement-breakpoint
CREATE TYPE "public"."transaction_type" AS ENUM('deposit', 'transfer', 'transfer_out', 'transfer_in', 'purchase', 'purchase_return', 'sale', 'sale_return', 'advance_purchase_inventory', 'advance_sale_payment', 'advance_purchase_payment', 'advance_sale_inventory', 'asset_purchase', 'loan', 'loan_return', 'other_expense', 'lost_and_damage', 'pay_able', 'receive_able', 'payable_advance', 'receivable_advance');--> statement-breakpoint
ALTER TABLE "transactions" ALTER COLUMN "type" SET DATA TYPE "public"."transaction_type" USING "type"::"public"."transaction_type";--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "role" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'accountant'::text;--> statement-breakpoint
DROP TYPE "public"."user_role";--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('admin', 'seller', 'purchaser', 'accountant');--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'accountant'::"public"."user_role";--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "role" SET DATA TYPE "public"."user_role" USING "role"::"public"."user_role";--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "status" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "status" SET DEFAULT 'active'::text;--> statement-breakpoint
DROP TYPE "public"."user_status";--> statement-breakpoint
CREATE TYPE "public"."user_status" AS ENUM('active', 'inactive');--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "status" SET DEFAULT 'active'::"public"."user_status";--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "status" SET DATA TYPE "public"."user_status" USING "status"::"public"."user_status";--> statement-breakpoint
ALTER TABLE "inventory_history" ADD COLUMN "batch_id" varchar;--> statement-breakpoint
ALTER TABLE "transaction_product_junction" ADD COLUMN "quantity_before" numeric(15, 2);--> statement-breakpoint
ALTER TABLE "transaction_product_junction" ADD COLUMN "quantity_after" numeric(15, 2);--> statement-breakpoint
ALTER TABLE "transaction_product_junction" ADD COLUMN "unit_price" numeric(15, 2);--> statement-breakpoint
ALTER TABLE "transaction_product_junction" ADD COLUMN "batch_id" varchar;--> statement-breakpoint
ALTER TABLE "transaction_product_junction" ADD COLUMN "notes" text;--> statement-breakpoint
ALTER TABLE "transaction_product_junction" ADD COLUMN "type" varchar(50);--> statement-breakpoint
ALTER TABLE "transaction_product_junction" ADD COLUMN "discount" numeric(15, 2);--> statement-breakpoint
ALTER TABLE "transaction_product_junction" ADD COLUMN "discount_per_unit" numeric(15, 2);--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "total_amount" numeric(15, 2);--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "paid_amount" numeric(15, 2);--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "remaining" numeric(15, 2);--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "profit_loss" numeric(15, 2);--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "user_id" varchar;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "name" varchar(150) NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "phone" varchar(30);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "role" "user_role" DEFAULT 'accountant' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "status" "user_status" DEFAULT 'active' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "created_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "updated_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "batch_inventory" ADD CONSTRAINT "batch_inventory_product_id_products_inventory_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products_inventory"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "batch_inventory" ADD CONSTRAINT "batch_inventory_transaction_id_transactions_id_fk" FOREIGN KEY ("transaction_id") REFERENCES "public"."transactions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "batch_inventory" ADD CONSTRAINT "batch_inventory_purchaser_id_purchasers_id_fk" FOREIGN KEY ("purchaser_id") REFERENCES "public"."purchasers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "batch_sale_junction" ADD CONSTRAINT "batch_sale_junction_transaction_product_junction_id_transaction_product_junction_id_fk" FOREIGN KEY ("transaction_product_junction_id") REFERENCES "public"."transaction_product_junction"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "batch_sale_junction" ADD CONSTRAINT "batch_sale_junction_batch_id_batch_inventory_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batch_inventory"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transaction_product_sale_junction" ADD CONSTRAINT "transaction_product_sale_junction_transaction_id_transactions_id_fk" FOREIGN KEY ("transaction_id") REFERENCES "public"."transactions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transaction_product_sale_junction" ADD CONSTRAINT "transaction_product_sale_junction_product_id_products_inventory_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products_inventory"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transaction_product_sale_junction" ADD CONSTRAINT "transaction_product_sale_junction_batch_id_batch_inventory_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batch_inventory"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transaction_product_sale_junction" ADD CONSTRAINT "transaction_product_sale_junction_transaction_product_id_transaction_product_junction_id_fk" FOREIGN KEY ("transaction_product_id") REFERENCES "public"."transaction_product_junction"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_history" ADD CONSTRAINT "inventory_history_batch_id_batch_inventory_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batch_inventory"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transaction_product_junction" ADD CONSTRAINT "transaction_product_junction_batch_id_batch_inventory_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."batch_inventory"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "transactions" DROP COLUMN "amount";--> statement-breakpoint
ALTER TABLE "transactions" DROP COLUMN "total_payment";--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_email_unique" UNIQUE("email");