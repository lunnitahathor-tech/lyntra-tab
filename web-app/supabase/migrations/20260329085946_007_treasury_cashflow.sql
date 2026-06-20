-- =============================================================================
-- 007_treasury_cashflow.sql
-- LYNTRA OS
-- Canónico / Idempotente / Multi-tenant / Enterprise
--
-- INTEGRA:
-- - base banking (adaptado desde 00_CASH_BANKS.sql)
-- - infraestructura banking (absorbida y deduplicada desde 04_BANKING_CORE_INFRASTRUCTURE.sql)
-- - cashflow forecast engine (adaptado desde 02_CASHFLOW_CORE.sql)
-- - patch FK rule_id multi-tenant para clasificación cashflow
--
-- NO INCLUYE TODAVÍA:
-- - lógica avanzada / triggers adicionales de 04B_BANKING_LOGIC_AND_TRIGGERS.sql
-- - alerts master externos aún no pasados
-- - clasificación adicional completa si viene en 08_cashflow_classification.sql
--   (pero deja absorbido el fix defensivo de FK si esa tabla existe)
-- =============================================================================

BEGIN;

SELECT pg_advisory_xact_lock(hashtext('lyntra:ddl:007_treasury_cashflow'));

SET LOCAL lock_timeout = '5min';
SET LOCAL statement_timeout = '15min';
SET LOCAL TIME ZONE 'UTC';

DO $$
DECLARE sp text := 'public, pg_temp';
BEGIN
  IF EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'extensions') THEN
    sp := 'public, extensions, pg_temp';
  END IF;
  PERFORM set_config('search_path', sp, true);
END $$;

-- =============================================================================
-- 0) PRECHECKS
-- =============================================================================
DO $$
BEGIN
  IF to_regclass('public.eth_companies') IS NULL THEN
    RAISE EXCEPTION 'Missing public.eth_companies. Ejecuta 001_core_identity_tenant.sql primero.';
  END IF;

  IF to_regclass('public.eth_users') IS NULL THEN
    RAISE EXCEPTION 'Missing public.eth_users. Ejecuta 001_core_identity_tenant.sql primero.';
  END IF;

  IF to_regclass('public.eth_user_companies') IS NULL THEN
    RAISE EXCEPTION 'Missing public.eth_user_companies. Ejecuta 001_core_identity_tenant.sql primero.';
  END IF;

  IF to_regprocedure('public.eth_now_utc()') IS NULL THEN
    RAISE EXCEPTION 'Missing public.eth_now_utc(). Ejecuta 001_core_identity_tenant.sql primero.';
  END IF;

  IF to_regprocedure('public.eth_set_updated_at()') IS NULL THEN
    RAISE EXCEPTION 'Missing public.eth_set_updated_at(). Ejecuta 001_core_identity_tenant.sql primero.';
  END IF;

  IF to_regprocedure('public.eth_has_company_access(uuid)') IS NULL THEN
    RAISE EXCEPTION 'Missing public.eth_has_company_access(uuid). Ejecuta 002_security_rbac_rls.sql primero.';
  END IF;

  IF to_regprocedure('public.eth_is_admin()') IS NULL THEN
    RAISE EXCEPTION 'Missing public.eth_is_admin(). Ejecuta 002_security_rbac_rls.sql primero.';
  END IF;

  IF to_regprocedure('public.eth_get_my_internal_id()') IS NULL THEN
    RAISE EXCEPTION 'Missing public.eth_get_my_internal_id(). Ejecuta 002_security_rbac_rls.sql primero.';
  END IF;
END $$;

-- =============================================================================
-- 1) EXTENSIONES / ENUMS FINANCIEROS
-- =============================================================================
DO $$
BEGIN
  BEGIN
    CREATE EXTENSION IF NOT EXISTS "pgcrypto";
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;

  BEGIN
    CREATE EXTENSION IF NOT EXISTS "pg_trgm";
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'bank_account_type'
      AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.bank_account_type AS ENUM ('CHECKING', 'SAVINGS', 'CREDIT', 'INVESTMENT', 'LOAN', 'CASH');
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'transaction_status'
      AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.transaction_status AS ENUM ('PENDING', 'COMPLETED', 'RECONCILED', 'VOID');
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'cf_flow_type'
      AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.cf_flow_type AS ENUM ('INFLOW','OUTFLOW');
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'cf_driver_type'
      AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.cf_driver_type AS ENUM ('AR','AP','TAX','PAYROLL','DEBT','MANUAL');
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'cf_rule_match_type'
      AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.cf_rule_match_type AS ENUM ('CONTAINS','ILIKE','REGEX');
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'cf_alert_type'
      AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.cf_alert_type AS ENUM ('MIN_BALANCE','FUTURE_DEFICIT','VARIANCE','CUSTOM');
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_type t
    JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'cf_alert_severity'
      AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.cf_alert_severity AS ENUM ('INFO','WARN','CRITICAL');
  END IF;
END $$;

-- =============================================================================
-- 2) HELPERS BANKING
-- =============================================================================
CREATE OR REPLACE FUNCTION public.bank_normalize_iban(p_iban text)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT NULLIF(upper(regexp_replace(coalesce(p_iban,''), '\s+', '', 'g')), '');
$$;

CREATE OR REPLACE FUNCTION public.bank_compute_tx_hash(
  p_company_id uuid,
  p_bank_account_id uuid,
  p_amount numeric,
  p_currency text,
  p_posted_at timestamptz,
  p_external_id text,
  p_description text,
  p_reference text,
  p_counterparty text
)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT md5(
    coalesce(p_company_id::text,'') || '|' ||
    coalesce(p_bank_account_id::text,'') || '|' ||
    coalesce(p_amount::text,'') || '|' ||
    coalesce(upper(p_currency),'') || '|' ||
    coalesce(date_trunc('second', p_posted_at)::text,'') || '|' ||
    coalesce(p_external_id,'') || '|' ||
    coalesce(lower(btrim(p_description)),'') || '|' ||
    coalesce(lower(btrim(p_reference)),'') || '|' ||
    coalesce(lower(btrim(p_counterparty)),'')
  );
$$;

CREATE OR REPLACE FUNCTION public.bank_can_write(p_company_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.eth_is_admin()
  OR EXISTS (
    SELECT 1
    FROM public.eth_user_companies uc
    WHERE uc.user_id = public.eth_get_my_internal_id()
      AND uc.company_id = p_company_id
      AND COALESCE(uc.is_active, true) = true
      AND COALESCE(uc.role_in_co, 'MEMBER') IN ('OWNER','ADMIN')
  );
$$;

REVOKE ALL ON FUNCTION public.bank_can_write(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.bank_can_write(uuid) TO authenticated;

-- =============================================================================
-- 3) BANK CONNECTIONS
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.bank_connections (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id    UUID NOT NULL,
  provider      TEXT,
  provider_ref  TEXT,
  status        TEXT,
  last_sync_at  TIMESTAMPTZ,
  meta          JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_by    UUID,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc()
);

ALTER TABLE public.bank_connections
  ADD COLUMN IF NOT EXISTS company_id   UUID,
  ADD COLUMN IF NOT EXISTS provider     TEXT,
  ADD COLUMN IF NOT EXISTS provider_ref TEXT,
  ADD COLUMN IF NOT EXISTS status       TEXT,
  ADD COLUMN IF NOT EXISTS last_sync_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS meta         JSONB,
  ADD COLUMN IF NOT EXISTS created_by   UUID,
  ADD COLUMN IF NOT EXISTS created_at   TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at   TIMESTAMPTZ;

ALTER TABLE public.bank_connections
  ALTER COLUMN meta       SET DEFAULT '{}'::jsonb,
  ALTER COLUMN created_at SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN updated_at SET DEFAULT public.eth_now_utc();

UPDATE public.bank_connections
SET meta       = COALESCE(meta, '{}'::jsonb),
    created_at = COALESCE(created_at, public.eth_now_utc()),
    updated_at = COALESCE(updated_at, public.eth_now_utc())
WHERE meta IS NULL OR created_at IS NULL OR updated_at IS NULL;

-- =============================================================================
-- 4) BANK ACCOUNTS
-- Integra:
-- - modelo enterprise de 00_CASH_BANKS
-- - account_type / last_sync_at de 04_BANKING_CORE_INFRASTRUCTURE
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.bank_accounts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id      UUID NOT NULL,
  code            TEXT,
  name            TEXT,
  type            TEXT,
  account_type    public.bank_account_type DEFAULT 'CHECKING',
  bank_name       TEXT NOT NULL,
  account_name    TEXT NOT NULL,
  iban            TEXT NOT NULL,
  iban_norm       TEXT,
  currency        TEXT NOT NULL DEFAULT 'EUR',
  opening_balance NUMERIC,
  current_balance NUMERIC DEFAULT 0,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  created_by      UUID,
  updated_by      UUID,
  last_sync_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc()
);

