/**
 * Applies migrations/20261211190000_material_request_fulfillments.sql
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
  "20261211190000_material_request_fulfillments.sql",
);

const sql = fs.readFileSync(sqlPath, "utf8");
const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

await client.connect();
console.log("Applying material_request_fulfillments migration…");
await client.query(sql);

const check = await client.query(`
  SELECT column_name
  FROM information_schema.columns
  WHERE table_name = 'material_request_fulfillments'
  ORDER BY ordinal_position
`);
console.log(
  "columns:",
  check.rows.map((r) => r.column_name).join(", ") || "(none)",
);

await client.end();
console.log("Done.");
