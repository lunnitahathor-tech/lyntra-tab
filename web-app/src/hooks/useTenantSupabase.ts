"use client";

/**
 * LYNTRA OS — useTenantSupabase Hook
 * Client-side hook that extracts the tenant slug from the Supabase Auth JWT
 * and returns the correctly-scoped Supabase client for that tenant.
 *
 * Why JWT approach on the browser: the middleware already validated the tenant
 * server-side, but the browser needs a way to talk directly to the tenant's
 * Supabase project (e.g., for real-time subscriptions). We resolve it via
 * the tenant slug embedded in the JWT, then call our own API to get back the
 * (non-sensitive) URL + anon key.
 */

import { useState, useEffect, useRef } from 'react';
import { createClient as createLyntraClient } from '@/lib/supabase/client';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

export interface TenantSupabaseState {
    /** The tenant-scoped Supabase client, or null while loading */
    supabase: SupabaseClient | null;
    /** The resolved tenantId from the JWT */
    tenantId: string | null;
    /** The resolved tenant slug from the JWT */
    tenantSlug: string | null;
    /** True while resolving the tenant context */
    loading: boolean;
    /** Any error that occurred during resolution */
    error: string | null;
}

// ── Simple JWT payload decoder (browser-safe, no crypto) ─────────────────────

function parseJwtPayload(token: string): Record<string, unknown> | null {
    try {
        const parts = token.split('.');
        if (parts.length < 2) return null;
        const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(atob(b64 + '=='.slice(0, (4 - (b64.length % 4)) % 4)));
    } catch {
        return null;
    }
}

// ── Client-side tenant config fetcher ─────────────────────────────────────────

interface TenantConfig {
    tenantId: string;
    slug: string;
    supabaseUrl: string;
    supabaseAnonKey: string;
}

async function fetchTenantConfig(slug: string): Promise<TenantConfig | null> {
    try {
        const res = await fetch(`/api/tenant/config?slug=${encodeURIComponent(slug)}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });
        if (!res.ok) return null;
        return res.json();
    } catch {
        return null;
    }
}

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useTenantSupabase(): TenantSupabaseState {
    const [state, setState] = useState<TenantSupabaseState>({
        supabase: null,
        tenantId: null,
        tenantSlug: null,
        loading: true,
        error: null,
    });

    // Cache client ref to avoid recreating on each render
    const clientRef = useRef<{ slug: string; client: SupabaseClient } | null>(null);

    useEffect(() => {
        let cancelled = false;

        async function resolve() {
            try {
                // 1. Get the current session from Lyntra's own Supabase Auth
                const lyntra = createLyntraClient();
                const { data: { session } } = await lyntra.auth.getSession();

                if (!session?.access_token) {
                    if (!cancelled) setState(s => ({ ...s, loading: false, error: 'No active session' }));
                    return;
                }

                // 2. Extract tenant_slug from the JWT claims
                const payload = parseJwtPayload(session.access_token);
                const tenantSlug = (payload?.['tenant_slug'] as string) || null;

                // Fallback: if no tenant_slug in JWT, treat as single-tenant (legacy mode)
                if (!tenantSlug) {
                    // Use the global Lyntra client as a fallback
                    if (!cancelled) {
                        setState({
                            supabase: lyntra as unknown as SupabaseClient,
                            tenantId: null,
                            tenantSlug: null,
                            loading: false,
                            error: null,
                        });
                    }
                    return;
                }

                // 3. Return cached client if slug hasn't changed
                if (clientRef.current?.slug === tenantSlug) {
                    if (!cancelled) {
                        setState(s => ({ ...s, loading: false }));
                    }
                    return;
                }

                // 4. Fetch tenant connection config from our own API
                const config = await fetchTenantConfig(tenantSlug);
                if (!config) {
                    if (!cancelled) {
                        setState(s => ({
                            ...s,
                            loading: false,
                            error: `Tenant "${tenantSlug}" configuration not found`,
                        }));
                    }
                    return;
                }

                // 5. Instantiate and cache the tenant client
                const tenantClient = createClient(config.supabaseUrl, config.supabaseAnonKey, {
                    auth: { persistSession: true, autoRefreshToken: true },
                    global: {
                        headers: { Authorization: `Bearer ${session.access_token}` },
                    },
                });

                clientRef.current = { slug: tenantSlug, client: tenantClient };

                if (!cancelled) {
                    setState({
                        supabase: tenantClient,
                        tenantId: config.tenantId,
                        tenantSlug: config.slug,
                        loading: false,
                        error: null,
                    });
                }
            } catch (err: unknown) {
                const message = err instanceof Error ? err.message : String(err);
                if (!cancelled) setState(s => ({ ...s, loading: false, error: message }));
            }
        }

        resolve();
        return () => { cancelled = true; };
    }, []);

    return state;
}
