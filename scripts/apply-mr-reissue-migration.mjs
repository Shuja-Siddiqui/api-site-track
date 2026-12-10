/**
 * Applies migrations/20260308210000_material_request_reissue_parity.sql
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
  '20260308210000_material_request_reissue_parity.sql',
);

const sql = fs.readFileSync(sqlPath, 'utf8');
const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

await client.connect();
console.log('Applying material-request reissue migration…');
await client.query(sql);

const check = await client.query(`
  SELECT column_name
  FROM information_schema.columns
  WHERE table_name = 'material_requests'
    AND column_name IN (
      're_released_qty', 're_received_qty',
      'received_in_good_condition', 'receiving_issue_reason',
      'extra_stage_wise_qty'
    )
  ORDER BY column_name
`);
console.log(
  'material_requests reissue columns:',
  check.rows.map((r) => r.column_name).join(', ') || '(none)',
);

const enumVals = await client.query(`
  SELECT e.enumlabel
  FROM pg_type t
  JOIN pg_enum e ON t.oid = e.enumtypid
  WHERE t.typname = 'st_stage_name'
  ORDER BY e.enumsortorder
`);
console.log(
  'st_stage_name values:',
  enumVals.rows.map((r) => r.enumlabel).join(', '),
);

await client.end();
console.log('Done.');
