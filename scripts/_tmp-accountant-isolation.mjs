import 'dotenv/config';
import pg from 'pg';

const c = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
await c.connect();

const users = await c.query(
  `SELECT id, name, email, role FROM users
   WHERE role = 'accountant' AND (name ILIKE '%Noman%' OR name ILIKE '%Ali Ahmad%' OR name ILIKE '%Ahmad%')
   ORDER BY name`
);
console.log('ACCOUNTANTS', users.rows);

for (const u of users.rows) {
  const cos = await c.query(
    `SELECT id, company_name FROM companies WHERE accountant_id = $1 ORDER BY company_name`,
    [u.id]
  );
  console.log(`\n${u.name} companies:`, cos.rows);
}

const allAcc = await c.query(
  `SELECT u.name AS accountant, c.company_name
   FROM companies c
   LEFT JOIN users u ON u.id = c.accountant_id
   WHERE c.accountant_id IS NOT NULL
   ORDER BY u.name, c.company_name`
);
console.log('\nALL ASSIGNMENTS', allAcc.rows);

await c.end();
