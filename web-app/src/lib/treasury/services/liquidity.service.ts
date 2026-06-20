
import { SupabaseClient } from "@supabase/supabase-js";
import { GNumber, GDate, GObject, GRecord } from "../../globals";
import { LiquiditySummary, BankBalance } from "../types";
import { ServiceResult } from "../contracts";

export class LiquidityService {
    /**
     * Get global or company liquidity summary
     */
    async getSummary(supabase: SupabaseClient, allowedCompanyIds: string[], companyId?: string): Promise<ServiceResult<LiquiditySummary & { accounts: any[] }>> {
        const warnings: any[] = [];

        // Final company list to filter by
        const targetIds = companyId && allowedCompanyIds.includes(companyId) 
            ? [companyId] 
            : allowedCompanyIds;

        if (targetIds.length === 0) {
            return {
                data: {
                    available_cash: 0,
                    credit_lines_available: 0,
                    restricted_cash: 0,
                    total_liquidity: 0,
                    banks: [],
                    accounts: [],
                    currency: 'EUR',
                    last_updated: (new GDate() as any).toISOString()
                },
                warnings: ["No allowed companies found."] as any
            };
        }

        // 1. Fetch from Tenant DB (Canonical Table: bank_accounts)
        const { data: accounts, error } = await (supabase
            .from('bank_accounts')
            .select(`
                *,
                eth_companies:company_id(name)
            `)
            .in('company_id', targetIds)
            .eq('is_active', true) as any);

        if (error) {
            console.error("[LiquidityService] Error fetching data:", error);
            warnings.push(`Data source error: ${(error as any).message}`);
        }

        const safeAccounts = (accounts || []) as any[];

        // 2. Aggregations
        const availableCash = safeAccounts.reduce(
            (acc: number, curr: any) => acc + GNumber(curr.current_balance || 0),
            0
        );

        // Detailed accounts
        const detailedAccounts = safeAccounts.map((acc: any) => ({
            id: acc.id,
            bank_name: acc.bank_name || 'Desconocido',
            name: acc.name || 'Cuenta Bancaria',
            iban: acc.iban || 'N/A',
            currency: (acc.currency || 'EUR'),
            balance: GNumber(acc.current_balance || 0),
            status: acc.is_active ? 'active' : 'inactive',
            company_name: acc.eth_companies?.name || 'N/A',
            company_id: acc.company_id
        }));

        // Grouping by bank
        const bankGroups: GRecord<string, BankBalance> = {};
        safeAccounts.forEach((acc: any) => {
            const bankId = acc.bank_name || 'unknown';
            if (!bankGroups[bankId]) {
                bankGroups[bankId] = {
                    id: bankId,
                    bank_name: acc.bank_name || 'Banco Desconocido',
                    icon: (acc.bank_name || 'B').charAt(0).toUpperCase(),
                    balance: 0,
                    currency: (acc.currency || 'EUR') as any,
                    trend_pct: 0
                };
            }
            bankGroups[bankId].balance += GNumber(acc.current_balance || 0);
        });

        const result: LiquiditySummary & { accounts: any[] } = {
            available_cash: availableCash,
            credit_lines_available: 0,
            restricted_cash: 0,
            total_liquidity: availableCash,
            banks: (GObject as any).values(bankGroups),
            accounts: detailedAccounts,
            currency: 'EUR',
            last_updated: (new GDate() as any).toISOString()
        };

        return {
            data: result,
            warnings: warnings as any
        };
    }
}

export const liquidityService = new LiquidityService();
