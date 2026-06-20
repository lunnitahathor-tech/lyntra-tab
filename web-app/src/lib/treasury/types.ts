/**
 * LYNTRA OS - OFFICIAL DOMAIN BASE TYPES
 * --------------------------------------
 */

export type MoneyAmount = number;
export type CurrencyCode = string; // e.g. "EUR", "USD"
export type EntityID = string; // UUID
export type ISOWeekKey = string; // e.g. "2026-W11"
export type Nullable<T> = T | null;

export interface CompanyScope {
  company_id: EntityID;
}

export interface GroupScope {
  group_id: EntityID;
}

export interface TreasuryUserSession {
  userId: EntityID;
  email: string;
  fullName?: string;
  allowedCompanyIds: EntityID[];
  allowedGroupIds: EntityID[];
  roles: string[];
  isSuperAdmin: boolean;
  securityLevel: number;
}

export interface AuditMetadata {
  created_at?: string;
  created_by?: EntityID;
  updated_at?: string;
  updated_by?: EntityID;
}

export interface BatchMetadata {
  batch_id?: string;
  processed_at?: string;
}

// --- Legacy & Missing Shared Types ---

export type ObligationSeverity = 'critical' | 'warning' | 'info';
export type ObligationCategory = 'tax' | 'payroll' | 'loan' | 'supplier';

export interface Debtor {
  id: string;
  name: string;
  avatar_initials?: string;
  avatar_color?: string;
  outstanding: { value: number; currency: string };
  overdue_days: number;
  risk_percentage: number;
  status?: string;
  company_type?: string;
}

export interface Obligation {
  id: string;
  name: string;
  amount: { value: number; currency: string };
  due_date: string;
  days_until_due: number;
  category: ObligationCategory;
  severity: ObligationSeverity;
}

export interface CommercialRiskData {
  debtors: Debtor[];
  obligations: Obligation[];
  last_updated: string;
}

export interface TreasuryKPIItem {
  id: string;
  label: string;
  value: number;
  display_value: string;
  delta: number;
  trend: 'up' | 'down' | 'neutral';
  currency?: string;
  tone?: 'success' | 'warning' | 'danger' | 'info';
}

export interface TreasuryKPIsData {
  items: TreasuryKPIItem[];
  last_updated: string;
}

export interface CashFlowPoint {
  week: string;
  inflow: number;
  outflow: number;
  net: number;
  closing_balance: number;
}

export interface CashFlowData {
  scenario: string;
  points: CashFlowPoint[];
  opening_balance: number;
  projected_closing_balance: number;
  total_inflow?: number;
  total_outflow?: number;
  net_cashflow?: number;
  currency: string;
  last_updated: string;
}

export interface ForecastWeek {
  week: string;
  value: number;
  is_current: boolean;
}

export interface ForecastData {
  weeks: ForecastWeek[];
  currency: string;
  last_updated: string;
}

export interface BankBalance {
  id: string;
  bank_name: string;
  icon?: string;
  balance: number;
  currency: string;
  trend_pct?: number;
}

export interface LiquiditySummary {
  available_cash: number;
  credit_lines_available: number;
  restricted_cash: number;
  total_liquidity: number;
  banks: BankBalance[];
  currency: string;
  last_updated: string;
}

export interface WorkingCapitalMetric {
  label: string;
  value: number;
  unit: string;
  trend: 'up' | 'down' | 'neutral';
  delta: number;
}

export interface WorkingCapitalData {
  metrics: WorkingCapitalMetric[];
  commentary?: string;
  current_ratio: number;
  last_updated: string;
}

export interface DebtFacility {
  id: string;
  lender: string;
  instrument: string;
  outstanding: number;
  maturity_date: string;
  covenant_status: string;
  currency: string;
}

export interface DebtCovenant {
  id: string;
  name: string;
  target: string;
  current: string;
  status: 'compliant' | 'warning' | 'breach';
}

export interface DebtSummary {
  facilities: DebtFacility[];
  covenants: DebtCovenant[];
  total_outstanding: number;
  next_maturity_date: string;
  covenant_breaches: number;
  currency: string;
  last_updated: string;
}

export interface ScenarioSimulatorData {
  input: {
    revenue_change_pct: number;
    expense_change_pct: number;
    delay_days: number;
  };
  output: {
    projected_cash_impact: number;
    projected_liquidity: number;
    risk_level: string;
    summary: string;
    currency: string;
  };
  last_updated: string;
}

export interface TreasuryDashboardData {
  kpis: TreasuryKPIsData;
  cashflow: CashFlowData;
  liquidity: LiquiditySummary;
  workingCapital: WorkingCapitalData;
  debt: DebtSummary;
  simulator: ScenarioSimulatorData;
  risk: CommercialRiskData;
  last_updated: string;
}

export interface FXDeal {
  id: string;
  type: string;
  pair: string;
  notional: number;
  rate: number;
  maturityDate: string;
  status: string;
  mtm: number;
  counterparty: string;
}

export type LiquidityData = LiquiditySummary;

