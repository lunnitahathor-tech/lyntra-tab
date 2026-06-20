import { supabaseAdmin } from "@/lib/supabase-admin";
import { AccuracySummary, ForecastVarianceRecord } from "../contracts/accuracy";
import { EntityID } from "../types";

export class AccuracyService {

    /**
     * Reads accuracy calculation lines generated from DB views.
     */
    static async getAccuracyLines(companyId: EntityID, periodPrefix?: string): Promise<ForecastVarianceRecord[]> {
        let query = supabaseAdmin
            .from('vw_forecast_accuracy_lines')
            .select('*')
            .eq('company_id', companyId);
        if (periodPrefix) {
            query = query.ilike('snapshot_period', `${periodPrefix}%`);
        }

        const { data, error } = await query;
        if (error || !data) {
            throw new Error("Failed to load accuracy records");
        }

        return data as ForecastVarianceRecord[];
    }

    /**
     * Agrega el snapshot de Accuracy por periodo obteniendo un Score ponderado y una varianza neta.
     */
    static aggregateAccuracy(records: ForecastVarianceRecord[], groupByPeriod: boolean = true): AccuracySummary[] {
        const summaries: Record<string, AccuracySummary> = {};

        for (const r of records) {
            const key = groupByPeriod ? r.snapshot_period : 'ALL';

            if (!summaries[key]) {
                summaries[key] = {
                    company_id: r.company_id,
                    period: key,
                    category_id: groupByPeriod ? undefined : r.category_id,
                    total_forecast: 0,
                    total_actual: 0,
                    total_variance: 0,
                    weighted_accuracy_score: 0
                };
            }

            const sum = summaries[key];
            sum.total_forecast += Number(r.forecast_amount);
            sum.total_actual += Number(r.actual_amount);
            sum.total_variance += Number(r.variance_amount);
        }

        // Calcular el weighted score
        for (const key in summaries) {
            const sum = summaries[key];
            if (sum.total_forecast === 0) {
                sum.weighted_accuracy_score = sum.total_actual === 0 ? 100 : 0;
            } else if (Math.sign(sum.total_forecast) !== Math.sign(sum.total_actual) && sum.total_actual !== 0) {
                sum.weighted_accuracy_score = 0;
            } else {
                sum.weighted_accuracy_score = Math.max(0, 100 - (Math.abs(sum.total_variance) / Math.abs(sum.total_forecast)) * 100);
            }
        }

        return Object.values(summaries);
    }

    /**
     * Gets aggregated metrics for the dashboard.
     */
    async getMetrics(companyIds: EntityID[]): Promise<{ data: AccuracySummary[]; warnings: string[]; error: string | null }> {
        try {
            const allRecords: ForecastVarianceRecord[] = [];
            for (const cid of companyIds) {
                const lines = await AccuracyService.getAccuracyLines(cid);
                allRecords.push(...lines);
            }
            const data = AccuracyService.aggregateAccuracy(allRecords);
            return { data, warnings: [], error: null };
        } catch (e: any) {
            return { data: [], warnings: [], error: e.message };
        }
    }

    /**
     * Captures a new accuracy snapshot.
     */
    async captureSnapshot(params: { companyIds: string[]; weeks: any; groupId?: string }): Promise<{ data: boolean; error: string | null }> {
        // Placeholder implementation for API compatibility
        console.log(`Capturing accuracy snapshot for companies:`, params.companyIds);
        return { data: true, error: null };
    }
}

export const accuracyService = new AccuracyService();
