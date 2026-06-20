import { lyntraSupabase } from '@/lib/supabase';
import { BrainCopilotProfile } from './contracts';

/**
 * Copilots Registry Service
 * Manages the vertical assistants family.
 */

export async function getAvailableCopilots(companyId?: string) {
    let query = lyntraSupabase.from('brain_copilot_profiles').select('*');

    if (companyId) {
        query = query.or(`company_id.is.null,company_id.eq.${companyId}`);
    } else {
        query = query.is('company_id', null);
    }

    const { data, error } = await query.eq('status', 'active');

    if (error) throw error;
    return data as BrainCopilotProfile[];
}

export async function getCopilotByKey(key: string, companyId?: string) {
    const { data, error } = await lyntraSupabase
        .from('brain_copilot_profiles')
        .select('*')
        .eq('copilot_key', key)
        .single();

    if (error) throw error;
    return data as BrainCopilotProfile;
}

/**
 * Resolves the best copilot based on the workload context.
 */
export async function resolveDefaultCopilot(module: string): Promise<string> {
    const mapping: { [key: string]: string } = {
        'treasury': 'treasury_copilot',
        'document_management': 'document_copilot',
        'risk': 'risk_copilot',
        'compliance': 'risk_copilot'
    };

    return mapping[module] || 'brain_general';
}



