const { Client } = require('pg');

async function main() {
    console.log("Starting pg client for Governance DDL...");
    const client = new Client({
        connectionString: "postgresql://postgres.frzccpazdqxkiwzdbsnn:Pescadogatuno@aws-1-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require"
    });

    try {
        await client.connect();

        // 1. eth_treasury_approval_policies
        await client.query(`
            CREATE TABLE IF NOT EXISTS public.eth_treasury_approval_policies (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                group_id UUID REFERENCES public.eth_groups(id),
                company_id UUID REFERENCES public.eth_companies(id),
                name VARCHAR(255) NOT NULL,
                entity_type VARCHAR(50) NOT NULL,
                is_active BOOLEAN DEFAULT true,
                created_at TIMESTAMPTZ DEFAULT NOW(),
                updated_at TIMESTAMPTZ DEFAULT NOW()
            );
        `);

        // 2. eth_treasury_approval_rules
        await client.query(`
            CREATE TABLE IF NOT EXISTS public.eth_treasury_approval_rules (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                policy_id UUID NOT NULL REFERENCES public.eth_treasury_approval_policies(id) ON DELETE CASCADE,
                min_amount NUMERIC,
                max_amount NUMERIC,
                required_role VARCHAR(100),
                required_security_level INTEGER DEFAULT 50,
                required_approvals INTEGER DEFAULT 1,
                priority INTEGER DEFAULT 0,
                created_at TIMESTAMPTZ DEFAULT NOW()
            );
        `);

        // 3. eth_treasury_approval_requests
        await client.query(`
            CREATE TABLE IF NOT EXISTS public.eth_treasury_approval_requests (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                group_id UUID NOT NULL REFERENCES public.eth_groups(id),
                company_id UUID NOT NULL REFERENCES public.eth_companies(id),
                entity_type VARCHAR(50) NOT NULL,
                entity_id UUID NOT NULL,
                request_type VARCHAR(50) NOT NULL,
                status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
                requested_by UUID NOT NULL,
                requested_at TIMESTAMPTZ DEFAULT NOW(),
                priority VARCHAR(20) DEFAULT 'NORMAL',
                risk_level VARCHAR(20) DEFAULT 'LOW',
                amount NUMERIC NOT NULL DEFAULT 0,
                currency VARCHAR(3) NOT NULL,
                policy_id UUID REFERENCES public.eth_treasury_approval_policies(id),
                reason TEXT,
                notes TEXT,
                metadata JSONB DEFAULT '{}'::jsonb,
                created_at TIMESTAMPTZ DEFAULT NOW(),
                updated_at TIMESTAMPTZ DEFAULT NOW()
            );
        `);

        // 4. eth_treasury_approval_steps
        await client.query(`
            CREATE TABLE IF NOT EXISTS public.eth_treasury_approval_steps (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                approval_request_id UUID NOT NULL REFERENCES public.eth_treasury_approval_requests(id) ON DELETE CASCADE,
                step_order INTEGER NOT NULL DEFAULT 1,
                required_role VARCHAR(100),
                required_security_level INTEGER DEFAULT 50,
                assigned_user_id UUID,
                status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
                acted_by UUID,
                acted_at TIMESTAMPTZ,
                decision VARCHAR(50),
                comment TEXT,
                created_at TIMESTAMPTZ DEFAULT NOW()
            );
        `);

        // 5. eth_treasury_approval_events
        await client.query(`
            CREATE TABLE IF NOT EXISTS public.eth_treasury_approval_events (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                approval_request_id UUID NOT NULL REFERENCES public.eth_treasury_approval_requests(id) ON DELETE CASCADE,
                event_type VARCHAR(50) NOT NULL,
                from_status VARCHAR(50),
                to_status VARCHAR(50),
                performed_by UUID NOT NULL,
                performed_at TIMESTAMPTZ DEFAULT NOW(),
                payload JSONB DEFAULT '{}'::jsonb
            );
        `);

        // 6. RLS Policies (Basic hardening)
        await client.query(`ALTER TABLE public.eth_treasury_approval_requests ENABLE ROW LEVEL SECURITY;`);
        await client.query(`ALTER TABLE public.eth_treasury_approval_steps ENABLE ROW LEVEL SECURITY;`);

        await client.query(`DROP POLICY IF EXISTS "Approval Requests Select" ON public.eth_treasury_approval_requests`);
        await client.query(`
            CREATE POLICY "Approval Requests Select" ON public.eth_treasury_approval_requests
            FOR SELECT USING (public.user_has_company_access(company_id));
        `);

        await client.query(`DROP POLICY IF EXISTS "Approval Requests Insert" ON public.eth_treasury_approval_requests`);
        await client.query(`
            CREATE POLICY "Approval Requests Insert" ON public.eth_treasury_approval_requests
            FOR INSERT WITH CHECK (public.user_has_company_write_access(company_id));
        `);

        await client.query(`DROP POLICY IF EXISTS "Approval Requests Update" ON public.eth_treasury_approval_requests`);
        await client.query(`
            CREATE POLICY "Approval Requests Update" ON public.eth_treasury_approval_requests
            FOR UPDATE USING (public.user_has_company_write_access(company_id));
        `);

        // Similar basic rules for steps...
        await client.query(`DROP POLICY IF EXISTS "Approval Steps Select" ON public.eth_treasury_approval_steps`);
        await client.query(`
            CREATE POLICY "Approval Steps Select" ON public.eth_treasury_approval_steps
            FOR SELECT USING (
                EXISTS (
                    SELECT 1 FROM public.eth_treasury_approval_requests req 
                    WHERE req.id = eth_treasury_approval_steps.approval_request_id AND public.user_has_company_access(req.company_id)
                )
            );
        `);

        await client.query(`DROP POLICY IF EXISTS "Approval Steps Update" ON public.eth_treasury_approval_steps`);
        await client.query(`
            CREATE POLICY "Approval Steps Update" ON public.eth_treasury_approval_steps
            FOR UPDATE USING (
                EXISTS (
                    SELECT 1 FROM public.eth_treasury_approval_requests req 
                    WHERE req.id = eth_treasury_approval_steps.approval_request_id AND public.user_has_company_write_access(req.company_id)
                )
            );
        `);

        // Create indexes
        await client.query(`CREATE INDEX IF NOT EXISTS idx_approval_req_entity ON public.eth_treasury_approval_requests(entity_type, entity_id);`);

        console.log("✅ Governance & Approvals DDL and RLS Hardening Applied.");

    } catch (e) {
        console.error("ERROR aplicando DDL Governance:", e);
    } finally {
        await client.end();
    }
}

main();
