/**
 * Applies migrations/20260308150000_add_site_ops_construction_tables.sql
 * Idempotent (CREATE IF NOT EXISTS / DO $$ exception handlers).
 */
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sqlPath = path.join(
  __dirname,
  '..',
  'migrations',
  '20260308150000_add_site_ops_construction_tables.sql',
);

const sql = fs.readFileSync(sqlPath, 'utf8');
const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

await client.connect();
console.log('Applying site-ops migration…');
await client.query(sql);

const check = await client.query(`
  SELECT count(*)::int AS n
  FROM pg_tables
  WHERE schemaname = 'public'
    AND tablename IN (
      'construction_sites','product_nominals','plot_sizes','stages','stage_items',
      'site_supervisors','site_purchasers','site_senior_engineers',
      'material_totals','stage_materials','extra_materials',
      'material_requests','request_images','request_stages',
      'daily_material_updates','daily_issue_updates','daily_site_progress_updates',
      'daily_update_photos','contractor_data','agreement_data'
    )
`);
console.log('Site-ops tables present:', check.rows[0].n, '/ 20');
await client.end();
