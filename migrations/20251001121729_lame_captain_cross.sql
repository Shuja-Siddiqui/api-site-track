ALTER TYPE "public"."transaction_type" ADD VALUE 'transfer_in' BEFORE 'purchase';--> statement-breakpoint
ALTER TYPE "public"."transaction_type" ADD VALUE 'transfer_out' BEFORE 'purchase';