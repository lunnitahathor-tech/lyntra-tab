const { Client } = require('pg');

async function main() {
    const client = new Client({
        connectionString: "postgresql://postgres.frzccpazdqxkiwzdbsnn:Pescadogatuno@aws-1-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require"
    });

    try {
        await client.connect();
        
        console.log("Inspecting RLS Policies for bank_accounts...");
        const res = await client.query(`
            SELECT policyname, roles, cmd, qual, with_check 
            FROM pg_policies 
            WHERE tablename = 'bank_accounts'
        `);
        
        console.log("Policies:");
        console.log(JSON.stringify(res.rows, null, 2));

        console.log("\nChecking if RLS is enabled on bank_accounts...");
        const rlsRes = await client.query(`
            SELECT relname, relrowsecurity 
            FROM pg_class 
            join pg_namespace on pg_class.relnamespace = pg_namespace.oid
            WHERE relname = 'bank_accounts' and nspname = 'public'
        `);
        console.log(JSON.stringify(rlsRes.rows, null, 2));

    } catch (err) {
        console.error(err);
    } finally {
        await client.end();
    }
}
main();
