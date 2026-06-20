import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies, headers } from "next/headers";

/**
 * Lyntra Server Client Factory (SRE Grade)
 * Diseñado para Next.js 15/16 con soporte asíncrono total.
 */
export async function createClient() {
    const cookieStore = await cookies();
    const headersList = await headers(); // Crítico: Preservar contexto para el motor de Auth

    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return cookieStore.getAll();
                },
                setAll(cookiesToSet) {
                    try {
                        cookiesToSet.forEach(({ name, value, options }) =>
                            cookieStore.set(name, value, options)
                        );
                    } catch (error) {
                        // El middleware se encarga de la persistencia real en Server Components
                    }
                },
            },
        }
    );
}