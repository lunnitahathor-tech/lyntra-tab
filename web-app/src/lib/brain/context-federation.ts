import { lyntraSupabase } from '@/lib/supabase';
import { LyntraModule, OperationalContextSummary } from './contracts';

/**
 * Treasury Context Adapter
 * Fetches real-time financial context for Brain.
 */
export async function getTreasuryContext(entityType: string, entityId: string): Promise<any> {
    // Logic depends on entityType (pool, alert, etc.)
    if (entityType === 'bank_pool') {
        const { data: pool } = await lyntraSupabase
            .from('bank_pools')
            .select('*')
            .eq('id', entityId)
            .single();

        if (!pool) return {};

        // Get active alerts for this pool
        const { count: alertCount } = await lyntraSupabase
            .from('bank_alerts')
            .select('*', { count: 'exact', head: true })
            .eq('pool_id', entityId)
            .eq('status', 'open');

        return {
            status: pool.status || 'active',
            mainMetrics: [
                { label: 'Balance EOD', value: `$${(pool.balance_eod || 0).toLocaleString()}`, trend: 'neutral' },
                { label: 'Utilización', value: `${(pool.utilization_rate || 0)}%`, trend: (pool.utilization_rate || 0) > 80 ? 'up' : 'neutral' }
            ],
            active_risks: alertCount || 0,
            navigation_target: `/treasury/pools/${entityId}`
        };
    }

    return {};
}

/**
 * Documental Context Adapter
 */
export async function getDocumentContext(entityType: string, entityId: string): Promise<any> {
    // Placeholder for document management integration
    return {
        linked_documents: 0,
        status: 'active',
        navigation_target: `/docs/expedientes/${entityId}`
    };
}

/**
 * Federation Orchestrator
 */
export async function getOperationalContextSummary(
    sourceModule: LyntraModule,
    entityType: string,
    entityId: string
): Promise<OperationalContextSummary> {
    const summary: OperationalContextSummary = {
        entityType,
        entityId,
        status: 'unknown',
        mainMetrics: [],
        pendingTasks: 0,
        active_risks: 0,
        linked_documents: 0,
        navigation_target: '#'
    };

    try {
        switch (sourceModule) {
            case 'treasury':
                const treasuryData = await getTreasuryContext(entityType, entityId);
                Object.assign(summary, treasuryData);
                break;
            case 'document_management':
                const docData = await getDocumentContext(entityType, entityId);
                Object.assign(summary, docData);
                break;
            // Add more modules as they become available
        }
    } catch (error) {
        console.error(`[ContextFederation] Error fetching context for ${sourceModule}:`, error);
    }

    return summary;
}



