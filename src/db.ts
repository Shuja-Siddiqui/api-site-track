import dotenv from 'dotenv';
import path from 'path';

if (process.env.VERCEL !== '1') {
  dotenv.config({ path: path.join(process.cwd(), '.env') });
}
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "./shared/schema";

// Get DATABASE_URL from environment. On Vercel, never exit so the function can load and return 500 if missing.
const getDatabaseUrl = (): string => {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    if (process.env.VERCEL === '1') {
      console.error('❌ DATABASE_URL is not set in Vercel Environment Variables.');
      return 'postgresql://localhost:1/none'; // Dummy so module loads; first request will fail with connection error
    }
    console.error(`
❌ DATABASE_URL is not set! Create a .env file with DATABASE_URL=postgresql://...
    `);
    process.exit(1);
  }
  return dbUrl;
};

const DATABASE_URL = getDatabaseUrl();
const isVercel = process.env.VERCEL === '1';

/** Serverless keeps a small pool; override with DB_POOL_MAX on Vercel if needed. */
const parsedPoolMax = Number(process.env.DB_POOL_MAX);
const poolMax = Number.isFinite(parsedPoolMax) && parsedPoolMax > 0
  ? Math.floor(parsedPoolMax)
  : isVercel
    ? 3
    : 10;

// Configure pool with SSL options to handle certificate issues.
// On Vercel use a tiny pool (serverless); locally keep a warmer pool.
export const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: {
    rejectUnauthorized: false, // This allows self-signed or expired certificates
  },
  max: poolMax,
  idleTimeoutMillis: isVercel ? 5_000 : 300_000,
  connectionTimeoutMillis: 10_000,
  keepAlive: !isVercel,
  keepAliveInitialDelayMillis: 10_000,
});
// Idle clients dropped by Supabase/network must not kill the process.
pool.on('error', (err) => {
  console.error('Unexpected idle DB client error (pool will replace client):', err.message);
});
export const db = drizzle({ client: pool, schema });

// Database configuration for handling defaults
export const dbConfig = {
  // Ensure default values are applied
  applyDefaults: true,
  
  // Handle null values by applying defaults
  handleNullValues: (tableName: string, data: any) => {
    const defaults: Record<string, any> = {
      accounts: {
        balance: 0,
        status: 'active',
        account_type: 'petty',
        city: 'Karachi', // Default to Karachi
        created_at: new Date(),
        updated_at: new Date(),
      },
      products_inventory: {
        quantity: 0.0,
        current_price: 0.0,
        created_at: new Date(),
        updated_at: new Date(),
      },
      inventory_history: {
        amount: '0.00',
        unit_rate: '0.00',
        created_at: new Date(),
      },
      account_payables: {
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      },
      account_receivables: {
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      },
      purchasers: {
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      },
      invoices: {
        total_amount: '0.00',
        status: 'pending',
        created_at: new Date(),
        updated_at: new Date(),
      },
      transactions: {
        total_amount: '0.00',
        opening_balance: '0.00',
        closing_balance: '0.00',
        paid_amount: '0.00',
        remaining_payment: '0.00',
        sale_profit: '0.00',
        created_at: new Date(),
        updated_at: new Date(),
      },
      payables: {
        total_amount: '0.00',
        status: 'pending',
        paid_amount: '0.00',
        remaining_payment: '0.00',
        created_at: new Date(),
        updated_at: new Date(),
      },
      receivables: {
        total_amount: '0.00',
        paid_amount: '0.00',
        remaining_payment: '0.00',
        status: 'pending',
        created_at: new Date(),
        updated_at: new Date(),
      },
      users: {
        role: 'accountant',
        status: 'active',
        created_at: new Date(),
        updated_at: new Date(),
      },
      batch_inventory: {
        quantity: '0.00',
        discount_per_unit: '0.00',
        freight_per_unit: '0.00',
        freight_amount: '0.00',
        created_at: new Date(),
        updated_at: new Date(),
      },
      batch_sale_junction: {
        created_at: new Date(),
        updated_at: new Date(),
      },
    };

    const tableDefaults = defaults[tableName] || {};
    
    // Apply defaults for null/undefined values
    Object.keys(tableDefaults).forEach(key => {
      if (data[key] === null || data[key] === undefined) {
        data[key] = tableDefaults[key];
      }
    });

    // Handle foreign key fields - convert empty strings to null
    const foreignKeyFields = [
      'account_payable_id', 'account_receivable_id', 'purchaser_id', 'product_id', 
      'source_account_id', 'destination_account_id', 'inventory_history_id',
      'transaction_id', 'batch_id', 'transaction_product_junction_id',
      'location_account_receivable_id', 'company_id', 'freight_source_account_id',
      'agency_id',
    ];
    
    foreignKeyFields.forEach(field => {
      if (data[field] === '' || data[field] === undefined) {
        data[field] = null;
      }
    });

    return data;
  }
};

// Helper function to insert data with defaults
export async function insertWithDefaults(tableName: string, data: any) {
  const processedData = dbConfig.handleNullValues(tableName, { ...data });
  
  // Handle date conversion for transactions
  if (tableName === 'transactions' && processedData.date) {
    // Convert date string to proper Date object for database storage
    if (typeof processedData.date === 'string') {
      // If it's a date string (YYYY-MM-DD), convert to full datetime
      if (/^\d{4}-\d{2}-\d{2}$/.test(processedData.date)) {
        processedData.date = new Date(processedData.date + 'T00:00:00.000Z');
      } else {
        // If it's already a datetime string, parse it
        processedData.date = new Date(processedData.date);
      }
    }
  }

  // txn_uid is allocated by DB trigger — never trust client-supplied values
  if (tableName === 'transactions') {
    delete processedData.txn_uid;
  }
  
  return processedData;
}