/**
 * LYNTRA OS — Config: Setting Resolution
 * --------------------------------------
 */

import { supabaseAdmin } from "@/lib/supabase-admin";
import { 
    EffectiveSettingResolution, 
    ScopeContext, 
    SettingScopeType 
} from "@/contracts/config/settings";
import { getSettingDefinition } from "./setting-definitions";

/**
 * Resolves the effective value for a setting key based on hierarchy.
 * Priority: USER > MODULE > COMPANY > GROUP > GLOBAL
 */
export async function resolveEffectiveSetting<T = any>(
    key: string,
    context: ScopeContext = {},
    namespace: string = 'core'
): Promise<EffectiveSettingResolution<T>> {
    // 1. Fetch the definition (governance)
    const definition = await getSettingDefinition(key, namespace);
    const defaultValue = definition?.default_value ?? null;

    // 2. Build prioritized scopes
    const scopes: { type: SettingScopeType; id: string | null }[] = [];
    if (context.userId) scopes.push({ type: 'USER', id: context.userId });
    if (context.module) scopes.push({ type: 'MODULE', id: context.module });
    if (context.companyId) scopes.push({ type: 'COMPANY', id: context.companyId });
    if (context.groupId) scopes.push({ type: 'GROUP', id: context.groupId });
    scopes.push({ type: 'GLOBAL', id: null });

    // 3. Find first assignment
    for (const scope of scopes) {
        // Construct query for specific scope
        let query = supabaseAdmin
            .schema('config')
            .from('setting_assignments')
            .select('*')
            .eq('definition_id', definition?.id)
            .eq('scope_type', scope.type)
            .eq('is_enabled', true);

        if (scope.type === 'USER') query = query.eq('user_id', scope.id);
        if (scope.type === 'COMPANY') query = query.eq('company_id', scope.id);
        if (scope.type === 'GROUP') query = query.eq('group_id', scope.id);
        if (scope.type === 'MODULE') query = query.eq('module_code', scope.id);

        const { data: assignment, error } = await query.single();

        if (assignment && !error) {
            return {
                key,
                value: assignment.assigned_value as T,
                scope_type: scope.type,
                entity_id: scope.id,
                is_default: false,
                is_sensitive: definition?.is_sensitive ?? false,
                definition
            };
        }
    }

    // 4. Fallback to default
    return {
        key,
        value: defaultValue as T,
        scope_type: 'GLOBAL',
        entity_id: null,
        is_default: true,
        is_sensitive: definition?.is_sensitive ?? false,
        definition
    };
}
