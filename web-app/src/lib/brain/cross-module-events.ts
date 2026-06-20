import { lyntraSupabase } from '@/lib/supabase';
import { BrainCrossModuleEvent, LyntraModule, EventSeverity } from './contracts';

/**
 * Cross-module Events Service
 * Handles ingestion and retrieval of events from Lyntra vertical modules.
 */

export interface IngestEventOptions {
    companyId: string;
    sourceModule: LyntraModule;
    eventType: string;
    severity?: EventSeverity;
    entityType: string;
    entityId: string;
    entityLabel?: string;
    threadId?: string;
    payload?: { [key: string]: any };
    navigationTarget?: string;
    visibilityScope?: 'private' | 'tenant' | 'global';
    createdBy?: string;
}

/**
 * Ingests a new event into the Brain coordination layer.
 */
export async function ingestCrossModuleEvent(options: IngestEventOptions) {
    const { error, data } = await lyntraSupabase
        .from('brain_cross_module_events')
        .insert({
            company_id: options.companyId,
            source_module: options.sourceModule,
            event_type: options.eventType,
            severity: options.severity || 'info',
            entity_type: options.entityType,
            entity_id: options.entityId,
            entity_label: options.entityLabel,
            thread_id: options.threadId,
            payload_normalized: options.payload || {},
            navigation_target: options.navigationTarget,
            visibility_scope: options.visibilityScope || 'tenant',
            created_by: options.createdBy,
            occurred_at: new (globalThis as any).Date().toISOString()
        })
        .select()
        .single();

    if (error) {
        console.error('[CrossModuleEvents] Ingestion error:', error);
        throw error;
    }

    return data as BrainCrossModuleEvent;
}

/**
 * Retrieves events for a specific entity context.
 */
export async function getEntityEvents(companyId: string, entityType: string, entityId: string) {
    const { data, error } = await lyntraSupabase
        .from('brain_cross_module_events')
        .select('*')
        .eq('company_id', companyId)
        .eq('entity_type', entityType)
        .eq('entity_id', entityId)
        .order('occurred_at', { ascending: false });

    if (error) throw error;
    return data as BrainCrossModuleEvent[];
}

/**
 * Retrieves latest events for a company (Global Activity Feed).
 */
export async function getCompanyActivityFeed(companyId: string, limit: number = 50) {
    const { data, error } = await lyntraSupabase
        .from('brain_cross_module_events')
        .select('*')
        .eq('company_id', companyId)
        .order('occurred_at', { ascending: false })
        .limit(limit);

    if (error) throw error;
    return data as BrainCrossModuleEvent[];
}