ALTER TABLE public.bank_accounts
  ADD COLUMN IF NOT EXISTS company_id      UUID,
  ADD COLUMN IF NOT EXISTS code            TEXT,
  ADD COLUMN IF NOT EXISTS name            TEXT,
  ADD COLUMN IF NOT EXISTS type            TEXT,
  ADD COLUMN IF NOT EXISTS account_type    public.bank_account_type,
  ADD COLUMN IF NOT EXISTS bank_name       TEXT,
  ADD COLUMN IF NOT EXISTS account_name    TEXT,
  ADD COLUMN IF NOT EXISTS iban            TEXT,
  ADD COLUMN IF NOT EXISTS iban_norm       TEXT,
  ADD COLUMN IF NOT EXISTS currency        TEXT,
  ADD COLUMN IF NOT EXISTS opening_balance NUMERIC,
  ADD COLUMN IF NOT EXISTS current_balance NUMERIC,
  ADD COLUMN IF NOT EXISTS is_active       BOOLEAN,
  ADD COLUMN IF NOT EXISTS created_by      UUID,
  ADD COLUMN IF NOT EXISTS updated_by      UUID,
  ADD COLUMN IF NOT EXISTS last_sync_at    TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS created_at      TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at      TIMESTAMPTZ;

ALTER TABLE public.bank_accounts
  ALTER COLUMN account_type    SET DEFAULT 'CHECKING',
  ALTER COLUMN currency        SET DEFAULT 'EUR',
  ALTER COLUMN current_balance SET DEFAULT 0,
  ALTER COLUMN is_active       SET DEFAULT true,
  ALTER COLUMN created_at      SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN updated_at      SET DEFAULT public.eth_now_utc();

UPDATE public.bank_accounts
SET account_type    = COALESCE(account_type, 'CHECKING'),
    currency        = upper(COALESCE(currency, 'EUR')),
    current_balance = COALESCE(current_balance, 0),
    is_active       = COALESCE(is_active, true),
    created_at      = COALESCE(created_at, public.eth_now_utc()),
    updated_at      = COALESCE(updated_at, public.eth_now_utc()),
    iban_norm       = COALESCE(iban_norm, public.bank_normalize_iban(iban))
WHERE account_type IS NULL
   OR currency IS NULL
   OR current_balance IS NULL
   OR is_active IS NULL
   OR created_at IS NULL
   OR updated_at IS NULL
   OR (currency IS NOT NULL AND currency <> upper(currency))
   OR (iban IS NOT NULL AND iban_norm IS NULL);

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_accounts_currency_chk') THEN
    ALTER TABLE public.bank_accounts
      ADD CONSTRAINT bank_accounts_currency_chk
      CHECK (currency IS NULL OR char_length(currency) BETWEEN 3 AND 10);
  END IF;
END $$;

-- =============================================================================
-- 5) BANK STATEMENTS
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.bank_statements (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id      UUID NOT NULL,
  bank_account_id UUID NOT NULL,
  source          TEXT,
  import_ref      TEXT,
  checksum        TEXT,
  period_start    DATE,
  period_end      DATE,
  meta            JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_by      UUID,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc()
);

ALTER TABLE public.bank_statements
  ADD COLUMN IF NOT EXISTS company_id      UUID,
  ADD COLUMN IF NOT EXISTS bank_account_id UUID,
  ADD COLUMN IF NOT EXISTS source          TEXT,
  ADD COLUMN IF NOT EXISTS import_ref      TEXT,
  ADD COLUMN IF NOT EXISTS checksum        TEXT,
  ADD COLUMN IF NOT EXISTS period_start    DATE,
  ADD COLUMN IF NOT EXISTS period_end      DATE,
  ADD COLUMN IF NOT EXISTS meta            JSONB,
  ADD COLUMN IF NOT EXISTS created_by      UUID,
  ADD COLUMN IF NOT EXISTS created_at      TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at      TIMESTAMPTZ;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'bank_statements'
      AND column_name = 'account_id'
  ) AND NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'bank_statements'
      AND column_name = 'bank_account_id'
  ) THEN
    ALTER TABLE public.bank_statements RENAME COLUMN account_id TO bank_account_id;
  END IF;
END $$;

ALTER TABLE public.bank_statements
  ALTER COLUMN meta       SET DEFAULT '{}'::jsonb,
  ALTER COLUMN created_at SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN updated_at SET DEFAULT public.eth_now_utc();

UPDATE public.bank_statements
SET meta       = COALESCE(meta, '{}'::jsonb),
    created_at = COALESCE(created_at, public.eth_now_utc()),
    updated_at = COALESCE(updated_at, public.eth_now_utc())
WHERE meta IS NULL OR created_at IS NULL OR updated_at IS NULL;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_statements_period_chk') THEN
    ALTER TABLE public.bank_statements
      ADD CONSTRAINT bank_statements_period_chk
      CHECK (period_start IS NULL OR period_end IS NULL OR period_start <= period_end);
  END IF;
END $$;

-- =============================================================================
-- 6) BANK TRANSACTIONS
-- Integra:
-- - status de 04_BANKING_CORE_INFRASTRUCTURE
-- - hash_norm / reconciliación / raw / meta del modelo enterprise
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.bank_transactions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bank_account_id UUID NOT NULL,
  company_id      UUID NOT NULL,
  statement_id    UUID,
  amount          NUMERIC(15,2) NOT NULL,
  currency        TEXT NOT NULL DEFAULT 'EUR',
  description     TEXT NOT NULL,
  counterparty    TEXT,
  reference       TEXT,
  external_id     TEXT,
  posted_at       TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc(),
  booking_date    DATE,
  value_date      DATE,
  status          public.transaction_status DEFAULT 'COMPLETED',
  category        TEXT,
  tags            TEXT[],
  is_reconciled   BOOLEAN NOT NULL DEFAULT false,
  reconciled_at   TIMESTAMPTZ,
  meta            JSONB NOT NULL DEFAULT '{}'::jsonb,
  raw             JSONB NOT NULL DEFAULT '{}'::jsonb,
  hash_norm       TEXT,
  created_by      UUID,
  updated_by      UUID,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc()
);

ALTER TABLE public.bank_transactions
  ADD COLUMN IF NOT EXISTS bank_account_id UUID,
  ADD COLUMN IF NOT EXISTS company_id      UUID,
  ADD COLUMN IF NOT EXISTS statement_id    UUID,
  ADD COLUMN IF NOT EXISTS amount          NUMERIC(15,2),
  ADD COLUMN IF NOT EXISTS currency        TEXT,
  ADD COLUMN IF NOT EXISTS description     TEXT,
  ADD COLUMN IF NOT EXISTS counterparty    TEXT,
  ADD COLUMN IF NOT EXISTS reference       TEXT,
  ADD COLUMN IF NOT EXISTS external_id     TEXT,
  ADD COLUMN IF NOT EXISTS posted_at       TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS booking_date    DATE,
  ADD COLUMN IF NOT EXISTS value_date      DATE,
  ADD COLUMN IF NOT EXISTS status          public.transaction_status,
  ADD COLUMN IF NOT EXISTS category        TEXT,
  ADD COLUMN IF NOT EXISTS tags            TEXT[],
  ADD COLUMN IF NOT EXISTS is_reconciled   BOOLEAN,
  ADD COLUMN IF NOT EXISTS reconciled_at   TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS meta            JSONB,
  ADD COLUMN IF NOT EXISTS raw             JSONB,
  ADD COLUMN IF NOT EXISTS hash_norm       TEXT,
  ADD COLUMN IF NOT EXISTS created_by      UUID,
  ADD COLUMN IF NOT EXISTS updated_by      UUID,
  ADD COLUMN IF NOT EXISTS created_at      TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at      TIMESTAMPTZ;

ALTER TABLE public.bank_transactions
  ALTER COLUMN currency      SET DEFAULT 'EUR',
  ALTER COLUMN posted_at     SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN status        SET DEFAULT 'COMPLETED',
  ALTER COLUMN is_reconciled SET DEFAULT false,
  ALTER COLUMN meta          SET DEFAULT '{}'::jsonb,
  ALTER COLUMN raw           SET DEFAULT '{}'::jsonb,
  ALTER COLUMN created_at    SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN updated_at    SET DEFAULT public.eth_now_utc();

UPDATE public.bank_transactions
SET currency      = upper(COALESCE(currency, 'EUR')),
    posted_at     = COALESCE(posted_at, created_at, public.eth_now_utc()),
    status        = COALESCE(status, 'COMPLETED'),
    is_reconciled = COALESCE(is_reconciled, false),
    meta          = COALESCE(meta, '{}'::jsonb),
    raw           = COALESCE(raw, '{}'::jsonb),
    created_at    = COALESCE(created_at, public.eth_now_utc()),
    updated_at    = COALESCE(updated_at, public.eth_now_utc())
WHERE currency IS NULL
   OR posted_at IS NULL
   OR status IS NULL
   OR is_reconciled IS NULL
   OR meta IS NULL
   OR raw IS NULL
   OR created_at IS NULL
   OR updated_at IS NULL
   OR (currency IS NOT NULL AND currency <> upper(currency));

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_tx_currency_chk') THEN
    ALTER TABLE public.bank_transactions
      ADD CONSTRAINT bank_tx_currency_chk
      CHECK (currency IS NULL OR char_length(currency) BETWEEN 3 AND 10);
  END IF;
