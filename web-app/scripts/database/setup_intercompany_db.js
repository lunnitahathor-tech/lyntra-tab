const { Client } = require('pg');

async function main() {
    console.log("Starting pg client for Intercompany DDL...");
    const client = new Client({
        connectionString: "postgresql://postgres.frzccpazdqxkiwzdbsnn:Pescadogatuno@aws-1-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require"
    });

    try {
        await client.connect();

        // 1. Table eth_intercompany_operations
        await client.query(`
            CREATE TABLE IF NOT EXISTS public.eth_intercompany_operations (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                group_id UUID REFERENCES public.eth_groups(id),
                source_company_id UUID NOT NULL REFERENCES public.eth_companies(id),
                target_company_id UUID NOT NULL REFERENCES public.eth_companies(id),
                operation_type TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'DRAFT',
                currency VARCHAR(3) NOT NULL,
                amount NUMERIC NOT NULL CHECK (amount > 0),
                proposed_at TIMESTAMPTZ,
                proposed_by UUID,
                approved_at TIMESTAMPTZ,
                approved_by UUID,
                executed_at TIMESTAMPTZ,
                executed_by UUID,
                settled_at TIMESTAMPTZ,
                reference_code TEXT,
                reason TEXT,
                notes TEXT,
                priority TEXT DEFAULT 'NORMAL',
                batch_id TEXT,
                metadata JSONB,
                created_at TIMESTAMPTZ DEFAULT NOW(),
                updated_at TIMESTAMPTZ DEFAULT NOW(),
                
                CONSTRAINT chk_different_companies CHECK (source_company_id != target_company_id)
            );
        `);

        // 2. Table eth_intercompany_events (Audit)
        await client.query(`
            CREATE TABLE IF NOT EXISTS public.eth_intercompany_events (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                operation_id UUID NOT NULL REFERENCES public.eth_intercompany_operations(id) ON DELETE CASCADE,
                event_type TEXT NOT NULL,
                from_status TEXT,
                to_status TEXT,
                performed_by UUID,
                performed_at TIMESTAMPTZ DEFAULT NOW(),
                payload JSONB,
                batch_id TEXT
            );
            
            CREATE INDEX IF NOT EXISTS idx_eth_ic_events_op_id ON public.eth_intercompany_events(operation_id);
        `);

        // 3. RLS Policies
        await client.query(`ALTER TABLE public.eth_intercompany_operations ENABLE ROW LEVEL SECURITY;`);
        await client.query(`ALTER TABLE public.eth_intercompany_events ENABLE ROW LEVEL SECURITY;`);

        // To see an operation, a user must have access to EITHER the source OR the target company
        await client.query(`DROP POLICY IF EXISTS "Intercompany Select" ON public.eth_intercompany_operations`);
        await client.query(`
            CREATE POLICY "Intercompany Select" ON public.eth_intercompany_operations
            FOR SELECT USING (
                public.user_has_company_access(source_company_id) OR 
                public.user_has_company_access(target_company_id)
            );
        `);

        // To create an operation, must have write access to Source NO! Just one of them is enough to propose.
        await client.query(`DROP POLICY IF EXISTS "Intercompany Insert" ON public.eth_intercompany_operations`);
        await client.query(`
            CREATE POLICY "Intercompany Insert" ON public.eth_intercompany_operations
            FOR INSERT WITH CHECK (
                public.user_has_company_write_access(source_company_id) OR
                public.user_has_company_write_access(target_company_id)
            );
        `);

        await client.query(`DROP POLICY IF EXISTS "Intercompany Update" ON public.eth_intercompany_operations`);
        await client.query(`
            CREATE POLICY "Intercompany Update" ON public.eth_intercompany_operations
            FOR UPDATE USING (
                public.user_has_company_write_access(source_company_id) OR
                public.user_has_company_write_access(target_company_id)
            ) WITH CHECK (
                public.user_has_company_write_access(source_company_id) OR
                public.user_has_company_write_access(target_company_id)
            );
        `);

        // Events RLS (read if you can read operation, insert if you can update operation)
        await client.query(`DROP POLICY IF EXISTS "IC Events Select" ON public.eth_intercompany_events`);
        await client.query(`
            CREATE POLICY "IC Events Select" ON public.eth_intercompany_events
            FOR SELECT USING (
                EXISTS (
                    SELECT 1 FROM public.eth_intercompany_operations o 
                    WHERE o.id = operation_id AND (
                        public.user_has_company_access(o.source_company_id) OR 
                        public.user_has_company_access(o.target_company_id)
                    )
                )
            );
        `);

        console.log("4. View for net exposures...");
        // This view aggregates the net exposure for loans/coverages that have been executed but not settled.
        await client.query(`
            CREATE OR REPLACE VIEW public.vw_intercompany_exposures AS
            SELECT 
                group_id,
                source_company_id AS creditor_company_id,
                target_company_id AS debtor_company_id,
                currency,
                SUM(amount) AS total_exposure_amount
            FROM public.eth_intercompany_operations
            WHERE status = 'EXECUTED'
              AND operation_type IN ('INTERNAL_LOAN', 'DEFICIT_COVERAGE', 'CASH_SWEEP')
            GROUP BY group_id, source_company_id, target_company_id, currency;
        `);

        console.log("✅ Intercompany Model DDL created and hardened.");

    } catch (e) {
        console.error("ERROR aplicando DDL:", e);
    } finally {
        await client.end();
    }
}

main();
