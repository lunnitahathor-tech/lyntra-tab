import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });
const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
async function list() {
    const client = new Client({ connectionString, ssl: { rejectUnauthorized: false } });
    await client.connect();
    const res = await client.query("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name");
    console.log(res.rows.map(r => r.table_name).join('\n'));
    await client.end();
}
list();
