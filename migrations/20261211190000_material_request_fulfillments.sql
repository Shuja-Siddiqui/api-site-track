-- Bridge: Site Tracking material request ↔ Procure Direct Delivery (dispatch_purchase).
-- One MR can have many fulfillments (partials later); one delivery links to one MR.

CREATE TABLE IF NOT EXISTS material_request_fulfillments (
  id SERIAL PRIMARY KEY,
  material_request_id INTEGER NOT NULL
    REFERENCES material_requests(id) ON DELETE CASCADE,
  transaction_id VARCHAR NOT NULL
    REFERENCES transactions(id) ON DELETE RESTRICT,
  sale_transaction_id VARCHAR
    REFERENCES transactions(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'posted',
  note TEXT,
  created_by VARCHAR REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS material_request_fulfillments_txn_uidx
  ON material_request_fulfillments (transaction_id);

CREATE INDEX IF NOT EXISTS material_request_fulfillments_mr_idx
  ON material_request_fulfillments (material_request_id);

CREATE INDEX IF NOT EXISTS material_request_fulfillments_sale_txn_idx
  ON material_request_fulfillments (sale_transaction_id);
