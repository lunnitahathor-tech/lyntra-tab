import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

const tables = [
    'eth_bank_connections', 'eth_bank_products', 'eth_bank_transactions',
    'eth_tag_taxonomies', 'eth_tags', 'eth_transaction_tags', 'eth_bank_rules',
    'eth_import_jobs', 'eth_invoices', 'eth_transaction_invoice_links',
    'eth_alert_rules', 'eth_alert_events', 'eth_bank_audit_log', 'eth_banks',
    'eth_taxonomies', 'eth_auto_rules', 'eth_movement_tags',
    'eth_bank_accounts', 'eth_treasury_movements',
    'eth_companies', 'eth_user_companies', 'eth_users'
];

async function audit() {
    for (const t of tables) {
        const { error } = await s.from(t).select('*').limit(0);
        console.log(`${error ? 'MISSING' : 'EXISTS'} | ${t}`);
    }
}
audit();
