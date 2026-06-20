import { EntityID, CurrencyCode, MoneyAmount, CompanyScope, AuditMetadata } from '../types';
import { BankProductType } from '../enums';

export interface BankProduct extends CompanyScope, AuditMetadata {
  id: EntityID;
  name: string;
  type: BankProductType;
  currency: CurrencyCode;
  bank_name: string;
  iban?: string;
  bic?: string;
  is_active: boolean;
}

export interface BankTransaction extends CompanyScope, AuditMetadata {
  id: EntityID;
  product_id: EntityID;
  amount: MoneyAmount;
  currency: CurrencyCode;
  description: string;
  reference?: string;
  value_date: string;
  posted_date: string;
  balance_after?: MoneyAmount;
  is_reconciled: boolean;
  // Raw data from bank provider
  metadata?: Record<string, any>;
}

export interface BankTransactionListItem {
  id: EntityID;
  date: string;
  description: string;
  amount: MoneyAmount;
  currency: CurrencyCode;
  is_reconciled: boolean;
}

export interface BankExposureSummary {
  bank_name: string;
  total_exposure: MoneyAmount;
  currency: CurrencyCode;
  product_count: number;
}

/** 
 * CASH POSITION CORE CONTRACTS
 */

export interface CashPositionRecord extends CompanyScope {
    account_id: EntityID;
    account_name: string;
    bank_name: string;
    currency: CurrencyCode;
    
    balance_opening: MoneyAmount;
    balance_current: MoneyAmount;
    balance_available: MoneyAmount;
    
    variation_daily: MoneyAmount;
    variation_pct: number;
    
    last_update: string;
    status: 'OK' | 'WARNING' | 'CRITICAL';
}

export interface CashPositionSummary extends CompanyScope {
    total_balance: MoneyAmount;
    total_available: MoneyAmount;
    total_variation: MoneyAmount;
    currency: CurrencyCode;
    
    overdraft_count: number;
    limit_breach_count: number;
    
    as_of: string;
}

export interface CashAccountSummary extends CashPositionRecord {
    pending_flows_count: number;
    next_maturity_date?: string;
}

/**
 * FORECASTING CONTRACTS
 */

export type ForecastScenario = 'BASE' | 'OPTIMISTIC' | 'PESSIMISTIC';
export type ForecastBucket = 'DAILY' | 'WEEKLY' | 'MONTHLY';

export interface ForecastRecord {
    date: string; // ISO Date or Period Key (e.g. 2026-W12)
    opening_balance: MoneyAmount;
    inflows: MoneyAmount;
    outflows: MoneyAmount;
    closing_balance: MoneyAmount;
    scenario: ForecastScenario;
    is_bucket?: boolean;
}

export interface ForecastSummary {
    company_id: EntityID;
    currency: CurrencyCode;
    buckets: Record<ForecastBucket, ForecastRecord[]>;
    critical_alerts: LiquidityAlert[];
}

export interface LiquidityAlert {
    id: EntityID;
    date: string;
    type: 'SHORTFALL' | 'SURPLUS' | 'OVERDRAFT';
    severity: 'INFO' | 'WARNING' | 'CRITICAL';
    message: string;
    impact_amount: MoneyAmount;
}
