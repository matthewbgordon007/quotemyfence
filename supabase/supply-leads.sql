-- Supply leads: a contractor picks a catalog product, feet, and gates on the public link.
-- Run in the Supabase SQL editor. Idempotent.

CREATE TABLE IF NOT EXISTS supply_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_contractor_id UUID NOT NULL REFERENCES contractors(id) ON DELETE CASCADE,
  contact_name TEXT NOT NULL,
  company_name TEXT,
  email TEXT NOT NULL,
  phone TEXT,
  job_address TEXT,
  fence_type_name TEXT NOT NULL,
  fence_style_name TEXT NOT NULL,
  colour_name TEXT NOT NULL,
  colour_option_id UUID,
  linear_ft NUMERIC(10,2) NOT NULL,
  single_gate_qty INT NOT NULL DEFAULT 0,
  double_gate_qty INT NOT NULL DEFAULT 0,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'quoted', 'closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  seen_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_supply_leads_supplier_created
  ON supply_leads (supplier_contractor_id, created_at DESC);

ALTER TABLE supply_leads ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Suppliers read own supply leads" ON supply_leads;
CREATE POLICY "Suppliers read own supply leads"
  ON supply_leads FOR SELECT
  USING (
    supplier_contractor_id IN (
      SELECT contractor_id FROM users WHERE auth_id = auth.uid() AND is_active = true
    )
  );

DROP POLICY IF EXISTS "Suppliers update own supply leads" ON supply_leads;
CREATE POLICY "Suppliers update own supply leads"
  ON supply_leads FOR UPDATE
  USING (
    supplier_contractor_id IN (
      SELECT contractor_id FROM users WHERE auth_id = auth.uid() AND is_active = true
    )
  )
  WITH CHECK (
    supplier_contractor_id IN (
      SELECT contractor_id FROM users WHERE auth_id = auth.uid() AND is_active = true
    )
  );
