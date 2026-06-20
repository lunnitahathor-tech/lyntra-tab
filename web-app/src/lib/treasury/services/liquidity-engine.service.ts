import { supabaseAdmin } from "@/lib/supabase-admin";
import { EntityID } from "../types";
import {
    LiquidityPositionRecord,
    LiquidityEngineConfig,
    LiquidityPolicy,
    LiquidityCoverageProposal,
    LiquidityGroupSummary
} from "../contracts/liquidity";
import { LiquidityHorizon, LiquidityScenario, IntercompanyPriority } from "../enums";
import { toLiquidityPolicyDomain } from "../mappers/liquidity";

export class LiquidityEngineService {

    /**
     * Retrieves the Liquidity Policy for a company. Returns a default if none exists.
     */
    static async getPolicy(companyId: EntityID): Promise<LiquidityPolicy> {
        const { data, error } = await supabaseAdmin
            .from('eth_liquidity_policies')
            .select('*')
            .eq('company_id', companyId)
            .single();

        if (error || !data) {
            // Return conservative default if no policy is set yet
            return {
                id: 'default',
                company_id: companyId,
                base_currency: 'EUR',
                min_operational_buffer: 0,
                restricted_cash: 0,
                max_mobilizable_pct: 100,
                stress_multiplier: 1.5
            };
        }

        return toLiquidityPolicyDomain(data);
    }

    /**
     * Calculates the explicit liquidity position for a given company under specific conditions.
     */
    static async calculateCompanyPosition(
        companyId: EntityID,
        config: LiquidityEngineConfig
    ): Promise<LiquidityPositionRecord> {

        // 1. Get Policy
        const policy = await this.getPolicy(companyId);

        // 2. Get Gross Cash (Sum of operational bank accounts balances)
        const { data: accounts } = await supabaseAdmin
            .from('eth_bank_products')
            .select('current_balance')
            .eq('company_id', companyId)
            .eq('product_type', 'ACCOUNT');

        const grossCash = (accounts || []).reduce((acc, row) => acc + Number(row.current_balance || 0), 0);

        // 3. Get Committed Liquidity
        // 3.1 Unsettled/Approved outgoing Intercompany Operations
        const { data: icOps } = await supabaseAdmin
            .from('eth_intercompany_operations')
            .select('amount')
            .eq('source_company_id', companyId)
            .in('status', ['PROPOSED', 'APPROVED', 'EXECUTED']);

        const icCommitted = (icOps || []).reduce((acc, row) => acc + Number(row.amount || 0), 0);

        // 3.2 Short-term critical forecast outgoing (Simplified definition for now)
        const days = config.horizon === LiquidityHorizon.DAYS_7 ? 7 : (config.horizon === LiquidityHorizon.DAYS_30 ? 30 : 90);
        const horizonDate = new Date();
        horizonDate.setDate(horizonDate.getDate() + days);

        // In a real scenario, we would only take the "committed" category forecasts
        const { data: forecasts } = await supabaseAdmin
            .from('cf_forecast_lines')
            .select('amount')
            .eq('company_id', companyId)
            .lt('amount', 0)
            .lte('due_date', horizonDate.toISOString().split('T')[0]);

        const forecastCommitted = (forecasts || []).reduce((acc, row) => acc + Math.abs(Number(row.amount || 0)), 0);

        const totalCommitted = icCommitted + forecastCommitted;

        // 4. Calculate restrictions based on Scenario
        const baseBuffer = policy.min_operational_buffer;

        let activeBuffer = baseBuffer;
        let activeRestricted = policy.restricted_cash;

        if (config.scenario === LiquidityScenario.CONSERVATIVE) {
            activeBuffer = baseBuffer * 1.2;
        } else if (config.scenario === LiquidityScenario.STRESS) {
            activeBuffer = baseBuffer * policy.stress_multiplier;
            // In stress, we might consider 10% of gross cash as additionally immobile
            activeRestricted = activeRestricted + (grossCash * 0.1);
        }

        // 5. Calculate Metrics
        const netAvailable = grossCash - activeRestricted - totalCommitted;

        // Mobilizable is capped by max_mobilizable_pct
        const rawMobilizable = Math.max(0, netAvailable - activeBuffer);
        const mobilizable = rawMobilizable * (policy.max_mobilizable_pct / 100);

        const fundingNeed = Math.max(0, activeBuffer + totalCommitted - (grossCash - activeRestricted));
        const surplus = Math.max(0, netAvailable - activeBuffer);

        return {
            company_id: companyId,
            currency: policy.base_currency,
            horizon: config.horizon,
            scenario: config.scenario,
            timestamp: new Date().toISOString(),
            gross_cash: grossCash,
            restricted_cash: activeRestricted,
            committed_liquidity: totalCommitted,
            operational_buffer: activeBuffer,
            net_available_liquidity: netAvailable,
            mobilizable_liquidity: mobilizable,
            funding_need: fundingNeed,
            liquidity_surplus: surplus
        };
    }

    /**
     * Generates coverage proposals for a group by matching donors with receivers.
     */
    static async generateCoverageProposals(groupId: EntityID, config: LiquidityEngineConfig): Promise<LiquidityCoverageProposal[]> {

        // 1. Get all companies in Group
        const { data: companies, error } = await supabaseAdmin
            .from('eth_companies')
            .select('id')
            .eq('group_id', groupId);

        if (error || !companies) return [];

        // 2. Calculate position for all
        const positions = await Promise.all(
            companies.map(c => this.calculateCompanyPosition(c.id, config))
        );

        // 3. Classify Donors and Receivers
        const donors = positions.filter(p => p.mobilizable_liquidity > 0).sort((a, b) => b.mobilizable_liquidity - a.mobilizable_liquidity);
        const receivers = positions.filter(p => p.funding_need > 0).sort((a, b) => b.funding_need - a.funding_need);

        // 4. Greedy match
        const proposals: LiquidityCoverageProposal[] = [];

        let donorIdx = 0;
        let receiverIdx = 0;

        // Clone amounts since we mutate them during matching
        const donorAvailable = donors.map(d => d.mobilizable_liquidity);
        const receiverNeed = receivers.map(r => r.funding_need);

        while (donorIdx < donors.length && receiverIdx < receivers.length) {
            const donor = donors[donorIdx];
            const receiver = receivers[receiverIdx];

            const available = donorAvailable[donorIdx];
            const need = receiverNeed[receiverIdx];

            // Cant mix currencies in simple proposal matching
            if (donor.currency !== receiver.currency) {
                // For simplicity, skip. In real B-0.3-02 we might FX convert.
                receiverIdx++;
                continue;
            }

            const transferAmount = Math.min(available, need);

            if (transferAmount > 0) {
                proposals.push({
                    source_company_id: donor.company_id,
                    target_company_id: receiver.company_id,
                    amount: transferAmount,
                    currency: donor.currency,
                    horizon: config.horizon,
                    reason: `Automatically proposed to cover ${config.horizon} deficit under ${config.scenario} scenario.`,
                    priority: IntercompanyPriority.NORMAL
                });
            }

            donorAvailable[donorIdx] -= transferAmount;
            receiverNeed[receiverIdx] -= transferAmount;

            if (donorAvailable[donorIdx] <= 0) donorIdx++;
            if (receiverNeed[receiverIdx] <= 0) receiverIdx++;
        }

        return proposals;
    }
}
