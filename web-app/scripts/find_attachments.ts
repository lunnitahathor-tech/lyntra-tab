import { Client } from 'pg';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });
const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
async function find() {
    const client = new Client({ connectionString, ssl: { rejectUnauthorized: false } });
    await client.connect();
    const res = await client.query("SELECT table_schema, table_name FROM information_schema.tables WHERE table_name ILIKE '%attach%'");
    console.log(JSON.stringify(res.rows, null, 2));
    await client.end();
}
find();
