import type {
  CommercialRiskData,
  TreasuryKPIsData,
  CashFlowData,
  ForecastData,
  LiquidityData,
  TreasuryDashboardData,
  LiquiditySummary,
  WorkingCapitalData,
  DebtSummary,
  ScenarioSimulatorData,
} from './types';

// ─── Commercial Risk ─────────────────────────────
export const MOCK_COMMERCIAL_RISK_DATA: CommercialRiskData = {
  debtors: [
    {
      id: '1',
      name: 'Nexum Capital SL',
      avatar_initials: 'N',
      avatar_color: 'bg-red-600',
      outstanding: { value: 450_000, currency: 'EUR' },
      overdue_days: 45,
      risk_percentage: 90,
      status: 'critical',
      company_type: 'Deudor de deuda',
    },
    {
      id: '2',
      name: 'Global Retail SL',
      avatar_initials: 'G',
      avatar_color: 'bg-orange-500',
      outstanding: { value: 30_000, currency: 'EUR' },
      overdue_days: 30,
      risk_percentage: 65,
      status: 'warning',
      company_type: 'Comprador Activa',
    },
    {
      id: '3',
      name: 'TechCorp Inc',
      avatar_initials: 'T',
      avatar_color: 'bg-amber-500',
      outstanding: { value: 15_000, currency: 'USD' },
      overdue_days: 15,
      risk_percentage: 40,
      status: 'watch',
      company_type: 'Comprador Activa',
    },
  ],
  obligations: [
    {
      id: '1',
      name: 'Pago Impuestos (IVA)',
      amount: { value: 60_000, currency: 'EUR' },
      due_date: '2026-03-08',
      days_until_due: 1,
      category: 'tax',
      severity: 'critical',
    },
    {
      id: '2',
      name: 'Nóminas Febrero',
      amount: { value: 9_000, currency: 'EUR' },
      due_date: '2026-03-10',
      days_until_due: 3,
      category: 'payroll',
      severity: 'warning',
    },
    {
      id: '3',
      name: 'Cuota Préstamo BBVA',
      amount: { value: 2_700, currency: 'EUR' },
      due_date: '2026-03-12',
      days_until_due: 5,
      category: 'loan',
      severity: 'info',
    },
  ],
  last_updated: '2026-03-01T12:00:00.000Z',
};

// ─── KPI Cards ───────────────────────────────────
export const MOCK_KPIS_DATA: TreasuryKPIsData = {
  items: [
    { id: 'total-cash', label: 'Total Cash', value: 12450000, display_value: '$12,450,000', delta: 3.2, trend: 'up', currency: 'EUR', tone: 'success' },
    { id: '13w-forecast', label: '13-Week Forecast', value: 8750000, display_value: '$8,750,000', delta: -2.1, trend: 'down', currency: 'EUR', tone: 'warning' },
    { id: 'runway', label: 'Runway', value: 9.5, display_value: '9.5 Meses', delta: 0.5, trend: 'up', tone: 'success' },
    { id: 'fx-exposure', label: 'FX Exposure', value: 0, display_value: 'USD / EUR', delta: 0, trend: 'down', tone: 'danger' },
    { id: 'bank-concentration', label: 'Bank Concentration', value: 55, display_value: 'HSBC 55%', delta: 0, trend: 'down', tone: 'danger' },
    { id: 'working-capital', label: 'Working Capital', value: 42, display_value: 'CCC 42 Days', delta: -3, trend: 'up', tone: 'success' },
  ],
  last_updated: '2026-03-01T12:00:00.000Z',
};

// ─── Cash Flow Projection ────────────────────────
export const MOCK_CASHFLOW_DATA: CashFlowData = {
  scenario: 'base',
  points: [
    { week: 'Feb', inflow: 4200, outflow: 3200, net: 1000, closing_balance: 12450000 },
    { week: 'Feb', inflow: 3800, outflow: 3500, net: 300, closing_balance: 12450300 },
    { week: 'Mar', inflow: 5100, outflow: 4200, net: 900, closing_balance: 12451200 },
    { week: 'Apr', inflow: 4000, outflow: 3800, net: 200, closing_balance: 12451400 },
    { week: 'May', inflow: 4800, outflow: 4000, net: 800, closing_balance: 12452200 },
  ],
  opening_balance: 12450000,
  projected_closing_balance: 12452200,
  currency: 'EUR',
  last_updated: '2026-03-01T12:00:00.000Z',
};

