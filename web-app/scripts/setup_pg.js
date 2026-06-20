
const { Client } = require('pg');
const dotenv = require('dotenv');
const crypto = require('crypto');

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
dotenv.config();

const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;

async function run() {
    const client = new Client({
        connectionString: connectionString,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log('Connected to database');

        // 1. Fetch users
        const resUsers = await client.query('SELECT id FROM eth_users');
        const users = resUsers.rows;
        console.log(`Found ${users.length} users`);

        // 2. Clean up (Best effort)
        const tables = [
            'bank_movements',
            'bank_accounts',
            'bank_entities',
            'eth_user_companies',
            'companies'
        ];

        for (const table of tables) {
            try {
                await client.query(`DELETE FROM ${table}`);
                console.log(`Cleaned ${table}`);
            } catch (e) {
                console.log(`Note: skipping ${table} (${e.message})`);
            }
        }

        const address = 'Calle Antonio María Manrique, 6 - Loc 1 C, Edificio (Las Palmas de Gran Canaria), 35011, Las Palmas.';

        const companies = [
            {
                name: 'SERVIDIS INICIATIVA SOCIAL S.L.',
                tax_id: 'B76362383',
                company_code: 'servidis-iniciativa',
                accounts: []
            },
            {
                name: 'CENTRO ESPECIAL DE EMPLEO SERVIDIS',
                tax_id: 'B35838085',
                company_code: 'servidis-cee',
                accounts: [
                    { bank: 'Cajamar', type: 'Póliza', iban: 'ES17 3058 6120 3010 2100 2180' },
                    { bank: 'Cajamar', type: 'C/C', iban: 'ES09 3058 6120 3827 2000 9991' },
                    { bank: 'Cajasiete', type: 'Póliza', iban: 'ES06 3076 0810 1221 9208 7423' },
                    { bank: 'Santander', type: 'C/C', iban: 'ES60 0049 2081 7321 1402 3161' },
                    { bank: 'Santander', type: 'Póliza', iban: 'ES30 0049 2081 7926 1402 3196' },
                    { bank: 'Caixabank', type: 'C/C', iban: 'ES58 2100 4531 8213 0054 0614' }
                ]
            },
            {
                name: 'SERVIDIS FACILITY SERVICES',
                tax_id: 'B35953231',
                company_code: 'servidis-facility',
                accounts: [
                    { bank: 'Santander', type: 'C/C', iban: 'ES21 0049 2081 7422 1406 5972' },
                    { bank: 'Sabadell', type: 'C/C', iban: 'ES03 0081 5005 5200 0147 6876' },
                    { bank: 'Cajamar', type: 'Póliza', iban: 'ES46 3058 6120 3110 2100 2365' },
                    { bank: 'Sabadell', type: 'Póliza', iban: 'ES04 0081 5005 5700 0153 7325' }
                ]
            },
            {
                name: 'EIVOR SYSTEMS, SOCIEDAD LIMITADA',
                tax_id: 'B76281666',
                company_code: 'eivor-systems',
                accounts: []
            }
        ];

        for (const comp of companies) {
            const companyId = crypto.randomUUID();
            await client.query(
                `INSERT INTO companies (id, name, tax_id, company_code, address, created_at, updated_at) 
                 VALUES ($1, $2, $3, $4, $5, NOW(), NOW()) ON CONFLICT (company_code) DO UPDATE SET name = EXCLUDED.name, tax_id = EXCLUDED.tax_id`,
                [companyId, comp.name, comp.tax_id, comp.company_code, address]
            );
            
            // Get the actual ID (in case of conflict)
            const idRes = await client.query('SELECT id FROM companies WHERE company_code = $1', [comp.company_code]);
            const actualId = idRes.rows[0].id;

            console.log(`Comp: ${comp.name} (${actualId})`);

            for (const user of users) {
                await client.query(
                    'INSERT INTO eth_user_companies (id, user_id, company_id, role_in_co) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING',
                    [crypto.randomUUID(), user.id, actualId, 'admin']
                );
            }

            for (const acc of comp.accounts) {
                await client.query(
                    'INSERT INTO bank_accounts (id, company_id, name, bank_name, iban, currency, type, is_active, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW()) ON CONFLICT (company_id, iban) DO NOTHING',
                    [crypto.randomUUID(), actualId, `${acc.bank} ${acc.type}`, acc.bank, acc.iban, 'EUR', acc.type === 'Póliza' ? 'CREDIT' : 'ACCOUNT', true]
                );
            }
        }

        console.log('DONE');
    } catch (err) {
        console.error('CRITICAL:', err);
    } finally {
        await client.end();
    }
}

run();
