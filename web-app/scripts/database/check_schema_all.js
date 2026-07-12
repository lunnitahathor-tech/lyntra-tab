const { Client } = require('pg');

async function main() {
    const client = new Client({
        connectionString: "postgresql://postgres.frzccpazdqxkiwzdbsnn:Pescadogatuno@aws-1-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require"
    });

    try {
        await client.connect();
        const tablesToCheck = ['bank_entities', 'bank_accounts', 'eth_kanban_tasks', 'eth_companies'];
        
        for (const table of tablesToCheck) {
            const result = await client.query(`
                SELECT column_name 
                FROM information_schema.columns 
                WHERE table_schema = 'public' 
                  AND table_name = $1
            `, [table]);
            const columns = result.rows.map(r => r.column_name);
            console.log(`Table: ${table}`);
            console.log(`Columns: ${columns.join(', ')}`);
            console.log(`Has deleted_at: ${columns.includes('deleted_at')}`);
            console.log('---');
        }
    } catch (err) {
        console.error(err);
    } finally {
        await client.end();
    }
}
main();
