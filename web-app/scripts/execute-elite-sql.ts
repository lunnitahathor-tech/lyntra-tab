
import { Client } from 'pg';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

// We prefer direct URL for DDL
const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;

async function run() {
    if (!connectionString) {
        console.error('No connection string found in .env.local');
        return;
    }

    console.log('Connecting to DB...');
    const client = new Client({
        connectionString,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log('✅ Connected.');

        console.log('Reading SQL file...');
        const sqlPath = path.resolve('database_banks_elite_v2.sql');
        const sql = fs.readFileSync(sqlPath, 'utf8');

        console.log('Executing SQL (this might take a few seconds)...');
        // Running as a single multi-statement block
        await client.query(sql);
        console.log('✅ SQL executed successfully.');

    } catch (err: any) {
        console.error('❌ SQL Execution failed:', err.message);
        if (err.detail) console.error('Detail:', err.detail);
        if (err.where) console.error('Where:', err.where);
    } finally {
        await client.end();
    }
}

run();
