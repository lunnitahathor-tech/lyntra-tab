import { lyntraSupabase } from '@/lib/supabase';
import { 
    BrainEnrichedContextPack, 
    BrainAiContextSource, 
    BrainAiContextLimits 
} from './contracts';

/**
 * Context Enrichment Service (V3.6)
 * Assembles high-precision context for specialized copilots.
 */

export async function assembleEnrichedContext(
    companyId: string,
    copilotKey: string,
    entityType: string,
    entityId: string,
    options: {
        includeGraph?: boolean,
        includeHistory?: boolean,
        depth?: number
    } = {}
): Promise<BrainAiContextSource[]> {
    const sources: BrainAiContextSource[] = [];

    // 1. Fetch Entity State
    const { data: entityData } = await lyntraSupabase
        .from(entityType === 'bank_account' ? 'eth_bank_accounts' : entityType)
        .select('*')
        .eq('id', entityId)
        .single();

    if (entityData) {
        sources.push({
            type: 'thread_state',
            id: entityId,
            content: JSON.stringify(entityData),
            metadata: { entity_type: entityType, source: 'entity_state' }
        });
    }

    // 2. Fetch Recent Related Events (Graph-lite)
    if (options.includeGraph) {
        const { data: events } = await lyntraSupabase
            .from('brain_cross_module_events')
            .select('*')
            .eq('company_id', companyId)
            .eq('entity_id', entityId)
            .order('occurred_at', { ascending: false })
            .limit(10);

        if (events) {
            sources.push({
                type: 'message',
                id: `events_${entityId}`,
                content: `Recent events for ${entityType}: ${JSON.stringify(events)}`,
                metadata: { source: 'cross_module_events' }
            });
        }
    }

    // 3. Fetch Related Documents
    const { data: docs } = await lyntraSupabase
        .from('eth_company_documents')
        .select('*')
        .eq('company_id', companyId)
        .limit(5); // In a real scenario, we'd filter by entity link

    if (docs && docs.length > 0) {
        sources.push({
            type: 'attachment',
            id: `docs_${entityId}`,
            content: `Related documents metadata: ${JSON.stringify(docs)}`,
            metadata: { source: 'document_management' }
        });
    }

    return sources;
}

export async function getCopilotContextStrategy(copilotKey: string, companyId: string): Promise<BrainEnrichedContextPack | null> {
    // In V16, this might be a static config or a DB table
    const { data } = await lyntraSupabase
        .from('brain_copilot_profiles')
        .select('context_strategy, domain')
        .eq('copilot_key', copilotKey)
        .single();

    if (!data) return null;

    return {
        id: copilotKey,
        company_id: companyId,
        copilot_key: copilotKey,
        domain: data.domain,
        sources: [
            { source_type: 'entity_state', priority: 1, required: true },
            { source_type: 'cross_module_events', priority: 2, required: false },
            { source_type: 'history', priority: 3, required: false }
        ],
        graph_depth: data.context_strategy === 'deep' ? 2 : 1,
        include_history: true,
        limits: {
            max_messages: 20,
            max_tokens: 4000,
            include_attachments: true,
            max_snapshots: 5
        }
    } as BrainEnrichedContextPack;
}



