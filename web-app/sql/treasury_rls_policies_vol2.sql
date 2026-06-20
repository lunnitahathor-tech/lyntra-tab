-- =============================================================================
-- LYNTRA OS — EXTENDED TREASURY RLS POLICIES (VOL. 2 — FINAL)
-- =============================================================================

BEGIN;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 1. ADICIONALES: BALANCES, LIQUIDITY (COMPANY SCOPED)
-- ═══════════════════════════════════════════════════════════════════════════════

DO $$ 
DECLARE
    tbl TEXT;
BEGIN
    -- Tablas con columna company_id directa
    FOREACH tbl IN ARRAY ARRAY['cash_balances', 'eth_liquidity_policies', 'bank_accounts', 'bank_movements'] LOOP
        IF EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = tbl) THEN
            EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
            EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY;', tbl);
            
            -- SELECT
            EXECUTE format('DROP POLICY IF EXISTS "select_%I" ON public.%I;', tbl, tbl);
            EXECUTE format('CREATE POLICY "select_%I" ON public.%I FOR SELECT USING (public.eth_user_has_company_access(company_id));', tbl, tbl);
            
            -- WRITE
            EXECUTE format('DROP POLICY IF EXISTS "write_%I" ON public.%I;', tbl, tbl);
            EXECUTE format('CREATE POLICY "write_%I" ON public.%I FOR ALL USING (public.eth_user_has_company_write_access(company_id));', tbl, tbl);
        END IF;
    END LOOP;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 2. CASOS ESPECIALES: ALERTS (VIA ACCOUNT)
-- ═══════════════════════════════════════════════════════════════════════════════

DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'treasury_alerts') THEN
        ALTER TABLE public.treasury_alerts ENABLE ROW LEVEL SECURITY;
        ALTER TABLE public.treasury_alerts FORCE ROW LEVEL SECURITY;
        
        DROP POLICY IF EXISTS "select_treasury_alerts" ON public.treasury_alerts;
        -- Filter via bank_account_id -> company_id
        CREATE POLICY "select_treasury_alerts" ON public.treasury_alerts FOR SELECT USING (
            EXISTS (
                SELECT 1 FROM public.eth_bank_accounts acc 
                WHERE acc.id = treasury_alerts.bank_account_id 
                  AND public.eth_user_has_company_access(acc.company_id)
            )
        );
    END IF;
END $$;

-- ═══════════════════════════════════════════════════════════════════════════════
-- 3. DERIVADOS: EVENT LOGS (HEREDADO VIA PARENT)
-- ═══════════════════════════════════════════════════════════════════════════════

DO $$ 
BEGIN
    -- Intercompany Events -> heredado de Operation
    IF EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'eth_intercompany_events') THEN
        ALTER TABLE public.eth_intercompany_events ENABLE ROW LEVEL SECURITY;
        DROP POLICY IF EXISTS "select_ic_events" ON public.eth_intercompany_events;
        CREATE POLICY "select_ic_events" ON public.eth_intercompany_events FOR SELECT USING (
            EXISTS (
                SELECT 1 FROM public.eth_intercompany_operations op 
                WHERE op.id = eth_intercompany_events.operation_id 
                  AND (public.eth_user_has_company_access(op.source_company_id) 
                       OR public.eth_user_has_company_access(op.target_company_id)
                       OR public.eth_user_has_group_access(op.group_id))
            )
        );
    END IF;

    -- Treasury Approval Events -> heredado de Request
    IF EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'eth_treasury_approval_events') THEN
        ALTER TABLE public.eth_treasury_approval_events ENABLE ROW LEVEL SECURITY;
        DROP POLICY IF EXISTS "select_approval_events" ON public.eth_treasury_approval_events;
        CREATE POLICY "select_approval_events" ON public.eth_treasury_approval_events FOR SELECT USING (
            EXISTS (
                SELECT 1 FROM public.eth_treasury_approval_requests req 
                WHERE req.id = eth_treasury_approval_events.approval_request_id 
                  AND (public.eth_user_has_company_access(req.company_id) OR public.eth_user_has_group_access(req.group_id))
            )
        );
    END IF;

    -- Reconciliation Events -> heredado de Reconciliation
    IF EXISTS (SELECT 1 FROM pg_tables WHERE tablename = 'eth_reconciliation_events') THEN
        ALTER TABLE public.eth_reconciliation_events ENABLE ROW LEVEL SECURITY;
        DROP POLICY IF EXISTS "select_rec_events" ON public.eth_reconciliation_events;
        CREATE POLICY "select_rec_events" ON public.eth_reconciliation_events FOR SELECT USING (
            EXISTS (
                SELECT 1 FROM public.eth_reconciliations rec 
                WHERE rec.id = eth_reconciliation_events.reconciliation_id 
                  AND public.eth_user_has_company_access(rec.company_id)
            )
        );
    END IF;
END $$;

COMMIT;
