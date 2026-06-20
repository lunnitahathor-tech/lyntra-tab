/**
 * LYNTRA OS — Type System: Cash Flow Configuration
 * v18.0 "Enterprise Treasury Architecture"
 *
 * These types map to the cashflow_* tables.
 * This module defines STRUCTURE, not operational data.
 */

// ─── GROUPS ───────────────────────────────────────────────────────────────

export type CashFlowGroupType = 'OPERATIVO' | 'FINANCIERO' | 'INVERSION' | 'EXTRAORDINARIO';

export interface CashFlowGroup {
    id: string;
    company_id: string;
    label: string;
    group_type: CashFlowGroupType;
    position: number;
    is_active: boolean;
    version_number: number;
    created_at: string;
    updated_at: string;
    // Enriched
    categories?: CashFlowCategory[];
    category_count?: number;
}

// ─── CATEGORIES ───────────────────────────────────────────────────────────

export type CashFlowAffects = 'REAL' | 'FORECAST' | 'BOTH';

export interface CashFlowCategory {
    id: string;
    company_id: string;
    group_id: string;
    label: string;
    affects: CashFlowAffects;
    position: number;
    is_active: boolean;
    version_number: number;
    created_at: string;
    updated_at: string;
    // Enriched
    group?: CashFlowGroup;
    rules_count?: number;
}

// ─── RULES ────────────────────────────────────────────────────────────────

export type CashFlowRuleScope = 'GLOBAL' | 'HOLDING' | 'COMPANY';

export interface CashFlowRule {
    id: string;
    company_id: string | null;
    scope: CashFlowRuleScope;
    label: string;
    priority: number;
    // IF conditions
    condition_category: string | null;
    condition_iban: string | null;
    condition_text_contains: string | null;
    condition_movement_type: string | null;
    condition_is_recurring: boolean | null;
    // THEN actions
    assign_category_id: string | null;
    mark_as: string | null;
    exclude_from_ops: boolean;
    is_active: boolean;
    version_number: number;
    created_at: string;
    updated_at: string;
    // Enriched
    category?: CashFlowCategory;
    summary?: string; // UI-computed rule description
}

// ─── CALENDAR EVENTS ──────────────────────────────────────────────────────

export type CalendarEventType = 'EXPENSE' | 'INCOME';
export type CalendarFrequency = 'MONTHLY' | 'QUARTERLY' | 'ANNUAL' | 'BIWEEKLY';

export interface CashFlowCalendarEvent {
    id: string;
    company_id: string;
    label: string;
    event_type: CalendarEventType;
    day_of_month: number;
    frequency: CalendarFrequency;
    amount_fixed: number | null;
    amount_variable: boolean;
    calculation_base: string | null;
    category_id: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    // Enriched
    category?: CashFlowCategory;
    company_name?: string;
}

// ─── LIQUIDITY POLICIES ───────────────────────────────────────────────────

export type LiquidityScope = 'HOLDING' | 'COMPANY';

export interface CashFlowLiquidityPolicy {
    id: string;
    company_id: string | null;
    scope: LiquidityScope;
    min_cash_threshold: number;
    strategic_cushion_pct: number | null;
    strategic_cushion_fixed: number | null;
    alert_enabled: boolean;
    alert_days_ahead: number;
    alert_threshold_pct: number;
    is_active: boolean;
    version_number: number;
    created_at: string;
    updated_at: string;
    // Enriched
    company_name?: string;
    risk_level?: 'BAJO' | 'MEDIO' | 'ALTO';
}

// ─── SCENARIOS ────────────────────────────────────────────────────────────

export interface CashFlowScenario {
    id: string;
    company_id: string | null;
    label: string;
    is_default: boolean;
    is_deletable: boolean;
    income_pct: number;
    expenses_pct: number;
    collection_delay: number;
    financial_cost_pct: number;
    is_active: boolean;
    version_number: number;
    created_at: string;
    updated_at: string;
}

// ─── CONSOLIDATION ────────────────────────────────────────────────────────

export interface CashFlowConsolidationSettings {
    id: string;
    company_id: string | null;
    base_currency: string;
    fx_auto_update: boolean;
    eliminate_internal_transfers: boolean;
    consolidate_intercompany_loans: boolean;
    is_active: boolean;
    version_number: number;
    created_at: string;
    updated_at: string;
}

// ─── AUDIT ────────────────────────────────────────────────────────────────

export type AuditAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'TOGGLE';
export type AuditSection = 'STRUCTURE' | 'CATEGORIES' | 'RULES' | 'CALENDAR' | 'POLICIES' | 'SCENARIOS' | 'CONSOLIDATION';

export interface CashFlowConfigAudit {
    id: string;
    company_id: string | null;
    user_id: string | null;
    user_name: string | null;
    action: AuditAction;
    section: AuditSection;
    before_value: string | null;
    after_value: string | null;
    entity_id: string | null;
    created_at: string;
}
