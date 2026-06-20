const { Client } = require('pg');

async function main() {
    console.log("Starting pg client...");
    const client = new Client({
        connectionString: "postgresql://postgres.frzccpazdqxkiwzdbsnn:Pescadogatuno@aws-1-eu-west-1.pooler.supabase.com:6543/postgres?sslmode=require&pgbouncer=true"
    });

    await client.connect();

    try {
        await client.query(`
            ALTER TABLE public.eth_reconciliations 
            ADD COLUMN IF NOT EXISTS matched_by UUID,
            ADD COLUMN IF NOT EXISTS matched_at TIMESTAMPTZ,
            ADD COLUMN IF NOT EXISTS reverted_by UUID,
            ADD COLUMN IF NOT EXISTS reverted_at TIMESTAMPTZ,
            ADD COLUMN IF NOT EXISTS revert_reason TEXT,
            ADD COLUMN IF NOT EXISTS reviewed_by UUID,
            ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ,
            ADD COLUMN IF NOT EXISTS decision_source TEXT,
            ADD COLUMN IF NOT EXISTS batch_id TEXT;
        `);
        console.log("✅ Columnas 1");

        await client.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS idx_eth_reconciliations_active_movement 
            ON public.eth_reconciliations (movement_id) 
            WHERE (status IN ('MATCHED_AUTO', 'MATCHED_MANUAL'));
        `);
        console.log("✅ Index 2");

        await client.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS idx_eth_reconciliations_active_target 
            ON public.eth_reconciliations (target_id) 
            WHERE (status IN ('MATCHED_AUTO', 'MATCHED_MANUAL'));
        `);
        console.log("✅ Index 3");

        await client.query(`
            CREATE TABLE IF NOT EXISTS public.eth_reconciliation_events (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                reconciliation_id UUID NOT NULL REFERENCES public.eth_reconciliations(id) ON DELETE CASCADE,
                event_type TEXT NOT NULL,
                from_status TEXT,
                to_status TEXT,
                performed_by UUID,
                performed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
                payload JSONB
            );
        `);
        console.log("✅ Tabla Eventos");

        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_eth_reconciliation_events_reco_id 
            ON public.eth_reconciliation_events (reconciliation_id);
        `);
        console.log("✅ Index Eventos");

        console.log("🎉 SUCCESS!");
    } catch (e) {
        console.error("ERROR:", e);
    } finally {
        await client.end();
    }
}
main();
