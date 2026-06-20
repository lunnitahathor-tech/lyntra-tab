'use server'

import { createClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'
import { BankCard, CardType } from '@/types'
import { requireAuth, hasPermission } from '@/lib/rbac'

// Estructura de respuesta unificada profesional
export type ActionResponse<T = any> = {
    success: boolean;
    data?: T;
    error?: string;
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Lyntra OS Error: Missing Supabase configuration keys in .env.local')
}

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
 * --- LÓGICA DE TIPOS DE TARJETA ---
 */

export async function getCardTypes(): Promise<ActionResponse<CardType[]>> {
    try {
        const user = await requireAuth();
        if (!hasPermission(user, 'treasury', 'treasury.view')) {
             return { success: false, error: 'Acceso denegado' };
        }

        const supabase = getSupabaseClient()
        const { data, error } = await supabase
            .from('eth_card_types')
            .select('*')
            .order('name');

        if (error) throw error;
        return { success: true, data: data as CardType[] };
    } catch (err: any) {
        console.error('❌ Lyntra OS [GetCardTypes]:', err.message);
        return { success: false, error: err.message, data: [] };
    }
}

export async function createCardType(data: Partial<CardType>): Promise<ActionResponse> {
    try {
        const user = await requireAuth();
        if (!hasPermission(user, 'treasury', 'treasury.manage')) {
             return { success: false, error: 'Acceso denegado' };
        }

        const supabase = getSupabaseClient();
        const { data: createdType, error } = await supabase
            .from('eth_card_types')
            .insert({
                name: data.name,
                type: data.type,
                description: data.description,
                is_active: data.is_active ?? true,
            })
            .select()
            .single();

        if (error) throw error;

        revalidatePath('/masters/card-types');
        return { success: true, data: createdType };
    } catch (err: any) {
        return { success: false, error: err.message };
    }
}

export async function updateCardType(id: string, data: Partial<CardType>): Promise<ActionResponse> {
    try {
        const user = await requireAuth();
        if (!hasPermission(user, 'treasury', 'treasury.manage')) {
             return { success: false, error: 'Acceso denegado' };
        }

        const supabase = getSupabaseClient();
        const { data: updatedType, error } = await supabase
            .from('eth_card_types')
            .update({
                ...data,
                updated_at: new Date().toISOString(),
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        revalidatePath('/masters/card-types');
        return { success: true, data: updatedType };
    } catch (err: any) {
        return { success: false, error: err.message };
    }
}

export async function deleteCardType(id: string): Promise<ActionResponse> {
    try {
        const user = await requireAuth();
        if (!hasPermission(user, 'treasury', 'treasury.manage')) {
             return { success: false, error: 'Acceso denegado' };
        }

        const supabase = getSupabaseClient();
        const { error } = await supabase
            .from('eth_card_types')
            .delete()
            .eq('id', id);

        if (error) throw error;

        revalidatePath('/masters/card-types');
        return { success: true };
    } catch (err: any) {
        return { success: false, error: err.message };
    }
}

/**
 * --- LÓGICA DE TARJETAS BANCARIAS ---
 */

export async function getBankCards(): Promise<ActionResponse<BankCard[]>> {
    try {
        const user = await requireAuth();
        if (!hasPermission(user, 'treasury', 'treasury.view')) {
             return { success: false, error: 'Acceso denegado' };
        }

        const supabase = getSupabaseClient()
        const { data, error } = await supabase
            .from('eth_bank_cards')
            .select(`
                *,
                card_type:eth_card_types (name, type),
                account:eth_bank_accounts (bank_name, iban)
            `)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return { success: true, data: data as BankCard[] };
    } catch (err: any) {
        return { success: false, error: err.message, data: [] };
    }
}

export async function getBankAccountOptions(): Promise<ActionResponse<any[]>> {
    try {
        const user = await requireAuth();
        if (!hasPermission(user, 'treasury', 'treasury.view')) {
             return { success: false, error: 'Acceso denegado', data: [] };
        }

        const supabase = getSupabaseClient();
        const { data, error } = await supabase
            .from('eth_bank_accounts')
            .select('id, bank_name, iban')
            .order('bank_name');

        if (error) throw error;
        return { success: true, data: data || [] };
    } catch (err: any) {
        return { success: false, error: err.message, data: [] };
    }
}

export async function createBankCard(data: Partial<BankCard>): Promise<ActionResponse> {
    try {
        const user = await requireAuth();
        if (!hasPermission(user, 'treasury', 'treasury.manage')) {
             return { success: false, error: 'Acceso denegado: Se requiere nivel administrador de tesorería' };
        }

        const supabase = getSupabaseClient()
        const { data: newCard, error } = await supabase
            .from('eth_bank_cards')
            .insert({
                account_id: data.account_id,
                type_id: data.type_id,
                card_number: data.card_number,
                holder_name: data.holder_name,
                credit_limit: data.credit_limit,
                expiration_date: data.expiration_date,
                alias: data.alias,
                is_active: data.is_active ?? true
            })
            .select()
            .single();

        if (error) throw error;

        // Limpieza de caché para que la UI se actualice en todos los módulos
        revalidatePath('/banks');
        revalidatePath('/(dashboard)/banks');
        revalidatePath('/masters/cards');

        return { success: true, data: newCard };
    } catch (err: any) {
        return { success: false, error: err.message };
    }
}

export async function updateBankCard(id: string, data: Partial<BankCard>): Promise<ActionResponse> {
    try {
        const user = await requireAuth();
        if (!hasPermission(user, 'treasury', 'treasury.manage')) {
             return { success: false, error: 'Acceso denegado' };
        }

        const supabase = getSupabaseClient()
        const { data: updatedCard, error } = await supabase
            .from('eth_bank_cards')
            .update({
                ...data,
                updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        revalidatePath('/banks');
        revalidatePath('/(dashboard)/banks');

        return { success: true, data: updatedCard };
    } catch (err: any) {
        return { success: false, error: err.message };
    }
}

export async function deleteBankCard(id: string): Promise<ActionResponse> {
    try {
        const user = await requireAuth();
        if (!hasPermission(user, 'treasury', 'treasury.manage')) {
             return { success: false, error: 'Acceso denegado' };
        }

        const supabase = getSupabaseClient()
        const { error } = await supabase
            .from('eth_bank_cards')
            .delete()
            .eq('id', id);

        if (error) throw error;

        revalidatePath('/banks');
        revalidatePath('/(dashboard)/banks');

        return { success: true };
    } catch (err: any) {
        return { success: false, error: err.message };
    }
}
