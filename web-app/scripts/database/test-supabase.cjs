const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function checkTable(tableName) {
    const { count, error } = await supabase
        .from(tableName)
        .select('*', { count: 'exact', head: true });

    if (error) {
        console.log(`- [${tableName}]: ERROR ${error.code} - ${error.message}`);
        return false;
    } else {
        console.log(`- [${tableName}]: OK (Conteo: ${count})`);
        return true;
    }
}

async function run() {
    console.log("--- Supabase Diagnostics ---");
    console.log("URL:", supabaseUrl);

    console.log("\nVerificando tablas...");
    await checkTable('users');
    await checkTable('eth_users');
    await checkTable('companies');
    await checkTable('eth_companies');
}

run();
