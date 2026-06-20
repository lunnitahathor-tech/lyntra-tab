import * as dotenv from 'dotenv';
import { Client } from 'pg';
dotenv.config();
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
const connectionString = process.env.DIRECT_URL ? process.env.DIRECT_URL.split('?')[0] : null;

async function checkCols() {
    const client = new Client({ connectionString, ssl: { rejectUnauthorized: false } });
    await client.connect();
    const res = await client.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'eth_user_companies' AND column_name LIKE 'role_in_%'");
    console.log(res.rows);
    await client.end();
}
checkCols().catch(console.error);
