const { Client } = require('pg');

const client = new Client({
    host: "aws-1-eu-west-1.pooler.supabase.com",
    port: 5432,
    database: "postgres",
    user: "postgres.frzccpazdqxkiwzdbsnn",
    password: "Pescadogatuno",
    ssl: { rejectUnauthorized: false }
});

async function main() {
    try {
        await client.connect();
        
        // What calendar-related tables/views exist?
        const { rows: calTables } = await client.query(
            `SELECT table_name, table_type FROM information_schema.tables 
             WHERE table_schema='public' AND table_name LIKE '%calendar%' 
             ORDER BY table_name`
        );
        console.log("Calendar objects:", JSON.stringify(calTables));
        
        // Columns of eth_calendar_events
        const { rows: cols } = await client.query(
            `SELECT column_name, data_type FROM information_schema.columns 
             WHERE table_schema='public' AND table_name='eth_calendar_events' 
             ORDER BY ordinal_position`
        );
        console.log("eth_calendar_events columns:", cols.map(r => r.column_name));
        
        // Test insert with a real company
        const { rows: companies } = await client.query("SELECT id FROM public.eth_companies LIMIT 1");
        if (companies.length === 0) {
            console.log("No hay empresas en eth_companies para probar el insert.");
        } else {
            const cid = companies[0].id;
            const { rows: ins } = await client.query(
                `INSERT INTO public.eth_calendar_events (company_id, title, start_date) VALUES ($1, 'TEST-DELETE-ME', now()) RETURNING id, title`,
                [cid]
            );
            console.log("Test insert OK:", ins[0]);
            await client.query('DELETE FROM public.eth_calendar_events WHERE id = $1', [ins[0].id]);
            console.log("Test row deleted OK");
        }
        
    } catch (err) {
        console.error("Error:", err.message);
    } finally {
        await client.end();
    }
}

main();
