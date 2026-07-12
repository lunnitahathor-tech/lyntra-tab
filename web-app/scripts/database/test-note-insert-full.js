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
        const userId = '00000000-0000-0000-0000-000000000001';
        const companyId = '4d50e78a-2719-45d1-b595-fe0b3031f818';
        const title = 'POST-IT CATEGORY TEST ' + new Date().toISOString();

        console.log("Intentando insertar nota CON CATEGORY para:", userId);
        const { rows } = await client.query(
            "INSERT INTO public.eth_user_notes (user_id, company_id, title, category, body) VALUES ($1, $2, $3, $4, $5) RETURNING id, title, category",
            [userId, companyId, title, 'General', '']
        );
        console.log("Nota insertada CON CATEGORY con éxito:", rows[0]);

    } catch (err) {
        console.error("ERROR EN PRUEBA FINAL:", err.message);
    } finally {
        await client.end();
    }
}
main();
