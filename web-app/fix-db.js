process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
require('dotenv').config({ path: '.env.local' });
if (!process.env.DATABASE_URL) require('dotenv').config();

const { Client } = require('pg');

async function fix() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL || process.env.DIRECT_URL,
        ssl: { rejectUnauthorized: false }
    });
    try {
        await client.connect();
        
        console.log("Adding bank_logo_url to bank_entities...");
        await client.query(`ALTER TABLE "bank_entities" ADD COLUMN IF NOT EXISTS "bank_logo_url" TEXT;`);
        console.log("Successfully added bank_logo_url!");
        
    } catch (e) {
        console.error("Error modifying database:", e);
    } finally {
        await client.end();
    }
}

fix();
