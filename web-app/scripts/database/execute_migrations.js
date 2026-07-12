const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: '.env' });

async function runMigrations() {
    const dir = path.join(__dirname, 'supabase', 'migrations');
    const files = [
        '079_executive_reporting.sql'
    ];

    const connectionString = process.env.DIRECT_URL;
    if (!connectionString) {
        console.error("DIRECT_URL not found in .env");
        process.exit(1);
    }

    // Connect to PostgreSQL
    const client = new Client({ 
        connectionString,
        ssl: { rejectUnauthorized: false }
    });
    try {
        await client.connect();
        console.log("Connected to PostgreSQL (DIRECT_URL).");

        for (const file of files) {
            const filePath = path.join(dir, file);
            if (fs.existsSync(filePath)) {
                 console.log(`Executing: ${file}...`);
                 const sql = fs.readFileSync(filePath, 'utf8');
                 await client.query(sql);
                 console.log(`✅ Success: ${file}`);
            } else {
                 console.log(`⚠️ Skip: File ${file} not found.`);
            }
        }
        
    } catch (e) {
        console.error("Migration failed:", e);
    } finally {
        await client.end();
    }
}

runMigrations();
