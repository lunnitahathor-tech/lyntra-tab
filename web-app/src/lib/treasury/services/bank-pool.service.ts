import { supabaseAdmin } from "@/lib/supabase-admin";
import {
    BankProductExposureRecord,
    BankExposureRecord,
    BankPoolSummary,
    BankPoolFilterInput,
    BankStructuralSummary,
    BankCostSummary,
    BankPoolScenarioInput,
    BankPoolScenarioResult,
    BankPoolStrategicSummary,
    BankPoolSensitivityResult,
    BankPoolRefinancingOption,
    BankPoolImpactMetric,
    BankPoolScenarioAction
} from "../contracts/bank-pool";
import { EntityID } from "../types";
import { toBankProductExposureDomain, toBankMaturityDomain } from "../mappers/bank-pool";
import { GNumber, GDate, GMath, GArray, GError, GJSON } from "@/lib/globals";
import { resolveEffectiveSetting } from "@/lib/settings";

export class BankPoolService {

    /**
     * Retrieve individual bank products exposure, with utilization calculations
     */
    static async getProductsExposure(filters?: BankPoolFilterInput): Promise<BankProductExposureRecord[]> {
        let query = supabaseAdmin
            .from('eth_bank_products')
            .select('*')
            .eq('is_active', true);

        if (filters?.company_id) query = query.eq('company_id', filters.company_id);
        if (filters?.bank_name) query = query.eq('bank_name', filters.bank_name);
        if (filters?.product_type) query = query.eq('product_type', filters.product_type);
        if (filters?.currency) query = query.eq('currency', filters.currency);

        const { data, error } = await query;
        if (error || !data) throw new GError("Failed to fetch bank products exposure: " + (error as any)?.message);

        return (data as any).map(toBankProductExposureDomain);
    }

    /**
     * Group products by Bank to show the consolidated exposure per entity
     */
    static async getBankExposures(filters?: BankPoolFilterInput): Promise<BankExposureRecord[]> {
        const products = await this.getProductsExposure(filters);

        const exposures = new Map<string, BankExposureRecord>();

        for (const prod of products) {
            // Uniquely identify a bank cluster by its name and currency
            const key = `${prod.bank_name}_${prod.currency}`;

            if (!exposures.has(key)) {
                exposures.set(key, {
                    group_id: 'GLOBAL',
                    bank_name: prod.bank_name,
                    currency: prod.currency,
                    total_balance: 0,
                    total_credit_limit: 0,
                    total_available: 0,
                    utilization_pct: 0,
                    weighted_avg_cost: 0,
                    active_product_count: 0,
                    critical_maturities_count: 0,
                    associated_companies: []
                });
            }

            const exp = exposures.get(key)!;
            exp.total_balance += prod.current_balance;
            exp.total_credit_limit += prod.credit_limit;
            exp.total_available += prod.available_balance;
            exp.active_product_count += 1;

            if (!exp.associated_companies.includes(prod.company_id)) {
                (exp.associated_companies as any).push(prod.company_id);
            }

            // Simplistic tracking of critical maturities (e.g. <= 30 days)
            if (prod.maturity_date) {
                const diffDays = ((new GDate(prod.maturity_date) as any).getTime() - GDate.now()) / (1000 * 3600 * 24);
                if (diffDays <= 30) {
                    exp.critical_maturities_count += 1;
                }
            }
        }

        // Post process to calculate utilization pct for the bank as a whole
        for (const exp of exposures.values()) {
            if (exp.total_credit_limit > 0 && exp.total_balance < 0) {
                exp.utilization_pct = GMath.min(100, GMath.max(0, (GMath.abs(exp.total_balance) / exp.total_credit_limit) * 100));
            }
            // weighted_avg_cost normally needs cross calculation against interest rates, simplified here
        }

        return (GArray.from(exposures.values()) as any);
    }

