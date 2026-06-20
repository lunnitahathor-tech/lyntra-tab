import { createClient } from "./client";

export { createClient };

/**
 * Compatibilidad para código antiguo que hace: import { supabase } from "@/lib/supabase"
 * Este export solo inicializa el cliente si estamos en el navegador.
 */
export const supabase = typeof window !== "undefined" ? createClient() : (null as any);
