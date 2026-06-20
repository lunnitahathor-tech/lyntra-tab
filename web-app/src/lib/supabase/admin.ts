import { createClient } from "@supabase/supabase-js";

/**
 * Service Role Supabase Client
 * Used for backend API routes where auth is manually validated via requireAuth().
 * Bypasses RLS, so tenant isolation MUST be enforced manually via `.in('company_id', allowedCompanyIds)`.
 */
export function getSupabaseAdmin() {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
        throw new Error("Missing Supabase environment variables");
    }

    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY,
        {
            auth: { persistSession: false },
            global: { headers: { "X-Client-Info": "lyntra-admin" } },
        }
    );
}
