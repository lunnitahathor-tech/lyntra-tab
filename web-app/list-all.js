const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function listAllTables() {
    console.log('--- 🔎 CATALOGO DE TABLAS (public) ---');
    try {
        // Query Postgres metadata directly via rpc or select on information_schema if available
        // Note: PostgREST doesn't expose information_schema by default, 
        // but let's try a clever use of pg_catalog or etc. if there is a helper function.
        
        // Actually, easiest way is to try to read common tables and see which ones exist.
        // We already did this. 
        // But what if we just search for the strings "bank_accounts" and "eth_bank_products"
        // in a script that returns the one that HAS columns?
        
        const tables = ['bank_accounts', 'eth_bank_products', 'companies', 'eth_companies'];
        for (const t of tables) {
            const { data, error } = await supabase.from(t).select('*').limit(1);
            if (!error) {
                console.log(`✅ ${t}: EXISTE (${data.length} filas en muestra)`);
                if (data.length > 0) console.log('   Campos:', Object.keys(data[0]));
            } else {
                console.log(`❌ ${t}: ERROR (${error.code}: ${error.message})`);
            }
        }

    } catch (e) {
        console.error(e);
    }
}

listAllTables();
