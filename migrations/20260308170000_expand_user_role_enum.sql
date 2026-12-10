-- Additive Site Tracking roles on Procure user_role enum (safe; keeps existing values).
-- Postgres: ADD VALUE cannot run inside a transaction block on older versions;
-- apply statements one-by-one via the apply script.

ALTER TYPE "user_role" ADD VALUE IF NOT EXISTS 'super_admin';
ALTER TYPE "user_role" ADD VALUE IF NOT EXISTS 'director';
ALTER TYPE "user_role" ADD VALUE IF NOT EXISTS 'qa';
ALTER TYPE "user_role" ADD VALUE IF NOT EXISTS 'supervisor';
ALTER TYPE "user_role" ADD VALUE IF NOT EXISTS 'sr_engineer';
