/**
 * POST /api/onboarding/register-tenant
 * Encrypts credentials and saves a new tenant to the Lyntra master DB.
 * Called only after /api/onboarding/verify-connection succeeds.
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { encrypt } from '@/lib/crypto';

interface RegisterBody {
    companyName: string;
    slug: string;
    supabaseUrl: string;
    supabaseAnonKey: string;
    supabaseServiceKey?: string;
}

function getLyntraMasterAdminClient() {
    const url = process.env.NEXT_PUBLIC_LYNTRA_SUPABASE_URL;
    const key = process.env.LYNTRA_SUPABASE_SERVICE_KEY; // service role for writes
    if (!url || !key) throw new Error('Missing Lyntra master DB admin config');
    return createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
    });
}

const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,46}[a-z0-9]$/;

export async function POST(request: NextRequest): Promise<NextResponse> {
    let body: RegisterBody;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
    }

    const { companyName, slug, supabaseUrl, supabaseAnonKey, supabaseServiceKey } = body;

    // ── Validate ───────────────────────────────────────────────────────────────
    if (!companyName?.trim() || !slug || !supabaseUrl || !supabaseAnonKey) {
        return NextResponse.json({ error: 'companyName, slug, supabaseUrl and supabaseAnonKey are required' }, { status: 400 });
    }

    if (!SLUG_RE.test(slug)) {
        return NextResponse.json({
            error: 'Slug must be 3-48 characters, lowercase letters, numbers and hyphens only.',
        }, { status: 400 });
    }

    // ── Encrypt credentials ────────────────────────────────────────────────────
    let encryptedUrl: string, encryptedAnonKey: string, encryptedServiceKey: string | undefined;
    try {
        [encryptedUrl, encryptedAnonKey] = await Promise.all([
            encrypt(supabaseUrl),
            encrypt(supabaseAnonKey),
        ]);
        if (supabaseServiceKey) {
            encryptedServiceKey = await encrypt(supabaseServiceKey);
        }
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        console.error('[register-tenant] Encryption failed:', message);
        return NextResponse.json({ error: 'Failed to encrypt credentials. Check LYNTRA_ENCRYPTION_KEY.' }, { status: 500 });
    }

    // ── Persist to Lyntra master DB ────────────────────────────────────────────
    try {
        const master = getLyntraMasterAdminClient();

        const { data, error } = await master
            .from('lyntra_tenants')
            .insert([{
                slug,
                company_name: companyName.trim(),
                supabase_url: encryptedUrl,
                supabase_anon_key: encryptedAnonKey,
                supabase_service_key: encryptedServiceKey ?? null,
                onboarded_at: new Date().toISOString(),
                is_active: true,
            }])
            .select('id, slug, company_name')
            .single();

        if (error) {
            if (error.code === '23505') { // unique violation
                return NextResponse.json({ error: `Slug "${slug}" is already taken. Choose another subdomain.` }, { status: 409 });
            }
            throw error;
        }

        return NextResponse.json({ ok: true, tenant: data }, { status: 201 });

    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        console.error('[register-tenant] DB insert failed:', message);
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
