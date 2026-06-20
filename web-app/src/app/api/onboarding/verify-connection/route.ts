/**
 * POST /api/onboarding/verify-connection
 * Verifies a client's Supabase credentials by:
 *  1. Creating a transient Supabase client with the provided credentials
 *  2. Checking which required tables exist in the client's DB
 *  3. Returning a structured result with any missing tables
 *
 * This endpoint is public (no tenant required) since it runs before onboarding.
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const REQUIRED_TABLES = [
    'brain_policy_registry',
    'brain_policy_versions',
    'brain_policy_validations',
    'eth_users',
] as const;

interface VerifyBody {
    supabaseUrl: string;
    supabaseAnonKey: string;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
    let body: VerifyBody;

    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
    }

    const { supabaseUrl, supabaseAnonKey } = body;

    // ── Basic format validation ────────────────────────────────────────────────
    if (!supabaseUrl || !supabaseAnonKey) {
        return NextResponse.json(
            { ok: false, error: 'supabaseUrl and supabaseAnonKey are required' },
            { status: 400 }
        );
    }

    if (!supabaseUrl.startsWith('https://') || !supabaseUrl.includes('.supabase.co')) {
        return NextResponse.json(
            { ok: false, error: 'Invalid Supabase URL. Expected format: https://<ref>.supabase.co' },
            { status: 400 }
        );
    }

    // ── Test connectivity ──────────────────────────────────────────────────────
    try {
        const client = createClient(supabaseUrl, supabaseAnonKey, {
            auth: { persistSession: false, autoRefreshToken: false },
        });

        // Check each required table by attempting a zero-row select
        const missingTables: string[] = [];
        const tableChecks = await Promise.allSettled(
            REQUIRED_TABLES.map(async (table) => {
                const { error } = await client.from(table).select('*').limit(0);
                if (error) {
                    // Distinguish "table not found" from "RLS blocked" 
                    // Code 42P01 = undefined_table; PGRST116 = no rows (ok)
                    // If RLS blocks us, the table still exists — count as found
                    if (
                        error.code === '42P01' ||
                        error.message?.includes('relation') ||
                        error.message?.includes('does not exist')
                    ) {
                        missingTables.push(table);
                    }
                }
            })
        );

        // Check for unexpected rejections
        const hasRejection = tableChecks.some(r => r.status === 'rejected');
        if (hasRejection) {
            return NextResponse.json({
                ok: false,
                error: 'Connection failed. Check that the URL and Anon Key are correct.',
            }, { status: 200 });
        }

        if (missingTables.length > 0) {
            return NextResponse.json({
                ok: false,
                missingTables,
                error: `Missing required tables: ${missingTables.join(', ')}. Run the tenant migration scripts first.`,
            }, { status: 200 });
        }

        return NextResponse.json({ ok: true }, { status: 200 });

    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Unknown connection error';
        return NextResponse.json({ ok: false, error: message }, { status: 200 });
    }
}
