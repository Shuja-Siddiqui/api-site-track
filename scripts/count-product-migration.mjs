import 'dotenv/config';
import pg from 'pg';

const c = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
await c.connect();
const r = await c.query(`
  SELECT
    (SELECT count(*)::int FROM product_nominals) AS n_nominals,
    (SELECT count(*)::int FROM products_inventory) AS n_inv,
    (SELECT count(*)::int FROM stage_items) AS n_stage_items,
    (SELECT count(*)::int FROM material_requests) AS n_req,
    (SELECT count(*)::int FROM extra_materials) AS n_extra,
    (SELECT count(*)::int FROM products_inventory WHERE site_product_id IS NOT NULL) AS n_bridged,
    (SELECT count(*)::int FROM companies) AS n_companies
`);
console.log(r.rows[0]);
await c.end();
