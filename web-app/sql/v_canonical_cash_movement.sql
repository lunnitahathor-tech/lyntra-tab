-- =========================================================
-- LYNTRA OS — CANONICAL DATA LAYER
-- VISTA: v_canonical_cash_movement
-- PROPÓSITO: Unificar bank_transactions (rico) con producto bancario moderno
-- =========================================================

CREATE OR REPLACE VIEW public.v_canonical_cash_movement AS
WITH product_match AS (
    SELECT
        bt.id AS transaction_id,
        ebp.id AS product_id,
        ebp.company_id,
        ebp.currency AS product_currency,
        ebp.product_type
    FROM public.bank_transactions bt
    LEFT JOIN public.eth_bank_products ebp
        ON bt.bank_account_id::text = ebp.id::text
),
eth_match AS (
    SELECT
        bt.id AS transaction_id,
        ebt.id AS eth_transaction_id
    FROM public.bank_transactions bt
    LEFT JOIN public.eth_bank_transactions ebt
        ON bt.id = ebt.id
)
SELECT
    -- 1. Identificadores
    bt.id AS transaction_id,
    em.eth_transaction_id,
    pm.product_id,
    COALESCE(pm.company_id, bt.company_id) AS company_id,

    -- 2. Dimensiones temporales
    COALESCE(bt.value_date, bt.booking_date) AS date_liquidity,
    bt.booking_date AS date_accounting,
    bt.posted_at AS date_operational,

    -- 3. Dimensiones financieras
    bt.amount,
    COALESCE(pm.product_currency, bt.currency) AS currency,
    bt.description,
    bt.counterparty,
    bt.reference,
    bt.category,
    bt.tags,

    -- 4. Estados y auditoría
    bt.is_reconciled,
    bt.reconciled_at,
    pm.product_type,
    bt.statement_id,

    -- 5. Metadatos
    bt.meta,
    bt.raw,
    bt.created_at,
    bt.updated_at,
    bt.created_by,
    bt.updated_by

FROM public.bank_transactions bt
LEFT JOIN product_match pm
    ON bt.id = pm.transaction_id
LEFT JOIN eth_match em
    ON bt.id = em.transaction_id;

COMMENT ON VIEW public.v_canonical_cash_movement IS
'Vista canónica base para tesorería y analytics. Usa bank_transactions como motor operativo rico y expone dimensiones compatibles con el modelo moderno por producto.';