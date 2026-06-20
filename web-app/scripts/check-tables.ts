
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
        'eth_companies',
        'eth_users',
        'eth_user_companies',
        'eth_banks',
        'eth_bank_accounts', // mapping for 'bank_products'
        'eth_treasury_movements', // mapping for 'movements'
        'eth_taxonomies',
        'eth_tags',
        'eth_movement_tags',
        'eth_auto_rules',
        'eth_rule_runs',
        'eth_invoices',
        'eth_invoice_matches',
        'eth_import_jobs',
        'eth_alert_rules',
        'eth_notifications',
        'eth_audit_logs',
        'eth_integrations'
    ];

    console.log('Checking tables...');

    for (const table of tables) {
        const { error } = await supabase.from(table).select('id').limit(1);
        if (error) {
            console.log(`❌ Table missing or error: ${table}`, error.message);
        } else {
            console.log(`✅ Table exists: ${table}`);
        }
    }
}

checkTables();
