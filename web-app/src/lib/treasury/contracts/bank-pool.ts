import { EntityID, CurrencyCode, MoneyAmount, GroupScope, CompanyScope } from '../types';
import { BankProductType, RateType } from '../enums';
import { LiquidityPositionRecord } from './liquidity';

export interface BankProductExposureRecord extends CompanyScope {
    id: EntityID;
    name: string;
    bank_name: string;
    product_type: BankProductType;
    currency: CurrencyCode;

    current_balance: MoneyAmount;
    credit_limit: MoneyAmount;
    available_balance: MoneyAmount;
    utilization_pct: number;

    interest_rate?: number;
    rate_type?: RateType;
    maturity_date?: string;
    is_eligible_for_pool: boolean;
}

export interface BankExposureRecord extends GroupScope {
    bank_name: string;
    currency: CurrencyCode;

    total_balance: MoneyAmount;
    total_credit_limit: MoneyAmount;
    total_available: MoneyAmount;
    utilization_pct: number;

    weighted_avg_cost?: number;
    active_product_count: number;
    critical_maturities_count: number;
    associated_companies: EntityID[];
}

export type BankRateType = 'FIXED' | 'VARIABLE' | 'MIXED' | 'UNKNOWN';

export interface BankStructuralFilterInput {
    scope?: 'COMPANY' | 'GROUP' | 'GLOBAL';
    company_ids?: string[];
    group_ids?: string[];
    bank_names?: string[];
    product_types?: string[];
    currencies?: string[];
    statuses?: string[];
    rate_types?: BankRateType[];
    // Backwards comp
    company_id?: EntityID;
    group_id?: EntityID;
    bank_name?: string;
    currency?: CurrencyCode;
    product_type?: BankProductType;
    days_remaining_max?: number;
    status?: string;
}

export interface BankProductDistributionRecord {
    dimension: 'PRODUCT' | 'BANK' | 'COMPANY' | 'CURRENCY';
    bucket_key: string;
    bucket_label: string;
    volume_amount: number;
    volume_currency: string;
    product_count: number;
    percentage_of_total: number;
}

export interface BankCostRecord {
    dimension: 'BANK' | 'PRODUCT';
    bucket_key: string;
    bucket_label: string;
    exposure_amount: number;
    annual_estimated_cost: number;
    weighted_avg_cost_rate: number | null;
    rate_type: BankRateType | null;
    product_count: number;
}

export interface BankRateMixRecord {
    rate_type: BankRateType;
    exposure_amount: number;
    percentage_of_total: number;
    bank_count: number;
    product_count: number;
    weighted_avg_rate?: number; // Added to UI
}

export interface BankCostSummary {
    annual_estimated_cost: number;
    weighted_avg_cost: number | null;
    fixed_rate_pct: number;
    variable_rate_pct: number;
    fixed_exposure: number;
    variable_exposure: number;
    top_cost_bank: string | null;
    top_cost_product: string | null;
    rate_mix: BankRateMixRecord[];
}

export interface BankStructuralSummary {
    total_exposure: number;
    total_products: number;
    largest_product_bucket: string | null;
    largest_product_bucket_pct: number | null;
    largest_bank_concentration: string | null;
    largest_bank_concentration_pct: number | null;
    currency_breakdown_count: number;
    distribution_by_product: BankProductDistributionRecord[];
    distribution_by_bank: BankProductDistributionRecord[];
}

export interface BankMaturityRecord {
    product_id: EntityID;
    product_name: string;
    bank_name: string;
    company_id: EntityID;
    currency: CurrencyCode;
    amount: MoneyAmount;
    maturity_date: string;
    days_remaining: number;
    maturity_bucket: 'OVERDUE' | 'IMMEDIATE_7D' | 'HIGH_RISK_30D' | 'MEDIUM_RISK_60D' | 'MONITOR_90D' | 'LOW_RISK';
    risk_level: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    is_critical: boolean; // < 30 days
    is_overdue: boolean;  // < 0 days
    status: string;
}

