const { Client } = require('pg');

async function main() {
    const client = new Client({
        connectionString: "postgresql://postgres.frzccpazdqxkiwzdbsnn:Pescadogatuno@aws-1-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require"
    });

    try {
        await client.connect();
        
        const tables = ['bank_accounts', 'eth_bank_accounts', 'eth_kanban_tasks', 'eth_banks', 'bank_transactions', 'eth_bank_products'];
        
        for (const table of tables) {
            console.log(`Processing table: ${table}`);
            try {
                // Check if table exists
                const existsRes = await client.query("SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_schema = 'public' AND table_name = $1)", [table]);
                if (!existsRes.rows[0].exists) {
                    console.log(`Table ${table} DOES NOT exist. Skipping.`);
                    continue;
                }
                
                await client.query(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS deleted_at timestamptz DEFAULT NULL`);
                console.log(`Success! deleted_at column exists on: ${table}`);
            } catch (innerErr) {
                console.error(`Error processing table ${table}:`, innerErr.message);
            }
        }

    } catch (err) {
        console.error("General Migration Failed:", err.message);
    } finally {
        await client.end();
    }
}
main();