    /**
     * Executive Pool Summary
     */
    static async getPoolSummary(filters?: BankPoolFilterInput): Promise<BankPoolSummary> {
        const banks = await this.getBankExposures(filters);

        let total_gross = 0;
        let total_limit = 0;
        let total_available = 0;
        let critical_maturities = 0;

        for (const b of (banks as any)) {
            total_gross += b.total_balance;
            total_limit += b.total_credit_limit;
            total_available += b.total_available;
            critical_maturities += b.critical_maturities_count;
        }

        let util_pct = 0;
        if (total_limit > 0 && total_gross < 0) {
            util_pct = (GMath.abs(total_gross) / total_limit) * 100;
        }

        return {
            group_id: 'GLOBAL',
            currency: 'EUR',
            pool_total_gross: total_gross,
            pool_total_limit: total_limit,
            pool_available: total_available,
            utilization_pct: util_pct,
            weighted_avg_cost: 0,
            variable_rate_pct: 0,
            critical_maturities_count: critical_maturities,
            banks_at_risk_count: (banks as any).filter((b: any) => b.utilization_pct > 80).length,
            mobilizable_liquidity_total: 0
        };
    }

    /**
     * Get detailed maturity records
     */
    static async getMaturityRecords(filters?: BankPoolFilterInput) {
        let query = supabaseAdmin
            .from('eth_bank_products')
            .select('*')
            .eq('is_active', true)
            .not('maturity_date', 'is', null);

        if (filters?.company_id) query = query.eq('company_id', filters.company_id);
        if (filters?.bank_name) query = query.eq('bank_name', filters.bank_name);

        const { data, error } = await query;
        if (error || !data) throw new GError("Failed to fetch maturity records: " + (error as any)?.message);

        const now = GDate.now();

        // Resolve Risk Parameters from Config
        const warningThreshold = await resolveEffectiveSetting<number>('bank_utilization_warning', { companyId: filters?.company_id });
        const criticalMaturityDays = await resolveEffectiveSetting<number>('recon_date_proximity', { companyId: filters?.company_id }); // Using proximity as proxy or could add new key

        const records = (data as any).map((row: any) => {
            const mDate = (new GDate(row.maturity_date) as any).getTime();
            const diffDays = GMath.ceil((mDate - now) / (1000 * 3600 * 24));

            let bucket: any = 'LOW_RISK';
            let risk: any = 'LOW';

            if (diffDays < 0) {
                bucket = 'OVERDUE';
                risk = 'CRITICAL';
            } else if (diffDays <= 7) {
                bucket = 'IMMEDIATE_7D';
                risk = 'CRITICAL';
            } else if (diffDays <= (criticalMaturityDays.value || 30)) {
                bucket = `HIGH_RISK_${criticalMaturityDays.value}D`;
                risk = 'HIGH';
            } else if (diffDays <= 60) {
                bucket = 'MEDIUM_RISK_60D';
                risk = 'MEDIUM';
            } else if (diffDays <= 90) {
                bucket = 'MONITOR_90D';
                risk = 'LOW';
            }

            return {
                product_id: row.id,
                product_name: row.name,
                bank_name: row.bank_name,
                company_id: row.company_id,
                currency: row.currency,
                amount: GMath.abs(row.current_balance),
                maturity_date: row.maturity_date,
                days_remaining: diffDays,
                maturity_bucket: bucket,
                risk_level: risk,
                is_critical: diffDays <= (criticalMaturityDays.value || 30) && diffDays >= 0,
                is_overdue: diffDays < 0,
                status: row.is_active ? 'ACTIVE' : 'INACTIVE'
            };
        });

        if (filters?.days_remaining_max !== undefined) {
            return (records as any).filter((r: any) => r.days_remaining <= filters.days_remaining_max!);
        }

        return (records as any).sort((a: any, b: any) => a.days_remaining - b.days_remaining);
    }

