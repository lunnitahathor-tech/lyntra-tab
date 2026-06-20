import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function test() {
    console.log('Testing Bank Creation via Admin client...');
    const { data, error } = await supabase
        .from('financial_entities')
        .insert([{
            name: 'BANCO SANTANDER TEST',
            legal_name: 'SANTANDER S.A.',
            bic_swift: 'BSANEX',
            country_code: 'ES',
            rating_internal: 'AAA',
            status: 'ACTIVE'
        }])
        .select();

    if (error) {
        console.error('❌ Error creating bank:', error.message);
    } else {
        console.log('✅ Bank created successfully:', data);
    }

    const { data: companies } = await supabase.from('eth_companies').select('id').limit(1);
    const companyId = companies?.[0]?.id;

    if (!companyId) {
        console.error('❌ No companies found in eth_companies.');
        return;
    }

    console.log('Testing Product Creation for company:', companyId);
    if (data && data[0]) {
        const { data: pData, error: pError } = await supabase
            .from('financial_products')
            .insert([{
                company_id: companyId,
                entity_id: data[0].id,
                product_type: 'BANK_ACCOUNT',
                alias: 'CUENTA TEST ADMIN',
                currency: 'EUR',
                status: 'ACTIVE'
            }])
            .select();
        
        if (pError) {
            console.error('❌ Error creating product:', pError.message);
        } else {
            console.log('✅ Product created successfully:', pData);
        }
    }
}

test();
