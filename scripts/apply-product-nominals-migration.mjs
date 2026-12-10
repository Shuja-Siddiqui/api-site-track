/**
 * Applies migrations/20260308220000_product_nominals.sql
 */
import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sqlPath = path.join(
  __dirname,
  "..",
  "migrations",
  "20260308220000_product_nominals.sql",
);

const sql = fs.readFileSync(sqlPath, "utf8");
const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

await client.connect();
console.log("Applying product nominals migration…");
await client.query(sql);

const cols = await client.query(`
  SELECT table_name, column_name
  FROM information_schema.columns
  WHERE (table_name = 'products_inventory' AND column_name = 'nominal_id')
     OR (table_name = 'material_requests' AND column_name IN ('nominal_id', 'release_allocations', 'product_id'))
     OR (table_name = 'product_nominals' AND column_name = 'name')
  ORDER BY table_name, column_name
`);
console.log(
  "columns:",
  cols.rows.map((r) => `${r.table_name}.${r.column_name}`).join(", "),
);

const nullable = await client.query(`
  SELECT is_nullable
  FROM information_schema.columns
  WHERE table_name = 'material_requests' AND column_name = 'product_id'
`);
console.log("material_requests.product_id nullable:", nullable.rows[0]?.is_nullable);

await client.end();
console.log("Done.");