    /**
     * Get aggregated maturity summary
     */
    static async getMaturitySummary(filters?: BankPoolFilterInput) {
        const records = await this.getMaturityRecords(filters);

        const summary: any = {
            overdue_count: 0,
            overdue_amount: 0,
            critical_7d_count: 0,
            critical_30d_amount: 0,
            maturities_90d_amount: 0,
            banks_with_critical_maturities: new Set<string>(),
            companies_with_critical_maturities: new Set<string>(),
            buckets: [
                { bucket: 'OVERDUE', count: 0, total_amount: 0 },
                { bucket: 'IMMEDIATE_7D', count: 0, total_amount: 0 },
                { bucket: 'HIGH_RISK_30D', count: 0, total_amount: 0 },
                { bucket: 'MEDIUM_RISK_60D', count: 0, total_amount: 0 },
                { bucket: 'MONITOR_90D', count: 0, total_amount: 0 },
                { bucket: 'LOW_RISK', count: 0, total_amount: 0 }
            ]
        };

        for (const record of (records as any)) {
            if (record.is_overdue) {
                summary.overdue_count++;
                summary.overdue_amount += record.amount;
            }
            if (record.days_remaining >= 0 && record.days_remaining <= 7) {
                summary.critical_7d_count++;
            }
            if (record.days_remaining >= 0 && record.days_remaining <= 30) {
                summary.critical_30d_amount += record.amount;
                summary.banks_with_critical_maturities.add(record.bank_name);
                summary.companies_with_critical_maturities.add(record.company_id);
            }
            if (record.days_remaining >= 0 && record.days_remaining <= 90) {
                summary.maturities_90d_amount += record.amount;
            }

            const b = summary.buckets.find((bk: any) => bk.bucket === record.maturity_bucket);
            if (b) {
                b.count++;
                b.total_amount += record.amount;
            }
        }

        return {
            ...summary,
            banks_with_critical_maturities: GArray.from(summary.banks_with_critical_maturities),
            companies_with_critical_maturities: GArray.from(summary.companies_with_critical_maturities)
        };
    }

    /**
     * Get structural distribution
     */
    static async getStructuralSummary(filters?: BankPoolFilterInput): Promise<BankStructuralSummary> {
        const products = await this.getProductsExposure(filters);

        const productMap = new Map<string, any>();
        const bankMap = new Map<string, any>();
        let totalVolume = 0;
        let activeCount = 0;

        for (const prod of products) {
            const amount = GMath.abs(prod.current_balance);
            totalVolume += amount;
            activeCount++;

            // By Product Type
            if (!productMap.has(prod.product_type)) {
                productMap.set(prod.product_type, {
                    dimension: 'PRODUCT',
                    bucket_key: prod.product_type,
                    bucket_label: prod.product_type.replace(/_/g, ' '),
                    volume_amount: 0,
                    volume_currency: prod.currency,
                    percentage_of_total: 0,
                    product_count: 0
                });
            }
            const pDist = productMap.get(prod.product_type);
            pDist.volume_amount += amount;
            pDist.product_count++;

            // By Bank
            if (!bankMap.has(prod.bank_name)) {
                bankMap.set(prod.bank_name, {
                    dimension: 'BANK',
                    bucket_key: prod.bank_name,
                    bucket_label: prod.bank_name,
                    volume_amount: 0,
                    volume_currency: prod.currency,
                    percentage_of_total: 0,
                    product_count: 0
                });
            }
            const bDist = bankMap.get(prod.bank_name);
            bDist.volume_amount += amount;
            bDist.product_count++;
        }

        let largestProductBucket = 'NONE';
        let largestBank = 'NONE';
        let maxProdVol = 0;
        let maxBankVol = 0;

        const distribution_by_product = (GArray.from(productMap.values()) as any).map((d: any) => {
            d.percentage_of_total = totalVolume > 0 ? (d.volume_amount / totalVolume) * 100 : 0;
            if (d.volume_amount > maxProdVol) {
                maxProdVol = d.volume_amount;
                largestProductBucket = d.bucket_label;
            }
            return d;
        }).sort((a: any, b: any) => b.volume_amount - a.volume_amount);

        const distribution_by_bank = (GArray.from(bankMap.values()) as any).map((d: any) => {
            d.percentage_of_total = totalVolume > 0 ? (d.volume_amount / totalVolume) * 100 : 0;
            if (d.volume_amount > maxBankVol) {
                maxBankVol = d.volume_amount;
                largestBank = d.bucket_label;
            }
            return d;
        }).sort((a: any, b: any) => b.volume_amount - a.volume_amount);

        return {
            total_exposure: totalVolume,
            total_products: activeCount,
            largest_product_bucket: largestProductBucket !== 'NONE' ? largestProductBucket : null,
            largest_product_bucket_pct: totalVolume > 0 ? (maxProdVol / totalVolume) * 100 : null,
            largest_bank_concentration: largestBank !== 'NONE' ? largestBank : null,
            largest_bank_concentration_pct: totalVolume > 0 ? (maxBankVol / totalVolume) * 100 : null,
            currency_breakdown_count: 1,
            distribution_by_product: distribution_by_product as any[],
            distribution_by_bank: distribution_by_bank as any[]
        };
    }