// ─── 13-Week Cash Forecast ───────────────────────
export const MOCK_FORECAST_DATA: ForecastData = {
  weeks: Array.from({ length: 13 }, (_, i) => ({
    week: `W${i + 1}`,
    value: 12000000 - (i * 700000) + ((i * 37 % 7) * 71429),
    is_current: i === 0,
  })),
  currency: 'EUR',
  last_updated: '2026-03-01T12:00:00.000Z',
};

// ─── Liquidity / Bank Balances ───────────────────
export const MOCK_LIQUIDITY_DATA: LiquiditySummary = {
  available_cash: 10500000,
  credit_lines_available: 2000000,
  restricted_cash: 1950000,
  total_liquidity: 14450000,
  banks: [
    { id: '1', bank_name: 'HSBC', icon: 'H', balance: 6900000, currency: 'EUR', trend_pct: 2.1 },
    { id: '2', bank_name: 'Citi', icon: 'C', balance: 3100000, currency: 'EUR', trend_pct: -1.4 },
    { id: '3', bank_name: 'Deutsche Bank', icon: 'D', balance: 2450000, currency: 'EUR', trend_pct: 0.5 },
  ],
  currency: 'EUR',
  last_updated: '2026-03-01T12:00:00.000Z',
};

// ─── Working Capital ─────────────────────────────
export const MOCK_WORKING_CAPITAL_DATA: WorkingCapitalData = {
  metrics: [
    { label: 'DSO', value: 42, unit: 'days', trend: 'down', delta: -2 },
    { label: 'DPO', value: 58, unit: 'days', trend: 'up', delta: 4 },
    { label: 'DIO', value: 35, unit: 'days', trend: 'neutral', delta: 0 },
    { label: 'CCC', value: 19, unit: 'days', trend: 'down', delta: -6 },
  ],
  commentary: 'Optimización de cobros ha reducido el DSO en 2 días.',
  current_ratio: 1.85,
  last_updated: '2026-03-01T12:00:00.000Z',
};

// ─── Debt & Covenants ────────────────────────────
export const MOCK_DEBT_DATA: DebtSummary = {
  facilities: [
    { id: '1', lender: 'HSBC', instrument: 'Term Loan', outstanding: 2500000, maturity_date: '2027-12-31', covenant_status: 'healthy', currency: 'EUR' },
    { id: '2', lender: 'Santander', instrument: 'Revolver', outstanding: 1200000, maturity_date: '2026-06-30', covenant_status: 'watch', currency: 'EUR' },
    { id: '3', lender: 'BBVA', instrument: 'Lease', outstanding: 500000, maturity_date: '2028-01-15', covenant_status: 'healthy', currency: 'EUR' },
  ],
  covenants: [
    { id: '1', name: 'Deuda neta / EBITDA', target: '< 3.5x', current: '2.8x', status: 'compliant' },
    { id: '2', name: 'DSCR (Svc. Deuda)', target: '> 1.2x', current: '1.45x', status: 'compliant' },
    { id: '3', name: 'Ratio de Liquidez', target: '> 1.0x', current: '1.1x', status: 'warning' },
  ],
  total_outstanding: 4200000,
  next_maturity_date: '2026-06-30',
  covenant_breaches: 0,
  currency: 'EUR',
  last_updated: '2026-03-01T12:00:00.000Z',
};

// ─── Simulación de Escenarios ────────────────────
export const MOCK_SIMULATOR_DATA: ScenarioSimulatorData = {
  input: {
    revenue_change_pct: 0,
    expense_change_pct: 0,
    delay_days: 0,
  },
  output: {
    projected_cash_impact: 0,
    projected_liquidity: 14450000,
    risk_level: 'low',
    summary: 'No se detectan desviaciones críticas en el escenario base.',
    currency: 'EUR',
  },
  last_updated: '2026-03-01T12:00:00.000Z',
};

// ─── Aggregated Dashboard Payload ────────────────
export const MOCK_DASHBOARD_DATA: TreasuryDashboardData = {
  kpis: MOCK_KPIS_DATA,
  cashflow: MOCK_CASHFLOW_DATA,
  liquidity: MOCK_LIQUIDITY_DATA,
  workingCapital: MOCK_WORKING_CAPITAL_DATA,
  debt: MOCK_DEBT_DATA,
  simulator: MOCK_SIMULATOR_DATA,
  risk: MOCK_COMMERCIAL_RISK_DATA,
  last_updated: '2026-03-01T12:00:00.000Z',
};
