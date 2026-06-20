import { SupabaseClient } from '@supabase/supabase-js';
import { safeLog } from '../safe-logger';
import { assertBusinessTableNotUsingMaster } from '../byod/master-client-guard';

export interface BudgetPlanParams {
    companyId: string;
    name: string;
    description?: string;
    fiscalYear: number;
    currency?: string;
}

export interface BudgetVersionParams {
    budgetPlanId: string;
    versionName: string;
    versionNumber?: number;
}

export interface BudgetAllocationParams {
    budgetVersionId: string;
    companyId: string;
    costCenterId?: string;
    category?: string;
    periodMonth: string;
    plannedAmount: number;
    currency?: string;
}

/**
 * TenantBudgetService
 * Handles budget data persistence exclusively on the Tenant's Supabase project.
 */
export class TenantBudgetService {
    constructor(
        private supabase: SupabaseClient,
        private tenantId: string
    ) {
        assertBusinessTableNotUsingMaster(this.supabase, 'eth_budget_plans');
    }

    async listPlans() {
        const { data, error } = await this.supabase
            .from('eth_budget_plans')
            .select('*')
            .order('fiscal_year', { ascending: false });
        
        if (error) throw error;
        return data;
    }

    async createPlan(params: BudgetPlanParams) {
        const { data, error } = await this.supabase
            .from('eth_budget_plans')
            .insert({
                company_id: params.companyId,
                name: params.name,
                description: params.description,
                fiscal_year: params.fiscalYear,
                currency: params.currency || 'EUR',
                status: 'draft'
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    async createVersion(params: BudgetVersionParams) {
        const { data, error } = await this.supabase
            .from('eth_budget_versions')
            .insert({
                budget_plan_id: params.budgetPlanId,
                version_name: params.versionName,
                version_number: params.versionNumber || 1,
                status: 'draft'
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    async bulkCreateAllocations(allocations: BudgetAllocationParams[]) {
        const { data, error } = await this.supabase
            .from('eth_budget_allocations')
            .insert(allocations.map(a => ({
                budget_version_id: a.budgetVersionId,
                company_id: a.companyId,
                cost_center_id: a.costCenterId,
                category: a.category,
                period_month: a.periodMonth,
                planned_amount: a.plannedAmount,
                currency: a.currency || 'EUR'
            })))
            .select();

        if (error) throw error;
        return data;
    }

    async getPlanSummary(planId: string) {
        const { data, error } = await this.supabase
            .from('eth_budget_plans')
            .select('*, versions:eth_budget_versions(*, allocations:eth_budget_allocations(*))')
            .eq('id', planId)
            .single();
        
        if (error) throw error;
        return data;
    }
}