    /**
     * Get costs and rate mix
     */
    static async getCostSummary(filters?: BankPoolFilterInput): Promise<BankCostSummary> {
        const products = await this.getProductsExposure(filters);

        let annualCost = 0;
        let totalExposure = 0;
        let fixedExposure = 0;
        let variableExposure = 0;

        let weightedRateSum = 0;

        const rateMixMap = new Map<string, any>();
        const bankCostMap = new Map<string, number>();
        const prodCostMap = new Map<string, number>();

        for (const prod of products) {
            const amount = GMath.abs(prod.current_balance);
            if (amount === 0) continue;

            totalExposure += amount;

            const rate = prod.interest_rate || 0;
            const itemAnnualCost = amount * (rate / 100);

            annualCost += itemAnnualCost;
            weightedRateSum += (rate * amount);

            const rType = prod.rate_type || 'UNKNOWN';

            if (rType === 'FIXED') fixedExposure += amount;
            else if (rType === 'VARIABLE') variableExposure += amount;

            if (!rateMixMap.has(rType)) {
                rateMixMap.set(rType, {
                    rate_type: rType,
                    exposure_amount: 0,
                    percentage_of_total: 0,
                    bank_count: 0,
                    product_count: 0,
                    weighted_avg_rate: 0,
                    _rateSum: 0,
                    _banks: new Set()
                });
            }

            const mix = rateMixMap.get(rType);
            mix.exposure_amount += amount;
            mix.product_count++;
            mix._banks.add(prod.bank_name);
            mix._rateSum += itemAnnualCost; // Used effectively for weighted rate

            bankCostMap.set(prod.bank_name, (bankCostMap.get(prod.bank_name) || 0) + itemAnnualCost);
            prodCostMap.set(prod.name, (prodCostMap.get(prod.name) || 0) + itemAnnualCost);
        }

        let topBank = 'NONE';
        let topProd = 'NONE';
        let maxBankCost = 0;
        let maxProdCost = 0;

        for (const [b, c] of (bankCostMap as any).entries()) {
            if (c > maxBankCost) { maxBankCost = c; topBank = b; }
        }
        for (const [p, c] of (prodCostMap as any).entries()) {
            if (c > maxProdCost) { maxProdCost = c; topProd = p; }
        }

        const rate_mix = (GArray.from(rateMixMap.values()) as any).map((m: any) => {
            m.percentage_of_total = totalExposure > 0 ? (m.exposure_amount / totalExposure) * 100 : 0;
            m.weighted_avg_rate = m.exposure_amount > 0 ? (m._rateSum / m.exposure_amount) * 100 : 0;
            m.bank_count = m._banks.size;
            delete m._rateSum;
            delete m._banks;
            return m;
        });

        return {
            annual_estimated_cost: annualCost,
            weighted_avg_cost: totalExposure > 0 ? (weightedRateSum / totalExposure) : null,
            fixed_rate_pct: totalExposure > 0 ? (fixedExposure / totalExposure) * 100 : 0,
            variable_rate_pct: totalExposure > 0 ? (variableExposure / totalExposure) * 100 : 0,
            fixed_exposure: fixedExposure,
            variable_exposure: variableExposure,
            top_cost_bank: topBank !== 'NONE' ? topBank : null,
            top_cost_product: topProd !== 'NONE' ? topProd : null,
            rate_mix: rate_mix as any[]
        };
    }

    /**
     * SUBFASE B0.3-03C — ESTRATEGIA Y SIMULACIÓN
     */

