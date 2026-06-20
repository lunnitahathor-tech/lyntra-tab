/**
 * LYNTRA OS — Audit Master Business Data
 * 
 * This script queries the master database to detect the volume of 
 * business data sitting in tables that should be in the tenant.
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import path from 'path';

// Load .env.local
dotenv.config({ path: path.join(process.cwd(), '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Error: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be defined in .env.local');
    process.exit(1);
}

const lyntraSupabase = createClient(supabaseUrl, supabaseAnonKey);

const tablesToCheck = [
    'eth_users',
    'eth_companies',
    'eth_bank_accounts',
    'eth_bank_transactions',
    'eth_ai_logs',
    'eth_ai_extractions',
    'brain_policy_registry',
    'brain_policy_versions',
    'brain_automation_rules',
    'brain_jobs',
    'eth_budget_plans',
    'eth_matching_runs'
];

async function runAudit() {
    console.log('--- MASTER BUSINESS DATA AUDIT ---');

    const results = [];

    for (const table of tablesToCheck) {
        try {
            const { count, error } = await lyntraSupabase
                .from(table)
                .select('*', { count: 'exact', head: true });

            if (!error) {
                results.push({
                    table,
                    rowCount: count || 0,
                    status: (count || 0) > 0 ? 'LEAK DETECTED' : 'CLEAN'
                });
            } else if (error.code === '42P01') {
                results.push({ table, rowCount: 'Not Found', status: 'OK (Internal Table)' });
            } else {
                results.push({ table, rowCount: 'Error', status: error.message });
            }
        } catch (err: any) {
            results.push({ table, rowCount: 'Error', status: err.message });
        }
    }

    console.table(results);
    console.log('--- AUDIT COMPLETE ---');
}

runAudit();
