const { Client } = require('pg');

async function main() {
    console.log("Starting pg client to create RPC capture_forecast_snapshot...");
    const client = new Client({
        connectionString: "postgresql://postgres.frzccpazdqxkiwzdbsnn:Pescadogatuno@aws-1-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require"
    });

    try {
        await client.connect();

        await client.query(`
            CREATE OR REPLACE FUNCTION public.capture_forecast_snapshot(
                p_company_id UUID,
                p_snapshot_id UUID,
                p_period TEXT
            ) RETURNS INTEGER AS $$
            DECLARE
                affected_rows INTEGER;
            BEGIN
                UPDATE public.cf_forecast_lines
                SET snapshot_id = p_snapshot_id
                WHERE company_id = p_company_id
                  AND snapshot_id IS NULL
                  AND public.to_iso_week_date(due_date) = p_period;

                GET DIAGNOSTICS affected_rows = ROW_COUNT;
                RETURN affected_rows;
            END;
            $$ LANGUAGE plpgsql SECURITY DEFINER;
        `);

        console.log("✅ RPC capture_forecast_snapshot created.");
    } catch (e) {
        console.error("ERROR:", e);
    } finally {
        await client.end();
    }
}

main();
