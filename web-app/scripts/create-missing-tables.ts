import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);

const statements = [
    // Bank Connections
    `CREATE TABLE IF NOT EXISTS eth_bank_connections (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        company_id UUID NOT NULL REFERENCES eth_companies(id),
        bank_id UUID NOT NULL REFERENCES eth_banks(id),
        status TEXT DEFAULT 'ACTIVE',
        last_sync_at TIMESTAMPTZ,
        next_sync_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT now(),
        updated_at TIMESTAMPTZ DEFAULT now()
    )`,
    `ALTER TABLE eth_bank_connections ENABLE ROW LEVEL SECURITY`,

    // Tag Taxonomies
    `CREATE TABLE IF NOT EXISTS eth_tag_taxonomies (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        company_id UUID NOT NULL REFERENCES eth_companies(id),
        name TEXT NOT NULL,
        description TEXT,
        is_single BOOLEAN DEFAULT false,
        color TEXT,
        created_at TIMESTAMPTZ DEFAULT now()
    )`,
    `ALTER TABLE eth_tag_taxonomies ENABLE ROW LEVEL SECURITY`,

    // Tags
    `CREATE TABLE IF NOT EXISTS eth_tags (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        company_id UUID NOT NULL REFERENCES eth_companies(id),
        taxonomy_id UUID REFERENCES eth_tag_taxonomies(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        color TEXT,
        icon TEXT,
        created_at TIMESTAMPTZ DEFAULT now()
    )`,
    `ALTER TABLE eth_tags ENABLE ROW LEVEL SECURITY`,

    // Transaction Tags pivot
    `CREATE TABLE IF NOT EXISTS eth_transaction_tags (
        transaction_id UUID NOT NULL REFERENCES eth_bank_transactions(id) ON DELETE CASCADE,
        tag_id UUID NOT NULL REFERENCES eth_tags(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ DEFAULT now(),
        PRIMARY KEY (transaction_id, tag_id)
    )`,
    `ALTER TABLE eth_transaction_tags ENABLE ROW LEVEL SECURITY`,

    // Bank Rules
    `CREATE TABLE IF NOT EXISTS eth_bank_rules (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        company_id UUID NOT NULL REFERENCES eth_companies(id),
        name TEXT NOT NULL,
        description TEXT,
        active BOOLEAN DEFAULT true,
        conditions JSONB NOT NULL DEFAULT '[]',
        actions JSONB NOT NULL DEFAULT '[]',
        priority INTEGER DEFAULT 0,
        created_by UUID,
        created_at TIMESTAMPTZ DEFAULT now(),
        updated_at TIMESTAMPTZ DEFAULT now()
    )`,
    `ALTER TABLE eth_bank_rules ENABLE ROW LEVEL SECURITY`,

    // Import Jobs
    `CREATE TABLE IF NOT EXISTS eth_import_jobs (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        company_id UUID NOT NULL REFERENCES eth_companies(id),
        user_id UUID,
        status TEXT DEFAULT 'PENDING',
        file_name TEXT,
        file_url TEXT,
        format TEXT,
        row_count INTEGER DEFAULT 0,
        imported_count INTEGER DEFAULT 0,
        error_count INTEGER DEFAULT 0,
        errors JSONB,
        created_at TIMESTAMPTZ DEFAULT now(),
        completed_at TIMESTAMPTZ
    )`,
    `ALTER TABLE eth_import_jobs ENABLE ROW LEVEL SECURITY`,

    // Invoices
    `CREATE TABLE IF NOT EXISTS eth_invoices (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        company_id UUID NOT NULL REFERENCES eth_companies(id),
        invoice_number TEXT NOT NULL,
        contact_name TEXT,
        amount NUMERIC(15,2) NOT NULL,
        currency TEXT DEFAULT 'EUR',
        issue_date DATE,
        due_date DATE,
        status TEXT DEFAULT 'PENDING',
        direction TEXT DEFAULT 'PAYABLE',
        file_url TEXT,
        created_at TIMESTAMPTZ DEFAULT now(),
        updated_at TIMESTAMPTZ DEFAULT now()
    )`,
    `ALTER TABLE eth_invoices ENABLE ROW LEVEL SECURITY`,

    // Transaction-Invoice Links
    `CREATE TABLE IF NOT EXISTS eth_transaction_invoice_links (
        transaction_id UUID NOT NULL REFERENCES eth_bank_transactions(id) ON DELETE CASCADE,
        invoice_id UUID NOT NULL REFERENCES eth_invoices(id) ON DELETE CASCADE,
        amount_linked NUMERIC(15,2) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT now(),
        PRIMARY KEY (transaction_id, invoice_id)
    )`,
    `ALTER TABLE eth_transaction_invoice_links ENABLE ROW LEVEL SECURITY`,

    // Alert Rules
    `CREATE TABLE IF NOT EXISTS eth_alert_rules (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        company_id UUID NOT NULL REFERENCES eth_companies(id),
        name TEXT NOT NULL,
        type TEXT NOT NULL DEFAULT 'BALANCE_LOW',
        threshold NUMERIC(15,2),
        config JSONB DEFAULT '{}',
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMPTZ DEFAULT now()
    )`,
    `ALTER TABLE eth_alert_rules ENABLE ROW LEVEL SECURITY`,

    // Alert Events
    `CREATE TABLE IF NOT EXISTS eth_alert_events (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        company_id UUID REFERENCES eth_companies(id),
        rule_id UUID REFERENCES eth_alert_rules(id),
        message TEXT NOT NULL,
        severity TEXT DEFAULT 'INFO',
        is_acknowledged BOOLEAN DEFAULT false,
        acknowledged_by UUID,
        acknowledged_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT now()
    )`,
    `ALTER TABLE eth_alert_events ENABLE ROW LEVEL SECURITY`,

    // Audit Log
    `CREATE TABLE IF NOT EXISTS eth_bank_audit_log (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        company_id UUID REFERENCES eth_companies(id),
        user_id UUID,
        action TEXT NOT NULL,
        resource_type TEXT NOT NULL,
        resource_id UUID,
        details TEXT,
        payload JSONB,
        ip_address TEXT,
        created_at TIMESTAMPTZ DEFAULT now()
    )`,
    `ALTER TABLE eth_bank_audit_log ENABLE ROW LEVEL SECURITY`,

    // Bank Accounts (legacy compatibility)
    `CREATE TABLE IF NOT EXISTS eth_bank_accounts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        company_id UUID NOT NULL REFERENCES eth_companies(id),
        bank_id UUID REFERENCES eth_banks(id),
        name TEXT NOT NULL,
        bank_name TEXT,
        iban TEXT,
        currency TEXT DEFAULT 'EUR',
        account_type TEXT DEFAULT 'CHECKING',
        account_number TEXT,
        current_balance NUMERIC(15,2) DEFAULT 0,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMPTZ DEFAULT now(),
        updated_at TIMESTAMPTZ DEFAULT now()
    )`,
    `ALTER TABLE eth_bank_accounts ENABLE ROW LEVEL SECURITY`,

    // Treasury Movements (legacy compatibility)
    `CREATE TABLE IF NOT EXISTS eth_treasury_movements (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        company_id UUID NOT NULL REFERENCES eth_companies(id),
        bank_account_id UUID REFERENCES eth_bank_accounts(id),
        booking_date TIMESTAMPTZ NOT NULL DEFAULT now(),
        value_date TIMESTAMPTZ,
        description TEXT NOT NULL,
        amount NUMERIC(15,2) NOT NULL,
        currency TEXT DEFAULT 'EUR',
        counterparty_name TEXT,
        reference TEXT,
        status TEXT DEFAULT 'PENDING',
        created_at TIMESTAMPTZ DEFAULT now()
    )`,
    `ALTER TABLE eth_treasury_movements ENABLE ROW LEVEL SECURITY`,
];

async function run() {
    console.log(`Executing ${statements.length} SQL statements via Supabase RPC...`);

    for (let i = 0; i < statements.length; i++) {
        const stmt = statements[i];
        const preview = stmt.trim().substring(0, 60).replace(/\n/g, ' ');
        try {
            const { error } = await s.rpc('exec_sql', { sql_text: stmt });
            if (error) {
                // If RPC doesn't exist, we need to use another approach
                console.log(`[${i + 1}] WARN: RPC not available, trying direct...`);
                // Supabase JS client doesn't support raw SQL without RPC
                // We'll need to inform the user
                console.log(`[${i + 1}] SKIP: ${preview}...`);
                console.log('  -> You need to run this SQL in Supabase SQL Editor');
            } else {
                console.log(`[${i + 1}] OK: ${preview}...`);
            }
        } catch (err: any) {
            console.log(`[${i + 1}] ERROR: ${err.message}`);
        }
    }

    console.log('\nDone. If RPC failed, copy database_banks_elite_v2.sql to Supabase SQL Editor.');
}

run();
