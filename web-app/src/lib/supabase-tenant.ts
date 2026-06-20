/**
 * LYNTRA OS — Dynamic Tenant lyntraSupabase Client
 * Creates and caches per-tenant lyntraSupabase clients.
 * Replaces the global singleton `import { lyntraSupabase } from '@/lib/supabase'`
 * for all operations involving client data.
 *
 * The Lyntra master client (lib/lyntraSupabase.ts) is ONLY used for lyntra_tenants
 * and internal Lyntra operations — never for client business data.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type { TenantContext } from '@/lib/tenant';

// ── Cache ─────────────────────────────────────────────────────────────────────

interface CacheEntry {
    client: SupabaseClient;
    expiresAt: number;
}

const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

/** In-memory client cache keyed by tenantId. */
const clientCache = new Map<string, CacheEntry>();

/** Removes expired entries. Called on every cache write. */
function pruneCache(): void {
    const now = Date.now();
    for (const [key, entry] of clientCache.entries()) {
        if (entry.expiresAt <= now) {
            clientCache.delete(key);
        }
    }
}

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Returns a lyntraSupabase client configured for the given tenant's database.
 * Clients are cached for 5 minutes per tenantId to avoid recreating on
 * every request.
 *
 * Usage:
 *   const lyntraSupabase = getTenantClient(tenantContext);
 *   const { data } = await lyntraSupabase.from('brain_policy_registry').select('*');
 */
export function getTenantClient(
    tenant: TenantContext,
    options?: {
        /** If true, uses the service role key (admin ops). Falls back to anon key. */
        useServiceRole?: boolean;
        /** Auth token from the end-user's JWT session (to propagate RLS). */
        accessToken?: string;
    }
): SupabaseClient {
    const cacheKey = `${tenant.tenantId}:${options?.useServiceRole ? 'admin' : 'anon'}`;

    const cached = clientCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
        return cached.client;
    }

    pruneCache();

    const key =
        options?.useServiceRole && tenant.supabaseServiceKey
            ? tenant.supabaseServiceKey
            : tenant.supabaseAnonKey;

    const client = createClient(tenant.supabaseUrl, key, {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
        },
        global: {
            headers: options?.accessToken
                ? { Authorization: `Bearer ${options.accessToken}` }
                : {},
        },
    });

    clientCache.set(cacheKey, {
        client,
        expiresAt: Date.now() + CACHE_TTL_MS,
    });

    return client;
}

/**
 * Clears the cached client for a specific tenant.
 * Call this when a tenant rotates their lyntraSupabase keys.
 */
export function invalidateTenantCache(tenantId: string): void {
    for (const key of clientCache.keys()) {
        if (key.startsWith(`${tenantId}:`)) {
            clientCache.delete(key);
        }
    }
}

/**
 * Returns the current cache size (for diagnostics / monitoring).
 */
export function getTenantCacheSize(): number {
    return clientCache.size;
}
