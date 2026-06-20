const { Client } = require('pg');
const fs = require('fs');

async function main() {
    const client = new Client({
        connectionString: "postgresql://postgres.frzccpazdqxkiwzdbsnn:Pescadogatuno@aws-1-eu-west-1.pooler.supabase.com:6543/postgres?sslmode=require&pgbouncer=true"
    });

    await client.connect();

    const { rows: tables } = await client.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        ORDER BY table_name;
    `);

    let output = "=== DATABASE INVENTORY (PUBLIC SCHEMA) ===\n\n";

    for (const t of tables) {
        const tableName = t.table_name;
        output += `TABLE: ${tableName}\n`;

        const { rows: columns } = await client.query(`
            SELECT column_name, data_type, is_nullable, character_maximum_length
            FROM information_schema.columns
            WHERE table_schema = 'public' AND table_name = $1
            ORDER BY ordinal_position;
        `, [tableName]);

        for (const c of columns) {
            output += `  - ${c.column_name} (${c.data_type}${c.character_maximum_length ? '(' + c.character_maximum_length + ')' : ''}) [${c.is_nullable === 'YES' ? 'NULL' : 'NOT NULL'}]\n`;
        }

        // Let's also fetch foreign keys
        const { rows: fks } = await client.query(`
            SELECT
                tc.constraint_name, 
                kcu.column_name, 
                ccu.table_name AS foreign_table_name,
                ccu.column_name AS foreign_column_name 
            FROM 
                information_schema.table_constraints AS tc 
                JOIN information_schema.key_column_usage AS kcu
                  ON tc.constraint_name = kcu.constraint_name
                  AND tc.table_schema = kcu.table_schema
                JOIN information_schema.constraint_column_usage AS ccu
                  ON ccu.constraint_name = tc.constraint_name
                  AND ccu.table_schema = tc.table_schema
            WHERE tc.constraint_type = 'FOREIGN KEY' AND tc.table_name=$1;
        `, [tableName]);

        if (fks.length > 0) {
            output += "  Foreign Keys:\n";
            for (const fk of fks) {
                output += `    - ${fk.column_name} -> ${fk.foreign_table_name}(${fk.foreign_column_name}) [${fk.constraint_name}]\n`;
            }
        }

        output += "\n";
    }

    fs.writeFileSync("schema_inventory.txt", output);
    console.log("Saved to schema_inventory.txt");
    await client.end();
}
main().catch(console.error);