END $$;

-- =============================================================================
-- 7) BANK RECONCILIATION LINKS
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.bank_reconciliation_links (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id          UUID NOT NULL,
  bank_transaction_id UUID NOT NULL,
  target_table        TEXT NOT NULL,
  target_id           UUID NOT NULL,
  match_type          TEXT,
  confidence          NUMERIC,
  note                TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc()
);

ALTER TABLE public.bank_reconciliation_links
  ADD COLUMN IF NOT EXISTS company_id          UUID,
  ADD COLUMN IF NOT EXISTS bank_transaction_id UUID,
  ADD COLUMN IF NOT EXISTS target_table        TEXT,
  ADD COLUMN IF NOT EXISTS target_id           UUID,
  ADD COLUMN IF NOT EXISTS match_type          TEXT,
  ADD COLUMN IF NOT EXISTS confidence          NUMERIC,
  ADD COLUMN IF NOT EXISTS note                TEXT,
  ADD COLUMN IF NOT EXISTS created_at          TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at          TIMESTAMPTZ;

ALTER TABLE public.bank_reconciliation_links
  ALTER COLUMN created_at SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN updated_at SET DEFAULT public.eth_now_utc();

UPDATE public.bank_reconciliation_links
SET created_at = COALESCE(created_at, public.eth_now_utc()),
    updated_at = COALESCE(updated_at, public.eth_now_utc())
WHERE created_at IS NULL OR updated_at IS NULL;

-- =============================================================================
-- 8) PRECHECK HUÉRFANOS / NULLS CRÍTICOS
-- =============================================================================
DO $$
DECLARE
  v_orphan_accounts_company bigint;
  v_orphan_statements_company bigint;
  v_orphan_tx_company bigint;
  v_orphan_tx_account bigint;
  v_orphan_stmt_account bigint;
  v_orphan_tx_statement bigint;
  v_orphan_reco_tx bigint;
BEGIN
  SELECT count(*) INTO v_orphan_accounts_company
  FROM public.bank_accounts ba
  LEFT JOIN public.eth_companies c ON c.id = ba.company_id
  WHERE ba.company_id IS NOT NULL AND c.id IS NULL;

  SELECT count(*) INTO v_orphan_statements_company
  FROM public.bank_statements bs
  LEFT JOIN public.eth_companies c ON c.id = bs.company_id
  WHERE bs.company_id IS NOT NULL AND c.id IS NULL;

  SELECT count(*) INTO v_orphan_tx_company
  FROM public.bank_transactions bt
  LEFT JOIN public.eth_companies c ON c.id = bt.company_id
  WHERE bt.company_id IS NOT NULL AND c.id IS NULL;

  SELECT count(*) INTO v_orphan_tx_account
  FROM public.bank_transactions bt
  LEFT JOIN public.bank_accounts ba ON ba.id = bt.bank_account_id
  WHERE bt.bank_account_id IS NOT NULL AND ba.id IS NULL;

  SELECT count(*) INTO v_orphan_stmt_account
  FROM public.bank_statements bs
  LEFT JOIN public.bank_accounts ba ON ba.id = bs.bank_account_id
  WHERE bs.bank_account_id IS NOT NULL AND ba.id IS NULL;

  SELECT count(*) INTO v_orphan_tx_statement
  FROM public.bank_transactions bt
  LEFT JOIN public.bank_statements bs ON bs.id = bt.statement_id
  WHERE bt.statement_id IS NOT NULL AND bs.id IS NULL;

  SELECT count(*) INTO v_orphan_reco_tx
  FROM public.bank_reconciliation_links rl
  LEFT JOIN public.bank_transactions bt ON bt.id = rl.bank_transaction_id
  WHERE rl.bank_transaction_id IS NOT NULL AND bt.id IS NULL;

  IF v_orphan_accounts_company > 0 THEN
    RAISE EXCEPTION 'bank_accounts: % filas con company_id huérfano.', v_orphan_accounts_company;
  END IF;
  IF v_orphan_statements_company > 0 THEN
    RAISE EXCEPTION 'bank_statements: % filas con company_id huérfano.', v_orphan_statements_company;
  END IF;
  IF v_orphan_tx_company > 0 THEN
    RAISE EXCEPTION 'bank_transactions: % filas con company_id huérfano.', v_orphan_tx_company;
  END IF;
  IF v_orphan_tx_account > 0 THEN
    RAISE EXCEPTION 'bank_transactions: % filas con bank_account_id huérfano.', v_orphan_tx_account;
  END IF;
  IF v_orphan_stmt_account > 0 THEN
    RAISE EXCEPTION 'bank_statements: % filas con bank_account_id huérfano.', v_orphan_stmt_account;
  END IF;
  IF v_orphan_tx_statement > 0 THEN
    RAISE EXCEPTION 'bank_transactions: % filas con statement_id huérfano.', v_orphan_tx_statement;
  END IF;
  IF v_orphan_reco_tx > 0 THEN
    RAISE EXCEPTION 'bank_reconciliation_links: % filas con bank_transaction_id huérfano.', v_orphan_reco_tx;
  END IF;

  IF EXISTS (SELECT 1 FROM public.bank_connections WHERE company_id IS NULL) THEN
    RAISE EXCEPTION 'bank_connections.company_id tiene NULLs; corrige antes de continuar';
  END IF;

  IF EXISTS (SELECT 1 FROM public.bank_accounts WHERE company_id IS NULL) THEN
    RAISE EXCEPTION 'bank_accounts.company_id tiene NULLs; corrige antes de continuar';
  END IF;

  IF EXISTS (SELECT 1 FROM public.bank_statements WHERE company_id IS NULL OR bank_account_id IS NULL) THEN
    RAISE EXCEPTION 'bank_statements.company_id/bank_account_id tiene NULLs; corrige antes de continuar';
  END IF;

  IF EXISTS (SELECT 1 FROM public.bank_transactions WHERE company_id IS NULL OR bank_account_id IS NULL OR posted_at IS NULL OR amount IS NULL) THEN
    RAISE EXCEPTION 'bank_transactions tiene NULLs críticos (company_id/bank_account_id/posted_at/amount); corrige antes de continuar';
  END IF;

  IF EXISTS (SELECT 1 FROM public.bank_reconciliation_links WHERE company_id IS NULL OR bank_transaction_id IS NULL OR target_table IS NULL OR target_id IS NULL) THEN
    RAISE EXCEPTION 'bank_reconciliation_links tiene NULLs críticos; corrige antes de continuar';
  END IF;
END $$;

-- =============================================================================
-- 9) NOT NULL
-- =============================================================================
ALTER TABLE public.bank_connections
  ALTER COLUMN company_id SET NOT NULL;

ALTER TABLE public.bank_accounts
  ALTER COLUMN company_id SET NOT NULL,
  ALTER COLUMN bank_name SET NOT NULL,
  ALTER COLUMN account_name SET NOT NULL,
  ALTER COLUMN iban SET NOT NULL;

ALTER TABLE public.bank_statements
  ALTER COLUMN company_id SET NOT NULL,
  ALTER COLUMN bank_account_id SET NOT NULL;

ALTER TABLE public.bank_transactions
  ALTER COLUMN company_id SET NOT NULL,
  ALTER COLUMN bank_account_id SET NOT NULL,
  ALTER COLUMN posted_at SET NOT NULL,
  ALTER COLUMN amount SET NOT NULL,
  ALTER COLUMN description SET NOT NULL;

ALTER TABLE public.bank_reconciliation_links
  ALTER COLUMN company_id SET NOT NULL,
  ALTER COLUMN bank_transaction_id SET NOT NULL,
  ALTER COLUMN target_table SET NOT NULL,
  ALTER COLUMN target_id SET NOT NULL;

