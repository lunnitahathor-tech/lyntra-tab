import { useState, useEffect, useCallback } from 'react';
import { useTenantSupabase } from '@/hooks/useTenantSupabase';
import { BudgetCoreService } from '@/lib/brain/budget-core.service';
import { BudgetWorkflowService } from '@/lib/brain/budget-workflow.service';
import { 
    BudgetPlan, 
    BudgetVersion, 
    BudgetLine, 
    BudgetPeriod, 
    BudgetScenario, 
    BudgetAllocation,
    BudgetVersionStatus,
    BudgetLineConsumptionSummary,
    BudgetControlPolicy
} from '@/lib/brain/contracts';
import { BudgetConsumptionService } from '@/lib/treasury/services/budget-consumption.service';
import { BudgetForecastService } from '@/lib/brain/budget-forecast.service';
import { toast } from 'sonner';

export function useBudgets(companyId?: string) {
    const [plans, setPlans] = useState<BudgetPlan[]>([]);
    const [selectedPlan, setSelectedPlan] = useState<BudgetPlan | null>(null);
    const [versions, setVersions] = useState<BudgetVersion[]>([]);
    const [loading, setLoading] = useState(false);
    const [versionsLoading, setVersionsLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const { supabase, tenantId } = useTenantSupabase();

    const fetchPlans = useCallback(async () => {
        if (!companyId || !supabase) return;
        setLoading(true);
        try {
            const service = new BudgetCoreService(supabase, companyId);
            const data = await service.getPlans();
            setPlans(data);
            setError(null);
        } catch (err: any) {
            console.error("Error fetching budget plans:", err);
            setError(err);
            toast.error("Error al cargar los planes presupuestarios");
        } finally {
            setLoading(false);
        }
    }, [companyId]);

    useEffect(() => {
        fetchPlans();
    }, [fetchPlans]);

    useEffect(() => {
        if (selectedPlan && supabase) {
            const loadVersions = async () => {
                setVersionsLoading(true);
                try {
                    const { data, error } = await supabase
                        .from('eth_budget_versions')
                        .select('*')
                        .eq('plan_id', selectedPlan.id)
                        .order('version_number', { ascending: false });
                    
                    if (error) throw error;
                    setVersions(data || []);
                } catch (err) {
                    toast.error("Error al cargar versiones");
                } finally {
                    setVersionsLoading(false);
                }
            };
            loadVersions();
        } else {
            setVersions([]);
        }
    }, [selectedPlan, supabase]);

    const createPlan = async (data: Partial<BudgetPlan>) => {
        if (!companyId || !supabase) return;
        try {
            const service = new BudgetCoreService(supabase, companyId);
            const newPlan = await service.createPlan({
                ...data,
                company_id: companyId
            });
            setPlans(prev => [newPlan, ...prev]);
            toast.success("Plan presupuestario creado correctamente");
            
            // Auto-crear la versión inicial (V1)
            await createVersion({
                plan_id: newPlan.id,
                label: "Versión Inicial (Base)",
                version_number: 1,
                status: 'DRAFT'
            });

            return newPlan;
        } catch (err: any) {
            console.error("Error creating budget plan:", err);
            toast.error("Error al crear el plan presupuestario");
            throw err;
        }
    };

    const createVersion = async (data: Partial<BudgetVersion>) => {
        if (!companyId || !supabase) return;
        try {
            const service = new BudgetCoreService(supabase, companyId);
            const newVersion = await service.createVersion({
                ...data,
                company_id: companyId
            });
            if (selectedPlan && data.plan_id === selectedPlan.id) {
                setVersions(prev => [newVersion, ...prev]);
            }
            toast.success("Versión creada correctamente");
            return newVersion;
        } catch (err) {
            toast.error("Error al crear la versión");
            throw err;
        }
    };

    const createForecast = async (versionId: string, label: string, forecastMonth: number) => {
        setLoading(true);
        try {
            const forecastService = new BudgetForecastService(supabase, tenantId || "");
            const newForecast = await forecastService.createForecastFromBudget(versionId, label, forecastMonth);
            toast.success(`Forecast "${label}" creado correctamente`);
            
            // Recargar versiones manualmente
            if (selectedPlan && supabase) {
                const { data: vData } = await supabase
                    .from('eth_budget_versions')
                    .select('*')
                    .eq('plan_id', selectedPlan.id)
                    .order('version_number', { ascending: false });
                setVersions(vData || []);
            }
            
            return newForecast;
        } catch (err) {
            console.error("Error creating forecast:", err);
            toast.error("Error al crear el forecast");
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return {
        plans,
        selectedPlan,
        setSelectedPlan,
        versions,
        loading,
        versionsLoading,
        error,
        refreshPlans: fetchPlans,
        createPlan,
        createVersion,
        createForecast
    };
}

export function useBudgetMatrix(versionId?: string) {
    const [data, setData] = useState<{
        version: BudgetVersion;
        plan: BudgetPlan;
        lines: BudgetLine[];
        periods: BudgetPeriod[];
        scenarios: BudgetScenario[];
        allocations: BudgetAllocation[];
        consumption?: BudgetLineConsumptionSummary[];
        policy?: BudgetControlPolicy;
    } | null>(null);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const { supabase, tenantId } = useTenantSupabase();

    const fetchData = useCallback(async () => {
        if (!versionId || !supabase) return;
        setLoading(true);
        try {
            const service = new BudgetCoreService(supabase, tenantId || "");
            const result = await service.getVersionData(versionId);
            const consumption = await BudgetConsumptionService.getVersionConsumptionSummary(supabase, versionId);
            
            // Resolver política efectiva
            const { data: def } = await supabase
                .schema('config' as any)
                .from('setting_definitions')
                .select('id, default_value')
                .eq('namespace', 'treasury')
                .eq('key', 'budget_control_policy')
                .single();
            
            let effectivePolicy = def?.default_value;

            if (def) {
                const { data: assign } = await supabase
                    .schema('config' as any)
                    .from('setting_assignments')
                    .select('assigned_value')
                    .eq('definition_id', def.id)
                    .eq('scope_type', 'COMPANY')
                    .eq('company_id', (result as any).plan.company_id)
                    .eq('is_enabled', true)
                    .maybeSingle();
                
                if (assign) effectivePolicy = assign.assigned_value;
            }

            setData({ 
                ...result as any, 
                consumption, 
                policy: effectivePolicy as unknown as BudgetControlPolicy 
            });
        } catch (err) {
            console.error("Error fetching matrix data:", err);
            toast.error("Error al cargar la matriz de presupuesto");
        } finally {
            setLoading(false);
        }
    }, [versionId, supabase]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const saveAllocations = async (allocations: Partial<BudgetAllocation>[]) => {
        if (!supabase) return;
        setSaving(true);
        try {
            const service = new BudgetCoreService(supabase, tenantId || "");
            await service.bulkUpsertAllocations(allocations);
            toast.success("Cambios guardados correctamente");
            await fetchData(); // Refetch to get updated data
        } catch (err) {
            console.error("Error saving allocations:", err);
            toast.error("Error al guardar los cambios");
            throw err;
        } finally {
            setSaving(false);
        }
    };

    const createLine = async (lineData: Partial<BudgetLine>) => {
        if (!versionId || !supabase) return;
        try {
            const service = new BudgetCoreService(supabase, tenantId || "");
            const newLine = await service.createLine({
                ...lineData,
                version_id: versionId
            });
            await fetchData();
            toast.success("Línea presupuestaria añadida");
            return newLine;
        } catch (err) {
            console.error("Error creating line:", err);
            toast.error("Error al crear la línea");
        }
    };

    const updateStatus = async (toStatus: BudgetVersionStatus, comment?: string) => {
        if (!data?.version) return;
        setSaving(true);
        try {
            const updated = await BudgetWorkflowService.updateStatus(data.version, toStatus, comment);
            setData(prev => prev ? { ...prev, version: updated } : null);
            toast.success(`Estado actualizado a ${toStatus}`);
            return updated;
        } catch (err) {
            console.error("Error updating status:", err);
            toast.error("Error al actualizar el estado");
        } finally {
            setSaving(false);
        }
    };

    return {
        ...data,
        loading,
        saving,
        refresh: fetchData,
        saveAllocations,
        createLine,
        updateStatus
    };
}
