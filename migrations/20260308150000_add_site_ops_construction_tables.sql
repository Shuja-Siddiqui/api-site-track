-- Site Tracking construction-site domain (converted from Prisma → Drizzle).
-- Idempotent: safe if tables already exist from prior drizzle-kit push.
-- Uses Procure `users.id` (varchar) for assignees/actors — not ST integer User.

DO $$ BEGIN
  CREATE TYPE "st_request_status" AS ENUM ('PENDING', 'IN_PROGRESS', 'APPROVED', 'REJECTED', 'COMPLETED', 'CONFLICT');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE "st_stage_name" AS ENUM ('QA', 'ACCOUNT', 'PURCHASER', 'SUPERVISOR', 'RECEIVING');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "construction_sites" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "address" text NOT NULL,
  "client_name" text NOT NULL,
  "city" text NOT NULL,
  "province" text NOT NULL,
  "plot_size" text NOT NULL,
  "status" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_by" varchar,
  "current_stage" text DEFAULT '' NOT NULL,
  "location_url" text,
  "covered_area" text,
  "marketing_person_name" text,
  "marketing_person_phone" text,
  "start_date" timestamp with time zone,
  "end_date" timestamp with time zone,
  "product_id" varchar
);

CREATE TABLE IF NOT EXISTS "plot_sizes" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" text NOT NULL UNIQUE,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "stages" (
  "id" serial PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "plot_size_id" integer,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "stage_items" (
  "id" serial PRIMARY KEY NOT NULL,
  "stage_id" integer NOT NULL,
  "product_id" varchar NOT NULL,
  "qty" double precision DEFAULT 0 NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "site_supervisors" (
  "id" serial PRIMARY KEY NOT NULL,
  "site_id" integer NOT NULL,
  "user_id" varchar NOT NULL
);

CREATE TABLE IF NOT EXISTS "site_purchasers" (
  "id" serial PRIMARY KEY NOT NULL,
  "site_id" integer NOT NULL,
  "user_id" varchar NOT NULL,
  "status" text DEFAULT 'active' NOT NULL
);

CREATE TABLE IF NOT EXISTS "site_senior_engineers" (
  "id" serial PRIMARY KEY NOT NULL,
  "site_id" integer NOT NULL,
  "user_id" varchar NOT NULL
);

CREATE TABLE IF NOT EXISTS "material_totals" (
  "id" serial PRIMARY KEY NOT NULL,
  "data" jsonb NOT NULL,
  "file_name" text DEFAULT 'File' NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  "site_id" integer NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS "stage_materials" (
  "id" serial PRIMARY KEY NOT NULL,
  "data" jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  "site_id" integer NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS "extra_materials" (
  "id" serial PRIMARY KEY NOT NULL,
  "site_id" integer NOT NULL,
  "product_id" varchar NOT NULL,
  "purchase_qty" double precision DEFAULT 0 NOT NULL,
  "rate" double precision,
  "amount" double precision,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "material_requests" (
  "id" serial PRIMARY KEY NOT NULL,
  "site_request_id" integer DEFAULT 0 NOT NULL,
  "qty" double precision NOT NULL,
  "priority" text DEFAULT 'medium' NOT NULL,
  "released_qty" double precision,
  "received_qty" double precision DEFAULT 0,
  "status" "st_request_status" DEFAULT 'PENDING' NOT NULL,
  "site_id" integer NOT NULL,
  "stage_name" "st_stage_name",
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  "product_id" varchar NOT NULL,
  "steel_ites" jsonb,
  "sanitary_image" jsonb,
  "stage_wise_qty" jsonb
);

CREATE TABLE IF NOT EXISTS "request_images" (
  "id" serial PRIMARY KEY NOT NULL,
  "file_name" text NOT NULL,
  "mime_type" text DEFAULT 'image/webp' NOT NULL,
  "size" integer DEFAULT 0 NOT NULL,
  "data" bytea NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "request_stages" (
  "id" serial PRIMARY KEY NOT NULL,
  "request_id" integer NOT NULL,
  "stage_name" "st_stage_name" NOT NULL,
  "status" text NOT NULL,
  "comment" text,
  "user_id" varchar NOT NULL,
  "received_at" timestamp with time zone,
  "forward_at" timestamp with time zone,
  "stage_image_id" integer
);

CREATE TABLE IF NOT EXISTS "daily_material_updates" (
  "id" serial PRIMARY KEY NOT NULL,
  "site_id" integer NOT NULL,
  "date" timestamp with time zone NOT NULL,
  "updated_by" varchar,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  "rows" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "created_by" varchar,
  "created_by_name" text,
  "updated_by_name" text
);

CREATE TABLE IF NOT EXISTS "daily_issue_updates" (
  "id" serial PRIMARY KEY NOT NULL,
  "site_id" integer NOT NULL,
  "date" timestamp with time zone NOT NULL,
  "rows" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "created_by" varchar,
  "created_by_name" text,
  "updated_by" varchar,
  "updated_by_name" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "daily_site_progress_updates" (
  "id" serial PRIMARY KEY NOT NULL,
  "site_id" integer NOT NULL,
  "date" timestamp with time zone NOT NULL,
  "stage" text DEFAULT '' NOT NULL,
  "work_summary" text DEFAULT '' NOT NULL,
  "created_by" varchar,
  "created_by_name" text,
  "updated_by" varchar,
  "updated_by_name" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "daily_update_photos" (
  "id" serial PRIMARY KEY NOT NULL,
  "site_id" integer NOT NULL,
  "date" timestamp with time zone NOT NULL,
  "category" text DEFAULT 'site_progress' NOT NULL,
  "caption" text,
  "issue_id" text,
  "file_name" text NOT NULL,
  "mime_type" text DEFAULT 'image/webp' NOT NULL,
  "size" integer DEFAULT 0 NOT NULL,
  "data" bytea NOT NULL,
  "uploaded_by" varchar,
  "uploaded_by_name" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "contractor_data" (
  "id" serial PRIMARY KEY NOT NULL,
  "data" jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  "site_id" integer NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS "agreement_data" (
  "id" serial PRIMARY KEY NOT NULL,
  "data" jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL,
  "site_id" integer NOT NULL
);

