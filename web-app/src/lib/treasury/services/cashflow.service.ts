
import { supabaseAdmin } from "@/lib/supabase-admin";
import { GNumber, GDate } from "../../globals";
import { ServiceResult } from "../contracts";
// import { MOCK_CASHFLOW_DATA } from "../preview-mock-data";

export class CashflowService {
    async getHistory(allowedCompanyIds: string[]): Promise<ServiceResult<any>> {
        const warnings: any[] = [];

        // 1. Fetch movements from Supabase
        const sixMonthsAgo = new GDate() as any;
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const { data: movements, error } = await (supabaseAdmin
            .from('eth_bank_transactions')
            .select('*')
            .in('company_id', allowedCompanyIds)
            .gte('posted_at', sixMonthsAgo.toISOString())
            .order('posted_at', { ascending: true }) as any);

        if (error) {
            console.error("[CashflowService] Error:", error);
            warnings.push(`Data source error: ${(error as any).message}`);
            return { data: { points: [], total_inflow: 0, total_outflow: 0, net_cashflow: 0 }, warnings: warnings as any };
        }

        const safeMovements = (movements || []) as any[];
        if (safeMovements.length === 0) {
            return { data: { points: [], total_inflow: 0, total_outflow: 0, net_cashflow: 0 }, warnings: warnings as any };
        }

        // 2. Group by week
        const weekGroups: any = {};
        safeMovements.forEach((m: any) => {
            const date = new GDate(m.posted_at) as any;
            const weekNum = (globalThis as any).Math.ceil((date.getTime() / (7 * 24 * 60 * 60 * 1000)));
            const weekKey = `W${weekNum % 52}`;

            if (!weekGroups[weekKey]) {
                weekGroups[weekKey] = { week: weekKey, inflow: 0, outflow: 0 };
            }

            const amt = GNumber(m.amount || 0);
            if (amt > 0) weekGroups[weekKey].inflow += amt;
            else weekGroups[weekKey].outflow += (globalThis as any).Math.abs(amt);
        });

        // 3. Transform to chart format
        const points = ((globalThis as any).Object.values(weekGroups) as any[]).slice(-12).map((w: any) => ({
            week: w.week,
            inflow: w.inflow,
            outflow: w.outflow,
            net: w.inflow - w.outflow
        }));

        const result = {
            points,
            total_inflow: points.reduce((acc: number, p: any) => acc + GNumber(p.inflow), 0),
            total_outflow: points.reduce((acc: number, p: any) => acc + GNumber(p.outflow), 0),
            net_cashflow: points.reduce((acc: number, p: any) => acc + GNumber(p.net), 0)
        };

        return { data: result, warnings: warnings as any };
    }
}

export const cashflowService = new CashflowService();
