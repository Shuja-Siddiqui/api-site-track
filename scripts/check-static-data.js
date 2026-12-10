import 'dotenv/config';
import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function q(label, sql) {
  const r = await pool.query(sql);
  console.log(`\n=== ${label} ===`);
  console.log(JSON.stringify(r.rows, null, 2));
  return r.rows;
}

async function main() {
  await q('plot_sizes count', 'SELECT COUNT(*)::int AS n FROM plot_sizes');
  await q('plot_sizes', 'SELECT id, name, sort_order FROM plot_sizes ORDER BY sort_order, id');
  await q('stages count', 'SELECT COUNT(*)::int AS n FROM stages');
  await q(
    'stages by plot',
    `SELECT ps.name AS plot, COUNT(s.id)::int AS stages
     FROM plot_sizes ps
     LEFT JOIN stages s ON s.plot_size_id = ps.id
     GROUP BY ps.id, ps.name
     ORDER BY ps.sort_order, ps.id`,
  );
  await q('stage_items count', 'SELECT COUNT(*)::int AS n FROM stage_items');
  await q('products_inventory count', 'SELECT COUNT(*)::int AS n FROM products_inventory');
  await q('companies count', 'SELECT COUNT(*)::int AS n FROM companies');
  await q('purchasers count', 'SELECT COUNT(*)::int AS n FROM purchasers');
  await q('accounts count', 'SELECT COUNT(*)::int AS n FROM accounts');
  try {
    await q('agencies count', 'SELECT COUNT(*)::int AS n FROM agencies');
  } catch {
    console.log('\n=== agencies === skipped');
  }
  await pool.end();
}

main().catch(async (e) => {
  console.error(e);
  await pool.end();
  process.exit(1);
});
