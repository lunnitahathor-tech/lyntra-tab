import { getSupabaseAdmin } from './src/lib/supabase/admin';

async function run() {
    console.log('--- DB INSPECTION ---');
    const admin = getSupabaseAdmin();
    
    // 1. Entities
    const { data: entities, error: eErr } = await admin.from('financial_entities').select('*');
    console.log('Entities Found:', entities?.length || 0);
    if (eErr) console.error('Error fetching entities:', eErr.message);

    // 2. Products
    const { data: products, error: pErr } = await admin.from('financial_products').select('*');
    console.log('Products Found:', products?.length || 0);
    if (pErr) console.error('Error fetching products:', pErr.message);

    if (entities) {
        console.log('Entity Sample:', JSON.stringify(entities.slice(0, 2), null, 2));
    }
}

run();