    static async simulateScenario(input: BankPoolScenarioInput, filters?: BankPoolFilterInput): Promise<BankPoolScenarioResult> {
        const currentProducts = await this.getProductsExposure(filters);
        const currentCost = await this.getCostSummary(filters);
        const currentMaturity = await this.getMaturitySummary(filters);
        const currentStructural = await this.getStructuralSummary(filters);

        // Deep clone for simulation
        const simulatedProducts = GJSON.parse(GJSON.stringify(currentProducts)) as BankProductExposureRecord[];

        for (const action of input.actions) {
            switch (action.type) {
                case 'REFINANCE_PRODUCT':
                case 'CONVERT_VARIABLE_TO_FIXED':
                    const prod = simulatedProducts.find(p => p.id === action.product_id);
                    if (prod) {
                        if (action.new_interest_rate !== undefined) prod.interest_rate = action.new_interest_rate;
                        if (action.new_rate_type) prod.rate_type = action.new_rate_type as any;
                    }
                    break;
                case 'EXTEND_MATURITY':
                    const prodM = simulatedProducts.find(p => p.id === action.product_id);
                    if (prodM && action.new_maturity_date) prodM.maturity_date = action.new_maturity_date;
                    break;
                case 'AMORTIZE_EXPOSURE':
                    const prodA = simulatedProducts.find(p => p.id === action.product_id);
                    if (prodA && action.amortization_amount) {
                        // Amortizing reduces negative balance (debt)
                        prodA.current_balance += action.amortization_amount;
                    }
                    break;
                case 'SHIFT_BANK_EXPOSURE':
                    const prodS = simulatedProducts.find(p => p.id === action.product_id);
                    if (prodS && action.target_bank_name) {
                        prodS.bank_name = action.target_bank_name;
                        if (action.new_interest_rate !== undefined) prodS.interest_rate = action.new_interest_rate;
                    }
                    break;
                case 'RATE_SHOCK':
                    if (action.bps_shock) {
                        const shock = action.bps_shock / 100;
                        for (const p of simulatedProducts) {
                            if ((p as any).rate_type === 'VARIABLE' || (p as any).rate_type === 'MIXED') {
                                p.interest_rate = (p.interest_rate || 0) + shock;
                            }
                        }
                    }
                    break;
            }
        }

        // Calculate simulated metrics
        const simCost = await this._calculateSimulatedCost(simulatedProducts);
        const simMaturity = await this._calculateSimulatedMaturity(simulatedProducts);
        const simStructural = await this._calculateSimulatedStructural(simulatedProducts);

        const createMetric = (curr: number, sim: number, betterIfLower = true): BankPoolImpactMetric => {
            const delta = sim - curr;
            const pct = curr !== 0 ? (delta / GMath.abs(curr)) * 100 : 0;
            return {
                current_value: curr,
                simulated_value: sim,
                delta,
                pct_change: pct,
                is_improvement: betterIfLower ? sim < curr : sim > curr
            };
        };

        return {
            scenario_name: input.name,
            annual_cost_impact: createMetric(currentCost.annual_estimated_cost, simCost.annual_cost),
            wacc_impact: createMetric(currentCost.weighted_avg_cost || 0, simCost.wacc),
            fixed_variable_mix_impact: {
                fixed_pct: createMetric(currentCost.fixed_rate_pct, simCost.fixed_pct, false),
                variable_pct: createMetric(currentCost.variable_rate_pct, simCost.variable_pct)
            },
            liquidity_impact: createMetric(currentStructural.total_exposure, simStructural.total_exposure, false),
            concentration_impact: {
                largest_bank_concentration: createMetric(currentStructural.largest_bank_concentration_pct || 0, simStructural.max_bank_pct)
            },
            maturity_impact: {
                critical_30d_count: createMetric(currentMaturity.buckets.find((b: any) => b.bucket === 'HIGH_RISK_30D')?.count || 0, simMaturity.critical_count)
            },
            total_annual_savings: currentCost.annual_estimated_cost - simCost.annual_cost,
            currency: currentProducts[0]?.currency || 'EUR'
        };
    }

