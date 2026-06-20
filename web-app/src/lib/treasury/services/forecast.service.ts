
import { SupabaseClient } from "@supabase/supabase-js";
import { GNumber, GDate } from "../../globals";
import { ServiceResult } from "../contracts";
import { liquidityService } from "./liquidity.service";
import { TreasuryTimeUtils } from "../utils";
import { assertBusinessTableNotUsingMaster } from "../../byod/master-client-guard";

export class ForecastService {
    async getProjection(supabase: SupabaseClient, allowedCompanyIds: string[], companyId?: string): Promise<ServiceResult<any>> {
        assertBusinessTableNotUsingMaster(supabase, 'cf_forecast_lines');
        const warnings: any[] = [];

        // 1. Get Opening Balance from current liquidity
        const { data: liquidity } = await liquidityService.getSummary(supabase, allowedCompanyIds, companyId);
        const openingBalance = GNumber(liquidity?.available_cash || 0);

        // 2. Fetch Forecast Items from Tenant DB
        const targetIds = companyId && allowedCompanyIds.includes(companyId) ? [companyId] : allowedCompanyIds;
        
        const { data: items, error } = await (supabase
            .from('cf_forecast_lines')
            .select('*')
            .in('company_id', targetIds)
            .gte('due_date', (new GDate() as any).toISOString().split('T')[0]) as any);

        if (error) {
            console.error("[ForecastService] Error:", error);
            warnings.push(`Data source error: ${(error as any).message}`);
        }

        const forecastItems = (items || []) as any[];

        // 3. Project 13 weeks frontier
        const weeks: any[] = [];
        let runningBalance = openingBalance;

        // Current date for comparison
        const today = new GDate() as any;
        today.setHours(0, 0, 0, 0);

        for (let i = 0; i < 13; i++) {
            const weekStart = new GDate() as any;
            weekStart.setDate(today.getDate() + (i * 7));
            const weekEnd = new GDate() as any;
            weekEnd.setDate(weekStart.getDate() + 7);

            // Filter items that fall within this specific week bucket
            const itemsInWeek = forecastItems.filter((item: any) => {
                const due = new GDate(item.due_date) as any;
                return due >= weekStart && due < weekEnd;
            });

            const weekInflow = itemsInWeek
                .filter((item: any) => GNumber(item.amount) > 0)
                .reduce((acc: number, item: any) => acc + GNumber(item.amount), 0);

            const weekOutflow = itemsInWeek
                .filter((item: any) => GNumber(item.amount) < 0)
                .reduce((acc: number, item: any) => acc + GNumber(item.amount), 0);

            runningBalance += (weekInflow + weekOutflow);

            weeks.push({
                week: TreasuryTimeUtils.getWeekLabel(weekStart),
                value: runningBalance,
                inflow: weekInflow,
                outflow: weekOutflow,
                is_current: i === 0,
                date: weekStart.toISOString(),
                item_count: itemsInWeek.length
            });
        }

        const result = {
            weeks,
            opening_balance: openingBalance,
            closing_balance: runningBalance,
            last_updated: (new GDate() as any).toISOString(),
            metadata: {
                real_data: true,
                forecast_items_count: forecastItems.length,
                horizon_weeks: 13,
                company_id_filtered: companyId || 'ALL'
            }
        };

        return { data: result, warnings: warnings as any };
    }
}

export const forecastService = new ForecastService();
