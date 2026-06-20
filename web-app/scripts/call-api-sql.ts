
import fs from 'fs';
import path from 'path';

async function run() {
    console.log('Reading SQL file...');
    const sqlPath = path.resolve('database_banks_elite_v2.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('Sending SQL to API...');
    try {
        const res = await fetch('http://localhost:3000/api/debug/run-sql', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sql })
        });

        const result = await res.json();
        console.log('API Result:', result);
    } catch (err: any) {
        console.error('Fetch error:', err.message);
    }
}

run();
