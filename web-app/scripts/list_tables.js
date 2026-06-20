
const { Client } = require('pg');
const dotenv = require('dotenv');
dotenv.config();

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

(async () => {
    const client = new Client({
        connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false }
    });
    try {
        await client.connect();
        const res = await client.query("SELECT table_name, table_type FROM information_schema.tables WHERE table_schema = 'public' AND (table_name LIKE 'bank%' OR table_name = 'companies' OR table_name LIKE 'eth_%')");
        console.log('Tables Info:', JSON.stringify(res.rows, null, 2));
    } catch (err) {
        console.error('Error listing tables:', err);
    } finally {
        await client.end();
    }
})();
