import { EntityID, CurrencyCode, MoneyAmount, CompanyScope, GroupScope } from '../types';
import { LiquidityHorizon, LiquidityScenario, IntercompanyPriority } from '../enums';

export interface LiquidityPolicy extends CompanyScope {
    id: EntityID;
    base_currency: CurrencyCode;
    min_operational_buffer: MoneyAmount;
    restricted_cash: MoneyAmount;
    max_mobilizable_pct: number; // 0-100
    stress_multiplier: number; // >= 1.0
}

export interface LiquidityPositionRecord extends CompanyScope {
    currency: CurrencyCode;
    horizon: LiquidityHorizon;
    scenario: LiquidityScenario;
    timestamp: string;

    gross_cash: MoneyAmount;
    restricted_cash: MoneyAmount;
    committed_liquidity: MoneyAmount;
    operational_buffer: MoneyAmount;

    net_available_liquidity: MoneyAmount;
    mobilizable_liquidity: MoneyAmount;

    funding_need: MoneyAmount;
    liquidity_surplus: MoneyAmount;
}

export interface LiquidityCoverageProposal {
    source_company_id: EntityID;
    target_company_id: EntityID;
    amount: MoneyAmount;
    currency: CurrencyCode;
    horizon: LiquidityHorizon;
    reason: string;
    priority: IntercompanyPriority;
}

export interface LiquidityGroupSummary extends GroupScope {
    currency: CurrencyCode;
    total_gross_cash: MoneyAmount;
    total_mobilizable: MoneyAmount;
    total_funding_need: MoneyAmount;
    net_position: MoneyAmount;
    timestamp: string;
}

// Inputs
export interface LiquidityEngineConfig {
    horizon: LiquidityHorizon;
    scenario: LiquidityScenario;
}
