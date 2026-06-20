import { lyntraSupabase } from '@/lib/supabase';
import { 
    BudgetExecutiveSummary, 
    BudgetTrendPoint, 
    BudgetRiskAlert, 
    BudgetDashboardScope 
} from './contracts';

/**
 * Servicio para la gestión de datos del Dashboard Ejecutivo de Presupuestos.
 */
export const BudgetDashboardService = {
    /**
     * Obtiene el resumen consolidado para un ámbito específico (Grupo, Empresa, Dept, etc.)
     */
    async getExecutiveSummary(
        scopeType: BudgetDashboardScope,
        scopeId: string | null,
        versionId: string
    ): Promise<BudgetExecutiveSummary> {
        const { data, error } = await lyntraSupabase.rpc('fn_budget_executive_summary', {
            p_scope_type: scopeType,
            p_scope_id: scopeId,
            p_version_id: versionId
        });

        if (error) throw error;
        return data[0] as BudgetExecutiveSummary;
    },

    /**
     * Obtiene la serie temporal de tendencia para gráficos de evolución
     */
    async getTrendAnalysis(
        scopeType: BudgetDashboardScope,
        scopeId: string | null,
        versionId: string
    ): Promise<BudgetTrendPoint[]> {
        const { data, error } = await lyntraSupabase.rpc('fn_budget_trend_analysis', {
            p_scope_type: scopeType,
            p_scope_id: scopeId,
            p_version_id: versionId
        });

        if (error) throw error;
        return data as BudgetTrendPoint[];
    },

    /**
     * Obtiene alertas de riesgo y desviaciones críticas por área
     */
    async getRiskAnalysis(
        scopeType: BudgetDashboardScope,
        scopeId: string | null,
        versionId: string,
        limit: number = 5
    ): Promise<BudgetRiskAlert[]> {
        const { data, error } = await lyntraSupabase.rpc('fn_budget_risk_analysis', {
            p_scope_type: scopeType,
            p_scope_id: scopeId,
            p_version_id: versionId,
            p_limit: limit
        });

        if (error) throw error;
        return data as BudgetRiskAlert[];
    }
};



