const { Client } = require('pg');

async function main() {
    const client = new Client({
        connectionString: "postgresql://postgres.frzccpazdqxkiwzdbsnn:Pescadogatuno@aws-1-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require"
    });

    try {
        await client.connect();
        
        console.log("Ensuring tables from FIX_ERRORS.sh exist...");
        
        // Define missing tables based on Prisma schema in FIX_ERRORS.sh
        const createTables = [
            `CREATE TABLE IF NOT EXISTS bank_entities (
                id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
                company_id uuid NOT NULL_OR_EMPTY,
                bank_name text NOT NULL,
                bic text,
                country text,
                created_at timestamptz DEFAULT now(),
                updated_at timestamptz DEFAULT now(),
                deleted_at timestamptz DEFAULT NULL
            )`,
            `CREATE TABLE IF NOT EXISTS bank_contacts (
                id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
                bank_entity_id uuid NOT NULL,
                name text NOT NULL,
                email text,
                phone text,
                created_at timestamptz DEFAULT now()
            )`
        ];
        
        for (const sql of createTables) {
            try {
                // Remove NOT NULL_OR_EMPTY as it's not standard PG
                const sanitizedSql = sql.replace('NOT NULL_OR_EMPTY', 'NOT NULL');
                await client.query(sanitizedSql);
                console.log("Executed creation SQL successfully.");
            } catch (err) {
                console.error("Query Error:", err.message);
            }
        }
        
        console.log("Fixing naming in bank_entities if column bank_name vs name exists");
        // The API route used 'bank_name' in select, Prisma used 'name'.
        // Let's add bank_name to bank_entities if it exists.
        await client.query(`ALTER TABLE bank_entities ADD COLUMN IF NOT EXISTS bank_name text`);

    } catch (err) {
        console.error("General Fix Error:", err.message);
    } finally {
        await client.end();
    }
}
main();
