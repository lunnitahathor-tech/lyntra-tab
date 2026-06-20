'use server'

import { createClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'
import { requireAuth, hasPermission } from '@/lib/rbac'

// Tipado para la respuesta unificada de Lyntra OS
type ActionResponse<T = any> = {
    success: boolean;
    data?: T;
    error?: string;
};

// Validación de seguridad de variables de entorno
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Lyntra OS Error: Missing Supabase configuration keys.')
}

/**
 * Cliente de Supabase persistente para el scope de la petición.
 * Usamos la Service Role Key para saltar RLS en acciones administrativas.
 */
function getSupabaseClient() {
    return createClient(supabaseUrl!, supabaseServiceKey!, {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false
        }
    })
}

/**
 * --- GESTIÓN DE MÉTODOS DE PAGO ---
 * Lógica profesional con manejo de estados y revalidación de caché.
 */

export async function getPaymentMethods(): Promise<ActionResponse> {
    try {
        const user = await requireAuth();
        if (!hasPermission(user, 'payments', 'payments.view')) {
             return { success: false, error: 'Acceso denegado' };
        }

        const supabase = getSupabaseClient()
        const { data, error } = await supabase
            .from('eth_payment_methods')
            .select('*')
            .order('name', { ascending: true })

        if (error) throw error;

        return { success: true, data };
    } catch (err: any) {
        console.error('❌ Lyntra Fetch Error [PaymentMethods]:', err.message);
        return { success: false, error: err.message, data: [] };
    }
}

export async function createPaymentMethod(data: {
    name: string,
    description?: string,
    is_active?: boolean
}): Promise<ActionResponse> {
    try {
        const user = await requireAuth();
        if (!hasPermission(user, 'payments', 'payments.approve')) { // Mapping creation to approve for now
             return { success: false, error: 'Acceso denegado' };
        }

        const supabase = getSupabaseClient()
        const { data: insertedData, error } = await supabase
            .from('eth_payment_methods')
            .insert({
                name: data.name,
                description: data.description,
                is_active: data.is_active ?? true
            })
            .select()
            .single();

        if (error) throw error;

        // Revalidamos la ruta del maestro y la del dashboard principal
        revalidatePath('/masters/payment-methods');
        revalidatePath('/(dashboard)/masters/payment-methods');

        return { success: true, data: insertedData };
    } catch (err: any) {
        return { success: false, error: err.message };
    }
}

export async function updatePaymentMethod(
    id: string,
    data: { name?: string, description?: string, is_active?: boolean }
): Promise<ActionResponse> {
    try {
        const user = await requireAuth();
        if (!hasPermission(user, 'payments', 'payments.approve')) {
             return { success: false, error: 'Acceso denegado' };
        }

        const supabase = getSupabaseClient()
        const { data: updatedData, error } = await supabase
            .from('eth_payment_methods')
            .update({
                ...data,
                updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        revalidatePath('/masters/payment-methods');
        revalidatePath('/(dashboard)/masters/payment-methods');

        return { success: true, data: updatedData };
    } catch (err: any) {
        return { success: false, error: err.message };
    }
}

export async function deletePaymentMethod(id: string): Promise<ActionResponse> {
    try {
        const user = await requireAuth();
        if (!hasPermission(user, 'payments', 'payments.approve')) {
             return { success: false, error: 'Acceso denegado' };
        }

        const supabase = getSupabaseClient()
        const { error } = await supabase
            .from('eth_payment_methods')
            .delete()
            .eq('id', id);

        if (error) throw error;

        revalidatePath('/masters/payment-methods');
        revalidatePath('/(dashboard)/masters/payment-methods');

        return { success: true };
    } catch (err: any) {
        return { success: false, error: err.message };
    }
}