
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
        const tables = ['eth_users', 'eth_user_companies', 'companies', 'bank_accounts'];
        for (const t of tables) {
            const res = await client.query(`SELECT column_name FROM information_schema.columns WHERE table_name = '${t}'`);
            console.log(`${t} columns:`, res.rows.map(r => r.column_name).join(', '));
        }
    } catch (err) {
        console.error('Error listing columns:', err);
    } finally {
        await client.end();
    }
})();