-- =============================================================================
-- 10) CONSTRAINTS / FKs / UNIQUES
-- =============================================================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_connections_company_id_id_ux') THEN
    ALTER TABLE public.bank_connections
      ADD CONSTRAINT bank_connections_company_id_id_ux UNIQUE (company_id, id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_accounts_company_id_id_ux') THEN
    ALTER TABLE public.bank_accounts
      ADD CONSTRAINT bank_accounts_company_id_id_ux UNIQUE (company_id, id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_statements_company_id_id_ux') THEN
    ALTER TABLE public.bank_statements
      ADD CONSTRAINT bank_statements_company_id_id_ux UNIQUE (company_id, id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_transactions_company_id_id_ux') THEN
    ALTER TABLE public.bank_transactions
      ADD CONSTRAINT bank_transactions_company_id_id_ux UNIQUE (company_id, id);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_reco_company_id_id_ux') THEN
    ALTER TABLE public.bank_reconciliation_links
      ADD CONSTRAINT bank_reco_company_id_id_ux UNIQUE (company_id, id);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_connections_company_fk') THEN
    ALTER TABLE public.bank_connections
      ADD CONSTRAINT bank_connections_company_fk
      FOREIGN KEY (company_id) REFERENCES public.eth_companies(id)
      ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_accounts_company_fk') THEN
    ALTER TABLE public.bank_accounts
      ADD CONSTRAINT bank_accounts_company_fk
      FOREIGN KEY (company_id) REFERENCES public.eth_companies(id)
      ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_statements_company_fk') THEN
    ALTER TABLE public.bank_statements
      ADD CONSTRAINT bank_statements_company_fk
      FOREIGN KEY (company_id) REFERENCES public.eth_companies(id)
      ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_transactions_company_fk') THEN
    ALTER TABLE public.bank_transactions
      ADD CONSTRAINT bank_transactions_company_fk
      FOREIGN KEY (company_id) REFERENCES public.eth_companies(id)
      ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_reco_company_fk') THEN
    ALTER TABLE public.bank_reconciliation_links
      ADD CONSTRAINT bank_reco_company_fk
      FOREIGN KEY (company_id) REFERENCES public.eth_companies(id)
      ON DELETE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_statements_company_account_fk') THEN
    ALTER TABLE public.bank_statements
      ADD CONSTRAINT bank_statements_company_account_fk
      FOREIGN KEY (company_id, bank_account_id)
      REFERENCES public.bank_accounts(company_id, id)
      ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_transactions_company_account_fk') THEN
    ALTER TABLE public.bank_transactions
      ADD CONSTRAINT bank_transactions_company_account_fk
      FOREIGN KEY (company_id, bank_account_id)
      REFERENCES public.bank_accounts(company_id, id)
      ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_transactions_company_statement_fk') THEN
    ALTER TABLE public.bank_transactions
      ADD CONSTRAINT bank_transactions_company_statement_fk
      FOREIGN KEY (company_id, statement_id)
      REFERENCES public.bank_statements(company_id, id)
      ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_reco_company_tx_fk') THEN
    ALTER TABLE public.bank_reconciliation_links
      ADD CONSTRAINT bank_reco_company_tx_fk
      FOREIGN KEY (company_id, bank_transaction_id)
      REFERENCES public.bank_transactions(company_id, id)
      ON DELETE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_accounts_created_by_fk') THEN
    ALTER TABLE public.bank_accounts
      ADD CONSTRAINT bank_accounts_created_by_fk
      FOREIGN KEY (created_by) REFERENCES public.eth_users(id)
      ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_accounts_updated_by_fk') THEN
    ALTER TABLE public.bank_accounts
      ADD CONSTRAINT bank_accounts_updated_by_fk
      FOREIGN KEY (updated_by) REFERENCES public.eth_users(id)
      ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_connections_created_by_fk') THEN
    ALTER TABLE public.bank_connections
      ADD CONSTRAINT bank_connections_created_by_fk
      FOREIGN KEY (created_by) REFERENCES public.eth_users(id)
      ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_statements_created_by_fk') THEN
    ALTER TABLE public.bank_statements
      ADD CONSTRAINT bank_statements_created_by_fk
      FOREIGN KEY (created_by) REFERENCES public.eth_users(id)
      ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_tx_created_by_fk') THEN
    ALTER TABLE public.bank_transactions
      ADD CONSTRAINT bank_tx_created_by_fk
      FOREIGN KEY (created_by) REFERENCES public.eth_users(id)
      ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bank_tx_updated_by_fk') THEN
    ALTER TABLE public.bank_transactions
      ADD CONSTRAINT bank_tx_updated_by_fk
      FOREIGN KEY (updated_by) REFERENCES public.eth_users(id)
      ON DELETE SET NULL;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS ux_bank_connections_company_provider_ref
  ON public.bank_connections(company_id, provider, provider_ref)
  WHERE provider IS NOT NULL AND provider_ref IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS ux_bank_accounts_company_iban_norm
  ON public.bank_accounts(company_id, iban_norm)
  WHERE iban_norm IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS ux_bank_accounts_company_name
  ON public.bank_accounts(company_id, account_name);

CREATE UNIQUE INDEX IF NOT EXISTS ux_bank_transactions_company_account_external
  ON public.bank_transactions(company_id, bank_account_id, external_id)
  WHERE external_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS ux_bank_transactions_company_hash_norm
  ON public.bank_transactions(company_id, hash_norm)
  WHERE hash_norm IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS ux_bank_statements_company_account_checksum
  ON public.bank_statements(company_id, bank_account_id, checksum)
  WHERE checksum IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS ux_bank_reco_company_target
  ON public.bank_reconciliation_links(company_id, target_table, target_id, bank_transaction_id);

-- =============================================================================
-- 11) TRIGGERS DE NORMALIZACIÓN / HASH / UPDATED_AT
-- =============================================================================
CREATE OR REPLACE FUNCTION public.bank_accounts_set_norm()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.iban_norm := public.bank_normalize_iban(NEW.iban);

  IF NEW.currency IS NOT NULL THEN
    NEW.currency := upper(NEW.currency);
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_bank_accounts_norm ON public.bank_accounts;
CREATE TRIGGER trg_bank_accounts_norm
BEFORE INSERT OR UPDATE OF iban, currency
ON public.bank_accounts
FOR EACH ROW
EXECUTE FUNCTION public.bank_accounts_set_norm();

CREATE OR REPLACE FUNCTION public.bank_transactions_set_hash()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.posted_at IS NULL THEN
    NEW.posted_at := COALESCE(NEW.created_at, public.eth_now_utc());
  END IF;

  IF NEW.currency IS NOT NULL THEN
    NEW.currency := upper(NEW.currency);
  END IF;

  NEW.meta := COALESCE(NEW.meta, '{}'::jsonb);
  NEW.raw  := COALESCE(NEW.raw, '{}'::jsonb);

  NEW.hash_norm := public.bank_compute_tx_hash(
    NEW.company_id,
    NEW.bank_account_id,
    NEW.amount,
    NEW.currency,
    NEW.posted_at,
    NEW.external_id,
    NEW.description,
    NEW.reference,
    NEW.counterparty
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_bank_tx_hash ON public.bank_transactions;
CREATE TRIGGER trg_bank_tx_hash
BEFORE INSERT OR UPDATE OF amount, currency, posted_at, external_id, description, reference, counterparty, bank_account_id, company_id
ON public.bank_transactions
FOR EACH ROW
EXECUTE FUNCTION public.bank_transactions_set_hash();

UPDATE public.bank_transactions bt
SET hash_norm = public.bank_compute_tx_hash(
  bt.company_id,
  bt.bank_account_id,
  bt.amount,
  bt.currency,
  bt.posted_at,
  bt.external_id,
  bt.description,
  bt.reference,
  bt.counterparty
)
WHERE bt.hash_norm IS NULL;

DROP TRIGGER IF EXISTS trg_bank_connections_updated_at ON public.bank_connections;
CREATE TRIGGER trg_bank_connections_updated_at
BEFORE UPDATE ON public.bank_connections
FOR EACH ROW
EXECUTE FUNCTION public.eth_set_updated_at();

DROP TRIGGER IF EXISTS trg_bank_accounts_updated_at ON public.bank_accounts;
CREATE TRIGGER trg_bank_accounts_updated_at
BEFORE UPDATE ON public.bank_accounts
FOR EACH ROW
EXECUTE FUNCTION public.eth_set_updated_at();

DROP TRIGGER IF EXISTS trg_bank_statements_updated_at ON public.bank_statements;
CREATE TRIGGER trg_bank_statements_updated_at
BEFORE UPDATE ON public.bank_statements
FOR EACH ROW
EXECUTE FUNCTION public.eth_set_updated_at();

DROP TRIGGER IF EXISTS trg_bank_transactions_updated_at ON public.bank_transactions;
CREATE TRIGGER trg_bank_transactions_updated_at
BEFORE UPDATE ON public.bank_transactions
FOR EACH ROW
EXECUTE FUNCTION public.eth_set_updated_at();

DROP TRIGGER IF EXISTS trg_bank_reco_updated_at ON public.bank_reconciliation_links;
CREATE TRIGGER trg_bank_reco_updated_at
BEFORE UPDATE ON public.bank_reconciliation_links
FOR EACH ROW
EXECUTE FUNCTION public.eth_set_updated_at();

-- =============================================================================
-- 12) ÍNDICES
-- =============================================================================
CREATE INDEX IF NOT EXISTS idx_bank_connections_company
  ON public.bank_connections(company_id);

CREATE INDEX IF NOT EXISTS idx_bank_accounts_company
  ON public.bank_accounts(company_id);

CREATE INDEX IF NOT EXISTS idx_bank_statements_company
  ON public.bank_statements(company_id);

CREATE INDEX IF NOT EXISTS idx_bank_statements_company_account_period
  ON public.bank_statements(company_id, bank_account_id, period_start, period_end);

CREATE INDEX IF NOT EXISTS idx_bank_transactions_company_posted
  ON public.bank_transactions(company_id, posted_at DESC);

CREATE INDEX IF NOT EXISTS idx_bank_transactions_company_account_posted
  ON public.bank_transactions(company_id, bank_account_id, posted_at DESC);

CREATE INDEX IF NOT EXISTS idx_bank_transactions_company_amount
  ON public.bank_transactions(company_id, amount);

CREATE INDEX IF NOT EXISTS idx_bank_transactions_company_unreconciled_posted
  ON public.bank_transactions(company_id, posted_at DESC)
  WHERE is_reconciled = false;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pg_trgm') THEN
    EXECUTE 'CREATE INDEX IF NOT EXISTS gin_bank_tx_description_trgm
             ON public.bank_transactions USING gin (description gin_trgm_ops)';
    EXECUTE 'CREATE INDEX IF NOT EXISTS gin_bank_tx_counterparty_trgm
             ON public.bank_transactions USING gin (counterparty gin_trgm_ops)';
    EXECUTE 'CREATE INDEX IF NOT EXISTS gin_bank_tx_reference_trgm
             ON public.bank_transactions USING gin (reference gin_trgm_ops)';
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_bank_reco_company_tx
  ON public.bank_reconciliation_links(company_id, bank_transaction_id);

-- =============================================================================
-- 13) RLS / POLICIES BANKING
-- =============================================================================
ALTER TABLE public.bank_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_statements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bank_reconciliation_links ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  EXECUTE 'DROP POLICY IF EXISTS bank_connections_select ON public.bank_connections';
  EXECUTE 'DROP POLICY IF EXISTS bank_connections_ins ON public.bank_connections';
  EXECUTE 'DROP POLICY IF EXISTS bank_connections_upd ON public.bank_connections';
  EXECUTE 'DROP POLICY IF EXISTS bank_connections_del ON public.bank_connections';

  EXECUTE 'DROP POLICY IF EXISTS bank_accounts_select ON public.bank_accounts';
  EXECUTE 'DROP POLICY IF EXISTS bank_accounts_ins ON public.bank_accounts';
  EXECUTE 'DROP POLICY IF EXISTS bank_accounts_upd ON public.bank_accounts';
  EXECUTE 'DROP POLICY IF EXISTS bank_accounts_del ON public.bank_accounts';

  EXECUTE 'DROP POLICY IF EXISTS bank_statements_select ON public.bank_statements';
  EXECUTE 'DROP POLICY IF EXISTS bank_statements_ins ON public.bank_statements';
  EXECUTE 'DROP POLICY IF EXISTS bank_statements_upd ON public.bank_statements';
  EXECUTE 'DROP POLICY IF EXISTS bank_statements_del ON public.bank_statements';

  EXECUTE 'DROP POLICY IF EXISTS bank_tx_select ON public.bank_transactions';
  EXECUTE 'DROP POLICY IF EXISTS bank_tx_ins ON public.bank_transactions';
  EXECUTE 'DROP POLICY IF EXISTS bank_tx_upd ON public.bank_transactions';
  EXECUTE 'DROP POLICY IF EXISTS bank_tx_del ON public.bank_transactions';

  EXECUTE 'DROP POLICY IF EXISTS bank_reco_select ON public.bank_reconciliation_links';
  EXECUTE 'DROP POLICY IF EXISTS bank_reco_ins ON public.bank_reconciliation_links';
  EXECUTE 'DROP POLICY IF EXISTS bank_reco_upd ON public.bank_reconciliation_links';
  EXECUTE 'DROP POLICY IF EXISTS bank_reco_del ON public.bank_reconciliation_links';
END $$;

CREATE POLICY bank_connections_select
ON public.bank_connections
FOR SELECT
TO authenticated
USING (public.eth_has_company_access(company_id));

CREATE POLICY bank_connections_ins
ON public.bank_connections
FOR INSERT
TO authenticated
WITH CHECK (public.bank_can_write(company_id));

CREATE POLICY bank_connections_upd
ON public.bank_connections
FOR UPDATE
TO authenticated
USING (public.bank_can_write(company_id))
WITH CHECK (public.bank_can_write(company_id));

CREATE POLICY bank_connections_del
ON public.bank_connections
FOR DELETE
TO authenticated
USING (public.bank_can_write(company_id));

CREATE POLICY bank_accounts_select
ON public.bank_accounts
FOR SELECT
TO authenticated
USING (public.eth_has_company_access(company_id));

CREATE POLICY bank_accounts_ins
ON public.bank_accounts
FOR INSERT
TO authenticated
WITH CHECK (public.bank_can_write(company_id));

CREATE POLICY bank_accounts_upd
ON public.bank_accounts
FOR UPDATE
TO authenticated
USING (public.bank_can_write(company_id))
WITH CHECK (public.bank_can_write(company_id));

CREATE POLICY bank_accounts_del
ON public.bank_accounts
FOR DELETE
TO authenticated
USING (public.bank_can_write(company_id));

CREATE POLICY bank_statements_select
ON public.bank_statements
FOR SELECT
TO authenticated
USING (public.eth_has_company_access(company_id));

CREATE POLICY bank_statements_ins
ON public.bank_statements
FOR INSERT
TO authenticated
WITH CHECK (public.bank_can_write(company_id));

CREATE POLICY bank_statements_upd
ON public.bank_statements
FOR UPDATE
TO authenticated
USING (public.bank_can_write(company_id))
WITH CHECK (public.bank_can_write(company_id));

CREATE POLICY bank_statements_del
ON public.bank_statements
FOR DELETE
TO authenticated
USING (public.bank_can_write(company_id));

CREATE POLICY bank_tx_select
ON public.bank_transactions
FOR SELECT
TO authenticated
USING (public.eth_has_company_access(company_id));

CREATE POLICY bank_tx_ins
ON public.bank_transactions
FOR INSERT
TO authenticated
WITH CHECK (public.bank_can_write(company_id));

CREATE POLICY bank_tx_upd
ON public.bank_transactions
FOR UPDATE
TO authenticated
USING (public.bank_can_write(company_id))
WITH CHECK (public.bank_can_write(company_id));

CREATE POLICY bank_tx_del
ON public.bank_transactions
FOR DELETE
TO authenticated
USING (public.bank_can_write(company_id));

CREATE POLICY bank_reco_select
ON public.bank_reconciliation_links
FOR SELECT
TO authenticated
USING (public.eth_has_company_access(company_id));

CREATE POLICY bank_reco_ins
ON public.bank_reconciliation_links
FOR INSERT
TO authenticated
WITH CHECK (public.bank_can_write(company_id));

CREATE POLICY bank_reco_upd
ON public.bank_reconciliation_links
FOR UPDATE
TO authenticated
USING (public.bank_can_write(company_id))
WITH CHECK (public.bank_can_write(company_id));

CREATE POLICY bank_reco_del
ON public.bank_reconciliation_links
FOR DELETE
TO authenticated
USING (public.bank_can_write(company_id));

-- =============================================================================
-- 14) PRIVILEGIOS BANKING
-- =============================================================================
REVOKE ALL ON TABLE public.bank_connections          FROM authenticated, anon;
REVOKE ALL ON TABLE public.bank_accounts             FROM authenticated, anon;
REVOKE ALL ON TABLE public.bank_statements           FROM authenticated, anon;
REVOKE ALL ON TABLE public.bank_transactions         FROM authenticated, anon;
REVOKE ALL ON TABLE public.bank_reconciliation_links FROM authenticated, anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.bank_connections          TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.bank_accounts             TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.bank_statements           TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.bank_transactions         TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.bank_reconciliation_links TO authenticated;

