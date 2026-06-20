const { Client } = require('pg');

async function main() {
    const client = new Client({
        connectionString: "postgresql://postgres.frzccpazdqxkiwzdbsnn:Pescadogatuno@aws-1-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require"
    });

    try {
        await client.connect();

        const result = await client.query(`
            SELECT table_name, column_name 
            FROM information_schema.columns 
            WHERE table_schema = 'public' 
              AND table_name IN ('bank_accounts', 'eth_bank_accounts')
            ORDER BY table_name, ordinal_position
        `);

        const tables = {};
        for (const row of result.rows) {
            if (!tables[row.table_name]) tables[row.table_name] = [];
            tables[row.table_name].push(row.column_name);
        }

        console.log("Scehma Check Results:");
        console.log(JSON.stringify(tables, null, 2));

        // Let's also check if they have any rows
        for (const table of Object.keys(tables)) {
            const countRes = await client.query(`SELECT count(*) FROM ${table}`);
            console.log(`Table ${table} count: ${countRes.rows[0].count}`);
        }

    } catch (err) {
        console.error(err);
    } finally {
        await client.end();
    }
}
main();
