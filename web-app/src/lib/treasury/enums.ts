/**
 * LYNTRA OS - OFFICIAL DOMAIN ENUMS
 * ---------------------------------
 * Canonical definitions for all Treasury Core status and types.
 */

export enum ReconciliationStatus {
  MATCHED_AUTO = 'MATCHED_AUTO',
  MATCHED_MANUAL = 'MATCHED_MANUAL',
  PENDING = 'PENDING',
  REVERTED = 'REVERTED'
}

export enum ReconciliationTargetType {
  FORECAST = 'FORECAST',
  SUPPLIER_INVOICE = 'SUPPLIER_INVOICE',
  CLIENT_INVOICE = 'CLIENT_INVOICE',
  MANUAL = 'MANUAL'
}

export enum DecisionSource {
  SYSTEM = 'SYSTEM',
  USER = 'USER',
  RULE_ENGINE = 'RULE_ENGINE'
}

export enum ForecastScopeType {
  OPERATING = 'OPERATING',
  FINANCIAL = 'FINANCIAL',
  TAX = 'TAX',
  INVESTMENT = 'INVESTMENT'
}

export enum BankProductType {
  ACCOUNT = 'ACCOUNT',
  LOAN = 'LOAN',
  CREDIT_CARD = 'CREDIT_CARD',
  DEPOSIT = 'DEPOSIT'
}

export enum RateType {
  FIXED = 'FIXED',
  VARIABLE = 'VARIABLE'
}

export enum OperationStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED'
}

export enum TransactionType {
  CREDIT = 'CREDIT',
  DEBIT = 'DEBIT'
}

export enum IntercompanyOperationType {
  INTERNAL_LOAN = 'INTERNAL_LOAN',
  CASH_SWEEP = 'CASH_SWEEP',
  DEFICIT_COVERAGE = 'DEFICIT_COVERAGE',
  SETTLEMENT = 'SETTLEMENT',
  MANUAL_ADJUSTMENT = 'MANUAL_ADJUSTMENT'
}

export enum IntercompanyStatus {
  DRAFT = 'DRAFT',
  PROPOSED = 'PROPOSED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  EXECUTED = 'EXECUTED',
  REVERSED = 'REVERSED',
  SETTLED = 'SETTLED',
  CANCELLED = 'CANCELLED'
}

export enum IntercompanyPriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export enum LiquidityHorizon {
  DAYS_7 = 'DAYS_7',
  DAYS_30 = 'DAYS_30',
  DAYS_90 = 'DAYS_90'
}

export enum LiquidityScenario {
  BASE = 'BASE',
  CONSERVATIVE = 'CONSERVATIVE',
  STRESS = 'STRESS'
}

export enum TreasuryApprovalEntityType {
  INTERCOMPANY_OPERATION = 'INTERCOMPANY_OPERATION',
  LIQUIDITY_PROPOSAL = 'LIQUIDITY_PROPOSAL',
  BANK_POOL_ACTION = 'BANK_POOL_ACTION',
  BUDGET_EXCEPTION = 'BUDGET_EXCEPTION'
}

export enum TreasuryApprovalRequestType {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  EXECUTE = 'EXECUTE',
  REVERSE = 'REVERSE',
  CANCEL = 'CANCEL'
}

export enum TreasuryApprovalStatus {
  DRAFT = 'DRAFT',
  PENDING = 'PENDING',
  IN_REVIEW = 'IN_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  ESCALATED = 'ESCALATED',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED',
  EXECUTED = 'EXECUTED',
  REVERSED = 'REVERSED'
}

export enum TreasuryApprovalDecision {
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
  ESCALATE = 'ESCALATE',
  ABSTAIN = 'ABSTAIN'
}

export enum TreasuryApprovalStepType {
  FINANCIAL_REVIEW = 'FINANCIAL_REVIEW',
  COMPLIANCE_REVIEW = 'COMPLIANCE_REVIEW',
  FINAL_AUTHORIZATION = 'FINAL_AUTHORIZATION'
}

export enum TreasuryRiskLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}
