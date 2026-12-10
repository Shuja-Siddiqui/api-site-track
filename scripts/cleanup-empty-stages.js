/**
 * Delete catalog stages that have no stage_items, and remove those empty
 * stages from every site's stage_materials JSON (and refresh material totals).
 */
import 'dotenv/config';
import { Pool } from 'pg';

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('DATABASE_URL is not set');
  process.exit(1);
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

function stageHasProducts(section) {
  const items = Array.isArray(section?.items) ? section.items : [];
  return items.some((it) => {
    const productId = String(it?.productId || it?.product?.id || '').trim();
    return Boolean(productId);
  });
}

function rebuildTotals(data) {
  const totalsMap = {};
  for (const section of Object.values(data || {})) {
    const items = Array.isArray(section?.items) ? section.items : [];
    for (const it of items) {
      const productId = String(it?.productId || '').trim();
      if (!productId) continue;
      const qty = Number(it?.qty) || 0;
      const usedQty = Number(it?.used_qty) || 0;
      const purchaseQty = Number(it?.purchase_qty) || 0;
      const rate = Number(it?.rate) || 0;
      const amount = Number(it?.amount);
      const safeAmount = Number.isFinite(amount) ? amount : qty * rate;
      if (!totalsMap[productId]) {
        totalsMap[productId] = {
          productId,
          quantity: 0,
          used_qty: 0,
          purchase_qty: 0,
          rate,
          amount: 0,
        };
      }
      totalsMap[productId].quantity = Number(
        (totalsMap[productId].quantity + qty).toFixed(6),
      );
      totalsMap[productId].used_qty = Number(
        (totalsMap[productId].used_qty + usedQty).toFixed(6),
      );
      totalsMap[productId].purchase_qty = Number(
        (totalsMap[productId].purchase_qty + purchaseQty).toFixed(6),
      );
      totalsMap[productId].amount = Number(
        (totalsMap[productId].amount + safeAmount).toFixed(6),
      );
      if (!totalsMap[productId].rate && rate) totalsMap[productId].rate = rate;
    }
  }
  return Object.values(totalsMap);
}

async function main() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const emptyCatalog = await client.query(`
      SELECT s.id, s.name, ps.name AS plot_size
      FROM stages s
      LEFT JOIN plot_sizes ps ON ps.id = s.plot_size_id
      WHERE NOT EXISTS (
        SELECT 1 FROM stage_items si WHERE si.stage_id = s.id
      )
      ORDER BY s.id
    `);

    console.log(`\n--- Catalog stages with no products: ${emptyCatalog.rows.length} ---`);
    for (const row of emptyCatalog.rows) {
      console.log(`  · #${row.id} ${row.name} (${row.plot_size || 'no plot'})`);
    }

    let deletedCatalog = 0;
    if (emptyCatalog.rows.length) {
      const ids = emptyCatalog.rows.map((r) => r.id);
      const del = await client.query(
        `DELETE FROM stages WHERE id = ANY($1::int[]) RETURNING id`,
        [ids],
      );
      deletedCatalog = del.rowCount || 0;
    }
    console.log(`  deleted catalog stages: ${deletedCatalog}`);

    const sites = await client.query(
      `SELECT id, site_id, data FROM stage_materials ORDER BY site_id`,
    );

    let sitesTouched = 0;
    let stagesRemovedFromSites = 0;

    for (const row of sites.rows) {
      const data =
        row.data && typeof row.data === 'object' && !Array.isArray(row.data)
          ? { ...row.data }
          : {};
      const beforeKeys = Object.keys(data);
      const next = {};
      for (const [stageName, section] of Object.entries(data)) {
        if (stageHasProducts(section)) {
          next[stageName] = section;
        } else {
          stagesRemovedFromSites += 1;
          console.log(
            `  site ${row.site_id}: remove empty stage "${stageName}"`,
          );
        }
      }

      if (Object.keys(next).length === beforeKeys.length) continue;

      sitesTouched += 1;
      await client.query(
        `UPDATE stage_materials
         SET data = $1::jsonb, updated_at = NOW()
         WHERE id = $2`,
        [JSON.stringify(next), row.id],
      );

      const totals = rebuildTotals(next);
      const existingTotal = await client.query(
        `SELECT id FROM material_totals WHERE site_id = $1 LIMIT 1`,
        [row.site_id],
      );
      if (existingTotal.rows.length) {
        await client.query(
          `UPDATE material_totals
           SET data = $1::jsonb, updated_at = NOW()
           WHERE site_id = $2`,
          [JSON.stringify(totals), row.site_id],
        );
      } else if (totals.length) {
        await client.query(
          `INSERT INTO material_totals (site_id, data, file_name, created_at, updated_at)
           VALUES ($1, $2::jsonb, $3, NOW(), NOW())`,
          [row.site_id, JSON.stringify(totals), 'cleanup-empty-stages'],
        );
      }

      // If currentStage points at a removed empty stage, clear or retarget.
      const site = await client.query(
        `SELECT id, current_stage FROM construction_sites WHERE id = $1`,
        [row.site_id],
      );
      const current = String(site.rows[0]?.current_stage || '').trim();
      if (current && !Object.prototype.hasOwnProperty.call(next, current)) {
        const first = Object.keys(next)[0] || null;
        await client.query(
          `UPDATE construction_sites
           SET current_stage = $1, updated_at = NOW()
           WHERE id = $2`,
          [first, row.site_id],
        );
        console.log(
          `  site ${row.site_id}: current_stage ${current} → ${first || '(null)'}`,
        );
      }
    }

    await client.query('COMMIT');

    const left = await client.query(`
      SELECT
        (SELECT COUNT(*)::int FROM stages) AS stages,
        (SELECT COUNT(*)::int FROM stage_items) AS stage_items,
        (SELECT COUNT(*)::int FROM stages s
          WHERE NOT EXISTS (SELECT 1 FROM stage_items si WHERE si.stage_id = s.id)
        ) AS empty_stages_left
    `);

    console.log('\n=== Done ===');
    console.log({
      deletedCatalog,
      sitesTouched,
      stagesRemovedFromSites,
      ...left.rows[0],
    });
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
