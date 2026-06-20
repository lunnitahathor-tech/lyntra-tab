const { Client } = require('pg');
const client = new Client({
    host: "aws-1-eu-west-1.pooler.supabase.com",
    port: 5432,
    database: "postgres",
    user: "postgres.frzccpazdqxkiwzdbsnn",
    password: "Pescadogatuno",
    ssl: { rejectUnauthorized: false }
});
async function m() {
    try {
        await client.connect();
        console.log("Connected to DB");
        // Añadir columna category
        await client.query("ALTER TABLE public.eth_user_notes ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'General'");
        console.log("Column category added successfully");
        
        // Asegurar que is_done existe (aunque creo que ya estaba)
        await client.query("ALTER TABLE public.eth_user_notes ADD COLUMN IF NOT EXISTS is_done BOOLEAN DEFAULT false");
        
        await client.query("NOTIFY pgrst, 'reload schema';");
        console.log("PostgREST reloaded");
    } catch(e) {
        console.error("SQL_ERROR:", e.message);
    } finally {
        await client.end();
    }
}
m().catch(console.error);