-- =============================================================================
-- 15) CASHFLOW CORE
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 15.1) cf_categories
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cf_categories (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id  UUID NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
  code        TEXT NOT NULL,
  name        TEXT NOT NULL,
  type        public.cf_flow_type NOT NULL,
  parent_id   UUID NULL,
  sort_order  INTEGER NOT NULL DEFAULT 100,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  created_by  UUID,
  updated_by  UUID,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc()
);

ALTER TABLE public.cf_categories
  ADD COLUMN IF NOT EXISTS company_id UUID NULL,
  ADD COLUMN IF NOT EXISTS code TEXT,
  ADD COLUMN IF NOT EXISTS name TEXT,
  ADD COLUMN IF NOT EXISTS type public.cf_flow_type,
  ADD COLUMN IF NOT EXISTS parent_id UUID NULL,
  ADD COLUMN IF NOT EXISTS sort_order INTEGER,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN,
  ADD COLUMN IF NOT EXISTS created_by UUID,
  ADD COLUMN IF NOT EXISTS updated_by UUID,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

ALTER TABLE public.cf_categories
  ALTER COLUMN sort_order SET DEFAULT 100,
  ALTER COLUMN is_active SET DEFAULT true,
  ALTER COLUMN created_at SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN updated_at SET DEFAULT public.eth_now_utc();

UPDATE public.cf_categories
SET sort_order = COALESCE(sort_order, 100),
    is_active  = COALESCE(is_active, true),
    created_at = COALESCE(created_at, public.eth_now_utc()),
    updated_at = COALESCE(updated_at, public.eth_now_utc())
