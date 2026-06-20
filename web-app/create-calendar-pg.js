const { Client } = require('pg');
const fs = require('fs');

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
        console.log("Conectado a PostgreSQL.");
        
        // Check if eth_v_calendar_events view exists and what columns it has
        const { rows: viewCols } = await client.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_schema = 'public' AND table_name = 'eth_v_calendar_events'
            ORDER BY ordinal_position
        `);
        console.log("Columnas de eth_v_calendar_events:", viewCols);
        
        // Check if eth_calendar_events table already exists
        const { rows: tableExists } = await client.query(`
            SELECT table_name FROM information_schema.tables 
            WHERE table_schema = 'public' AND table_name = 'eth_calendar_events'
        `);
        
        if (tableExists.length > 0) {
            console.log("La tabla eth_calendar_events YA EXISTE.");
        } else {
            console.log("La tabla eth_calendar_events NO existe. Creando...");
            
            const ddl = fs.readFileSync("sql/create_calendar_events.sql", "utf8");
            await client.query(ddl);
            console.log("Tabla creada correctamente.");
        }
        
        // Verify
        const { rows: verify } = await client.query(`SELECT COUNT(*) FROM public.eth_calendar_events`);
        console.log("Verificación OK, rows:", verify[0].count);
        
    } catch (err) {
        console.error("Error:", err.message);
    } finally {
        await client.end();
    }
}

main();