export interface BankMaturityBucket {
    bucket: 'OVERDUE' | 'IMMEDIATE_7D' | 'HIGH_RISK_30D' | 'MEDIUM_RISK_60D' | 'MONITOR_90D' | 'LOW_RISK';
    count: number;
    total_amount: MoneyAmount;
}

export interface BankMaturitySummary {
    overdue_count: number;
    overdue_amount: MoneyAmount;
    critical_7d_count: number;
    critical_30d_amount: MoneyAmount;
    maturities_90d_amount: MoneyAmount;
    banks_with_critical_maturities: string[];
    companies_with_critical_maturities: string[];
    buckets: BankMaturityBucket[];
}

export interface BankConcentrationRecord {
    dimension: 'BANK' | 'COMPANY' | 'CURRENCY' | 'PRODUCT';
    name: string;
    currency: CurrencyCode;
    total_exposure: MoneyAmount;
    pct_of_total: number;
    is_at_risk_threshold: boolean; // Custom logic, e.g. > 40%
}

export interface BankPoolSummary extends GroupScope {
    currency: CurrencyCode;
    pool_total_gross: MoneyAmount;
    pool_total_limit: MoneyAmount;
    pool_available: MoneyAmount;
    utilization_pct: number;

    weighted_avg_cost: number;
    variable_rate_pct: number;
    critical_maturities_count: number;
    banks_at_risk_count: number;

    mobilizable_liquidity_total: MoneyAmount;
}

export type BankPoolFilterInput = BankStructuralFilterInput;

/** 
 * SUBFASE B0.3-03C — ESTRATEGIA Y SIMULACIÓN 
 */

export type BankPoolScenarioActionType =
    | 'REFINANCE_PRODUCT'
    | 'EXTEND_MATURITY'
    | 'AMORTIZE_EXPOSURE'
    | 'SHIFT_BANK_EXPOSURE'
    | 'CONVERT_VARIABLE_TO_FIXED'
    | 'RATE_SHOCK';

export interface BankPoolScenarioAction {
    type: BankPoolScenarioActionType;
    product_id?: EntityID;
    target_bank_name?: string;
    new_interest_rate?: number;
    new_rate_type?: BankRateType;
    new_maturity_date?: string;
    amortization_amount?: number;
    bps_shock?: number;
}

export interface BankPoolScenarioInput extends CompanyScope {
    name: string;
    description?: string;
    actions: BankPoolScenarioAction[];
    applied_at: string;
}

export interface BankPoolImpactMetric {
    current_value: number;
    simulated_value: number;
    delta: number;
    pct_change: number;
    is_improvement: boolean;
}

export interface BankPoolScenarioResult {
    scenario_name: string;
    annual_cost_impact: BankPoolImpactMetric; // in currency
    wacc_impact: BankPoolImpactMetric;        // bps or %
    fixed_variable_mix_impact: {
        fixed_pct: BankPoolImpactMetric;
        variable_pct: BankPoolImpactMetric;
    };
    liquidity_impact: BankPoolImpactMetric;  // available liquidity
    concentration_impact: {
        largest_bank_concentration: BankPoolImpactMetric;
    };
    maturity_impact: {
        critical_30d_count: BankPoolImpactMetric;
    };
    total_annual_savings: number;
    currency: CurrencyCode;
}

export interface BankPoolSensitivityResult {
    bps_step: number;
    annual_cost_impact: number;
    net_interest_margin_impact?: number;
    is_critical_threshold: boolean;
}

export interface BankPoolRefinancingOption {
    id: string;
    label: string;
    proposed_bank: string;
    proposed_rate: number;
    proposed_rate_type: BankRateType;
    annual_savings_estimated: number;
    effort_level: 'LOW' | 'MEDIUM' | 'HIGH';
    strategic_score: number; // 0-100
}

export interface BankPoolStrategicSummary {
    current_status_score: number; // 0-100
    potential_annual_savings: number;
    active_optimization_proposals: number;
    interest_rate_sensitivity_high: boolean;
    main_risk_factor: 'CONCENTRATION' | 'MATURITY' | 'COST' | 'VOLATILITY';
    recommended_actions: BankPoolRefinancingOption[];
}