WHERE sort_order IS NULL OR is_active IS NULL OR created_at IS NULL OR updated_at IS NULL;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='cf_categories_company_fk') THEN
    ALTER TABLE public.cf_categories
      ADD CONSTRAINT cf_categories_company_fk
      FOREIGN KEY (company_id) REFERENCES public.eth_companies(id) ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='cf_categories_parent_fk') THEN
    ALTER TABLE public.cf_categories
      ADD CONSTRAINT cf_categories_parent_fk
      FOREIGN KEY (parent_id) REFERENCES public.cf_categories(id) ON DELETE SET NULL;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS ux_cf_categories_global_code
  ON public.cf_categories(code) WHERE company_id IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS ux_cf_categories_company_code
  ON public.cf_categories(company_id, code) WHERE company_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_cf_categories_company
  ON public.cf_categories(company_id);

CREATE INDEX IF NOT EXISTS idx_cf_categories_parent
  ON public.cf_categories(parent_id);

CREATE INDEX IF NOT EXISTS idx_cf_categories_company_type
  ON public.cf_categories(company_id, type);

-- -----------------------------------------------------------------------------
-- 15.2) cf_scenarios
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cf_scenarios (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id  UUID NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  is_base     BOOLEAN NOT NULL DEFAULT false,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  created_by  UUID,
  updated_by  UUID,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc()
);

ALTER TABLE public.cf_scenarios
  ADD COLUMN IF NOT EXISTS company_id UUID NULL,
  ADD COLUMN IF NOT EXISTS name TEXT,
  ADD COLUMN IF NOT EXISTS is_base BOOLEAN,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN,
  ADD COLUMN IF NOT EXISTS created_by UUID,
  ADD COLUMN IF NOT EXISTS updated_by UUID,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

ALTER TABLE public.cf_scenarios
  ALTER COLUMN is_base SET DEFAULT false,
  ALTER COLUMN is_active SET DEFAULT true,
  ALTER COLUMN created_at SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN updated_at SET DEFAULT public.eth_now_utc();

UPDATE public.cf_scenarios
SET is_base    = COALESCE(is_base, false),
    is_active  = COALESCE(is_active, true),
    created_at = COALESCE(created_at, public.eth_now_utc()),
    updated_at = COALESCE(updated_at, public.eth_now_utc())
WHERE is_base IS NULL OR is_active IS NULL OR created_at IS NULL OR updated_at IS NULL;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='cf_scenarios_company_fk') THEN
    ALTER TABLE public.cf_scenarios
      ADD CONSTRAINT cf_scenarios_company_fk
      FOREIGN KEY (company_id) REFERENCES public.eth_companies(id) ON DELETE CASCADE;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS ux_cf_scenarios_company_base
  ON public.cf_scenarios(company_id)
  WHERE company_id IS NOT NULL AND is_base = true AND is_active = true;

CREATE UNIQUE INDEX IF NOT EXISTS ux_cf_scenarios_global_base
  ON public.cf_scenarios((1))
  WHERE company_id IS NULL AND is_base = true AND is_active = true;

CREATE INDEX IF NOT EXISTS idx_cf_scenarios_company
  ON public.cf_scenarios(company_id);

-- -----------------------------------------------------------------------------
-- 15.3) cf_snapshots
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cf_snapshots (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id    UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
  scenario_id   UUID NOT NULL REFERENCES public.cf_scenarios(id) ON DELETE RESTRICT,
  snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_locked     BOOLEAN NOT NULL DEFAULT false,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  notes         TEXT,
  created_by    UUID,
  updated_by    UUID,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc()
);

ALTER TABLE public.cf_snapshots
  ADD COLUMN IF NOT EXISTS company_id UUID,
  ADD COLUMN IF NOT EXISTS scenario_id UUID,
  ADD COLUMN IF NOT EXISTS snapshot_date DATE,
  ADD COLUMN IF NOT EXISTS is_locked BOOLEAN,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN,
  ADD COLUMN IF NOT EXISTS notes TEXT,
  ADD COLUMN IF NOT EXISTS created_by UUID,
  ADD COLUMN IF NOT EXISTS updated_by UUID,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

ALTER TABLE public.cf_snapshots
  ALTER COLUMN snapshot_date SET DEFAULT CURRENT_DATE,
  ALTER COLUMN is_locked SET DEFAULT false,
  ALTER COLUMN is_active SET DEFAULT true,
  ALTER COLUMN created_at SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN updated_at SET DEFAULT public.eth_now_utc();

UPDATE public.cf_snapshots
SET snapshot_date = COALESCE(snapshot_date, CURRENT_DATE),
    is_locked     = COALESCE(is_locked, false),
    is_active     = COALESCE(is_active, true),
    created_at    = COALESCE(created_at, public.eth_now_utc()),
    updated_at    = COALESCE(updated_at, public.eth_now_utc())
WHERE snapshot_date IS NULL OR is_locked IS NULL OR is_active IS NULL OR created_at IS NULL OR updated_at IS NULL;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='cf_snapshots_company_fk') THEN
    ALTER TABLE public.cf_snapshots
      ADD CONSTRAINT cf_snapshots_company_fk
      FOREIGN KEY (company_id) REFERENCES public.eth_companies(id) ON DELETE CASCADE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='cf_snapshots_scenario_fk') THEN
    ALTER TABLE public.cf_snapshots
      ADD CONSTRAINT cf_snapshots_scenario_fk
      FOREIGN KEY (scenario_id) REFERENCES public.cf_scenarios(id) ON DELETE RESTRICT;
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS ux_cf_snapshots_one_open
  ON public.cf_snapshots(company_id, scenario_id)
  WHERE is_locked = false AND is_active = true;

CREATE INDEX IF NOT EXISTS idx_cf_snapshots_company
  ON public.cf_snapshots(company_id, snapshot_date DESC);

CREATE INDEX IF NOT EXISTS idx_cf_snapshots_scenario
  ON public.cf_snapshots(scenario_id, snapshot_date DESC);

-- -----------------------------------------------------------------------------
-- 15.4) cf_forecast_lines
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cf_forecast_lines (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id      UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
  snapshot_id     UUID NOT NULL REFERENCES public.cf_snapshots(id) ON DELETE CASCADE,
  category_id     UUID NOT NULL REFERENCES public.cf_categories(id) ON DELETE RESTRICT,
  bank_account_id UUID NULL REFERENCES public.bank_accounts(id) ON DELETE SET NULL,
  driver_type     public.cf_driver_type NOT NULL DEFAULT 'MANUAL',
  amount          NUMERIC(14,2) NOT NULL,
  currency        TEXT NOT NULL DEFAULT 'EUR',
  due_date        DATE NOT NULL,
  probability     NUMERIC(5,4) NOT NULL DEFAULT 1,
  meta            JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_by      UUID,
  updated_by      UUID,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc()
);

ALTER TABLE public.cf_forecast_lines
  ADD COLUMN IF NOT EXISTS company_id UUID,
  ADD COLUMN IF NOT EXISTS snapshot_id UUID,
  ADD COLUMN IF NOT EXISTS category_id UUID,
  ADD COLUMN IF NOT EXISTS bank_account_id UUID,
  ADD COLUMN IF NOT EXISTS driver_type public.cf_driver_type,
  ADD COLUMN IF NOT EXISTS amount NUMERIC(14,2),
  ADD COLUMN IF NOT EXISTS currency TEXT,
  ADD COLUMN IF NOT EXISTS due_date DATE,
  ADD COLUMN IF NOT EXISTS probability NUMERIC(5,4),
  ADD COLUMN IF NOT EXISTS meta JSONB,
  ADD COLUMN IF NOT EXISTS created_by UUID,
  ADD COLUMN IF NOT EXISTS updated_by UUID,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

ALTER TABLE public.cf_forecast_lines
  ALTER COLUMN driver_type SET DEFAULT 'MANUAL',
  ALTER COLUMN currency SET DEFAULT 'EUR',
  ALTER COLUMN probability SET DEFAULT 1,
  ALTER COLUMN meta SET DEFAULT '{}'::jsonb,
  ALTER COLUMN created_at SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN updated_at SET DEFAULT public.eth_now_utc();

UPDATE public.cf_forecast_lines
SET driver_type = COALESCE(driver_type, 'MANUAL'),
    currency    = COALESCE(currency, 'EUR'),
    probability = COALESCE(probability, 1),
    meta        = COALESCE(meta, '{}'::jsonb),
    created_at  = COALESCE(created_at, public.eth_now_utc()),
    updated_at  = COALESCE(updated_at, public.eth_now_utc())
WHERE driver_type IS NULL OR currency IS NULL OR probability IS NULL OR meta IS NULL OR created_at IS NULL OR updated_at IS NULL;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='cf_forecast_probability_chk') THEN
    ALTER TABLE public.cf_forecast_lines
      ADD CONSTRAINT cf_forecast_probability_chk CHECK (probability >= 0 AND probability <= 1);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='cf_forecast_currency_len_chk') THEN
    ALTER TABLE public.cf_forecast_lines
      ADD CONSTRAINT cf_forecast_currency_len_chk CHECK (char_length(currency) BETWEEN 3 AND 10);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_cf_forecast_company_date
  ON public.cf_forecast_lines(company_id, due_date);

