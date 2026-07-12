const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectSchema() {
    console.log('--- 📋 COLUMNAS DE "eth_users" ---');
    try {
        const { data, error } = await supabase.from('eth_users').select('*').limit(1);
        if (error) throw error;
        if (data && data.length > 0) {
            Object.keys(data[0]).forEach(k => console.log(`- ${k}`));
        }
    } catch (e) {
        console.error(e);
    }
}

inspectSchema();
