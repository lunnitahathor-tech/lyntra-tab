/**
 * LYNTRA OS — Tenant Resolution Module
 * Identifies the tenant from an incoming request using three strategies:
 *  1. Subdomain  → acme-corp.lyntra.com
 *  2. Custom header → X-Lyntra-Tenant: acme-corp
 *  3. JWT claim  → payload.tenant_slug
 *
 * All tenant credential lookups go to the Lyntra master DB,
 * never to the client's database.
 */

import { createClient } from '@supabase/supabase-js';
import { decrypt } from '@/lib/crypto';

// ── Types ─────────────────────────────────────────────────────────────────────

export type TenantContext = {
    tenantId: string;
    slug: string;
    supabaseUrl: string;
    supabaseAnonKey: string;
    /** Only available for internal/admin operations when service key is present */
    supabaseServiceKey?: string;
};

// ── Internal Lyntra Master DB client ─────────────────────────────────────────
// This client ONLY reads from the lyntra_tenants table in our own DB.
// It is intentionally separate from every client's Supabase project.

function getLyntraMasterClient() {
    const url = process.env.NEXT_PUBLIC_LYNTRA_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_LYNTRA_SUPABASE_ANON_KEY;

    if (!url || !key) {
        throw new Error(
            '[Tenant] Missing NEXT_PUBLIC_LYNTRA_SUPABASE_URL or ' +
            'NEXT_PUBLIC_LYNTRA_SUPABASE_ANON_KEY environment variables.'
        );
    }

    return createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false }
    });
}

// ── Simple JWT decode (no verification — validation happens at Supabase level) ─

function decodeJwtPayload(token: string): Record<string, unknown> | null {
    try {
        const parts = token.split('.');
        if (parts.length < 2) return null;
        const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        const json = atob(base64 + '=='.slice(0, (4 - (base64.length % 4)) % 4));
        return JSON.parse(json);
    } catch {
        return null;
    }
}

// ── Slug extraction helpers ───────────────────────────────────────────────────

function slugFromSubdomain(request: Request): string | null {
    const host = request.headers.get('host') || '';
    // Matches: acme-corp.lyntra.com or acme-corp.localhost:3000
    const match = host.match(/^([a-z0-9-]+)\.(lyntra\.com|localhost)/i);
    if (!match) return null;
    const slug = match[1];
    // Exclude "www" and "app" as reserved subdomains
    if (['www', 'app', 'api'].includes(slug)) return null;
    return slug;
}

function slugFromHeader(request: Request): string | null {
    return request.headers.get('X-Lyntra-Tenant') || null;
}

function slugFromJwt(request: Request): string | null {
    const auth = request.headers.get('Authorization');
    if (!auth?.startsWith('Bearer ')) return null;
    const token = auth.slice(7);
    const payload = decodeJwtPayload(token);
    if (!payload) return null;
    return (payload['tenant_slug'] as string) || null;
}

// ── Main resolver ─────────────────────────────────────────────────────────────

/**
 * Resolves the tenant for an incoming request.
 * Returns null if the tenant cannot be identified or is inactive.
 */
export async function resolveTenant(request: Request): Promise<TenantContext | null> {
    // 1. Determine slug using priority order
    let slug =
        slugFromSubdomain(request) ||
        slugFromHeader(request) ||
        slugFromJwt(request);

    // [Fallback for Single-Tenant / Local Development]
    if (!slug) {
        if (process.env.NODE_ENV === 'development' || !process.env.NEXT_PUBLIC_LYNTRA_SUPABASE_URL) {
            slug = 'default';
        } else {
            return null;
        }
    }

    // [Fallback to Local ENV if Master DB is not configured]
    if (!process.env.NEXT_PUBLIC_LYNTRA_SUPABASE_URL) {
        return {
            tenantId: 'default-tenant-id',
            slug: slug,
            supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
            supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
            supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
        };
    }

    // 2. Fetch tenant from Lyntra master DB
    try {
        const master = getLyntraMasterClient();

        const { data: tenant, error } = await master
            .from('lyntra_tenants')
            .select('id, slug, supabase_url, supabase_anon_key, supabase_service_key, is_active')
            .eq('slug', slug)
            .eq('is_active', true)
            .single();

        if (error || !tenant) {
            console.warn(`[Tenant] Slug "${slug}" not found or inactive:`, error?.message);
            return null;
        }

        // 3. Decrypt credentials
        const [supabaseUrl, supabaseAnonKey] = await Promise.all([
            decrypt(tenant.supabase_url),
            decrypt(tenant.supabase_anon_key),
        ]);

        let supabaseServiceKey: string | undefined;
        if (tenant.supabase_service_key) {
            supabaseServiceKey = await decrypt(tenant.supabase_service_key);
        }

        return {
            tenantId: tenant.id,
            slug: tenant.slug,
            supabaseUrl,
            supabaseAnonKey,
            supabaseServiceKey,
        };
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        console.error('[Tenant] Resolution failed:', message);
        return null;
    }
}
