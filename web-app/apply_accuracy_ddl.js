const { Client } = require('pg');

async function main() {
    console.log("Starting pg client for Snapshot & Accuracy DDL...");
    const client = new Client({
        connectionString: "postgresql://postgres.frzccpazdqxkiwzdbsnn:Pescadogatuno@aws-1-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require"
    });

    try {
        await client.connect();

        console.log("1. Endureciendo cf_snapshots...");
        await client.query(`
            ALTER TABLE public.cf_snapshots
            ADD COLUMN IF NOT EXISTS period TEXT,
            ADD COLUMN IF NOT EXISTS snapshot_type TEXT DEFAULT 'WEEKLY_CLOSE',
            ADD COLUMN IF NOT EXISTS batch_id UUID DEFAULT gen_random_uuid(),
            ADD COLUMN IF NOT EXISTS is_official BOOLEAN DEFAULT true;
        `);

        // Constraints and Unique Index
        // Prevent multiple official snapshots for the same week/company/scenario/type
        await client.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_official_snapshot
            ON public.cf_snapshots (company_id, scenario_id, period, snapshot_type)
            WHERE (is_official = true AND is_active = true);
        `);

        console.log("2. Funciones temporales (ISO Week)...");
        await client.query(`
            CREATE OR REPLACE FUNCTION public.to_iso_week(ts TIMESTAMPTZ) RETURNS TEXT AS $$
            BEGIN
                RETURN to_char(ts, 'IYYY-IW');
            END;
            $$ LANGUAGE plpgsql IMMUTABLE;

            CREATE OR REPLACE FUNCTION public.to_iso_week_date(d DATE) RETURNS TEXT AS $$
            BEGIN
                RETURN to_char(d, 'IYYY-IW');
            END;
            $$ LANGUAGE plpgsql IMMUTABLE;
        `);

        console.log("3. Vista de Score de Accuracy real (Forecast vs Actual)...");

        // Esta vista cruza cada línea de forecast (que pertenezca a un snapshot)
        // y busca en las consolidaciones (reconciliations) confirmadas contra ella.
        // El 'Actual' de esa línea = sumatorio de los imports de los movimientos bancarios linkeados.
        // Si no está linkeado, Actual = 0.
        // La vista expone forecast_amount, actual_amount, variance y score.

        await client.query(`
            CREATE OR REPLACE VIEW public.vw_forecast_accuracy_lines AS
            SELECT 
                sf.id AS forecast_line_id,
                snap.id AS snapshot_id,
                snap.company_id,
                snap.period AS snapshot_period,
                snap.snapshot_type,
                sf.category_id,
                sf.currency,
                sf.due_date,
                sf.amount AS forecast_amount,
                COALESCE(SUM(bt.amount), 0) AS actual_amount,
                COALESCE(SUM(bt.amount), 0) - sf.amount AS variance_amount,
                CASE 
                    WHEN sf.amount = 0 THEN 
                        CASE WHEN COALESCE(SUM(bt.amount), 0) = 0 THEN 100 ELSE 0 END
                    WHEN sign(sf.amount) != sign(COALESCE(SUM(bt.amount), 0)) AND COALESCE(SUM(bt.amount), 0) != 0 THEN 0
                    ELSE GREATEST(0, 100 - (ABS(COALESCE(SUM(bt.amount), 0) - sf.amount) / ABS(sf.amount)) * 100)
                END AS accuracy_score
            FROM public.cf_forecast_lines sf
            JOIN public.cf_snapshots snap ON sf.snapshot_id = snap.id
            LEFT JOIN public.eth_reconciliations er ON er.target_id = sf.id AND er.status IN ('MATCHED_AUTO', 'MATCHED_MANUAL')
            LEFT JOIN public.eth_bank_transactions bt ON er.movement_id = bt.id
            GROUP BY 
                sf.id, snap.id, snap.company_id, snap.period, snap.snapshot_type,
                sf.category_id, sf.currency, sf.due_date, sf.amount;
        `);

        console.log("✅ DDL Accuracy Formalizado.");
    } catch (e) {
        console.error("ERROR aplicando DDL:", e);
    } finally {
        await client.end();
    }
}

main();
