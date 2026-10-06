CREATE TYPE "public"."user_role" AS ENUM('Admin', 'User');--> statement-breakpoint
CREATE TYPE "public"."user_status" AS ENUM('active', 'deactive');--> statement-breakpoint
CREATE TABLE "user_management" (
	"id" varchar PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(150) NOT NULL,
	"phone_no" varchar(30),
	"email" varchar(255) NOT NULL,
	"password" text NOT NULL,
	"role" "user_role" DEFAULT 'User' NOT NULL,
	"status" "user_status" DEFAULT 'active' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_management_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "account_payables" ADD COLUMN "ap_id" varchar(20) NOT NULL;--> statement-breakpoint
ALTER TABLE "account_payables" ADD COLUMN "balance" numeric(15, 2) DEFAULT '0.00' NOT NULL;--> statement-breakpoint
ALTER TABLE "account_receivables" ADD COLUMN "ar_id" varchar(20) NOT NULL;--> statement-breakpoint
ALTER TABLE "account_receivables" ADD COLUMN "balance" numeric(15, 2) DEFAULT '0.00' NOT NULL;--> statement-breakpoint
ALTER TABLE "payables" ADD COLUMN "purchase_invoice_number" varchar(50);--> statement-breakpoint
ALTER TABLE "receivables" ADD COLUMN "sale_invoice_number" varchar(50);--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "purchase_invoice_number" varchar(50);--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "sale_invoice_number" varchar(50);--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "payment_invoice_number" varchar(50);--> statement-breakpoint
ALTER TABLE "transactions" ADD COLUMN "receipt_invoice_number" varchar(50);--> statement-breakpoint
ALTER TABLE "account_payables" ADD CONSTRAINT "account_payables_ap_id_unique" UNIQUE("ap_id");--> statement-breakpoint
ALTER TABLE "account_receivables" ADD CONSTRAINT "account_receivables_ar_id_unique" UNIQUE("ar_id");