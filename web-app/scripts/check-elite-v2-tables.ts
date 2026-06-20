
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

async function checkTables() {
    const tables = [
        'eth_bank_connections',
        'eth_bank_products',
        'eth_bank_transactions',
        'eth_tag_taxonomies',
        'eth_tags',
        'eth_transaction_tags',
        'eth_bank_rules',
        'eth_import_jobs',
        'eth_import_files',
        'eth_import_rows',
        'eth_invoices',
        'eth_transaction_invoice_links',
        'eth_alert_rules',
        'eth_alert_events',
        'eth_bank_audit_log',
        'eth_banks'
    ];

    console.log('Checking Elite V2 tables...');

    for (const table of tables) {
        const { error } = await supabase.from(table).select('*').limit(1);
        if (error) {
            console.log(`❌ Table missing or error: ${table}`, error.message);
        } else {
            console.log(`✅ Table exists: ${table}`);
        }
    }
}

checkTables();
