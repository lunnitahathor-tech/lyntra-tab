
const { Client } = require('pg');

const PROJECT_REF = "frzccpazdqxkiwzdbsnn";
const HOSTS = [
    "aws-0-eu-central-1.pooler.supabase.com",
    `${PROJECT_REF}.supabase.co`,
    `db.${PROJECT_REF}.supabase.co`
];
const PWDS = ["Pescadogatuno", "123456789", "686.Lyntraeli"];
const PORTS = [5432, 6543];

async function probe() {
    process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
    for (const host of HOSTS) {
        for (const pwd of PWDS) {
            for (const port of PORTS) {
                // Probamos ambos formatos de usuario
                const users = [`postgres.${PROJECT_REF}`, "postgres"];
                for (const user of users) {
                    console.log(`TRYING: Host=${host}, Port=${port}, User=${user}, Pwd=${pwd.substring(0, 3)}...`);
                    const client = new Client({
                        host: host,
                        port: port,
                        user: user,
                        password: pwd,
                        database: "postgres",
                        ssl: { rejectUnauthorized: false },
                        connectionTimeoutMillis: 3000
                    });
                    try {
                        await client.connect();
                        console.log("\n💎 WINNER FOUND!");
                        console.log(`HOST: ${host}`);
                        console.log(`PORT: ${port}`);
                        console.log(`USER: ${user}`);
                        console.log(`PWD: ${pwd}`);
                        await client.end();
                        process.exit(0);
                    } catch (e) {
                        console.log(`❌ FAIL: ${e.message.split('\n')[0]}`);
                        try { await client.end(); } catch { }
                    }
                }
            }
        }
    }
}

probe();
