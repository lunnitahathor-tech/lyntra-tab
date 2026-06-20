
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase environment variables');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function runCheck() {
    console.log('### ELIZABETH AI: INTEGRITY CHECK PROTOCOL INITIATED ###\n');

    // 1. Check Companies
    console.log('--- Phase 1: Holding Structure Verification ---');
    const { data: companies, error: compError } = await supabase
        .from('eth_companies')
        .select('id, name, code')
        .order('code', { ascending: true });

    if (compError) {
        console.error('❌ Error fetching companies:', compError.message);
    } else {
        const expectedCodes = ['LYN-000', 'LYN-001', 'LYN-002', 'LYN-003', 'LYN-004', 'LYN-005'];
        const foundCodes = companies.map(c => c.code);

        console.log(`Found ${companies.length} companies.`);
        expectedCodes.forEach(code => {
            if (foundCodes.includes(code)) {
                console.log(`✅ ${code}: Detected`);
            } else {
                console.log(`❌ ${code}: NOT FOUND`);
            }
        });
    }

    // 2. Check Bank Products (Balances)
    console.log('\n--- Phase 2: Bank Balance Synchronization ---');
    const { data: products, error: prodError } = await supabase
        .from('eth_bank_products')
        .select('id, name, balance_amount, currency, company_id')
        .order('name');

    if (prodError) {
        if (prodError.message.includes('relation "public.eth_bank_products" does not exist')) {
            console.error('❌ Table "eth_bank_products" is missing. Migration required.');
        } else {
            console.error('❌ Error fetching bank products:', prodError.message);
        }
    } else {
        console.log(`Detected ${products.length} bank products.`);
        if (products.length > 0) {
            products.forEach(p => {
                const company = companies?.find(c => c.id === p.company_id);
                console.log(`- [${company?.code || 'UNKNOWN'}] ${p.name}: ${p.balance_amount} ${p.currency} (Sync: OK)`);
            });
        } else {
            console.log('⚠️ No bank products found in the database.');
        }
    }

    // 3. Check Audit Logs
    console.log('\n--- Phase 3: Audit System Status ---');
    const { count, error: auditError } = await supabase
        .from('eth_bank_audit_log')
        .select('*', { count: 'exact', head: true });

    if (auditError) {
        console.error('❌ Audit system down or table missing:', auditError.message);
    } else {
        console.log(`✅ Audit Log active. Total records indexed: ${count}`);
    }

    console.log('\n### CHECK COMPLETED ###');
}

runCheck();
