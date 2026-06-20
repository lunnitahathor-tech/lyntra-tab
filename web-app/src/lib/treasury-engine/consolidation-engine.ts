
import { supabaseAdmin } from "@/lib/supabase-admin";

/**
 * Lyntra OS - Consolidation Engine
 * Aggregates financial data across multiple entities using real database sources.
 */

export interface ConsolidatedBalance {
    entityId: string;
    entityName: string;
    totalBalance: number;
    currency: string;
    accountsCount: number;
}

export interface GroupLiquidity {
    totalCash: number;
    totalDebt: number;
    totalInvestments: number;
    netPosition: number;
    currency: string;
    byEntity: ConsolidatedBalance[];
}

export class ConsolidationEngine {
    /**
     * Aggregates financial data across multiple entities from real DB
     */
    async aggregateGroupData(entities: string[]): Promise<GroupLiquidity> {
        try {
            // 1. Fetch relevant companies
            let companyQuery = supabaseAdmin
                .from("eth_companies")
                .select("id, name");

            if (entities && entities.length > 0) {
                companyQuery = companyQuery.in("id", entities);
            }

            const { data: companies, error: companyError } = await companyQuery;
            if (companyError) throw companyError;

            // 2. Fetch all bank accounts for these companies
            const companyIds = (companies || []).map(c => c.id);
            const { data: accounts, error: accountError } = await supabaseAdmin
                .from("bank_accounts")
                .select("id, company_id, current_balance, currency")
                .in("company_id", companyIds);

            if (accountError) throw accountError;

            // 3. Map balances by entity
            const byEntity: ConsolidatedBalance[] = (companies || []).map(company => {
                const companyAccounts = (accounts || []).filter(a => a.company_id === company.id);
                return {
                    entityId: company.id,
                    entityName: company.name,
                    totalBalance: companyAccounts.reduce((sum, acc) => sum + (Number(acc.current_balance) || 0), 0),
                    currency: companyAccounts[0]?.currency || "EUR",
                    accountsCount: companyAccounts.length
                };
            });

            const totalCash = byEntity.reduce((acc, curr) => acc + curr.totalBalance, 0);
            
            // 4. Fetch real debt from eth_financial_products
            const { data: loans, error: loansError } = await supabaseAdmin
                .from("eth_financial_products")
                .select("amount_limit, current_exposure")
                .in("company_id", companyIds)
                .eq("product_type", "LOAN");

            if (loansError) console.error("Error fetching loans for consolidation:", loansError);
            
            const totalDebt = (loans || []).reduce((sum, l) => sum + (Number(l.current_exposure || l.amount_limit) || 0), 0);
            const totalInvestments = 0;

            return {
                totalCash,
                totalDebt,
                totalInvestments,
                netPosition: totalCash + totalInvestments - totalDebt,
                currency: "EUR",
                byEntity
            };
        } catch (error) {
            console.error("[ConsolidationEngine] ❌ Error aggregating group data:", error);
            return {
                totalCash: 0,
                totalDebt: 0,
                totalInvestments: 0,
                netPosition: 0,
                currency: "EUR",
                byEntity: []
            };
        }
    }

    /**
     * Calculates intercompany elimination entries (placeholder for future real integration)
     */
    async getIntercompanyPositions() {
        // This will eventually query eth_intercompany_loans
        return [];
    }
}
