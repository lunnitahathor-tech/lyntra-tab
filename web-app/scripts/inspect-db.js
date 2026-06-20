require('dotenv').config({ path: '.env.local' });
require('dotenv').config({ path: '.env' });
const { createClient } = require('@supabase/supabase-js');

async function run() {
    console.log('--- DB INSPECTION (JS) ---');
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY
    );
    
    // 1. Entities
    const { data: entities, error: eErr } = await supabase.from('financial_entities').select('*');
    console.log('Entities Found:', entities?.length || 0);
    if (eErr) console.error('Error fetching entities:', eErr.message);

    // 2. Products
    const { data: products, error: pErr } = await supabase.from('financial_products').select('*');
    console.log('Products Found:', products?.length || 0);
    if (pErr) console.error('Error fetching products:', pErr.message);

    if (entities && entities.length > 0) {
        console.log('Entity Sample:', JSON.stringify(entities.slice(0, 2), null, 2));
    }
}

run();
