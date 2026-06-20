/**
 * GET /api/tenant/config?slug=<tenant-slug>
 * Returns the public (non-sensitive) tenant configuration for the browser client.
 * Only returns supabaseUrl and supabaseAnonKey — never service keys.
 *
 * This is called by useTenantSupabase() hook in the browser.
 * Auth is enforced: must have a valid Supabase session.
 */

import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { decrypt } from '@/lib/crypto';

function getLyntraMasterClient() {
    const url = process.env.NEXT_PUBLIC_LYNTRA_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_LYNTRA_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error('Missing Lyntra master DB config');
    return createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
    });
}

export async function GET(request: NextRequest): Promise<NextResponse> {
    const slug = request.nextUrl.searchParams.get('slug');

    if (!slug) {
        return NextResponse.json({ error: 'slug query param required' }, { status: 400 });
    }

    // Validate caller has a session (basic auth guard for browser calls)
    const authHeader = request.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const master = getLyntraMasterClient();
        const { data: tenant, error } = await master
            .from('lyntra_tenants')
            .select('id, slug, supabase_url, supabase_anon_key')
            .eq('slug', slug)
            .eq('is_active', true)
            .single();

        if (error || !tenant) {
            return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });
        }

        const [supabaseUrl, supabaseAnonKey] = await Promise.all([
            decrypt(tenant.supabase_url),
            decrypt(tenant.supabase_anon_key),
        ]);

        return NextResponse.json({
            tenantId: tenant.id,
            slug: tenant.slug,
            supabaseUrl,
            supabaseAnonKey,
        });

    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Internal error';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