    private static async _calculateSimulatedCost(prods: BankProductExposureRecord[]) {
        let annual = 0;
        let totalExp = 0;
        let weightedSum = 0;
        let fixedExp = 0;
        let varExp = 0;

        for (const p of prods) {
            const amount = GMath.abs(p.current_balance);
            totalExp += amount;
            const rate = p.interest_rate || 0;
            annual += amount * (rate / 100);
            weightedSum += rate * amount;

            if (p.rate_type === 'FIXED') fixedExp += amount;
            else if ((p as any).rate_type === 'VARIABLE') varExp += amount;
        }

        return {
            annual_cost: annual,
            wacc: totalExp > 0 ? weightedSum / totalExp : 0,
            fixed_pct: totalExp > 0 ? (fixedExp / totalExp) * 100 : 0,
            variable_pct: totalExp > 0 ? (varExp / totalExp) * 100 : 0
        };
    }

    private static async _calculateSimulatedMaturity(prods: BankProductExposureRecord[]) {
        const now = GDate.now();
        let critical = 0;
        for (const p of prods) {
            if (p.maturity_date) {
                const diff = ((new GDate(p.maturity_date) as any).getTime() - now) / (1000 * 3600 * 24);
                if (diff >= 0 && diff <= 30) critical++;
            }
        }
        return { critical_count: critical };
    }

    private static async _calculateSimulatedStructural(prods: BankProductExposureRecord[]) {
        let total = 0;
        const bankMap = new Map<string, number>();
        for (const p of prods) {
            const amount = GMath.abs(p.current_balance);
            total += amount;
            bankMap.set(p.bank_name, (bankMap.get(p.bank_name) || 0) + amount);
        }
        let maxBankVol = 0;
        for (const vol of bankMap.values()) {
            if (vol > maxBankVol) maxBankVol = vol;
        }
        return {
            total_exposure: total,
            max_bank_pct: total > 0 ? (maxBankVol / total) * 100 : 0
        };
    }

    static async simulateRateShock(filters: BankPoolFilterInput, shockBps: number): Promise<BankPoolSensitivityResult[]> {
        const products = await this.getProductsExposure(filters);
        const steps: any = [shockBps, shockBps * 2, shockBps * 3]; // +100, +200, +300

        return (steps as any).map((step: number) => {
            let impact = 0;
            const shock = step / 10000; // bps to factor (100 bps = 0.01)
            for (const p of products) {
                if ((p as any).rate_type === 'VARIABLE' || (p as any).rate_type === 'MIXED') {
                    impact += GMath.abs(p.current_balance) * shock;
                }
            }
            return {
                bps_step: step,
                annual_cost_impact: impact,
                is_critical_threshold: impact > 100000
            };
        });
    }

    static async getStrategicSummary(filters?: BankPoolFilterInput): Promise<BankPoolStrategicSummary> {
        const cost = await this.getCostSummary(filters);
        const structural = await this.getStructuralSummary(filters);
        const maturity = await this.getMaturitySummary(filters);

        // Simple heuristic for score
        let score = 100;
        if (cost.weighted_avg_cost && cost.weighted_avg_cost > 5) score -= 20;
        if (structural.largest_bank_concentration_pct && structural.largest_bank_concentration_pct > 40) score -= 20;
        if (maturity.overdue_count > 0) score -= 30;
        if (cost.variable_rate_pct > 70) score -= 15;

        const mainRisk: any = maturity.overdue_count > 0 ? 'MATURITY' :
            (structural.largest_bank_concentration_pct || 0) > 40 ? 'CONCENTRATION' :
                (cost.weighted_avg_cost || 0) > 6 ? 'COST' : 'VOLATILITY';

        return {
            current_status_score: GMath.max(0, score),
            potential_annual_savings: cost.annual_estimated_cost * 0.12,
            active_optimization_proposals: 3,
            interest_rate_sensitivity_high: cost.variable_rate_pct > 50,
            main_risk_factor: mainRisk,
            recommended_actions: [
                {
                    id: 'REC_001',
                    label: 'Refinanciar Línea ' + (cost.top_cost_bank || 'Principal'),
                    proposed_bank: 'Alternative Bank',
                    proposed_rate: (cost.weighted_avg_cost || 4) * 0.85,
                    proposed_rate_type: 'FIXED' as any,
                    annual_savings_estimated: cost.annual_estimated_cost * 0.05,
                    effort_level: 'MEDIUM' as any,
                    strategic_score: 85
                }
            ]
        };
    }
}