CREATE INDEX IF NOT EXISTS idx_cf_forecast_snapshot
  ON public.cf_forecast_lines(snapshot_id);

CREATE INDEX IF NOT EXISTS idx_cf_forecast_company_account_date
  ON public.cf_forecast_lines(company_id, bank_account_id, due_date);

CREATE INDEX IF NOT EXISTS idx_cf_forecast_category_date
  ON public.cf_forecast_lines(company_id, category_id, due_date);

-- -----------------------------------------------------------------------------
-- 15.5) cf_rules
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cf_rules (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id  UUID NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
  match_type  public.cf_rule_match_type NOT NULL DEFAULT 'CONTAINS',
  pattern     TEXT NOT NULL,
  category_id UUID NOT NULL REFERENCES public.cf_categories(id) ON DELETE RESTRICT,
  priority    INTEGER NOT NULL DEFAULT 100,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  notes       TEXT,
  created_by  UUID,
  updated_by  UUID,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc()
);

ALTER TABLE public.cf_rules
  ADD COLUMN IF NOT EXISTS company_id UUID NULL,
  ADD COLUMN IF NOT EXISTS match_type public.cf_rule_match_type,
  ADD COLUMN IF NOT EXISTS pattern TEXT,
  ADD COLUMN IF NOT EXISTS category_id UUID,
  ADD COLUMN IF NOT EXISTS priority INTEGER,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN,
  ADD COLUMN IF NOT EXISTS notes TEXT,
  ADD COLUMN IF NOT EXISTS created_by UUID,
  ADD COLUMN IF NOT EXISTS updated_by UUID,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

ALTER TABLE public.cf_rules
  ALTER COLUMN match_type SET DEFAULT 'CONTAINS',
  ALTER COLUMN priority SET DEFAULT 100,
  ALTER COLUMN is_active SET DEFAULT true,
  ALTER COLUMN created_at SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN updated_at SET DEFAULT public.eth_now_utc();

UPDATE public.cf_rules
SET match_type = COALESCE(match_type, 'CONTAINS'),
    priority   = COALESCE(priority, 100),
    is_active  = COALESCE(is_active, true),
    created_at = COALESCE(created_at, public.eth_now_utc()),
    updated_at = COALESCE(updated_at, public.eth_now_utc())
WHERE match_type IS NULL OR priority IS NULL OR is_active IS NULL OR created_at IS NULL OR updated_at IS NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'cf_rules_company_id_id_ux'
      AND conrelid = 'public.cf_rules'::regclass
  ) THEN
    ALTER TABLE public.cf_rules
      ADD CONSTRAINT cf_rules_company_id_id_ux UNIQUE (company_id, id);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_cf_rules_active
  ON public.cf_rules(company_id, is_active);

CREATE INDEX IF NOT EXISTS idx_cf_rules_company_priority
  ON public.cf_rules(company_id, is_active, priority);

-- -----------------------------------------------------------------------------
-- 15.6) cf_alerts
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cf_alerts (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id       UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
  scenario_id      UUID NULL REFERENCES public.cf_scenarios(id) ON DELETE SET NULL,
  alert_type       public.cf_alert_type NOT NULL,
  threshold_amount NUMERIC(14,2),
  window_days      INTEGER NOT NULL DEFAULT 91,
  severity         public.cf_alert_severity NOT NULL DEFAULT 'WARN',
  status           TEXT NOT NULL DEFAULT 'OPEN',
  title            TEXT NOT NULL,
  message          TEXT,
  data             JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_by       UUID,
  updated_by       UUID,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc()
);

ALTER TABLE public.cf_alerts
  ADD COLUMN IF NOT EXISTS company_id UUID,
  ADD COLUMN IF NOT EXISTS scenario_id UUID NULL,
  ADD COLUMN IF NOT EXISTS alert_type public.cf_alert_type,
  ADD COLUMN IF NOT EXISTS threshold_amount NUMERIC(14,2),
  ADD COLUMN IF NOT EXISTS window_days INTEGER,
  ADD COLUMN IF NOT EXISTS severity public.cf_alert_severity,
  ADD COLUMN IF NOT EXISTS status TEXT,
  ADD COLUMN IF NOT EXISTS title TEXT,
  ADD COLUMN IF NOT EXISTS message TEXT,
  ADD COLUMN IF NOT EXISTS data JSONB,
  ADD COLUMN IF NOT EXISTS created_by UUID,
  ADD COLUMN IF NOT EXISTS updated_by UUID,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ;

ALTER TABLE public.cf_alerts
  ALTER COLUMN window_days SET DEFAULT 91,
  ALTER COLUMN severity SET DEFAULT 'WARN',
  ALTER COLUMN status SET DEFAULT 'OPEN',
  ALTER COLUMN data SET DEFAULT '{}'::jsonb,
  ALTER COLUMN created_at SET DEFAULT public.eth_now_utc(),
  ALTER COLUMN updated_at SET DEFAULT public.eth_now_utc();

UPDATE public.cf_alerts
SET window_days = COALESCE(window_days, 91),
    severity    = COALESCE(severity, 'WARN'),
    status      = COALESCE(status, 'OPEN'),
    data        = COALESCE(data, '{}'::jsonb),
    created_at  = COALESCE(created_at, public.eth_now_utc()),
    updated_at  = COALESCE(updated_at, public.eth_now_utc())
WHERE window_days IS NULL OR severity IS NULL OR status IS NULL OR data IS NULL OR created_at IS NULL OR updated_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_cf_alerts_company_status_time
  ON public.cf_alerts(company_id, status, created_at DESC);

-- -----------------------------------------------------------------------------
-- 15.7) cf_audit_logs
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.cf_audit_logs (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id    UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
  actor_user_id UUID,
  entity        TEXT NOT NULL,
  entity_id     UUID NOT NULL,
  action        TEXT NOT NULL,
  before        JSONB,
  after         JSONB,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT public.eth_now_utc()
);

CREATE INDEX IF NOT EXISTS idx_cf_audit_company_time
  ON public.cf_audit_logs(company_id, created_at DESC);

-- -----------------------------------------------------------------------------
-- 15.8) PATCH DEFENSIVO FK clasificación -> cf_rules(company_id,id)
-- Si existe la tabla legacy/add-on eth_cashflow_tx_classifications, repara su FK.
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  IF to_regclass('public.eth_cashflow_tx_classifications') IS NOT NULL THEN
    IF EXISTS (
      SELECT 1
      FROM pg_constraint
      WHERE conname = 'cf_tx_rule_company_fk'
        AND conrelid = 'public.eth_cashflow_tx_classifications'::regclass
    ) THEN
      ALTER TABLE public.eth_cashflow_tx_classifications
        DROP CONSTRAINT cf_tx_rule_company_fk;
    END IF;
  END IF;
END $$;

DO $$
BEGIN
  IF to_regclass('public.eth_cashflow_tx_classifications') IS NOT NULL
     AND to_regclass('public.cf_rules') IS NOT NULL
  THEN
    IF EXISTS (
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'eth_cashflow_tx_classifications'
        AND column_name = 'company_id'
    )
    AND EXISTS (
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'eth_cashflow_tx_classifications'
        AND column_name = 'rule_id'
    ) THEN
      IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'cf_tx_rule_company_fk'
          AND conrelid = 'public.eth_cashflow_tx_classifications'::regclass
      ) THEN
        ALTER TABLE public.eth_cashflow_tx_classifications
          ADD CONSTRAINT cf_tx_rule_company_fk
          FOREIGN KEY (company_id, rule_id)
          REFERENCES public.cf_rules(company_id, id)
          ON DELETE SET NULL;
      END IF;
    END IF;
  END IF;
END $$;

-- =============================================================================
-- 16) TRIGGERS CASHFLOW
-- =============================================================================
DROP TRIGGER IF EXISTS trg_cf_categories_updated_at ON public.cf_categories;
CREATE TRIGGER trg_cf_categories_updated_at
BEFORE UPDATE ON public.cf_categories
FOR EACH ROW EXECUTE FUNCTION public.eth_set_updated_at();

DROP TRIGGER IF EXISTS trg_cf_scenarios_updated_at ON public.cf_scenarios;
CREATE TRIGGER trg_cf_scenarios_updated_at
BEFORE UPDATE ON public.cf_scenarios
FOR EACH ROW EXECUTE FUNCTION public.eth_set_updated_at();

DROP TRIGGER IF EXISTS trg_cf_snapshots_updated_at ON public.cf_snapshots;
CREATE TRIGGER trg_cf_snapshots_updated_at
BEFORE UPDATE ON public.cf_snapshots
FOR EACH ROW EXECUTE FUNCTION public.eth_set_updated_at();

DROP TRIGGER IF EXISTS trg_cf_forecast_updated ON public.cf_forecast_lines;
CREATE TRIGGER trg_cf_forecast_updated
BEFORE UPDATE ON public.cf_forecast_lines
FOR EACH ROW EXECUTE FUNCTION public.eth_set_updated_at();

