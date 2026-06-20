import { lyntraSupabase } from '@/lib/supabase';
import {
    BrainOperationalMemoryRecord,
    BrainSimilarCaseMatch,
    MemoryType,
    ResolutionOutcome,
    OperationalContextSummary
} from './contracts';

/**
 * Operational Memory Service (V3.5A/C)
 * Handles recording and retrieving operational experiences.
 */

export interface StoreMemoryParams {
    companyId: string;
    memoryType: MemoryType;
    entityType: string;
    entityId: string;
    summary: string;
    outcome: ResolutionOutcome;
    payload: any;
    workroomId?: string;
    playbookRunId?: string;
    aiRunId?: string;
    resolutionScore?: number;
}

export async function storeOperationalMemoryRecord(params: StoreMemoryParams): Promise<BrainOperationalMemoryRecord | null> {
    const { data, error } = await lyntraSupabase
        .from('brain_memory_records')
        .insert([{
            company_id: params.companyId,
            memory_type: params.memoryType,
            entity_type: params.entityType,
            entity_id: params.entityId,
            summary: params.summary,
            outcome: params.outcome,
            memory_payload: params.payload,
            workroom_id: params.workroomId,
            source_playbook_run_id: params.playbookRunId,
            source_ai_run_id: params.aiRunId,
            resolution_score: params.resolutionScore
        }])
        .select()
        .single();

    if (error) {
        console.error('Error storing memory record:', error);
        return null;
    }

    return data as BrainOperationalMemoryRecord;
}

export async function findSimilarCases(
    companyId: string,
    context: OperationalContextSummary
): Promise<BrainSimilarCaseMatch[]> {
    // Heuristic retrieval: same entity type and similar status/risks
    // In V3.5C we start with basic filtering, can evolve to pgvector later.
    const { data, error } = await lyntraSupabase
        .from('brain_memory_records')
        .select('*')
        .eq('company_id', companyId)
        .eq('entity_type', context.entityType)
        .order('created_at', { ascending: false })
        .limit(5);

    if (error || !data) return [];

    return (data as any[]).map(record => ({
        memory_record: record as BrainOperationalMemoryRecord,
        similarity_score: 0.85, // Heuristic weight for type-match
        matching_factors: [`Coincidencia de entidad: ${context.entityType}`, 'Antecedente operacional directo']
    }));
}

export async function getEntityMemoryHistory(
    companyId: string,
    entityType: string,
    entityId: string
): Promise<BrainOperationalMemoryRecord[]> {
    const { data, error } = await lyntraSupabase
        .from('brain_memory_records')
        .select('*')
        .eq('company_id', companyId)
        .eq('entity_type', entityType)
        .eq('entity_id', entityId)
        .order('created_at', { ascending: false });

    if (error || !data) return [];
    return data as BrainOperationalMemoryRecord[];
}



