/**
 * LYNTRA OS — Config: Setting Definitions (Registry)
 * -----------------------------------------------
 */

import { supabaseAdmin } from "@/lib/supabase-admin";
import { SettingDefinition } from "@/contracts/config/settings";

/**
 * Fetches a setting definition from the registry.
 */
export async function getSettingDefinition(key: string, namespace: string = 'core'): Promise<SettingDefinition | null> {
    try {
        const { data, error } = await supabaseAdmin
            .schema('config')
            .from('setting_definitions')
            .select('*')
            .eq('namespace', namespace)
            .eq('key', key)
            .single();

        if (error) return null;
        return data as SettingDefinition;
    } catch (err) {
        console.error(`[config] Failed to fetch definition for ${namespace}:${key}`, err);
        return null;
    }
}

/**
 * Registers or updates a setting definition.
 * (Governance only)
 */
export async function upsertSettingDefinition(def: Partial<SettingDefinition>): Promise<void> {
    if (!def.key || !def.namespace) throw new Error("Key and Namespace are required.");
    
    const { error } = await supabaseAdmin
        .schema('config')
        .from('setting_definitions')
        .upsert({
            ...def,
            value_type: def.value_type || 'string',
            default_value: def.default_value ?? "",
            allowed_scopes: def.allowed_scopes || ['GLOBAL'],
            updated_at: new Date().toISOString()
        }, { onConflict: 'namespace,key' });

    if (error) throw error;
}
