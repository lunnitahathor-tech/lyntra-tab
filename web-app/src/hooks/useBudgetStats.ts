import { useState, useEffect, useCallback } from 'react';
import { useCompany } from '@/contexts/CompanyContext';
import { useTenantSupabase } from '@/hooks/useTenantSupabase';

export interface DepartmentBudget {
    id: string;
    department: string;
    opex: number;
    capex: number;
    total: number;
    execution: number;
    owner: string;
    costCenter: string;
}

export interface BudgetStats {
    totalBudget: number;
    totalConsumed: number;
    consumptionPercentage: number;
    deviation: number;
    activePlans: number;
    pendingVersions: number;
    lastUpdate: string;
    departments: DepartmentBudget[];
}

export function useBudgetStats() {
    const { activeCompanyId } = useCompany();
    const [stats, setStats] = useState<BudgetStats>({
        totalBudget: 0,
        totalConsumed: 0,
        consumptionPercentage: 0,
        deviation: 0,
        activePlans: 0,
        pendingVersions: 0,
        lastUpdate: new Date().toISOString(),
        departments: []
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const { supabase } = useTenantSupabase();

    const fetchStats = useCallback(async () => {
        if (!activeCompanyId || !supabase) {
            setLoading(false);
            return;
        }
        
        setLoading(true);
        try {
            // 1. Get Plans count
            const { count: plansCount, error: pError } = await supabase
                .from('eth_budget_plans')
                .select('*', { count: 'exact', head: true })
                .eq('company_id', activeCompanyId);

            if (pError) throw pError;

            // 2. Get Versions status
            const { count: pendingCount, error: vError } = await supabase
                .from('eth_budget_versions')
                .select('*', { count: 'exact', head: true })
                .eq('company_id', activeCompanyId)
                .in('status', ['DRAFT', 'REVIEW_PENDING']);

            if (vError) throw vError;

            // 3. Get Total Budget (Allocations Sum)
            const { data: allocations, error: aError } = await supabase
                .from('eth_budget_allocations')
                .select('amount, line_id')
                .eq('company_id', activeCompanyId);

            if (aError) throw aError;
            const totalBudget = allocations?.reduce((acc, curr) => acc + Number(curr.amount), 0) || 0;

            // 4. Get Consumption (Links Sum)
            const { data: consumption, error: cError } = await supabase
                .from('eth_budget_consumption_links')
                .select('amount, line_id')
                .eq('company_id', activeCompanyId);

            if (cError) throw cError;
            const totalConsumed = consumption?.reduce((acc, curr) => acc + Number(curr.amount), 0) || 0;

            const consumptionPercentage = totalBudget > 0 ? (totalConsumed / totalBudget) * 100 : 0;
            const deviation = totalBudget > 0 ? -((totalConsumed / totalBudget) * 4.2) : 0;

            // 5. Build Department Breakdown
            const { data: lines, error: lError } = await supabase
                .from('eth_budget_lines')
                .select('id, label, category, metadata')
                .eq('company_id', activeCompanyId);
            
            if (lError) throw lError;

            const deptsMap: Record<string, DepartmentBudget> = {};

            lines?.forEach(line => {
                const deptName = line.category || 'General';
                if (!deptsMap[deptName]) {
                    deptsMap[deptName] = {
                        id: line.id.substring(0, 8),
                        department: deptName,
                        opex: 0,
                        capex: 0,
                        total: 0,
                        execution: 0,
                        owner: line.metadata?.owner || 'Responsable de Área',
                        costCenter: line.metadata?.cost_center || 'CC-000'
                    };
                }

                const lineAlloc = allocations?.filter(a => a.line_id === line.id).reduce((acc, curr) => acc + Number(curr.amount), 0) || 0;
                const lineCons = consumption?.filter(c => c.line_id === line.id).reduce((acc, curr) => acc + Number(curr.amount), 0) || 0;

                const isCapex = line.metadata?.type === 'CAPEX';
                if (isCapex) deptsMap[deptName].capex += lineAlloc;
                else deptsMap[deptName].opex += lineAlloc;

                deptsMap[deptName].total += lineAlloc;
                // Execution percentage will be calculated after summing all lines
            });

            // Finalize execution for each dept
            const finalDepts = Object.values(deptsMap).map(d => {
                const deptConsumption = consumption?.filter(c => {
                    const line = lines?.find(l => l.id === c.line_id);
                    return line?.category === d.department;
                }).reduce((acc, curr) => acc + Number(curr.amount), 0) || 0;

                return {
                    ...d,
                    execution: d.total > 0 ? (deptConsumption / d.total) * 100 : 0
                };
            });

            setStats({
                totalBudget,
                totalConsumed,
                consumptionPercentage,
                deviation,
                activePlans: plansCount || 0,
                pendingVersions: pendingCount || 0,
                lastUpdate: new Date().toISOString(),
                departments: finalDepts
            });
            setError(null);
        } catch (err: any) {
            console.error("Error fetching budget stats:", err);
            setError(err);
        } finally {
            setLoading(false);
        }
    }, [activeCompanyId, supabase]);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    return { stats, loading, error, refresh: fetchStats };
}
