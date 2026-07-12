const { Client } = require('pg');
const { v4: uuidv4 } = require('uuid');

const client = new Client({
    host: "aws-1-eu-west-1.pooler.supabase.com", port: 5432,
    database: "postgres", user: "postgres.frzccpazdqxkiwzdbsnn",
    password: "Pescadogatuno", ssl: { rejectUnauthorized: false }
});

async function seed() {
    await client.connect();
    console.log("Seeding Treasury data...");

    const { rows: companies } = await client.query("SELECT id FROM eth_companies LIMIT 1");
    if (companies.length === 0) {
        console.error("No companies found.");
        await client.end();
        return;
    }
    const companyId = companies[0].id;

    // 1. Forecast Lines
    const forecasts = [
        { desc: 'Cobro Inditex Q2', amount: 84200, date: '2026-04-10' },
        { desc: 'Pago Nomina Abril', amount: -650000, date: '2026-04-25' },
        { desc: 'Cobro Mercadona Retorno', amount: 120000, date: '2026-04-15' },
    ];

    for (const f of forecasts) {
        await client.query(
            "INSERT INTO cf_forecast_lines (id, company_id, description, amount, currency, due_date, status, created_at, updated_at) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())",
            [uuidv4(), companyId, f.desc, f.amount, 'EUR', f.date, 'PENDING']
        );
    }
    console.log(`Seeded ${forecasts.length} forecast lines.`);

    // 2. Bank Transactions
    const { rows: accounts } = await client.query("SELECT id FROM eth_bank_accounts WHERE company_id = $1 LIMIT 1", [companyId]);
    if (accounts.length > 0) {
        const accId = accounts[0].id;
        const txs = [
            { desc: 'TRANSFERENCIA RECIBIDA INDITEX', amount: 84200, date: '2026-04-01' },
            { desc: 'RECOBROS AMAZON PAYMENTS', amount: -12500, date: '2026-04-02' },
        ];
        for (const tx of txs) {
            await client.query(
                "INSERT INTO eth_bank_transactions (id, company_id, product_id, amount, currency, description, posted_at, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())",
                [uuidv4(), companyId, accId, tx.amount, 'EUR', tx.desc, tx.date]
            );
        }
        console.log(`Seeded ${txs.length} bank transactions.`);
    }

    await client.end();
    console.log("Seed complete.");
}

seed().catch(console.error);
