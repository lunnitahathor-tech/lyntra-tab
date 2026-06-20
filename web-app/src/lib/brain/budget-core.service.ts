import { SupabaseClient } from '@supabase/supabase-js';
import { 
    BudgetPlan, 
    BudgetVersion, 
    BudgetPeriod, 
    BudgetLine, 
    BudgetAllocation,
    BudgetScenario
} from './contracts';
import { assertBusinessTableNotUsingMaster } from '../byod/master-client-guard';

/**
 * BudgetCoreService
 * Gestión del ciclo de vida del presupuesto: Planes, Versiones, Periodos y Líneas.
 * 
 * DESIGN: Stateless & Tenant-Aware. Receives the specific client in every call or constructor.
 */
export class BudgetCoreService {
    constructor(
        private supabase: SupabaseClient,
        private tenantId: string
    ) {
        assertBusinessTableNotUsingMaster(this.supabase, 'eth_budget_plans');
    }

    // --- PLANS ---

    async createPlan(data: Partial<BudgetPlan>): Promise<BudgetPlan> {
        const { data: result, error } = await this.supabase
            .from('eth_budget_plans')
            .insert({ ...data, company_id: this.tenantId })
            .select()
            .single();

        if (error) throw error;
        return result;
    }

    async getPlans(): Promise<BudgetPlan[]> {
        const { data, error } = await this.supabase
            .from('eth_budget_plans')
            .select('*')
            .order('fiscal_year', { ascending: false });

        if (error) throw error;
        return data || [];
    }

    // --- VERSIONS & SCENARIOS ---

    async createVersion(data: Partial<BudgetVersion>): Promise<BudgetVersion> {
        const { data: result, error } = await this.supabase
            .from('eth_budget_versions')
            .insert(data)
            .select()
            .single();

        if (error) throw error;
        return result;
    }

    async createScenario(data: Partial<BudgetScenario>): Promise<BudgetScenario> {
        const { data: result, error } = await this.supabase
            .from('eth_budget_scenarios')
            .insert(data)
            .select()
            .single();

        if (error) throw error;
        return result;
    }

    // --- PERIODS ---

    /**
     * Genera automáticamente periodos mensuales para un año fiscal.
     */
    async generateMonthlyPeriods(versionId: string, companyId: string, fiscalYear: number): Promise<BudgetPeriod[]> {
        const periods: Partial<BudgetPeriod>[] = [];
        
        for (let month = 0; month < 12; month++) {
            const start = new Date(Date.UTC(fiscalYear, month, 1));
            const end = new Date(Date.UTC(fiscalYear, month + 1, 0));
            
            periods.push({
                version_id: versionId,
                company_id: companyId,
                label: start.toLocaleString('en-US', { month: 'short', year: 'numeric' }),
                start_date: start.toISOString().split('T')[0],
                end_date: end.toISOString().split('T')[0]
            });
        }

        const { data, error } = await this.supabase
            .from('eth_budget_periods')
            .insert(periods)
            .select();

        if (error) throw error;
        return data || [];
    }

    // --- LINES & ALLOCATIONS ---

    async createLine(data: Partial<BudgetLine>): Promise<BudgetLine> {
        const { data: result, error } = await this.supabase
            .from('eth_budget_lines')
            .insert(data)
            .select()
            .single();

        if (error) throw error;
        return result;
    }

    async bulkUpsertAllocations(allocations: Partial<BudgetAllocation>[]): Promise<BudgetAllocation[]> {
        const { data, error } = await this.supabase
            .from('eth_budget_allocations')
            .upsert(allocations, { onConflict: 'line_id,period_id,scenario_id' })
            .select();

        if (error) throw error;
        return data || [];
    }

    /**
     * Obtiene la matriz completa de alocaciones para una versión con su contexto.
     */
    async getVersionData(versionId: string) {
        const { data: version, error: vError } = await this.supabase
            .from('eth_budget_versions')
            .select('*, plan:eth_budget_plans(*)')
            .eq('id', versionId)
            .single();

        if (vError) throw vError;

        const [linesRes, periodsRes, scenariosRes, allocationsRes] = await Promise.all([
            this.supabase.from('eth_budget_lines').select('*').eq('version_id', versionId),
            this.supabase.from('eth_budget_periods').select('*').eq('version_id', versionId).order('start_date'),
            this.supabase.from('eth_budget_scenarios').select('*').eq('version_id', versionId),
            this.supabase.from('eth_budget_allocations').select('*').in('line_id', 
                (await this.supabase.from('eth_budget_lines').select('id').eq('version_id', versionId)).data?.map(l => l.id) || []
            )
        ]);

        return {
            version,
            plan: (version as any).plan as BudgetPlan,
            lines: linesRes.data || [],
            periods: periodsRes.data || [],
            scenarios: scenariosRes.data || [],
            allocations: allocationsRes.data || []
        };
    }
}
