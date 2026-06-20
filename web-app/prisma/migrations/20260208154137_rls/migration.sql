-- Core RLS for TreasuryOS (PostgreSQL vanilla-friendly)

-- ===== companies =====
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS company_select ON companies;
DROP POLICY IF EXISTS company_insert ON companies;
DROP POLICY IF EXISTS company_update ON companies;
DROP POLICY IF EXISTS company_delete ON companies;

CREATE POLICY company_select ON companies
FOR SELECT
USING (id = current_setting('app.company_id', true)::uuid);

CREATE POLICY company_insert ON companies
FOR INSERT
WITH CHECK (id = current_setting('app.company_id', true)::uuid);

CREATE POLICY company_update ON companies
FOR UPDATE
USING (id = current_setting('app.company_id', true)::uuid)
WITH CHECK (id = current_setting('app.company_id', true)::uuid);

CREATE POLICY company_delete ON companies
FOR DELETE
USING (id = current_setting('app.company_id', true)::uuid);


-- ===== memberships =====
ALTER TABLE memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS membership_select ON memberships;
DROP POLICY IF EXISTS membership_insert ON memberships;
DROP POLICY IF EXISTS membership_update ON memberships;
DROP POLICY IF EXISTS membership_delete ON memberships;

CREATE POLICY membership_select ON memberships
FOR SELECT
USING (company_id = current_setting('app.company_id', true)::uuid);

CREATE POLICY membership_insert ON memberships
FOR INSERT
WITH CHECK (company_id = current_setting('app.company_id', true)::uuid);

CREATE POLICY membership_update ON memberships
FOR UPDATE
USING (company_id = current_setting('app.company_id', true)::uuid)
WITH CHECK (company_id = current_setting('app.company_id', true)::uuid);

CREATE POLICY membership_delete ON memberships
FOR DELETE
USING (company_id = current_setting('app.company_id', true)::uuid);


-- ===== audit_logs (append-only) =====
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs FORCE ROW LEVEL SECURITY;

-- Revoke dangerous ops from PUBLIC (role always exists)
REVOKE UPDATE, DELETE, TRUNCATE ON audit_logs FROM PUBLIC;

-- Revoke from authenticated_role only if it exists (Supabase-style)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated_role') THEN
    EXECUTE 'REVOKE UPDATE, DELETE, TRUNCATE ON audit_logs FROM authenticated_role';
  END IF;
END $$;

DROP POLICY IF EXISTS audit_select ON audit_logs;
DROP POLICY IF EXISTS audit_insert ON audit_logs;

CREATE POLICY audit_select ON audit_logs
FOR SELECT
USING (company_id = current_setting('app.company_id', true)::uuid);

CREATE POLICY audit_insert ON audit_logs
FOR INSERT
WITH CHECK (company_id = current_setting('app.company_id', true)::uuid);

-- Hard immutability: forbid UPDATE/DELETE even if someone gets perms
CREATE OR REPLACE FUNCTION prevent_audit_modification()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'Audit logs are immutable';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS no_audit_update ON audit_logs;

CREATE TRIGGER no_audit_update
BEFORE UPDATE OR DELETE ON audit_logs
FOR EACH ROW EXECUTE FUNCTION prevent_audit_modification();

