import { lyntraSupabase } from '@/lib/supabase';
import { 
    BudgetVersion, 
    BudgetVersionStatus, 
    BudgetWorkflowLog 
} from './contracts';

/**
 * BudgetWorkflowService
 * Gestiona el ciclo de vida y aprobación de versiones presupuestarias.
 */
export class BudgetWorkflowService {
    /**
     * Actualiza el estado de una versión y registra el log.
     */
    static async updateStatus(
        version: BudgetVersion,
        toStatus: BudgetVersionStatus,
        comment?: string,
        client = lyntraSupabase
    ): Promise<BudgetVersion> {
        const fromStatus = version.status;

        // 1. Validar transición (Simple por ahora, expandible)
        if (fromStatus === toStatus) {
            return version;
        }

        // 2. Transacción: Actualizar versión + Insertar Log
        const { data: updatedVersion, error: vError } = await client
            .from('eth_budget_versions')
            .update({ 
                status: toStatus,
                updated_at: new Date().toISOString()
            })
            .eq('id', version.id)
            .select()
            .single();

        if (vError) throw vError;

        // 3. Insertar Log
        const { error: lError } = await client
            .from('eth_budget_workflow_logs')
            .insert({
                version_id: version.id,
                company_id: version.company_id,
                from_status: fromStatus,
                to_status: toStatus,
                comment: comment,
                actor_id: (await client.auth.getUser()).data.user?.id
            });

        if (lError) {
            console.error("Error creating workflow log:", lError);
            // No revertimos el estado de la versión para no bloquear la operativa, 
            // pero el log es importante. En un sistema crítico esto sería una transacción RPC o DB function.
        }

        return updatedVersion;
    }

    /**
     * Obtiene el historial de workflow para una versión.
     */
    static async getHistory(versionId: string, client = lyntraSupabase): Promise<BudgetWorkflowLog[]> {
        const { data, error } = await client
            .from('eth_budget_workflow_logs')
            .select('*')
            .eq('version_id', versionId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data || [];
    }
}



