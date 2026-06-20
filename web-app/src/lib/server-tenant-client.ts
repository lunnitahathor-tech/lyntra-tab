import { NextRequest } from 'next/server';
import { getTenantClient } from './supabase-tenant';
import { resolveTenant } from './tenant';
import { SupabaseClient } from '@supabase/supabase-js';

export interface TenantServerContext {
    supabase: SupabaseClient;
    tenantId: string;
    slug: string;
}

/**
 * Resolves the tenant from a NextRequest and returns an initialized Supabase client.
 * This is the standard way to access client business data on API routes.
 */
export async function getTenantClientFromRequest(request: NextRequest): Promise<TenantServerContext> {
    // 1. Resolve tenant context from the request (Subdomain, Header, or JWT)
    const context = await resolveTenant(request);

    if (!context || !context.tenantId) {
        throw new Error('[BYOD ERROR] Could not resolve tenant from request. Ensure subdomain or tenant-slug header is present.');
    }

    // 2. Initialize the dynamic client for this tenant's project
    const supabase = await getTenantClient(context);

    if (!supabase) {
        throw new Error(`[BYOD ERROR] Failed to initialize Supabase client for tenant: ${context.slug}`);
    }

    return {
        supabase,
        tenantId: context.tenantId,
        slug: context.slug
    };
}
