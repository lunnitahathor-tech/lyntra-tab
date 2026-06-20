import { SupabaseClient } from '@supabase/supabase-js';
import { 
    BudgetVersion, 
    BudgetLine, 
    BudgetPeriod, 
    BudgetAllocation,
    BudgetScenario,
    BudgetVersionType
} from './contracts';
import { BudgetCoreService } from './budget-core.service';

/**
 * BudgetForecastService
 * Lógica especializada para la creación de Forecasts a partir de snapshots
 * y mezcla de datos (Blending) entre Real y Presupuesto.
 */
export class BudgetForecastService {
    constructor(
        private supabase: SupabaseClient,
        private tenantId: string
    ) {}

    /**
     * Crea un Forecast a partir de una versión de presupuesto existente.
     * Realiza un "Snapshot" completo: Clona líneas, periodos, escenarios y alocaciones.
     */
    async createForecastFromBudget(
        sourceVersionId: string,
        label: string,
        forecastMonth: number
    ): Promise<BudgetVersion> {
        // 1. Obtener datos de la fuente
        const budgetService = new BudgetCoreService(this.supabase, this.tenantId);
        const sourceData = await budgetService.getVersionData(sourceVersionId);
        
        const client = this.supabase;

        // 2. Crear la nueva versión de tipo FORECAST
        const { data: newVersion, error: vError } = await client
            .from('eth_budget_versions')
            .insert({
                plan_id: sourceData.version.plan_id,
                company_id: sourceData.version.company_id,
                label: label,
                version_type: 'FORECAST' as BudgetVersionType,
                parent_version_id: sourceVersionId,
                forecast_month: forecastMonth,
                status: 'DRAFT',
                version_number: (sourceData.version.version_number || 0) + 1
            })
            .select()
            .single();

        if (vError) throw vError;

        // 3. Clonar Periodos (Mantienen fechas, cambian version_id)
        const newPeriods = sourceData.periods.map(p => ({
            ...p,
            id: undefined,
            version_id: newVersion.id,
            created_at: undefined,
            updated_at: undefined
        }));

        const { data: createdPeriods, error: pError } = await client
            .from('eth_budget_periods')
            .insert(newPeriods)
            .select();

        if (pError) throw pError;

        // 4. Clonar Líneas
        const newLines = sourceData.lines.map(l => ({
            ...l,
            id: undefined,
            version_id: newVersion.id,
            created_at: undefined,
            updated_at: undefined
        }));

        const { data: createdLines, error: lError } = await client
            .from('eth_budget_lines')
            .insert(newLines)
            .select();

        if (lError) throw lError;

        // 5. Clonar Escenarios
        const newScenarios = sourceData.scenarios.map(s => ({
            ...s,
            id: undefined,
            version_id: newVersion.id,
            created_at: undefined,
            updated_at: undefined
        }));

        const { data: createdScenarios, error: sError } = await client
            .from('eth_budget_scenarios')
            .insert(newScenarios)
            .select();

        if (sError) throw sError;

        // 6. Clonar Alocaciones (Requiere mapeo de nuevos IDs de líneas, periodos y escenarios)
        const lineMap = new Map(sourceData.lines.map((l, i) => [l.id, createdLines[i].id]));
        const periodMap = new Map(sourceData.periods.map((p, i) => [p.id, createdPeriods[i].id]));
        const scenarioMap = new Map(sourceData.scenarios.map((s, i) => [s.id, createdScenarios[i].id]));

        const newAllocations = sourceData.allocations.map(a => ({
            ...a,
            id: undefined,
            line_id: lineMap.get(a.line_id),
            period_id: periodMap.get(a.period_id),
            scenario_id: scenarioMap.get(a.scenario_id),
            created_at: undefined,
            updated_at: undefined
        }));

        const { error: aError } = await client
            .from('eth_budget_allocations')
            .insert(newAllocations);

        if (aError) throw aError;

        return newVersion;
    }
}



