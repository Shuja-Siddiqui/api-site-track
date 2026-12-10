import 'dotenv/config';
import pg from 'pg';

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

await client.connect();

const cols = await client.query(`
  SELECT table_name, column_name, data_type
  FROM information_schema.columns
  WHERE (table_name = 'products_inventory' AND column_name = 'site_product_id')
     OR (table_name = 'construction_sites' AND column_name = 'account_receivable_id')
  ORDER BY table_name
`);

const fks = await client.query(`
  SELECT conname, conrelid::regclass AS table_name
  FROM pg_constraint
  WHERE conname IN (
    'products_inventory_site_product_id_fkey',
    'construction_sites_account_receivable_id_fkey'
  )
`);

const arShape = await client.query(`
  SELECT column_name FROM information_schema.columns
  WHERE table_name = 'account_receivables'
    AND column_name IN ('ar_id','name','city','address','status','balance','initial_balance')
`);

console.log(JSON.stringify({ columns: cols.rows, fks: fks.rows, arCols: arShape.rows.map((r) => r.column_name) }, null, 2));
await client.end();
