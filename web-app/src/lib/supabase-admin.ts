/**
 * LYNTRA OS — Supabase Admin Client (Service Role)
 * Used server-side only. Never import in client components.
 */
import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Cache para el cliente admin
let _supabaseAdmin: SupabaseClient | null = null;

/**
 * Proxy para supabaseAdmin que permite importar el módulo en el cliente
 * sin que falle la evaluación, pero lanza error si se intenta usar fuera del servidor.
 */
export const supabaseAdmin = new Proxy({} as SupabaseClient, {
    get(_, prop) {
        if (typeof window !== 'undefined') {
            throw new Error(`[SupabaseAdmin] Error crítico: Intento de acceso a '${String(prop)}' en el cliente. Este cliente es exclusivo para Server-Side.`);
        }

        if (!_supabaseAdmin) {
            const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
            const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

            if (!url || !key) {
                console.error("[SupabaseAdmin] ERROR: Faltan variables de entorno (URL o Service Role Key).");
                throw new Error("Supabase Admin configuration missing.");
            }

            _supabaseAdmin = createClient(url, key, {
                auth: { autoRefreshToken: false, persistSession: false }
            });
        }
        
        return (_supabaseAdmin as any)[prop];
    }
});

/**
 * Safe query helper: returns data or empty array, never throws.
 */
export async function safeQuery<T = any>(
    table: string,
    builder: (query: ReturnType<typeof supabaseAdmin.from>) => any
): Promise<T[]> {
    try {
        const query = supabaseAdmin.from(table);
        const { data, error } = await builder(query);
        if (error) {
            console.warn(`[safeQuery] ${table}:`, error.message);
            return [];
        }
        return (data || []) as T[];
    } catch (e: any) {
        console.warn(`[safeQuery] ${table} exception:`, e.message);
        return [];
    }
}

/**
 * Check if a table exists (by attempting a count query).
 */
export async function tableExists(table: string): Promise<boolean> {
    const { error } = await supabaseAdmin.from(table).select('*').limit(0);
    return !error;
}