DROP TRIGGER IF EXISTS trg_cf_rules_updated_at ON public.cf_rules;
CREATE TRIGGER trg_cf_rules_updated_at
BEFORE UPDATE ON public.cf_rules
FOR EACH ROW EXECUTE FUNCTION public.eth_set_updated_at();

DROP TRIGGER IF EXISTS trg_cf_alerts_updated_at ON public.cf_alerts;
CREATE TRIGGER trg_cf_alerts_updated_at
BEFORE UPDATE ON public.cf_alerts
FOR EACH ROW EXECUTE FUNCTION public.eth_set_updated_at();

-- =============================================================================
-- 17) RLS / POLICIES CASHFLOW
-- =============================================================================
ALTER TABLE public.cf_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cf_scenarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cf_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cf_forecast_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cf_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cf_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cf_audit_logs ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.cf_can_write(p_company_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.eth_is_admin()
  OR EXISTS (
    SELECT 1
    FROM public.eth_user_companies uc
    WHERE uc.user_id = public.eth_get_my_internal_id()
      AND uc.company_id = p_company_id
      AND COALESCE(uc.is_active, true) = true
      AND COALESCE(uc.role_in_co, 'MEMBER') IN ('OWNER','ADMIN')
  );
$$;

REVOKE ALL ON FUNCTION public.cf_can_write(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.cf_can_write(uuid) TO authenticated;

DO $$
BEGIN
  EXECUTE 'DROP POLICY IF EXISTS cf_categories_select ON public.cf_categories';
  EXECUTE 'DROP POLICY IF EXISTS cf_categories_write ON public.cf_categories';
  EXECUTE 'DROP POLICY IF EXISTS cf_scenarios_select ON public.cf_scenarios';
  EXECUTE 'DROP POLICY IF EXISTS cf_scenarios_write ON public.cf_scenarios';
  EXECUTE 'DROP POLICY IF EXISTS cf_rules_select ON public.cf_rules';
  EXECUTE 'DROP POLICY IF EXISTS cf_rules_write ON public.cf_rules';
  EXECUTE 'DROP POLICY IF EXISTS cf_snapshots_select ON public.cf_snapshots';
  EXECUTE 'DROP POLICY IF EXISTS cf_snapshots_write ON public.cf_snapshots';
  EXECUTE 'DROP POLICY IF EXISTS cf_forecast_select ON public.cf_forecast_lines';
  EXECUTE 'DROP POLICY IF EXISTS cf_forecast_write ON public.cf_forecast_lines';
  EXECUTE 'DROP POLICY IF EXISTS cf_alerts_select ON public.cf_alerts';
  EXECUTE 'DROP POLICY IF EXISTS cf_alerts_write ON public.cf_alerts';
  EXECUTE 'DROP POLICY IF EXISTS cf_audit_select ON public.cf_audit_logs';
END $$;

CREATE POLICY cf_categories_select
ON public.cf_categories
FOR SELECT
TO authenticated
USING (company_id IS NULL OR public.eth_has_company_access(company_id));

CREATE POLICY cf_categories_write
ON public.cf_categories
FOR ALL
TO authenticated
USING (
  (company_id IS NULL AND public.eth_is_admin())
  OR (company_id IS NOT NULL AND public.cf_can_write(company_id))
)
WITH CHECK (
  (company_id IS NULL AND public.eth_is_admin())
  OR (company_id IS NOT NULL AND public.cf_can_write(company_id))
);

CREATE POLICY cf_scenarios_select
ON public.cf_scenarios
FOR SELECT
TO authenticated
USING (company_id IS NULL OR public.eth_has_company_access(company_id));

CREATE POLICY cf_scenarios_write
ON public.cf_scenarios
FOR ALL
TO authenticated
USING (
  (company_id IS NULL AND public.eth_is_admin())
  OR (company_id IS NOT NULL AND public.cf_can_write(company_id))
)
WITH CHECK (
  (company_id IS NULL AND public.eth_is_admin())
  OR (company_id IS NOT NULL AND public.cf_can_write(company_id))
);

CREATE POLICY cf_rules_select
ON public.cf_rules
FOR SELECT
TO authenticated
USING (company_id IS NULL OR public.eth_has_company_access(company_id));

CREATE POLICY cf_rules_write
ON public.cf_rules
FOR ALL
TO authenticated
USING (
  (company_id IS NULL AND public.eth_is_admin())
  OR (company_id IS NOT NULL AND public.cf_can_write(company_id))
)
WITH CHECK (
  (company_id IS NULL AND public.eth_is_admin())
  OR (company_id IS NOT NULL AND public.cf_can_write(company_id))
);

CREATE POLICY cf_snapshots_select
ON public.cf_snapshots
FOR SELECT
TO authenticated
USING (public.eth_has_company_access(company_id));

CREATE POLICY cf_snapshots_write
ON public.cf_snapshots
FOR ALL
TO authenticated
USING (public.cf_can_write(company_id))
WITH CHECK (public.cf_can_write(company_id));

CREATE POLICY cf_forecast_select
ON public.cf_forecast_lines
FOR SELECT
TO authenticated
USING (public.eth_has_company_access(company_id));

CREATE POLICY cf_forecast_write
ON public.cf_forecast_lines
FOR ALL
TO authenticated
USING (public.cf_can_write(company_id))
WITH CHECK (public.cf_can_write(company_id));

CREATE POLICY cf_alerts_select
ON public.cf_alerts
FOR SELECT
TO authenticated
USING (public.eth_has_company_access(company_id));

CREATE POLICY cf_alerts_write
ON public.cf_alerts
FOR ALL
TO authenticated
USING (public.cf_can_write(company_id))
WITH CHECK (public.cf_can_write(company_id));

CREATE POLICY cf_audit_select
ON public.cf_audit_logs
FOR SELECT
TO authenticated
USING (public.eth_is_admin() OR public.cf_can_write(company_id));

-- =============================================================================
-- 18) PRIVILEGIOS CASHFLOW
-- =============================================================================
REVOKE ALL ON TABLE public.cf_categories     FROM authenticated, anon;
REVOKE ALL ON TABLE public.cf_scenarios      FROM authenticated, anon;
REVOKE ALL ON TABLE public.cf_snapshots      FROM authenticated, anon;
REVOKE ALL ON TABLE public.cf_forecast_lines FROM authenticated, anon;
REVOKE ALL ON TABLE public.cf_rules          FROM authenticated, anon;
REVOKE ALL ON TABLE public.cf_alerts         FROM authenticated, anon;
REVOKE ALL ON TABLE public.cf_audit_logs     FROM authenticated, anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.cf_categories     TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.cf_scenarios      TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.cf_snapshots      TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.cf_forecast_lines TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.cf_rules          TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.cf_alerts         TO authenticated;
GRANT SELECT ON TABLE public.cf_audit_logs TO authenticated;

-- =============================================================================
-- 19) VISTAS CASHFLOW
-- =============================================================================
CREATE OR REPLACE VIEW public.cf_weekly_forecast AS
SELECT
  company_id,
  date_trunc('week', due_date)::date AS week_start,
  SUM(amount) AS total_amount,
  SUM(amount * probability) AS expected_amount
FROM public.cf_forecast_lines
GROUP BY company_id, week_start;

CREATE OR REPLACE VIEW public.cf_13_week_forecast AS
SELECT *
FROM public.cf_weekly_forecast
WHERE week_start >= date_trunc('week', CURRENT_DATE)::date
  AND week_start < (date_trunc('week', CURRENT_DATE)::date + INTERVAL '13 weeks')::date;

-- =============================================================================
-- 20) SEEDS MÍNIMAS GLOBALES DE CASHFLOW
-- =============================================================================
INSERT INTO public.cf_scenarios (company_id, name, is_base, is_active)
SELECT NULL, 'Base', true, true
WHERE NOT EXISTS (
  SELECT 1
  FROM public.cf_scenarios
  WHERE company_id IS NULL
    AND is_base = true
    AND is_active = true
);

INSERT INTO public.cf_categories (company_id, code, name, type, sort_order, is_active)
SELECT NULL, v.code, v.name, v.type::public.cf_flow_type, v.sort_order, true
FROM (VALUES
  ('INFLOW_SALES','Ventas / Cobros','INFLOW',10),
  ('OUTFLOW_AP','Proveedores (AP)','OUTFLOW',20),
  ('OUTFLOW_PAYROLL','Nóminas','OUTFLOW',30),
  ('OUTFLOW_TAX','Impuestos','OUTFLOW',40),
  ('OUTFLOW_DEBT','Deuda','OUTFLOW',50),
  ('OUTFLOW_UTILITIES','Suministros','OUTFLOW',60),
  ('OUTFLOW_OTHER','Otros','OUTFLOW',999)
) AS v(code,name,type,sort_order)
WHERE NOT EXISTS (
  SELECT 1
  FROM public.cf_categories c
  WHERE c.company_id IS NULL
    AND c.code = v.code
);

-- =============================================================================
-- 21) RELOAD SCHEMA
-- =============================================================================
NOTIFY pgrst, 'reload schema';

COMMIT;