import { SupabaseClient } from '@supabase/supabase-js';
import { safeLog } from '../safe-logger';
import { assertBusinessTableNotUsingMaster } from '../byod/master-client-guard';

export interface ForecastParams {
    companyId: string;
    forecastName: string;
    scenario?: string;
    periodStart: string;
    periodEnd: string;
}

export interface ForecastLineParams {
    forecastId: string;
    lineType: 'inflow' | 'outflow';
    category?: string;
    periodDate: string;
    expectedAmount: number;
    confidence?: number;
    sourceType?: string;
    sourceId?: string;
}

/**
 * TenantForecastingService
 * Handles forecasting data persistence exclusively on the Tenant's Supabase project.
 */
export class TenantForecastingService {
    constructor(
        private supabase: SupabaseClient,
        private tenantId: string
    ) {
        assertBusinessTableNotUsingMaster(this.supabase, 'cashflow_forecasts');
    }

    async listForecasts() {
        const { data, error } = await this.supabase
            .from('cashflow_forecasts')
            .select('*')
            .order('period_start', { ascending: false });
        
        if (error) throw error;
        return data;
    }

    async createForecast(params: ForecastParams) {
        const { data, error } = await this.supabase
            .from('cashflow_forecasts')
            .insert({
                company_id: params.companyId,
                forecast_name: params.forecastName,
                scenario: params.scenario || 'base',
                period_start: params.periodStart,
                period_end: params.periodEnd,
                status: 'draft'
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    async bulkCreateLines(lines: ForecastLineParams[]) {
        const { data, error } = await this.supabase
            .from('forecast_lines')
            .insert(lines.map(l => ({
                forecast_id: l.forecastId,
                line_type: l.lineType,
                category: l.category,
                period_date: l.periodDate,
                expected_amount: l.expectedAmount,
                confidence: l.confidence || 100,
                source_type: l.sourceType,
                source_id: l.sourceId
            })))
            .select();

        if (error) throw error;
        return data;
    }

    async getForecastDetails(id: string) {
        const { data, error } = await this.supabase
            .from('cashflow_forecasts')
            .select('*, lines:forecast_lines(*)')
            .eq('id', id)
            .single();
        
        if (error) throw error;
        return data;
    }
}
