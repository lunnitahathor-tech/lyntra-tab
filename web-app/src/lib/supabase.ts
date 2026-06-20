import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY!

if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('Missing Supabase environment variables. Check your .env.local file.')
}

/**
 * LYNTRA MASTER CLIENT
 * 
 * This client connects to the Lyntra platform database (Master).
 * IMPORTANT: Prohibited for client business data (BYOD).
 * Use only for: lyntra_tenants, platform config, internal analytics.
 */
export const lyntraSupabase = createClient(supabaseUrl, supabaseAnonKey)

/**
 * @deprecated 
 * Alias for lyntraSupabase. 
 * Use getTenantClient() for business data or getMasterClientForInternalUseOnly() for platform metadata.
 */
export const supabase = lyntraSupabase

/**
 * Provides access to the master client for strictly internal platform operations.
 * Requires a reason to aid in future audits and prevent misuse for business logic.
 */
export function getMasterClientForInternalUseOnly(reason: string) {
    console.debug(`[BYOD AUDIT] Master client requested for internal use: ${reason}`);
    return lyntraSupabase;
}
