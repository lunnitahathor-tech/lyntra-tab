const fs = require('fs');
const path = require('path');

function ensureDir(filePath) {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
}

function write(filePath, content) {
    ensureDir(filePath);
    fs.writeFileSync(filePath, content.trim() + '\n', 'utf8');
    console.log('Created:', filePath);
}

// 1. enums.ts
write('src/lib/treasury/enums.ts', `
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
`);

// 2. types.ts
write('src/lib/treasury/types.ts', `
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
`);

// 3. contracts/banking.ts
write('src/lib/treasury/contracts/banking.ts', `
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
`);

// 4. contracts/forecast.ts
write('src/lib/treasury/contracts/forecast.ts', `
import { EntityID, CurrencyCode, MoneyAmount, CompanyScope, GroupScope, AuditMetadata } from '../types';
import { ForecastScopeType } from '../enums';

export interface ForecastCategory {
  id: EntityID;
  code: string;
  name: string;
  type: ForecastScopeType;
  is_active: boolean;
}

export interface ForecastLine extends CompanyScope, AuditMetadata {
  id: EntityID;
  group_id?: EntityID;
  category_id?: EntityID;
  amount: MoneyAmount;
  currency: CurrencyCode;
  expected_date: string;
  description: string;
  reference?: string;
  probability?: number;
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface ForecastLineInput extends CompanyScope {
  category_id?: EntityID;
  amount: MoneyAmount;
  currency: CurrencyCode;
  expected_date: string;
  description: string;
  reference?: string;
  probability?: number;
  metadata?: Record<string, any>;
}

export interface ForecastLineMutation {
  amount?: MoneyAmount;
  expected_date?: string;
  description?: string;
  category_id?: EntityID;
  metadata?: Record<string, any>;
}

export interface ForecastSnapshot extends CompanyScope, GroupScope {
  id: EntityID;
  snapshot_date: string;
  period: string;
  data: Record<string, any>;
}
`);

// 5. contracts/reconciliation.ts
write('src/lib/treasury/contracts/reconciliation.ts', `
import { EntityID, CompanyScope, AuditMetadata, BatchMetadata } from '../types';
import { ReconciliationStatus, ReconciliationTargetType, DecisionSource } from '../enums';

export interface ReconciliationRecord extends CompanyScope, AuditMetadata, BatchMetadata {
  id: EntityID;
  group_id?: EntityID;
  movement_id: EntityID; // Always an eth_bank_transactions.id
  target_id: EntityID; // e.g. cf_forecast_lines.id
  target_type: ReconciliationTargetType;
  status: ReconciliationStatus;
  confidence_score: number;
  matching_rule: string;
  
  matched_by?: EntityID;
  matched_at?: string;
  reverted_by?: EntityID;
  reverted_at?: string;
  revert_reason?: string;
  reviewed_by?: EntityID;
  reviewed_at?: string;
  decision_source?: DecisionSource;
  
  metadata?: Record<string, any>;
}

export interface ReconciliationEvent {
  id: EntityID;
  reconciliation_id: EntityID;
  event_type: string;
  from_status?: string;
  to_status?: string;
  performed_by?: EntityID;
  performed_at: string;
  payload?: Record<string, any>;
}

export interface ReconciliationCandidate {
  id: EntityID;
  type: 'PAYMENT' | 'RECEIVABLE';
  source_type: ReconciliationTargetType;
  amount: number;
  currency: string;
  date: string;
  reference: string;
  entity?: string;
}

export interface ReconciliationEngineInput {
  target_type: ReconciliationTargetType;
  movement_ids: EntityID[]; // If empty, process all pending
  candidate_ids?: EntityID[]; // If empty, find suitable targets
}

export interface ReconciliationEngineResult {
  movement_id: string;
  candidate_id: string;
  candidate_type: ReconciliationTargetType;
  confidence: number;
  reason: string;
  rule: string;
}

export interface ReconciliationConfirmInput {
  movement_id: EntityID;
  target_id: EntityID;
  target_type: ReconciliationTargetType;
  rule?: string;
  confidence_score?: number;
}

export interface ReconciliationRevertInput {
  reconciliation_id: EntityID;
  reason?: string;
}
`);

// 6. contracts/session.ts
write('src/lib/treasury/contracts/session.ts', `
import { TreasuryUserSession } from '../types';

export interface TreasuryPermissionSet {
  canReadCompany(companyId: string): boolean;
  canWriteCompany(companyId: string): boolean;
  isAdmin(): boolean;
}

export interface TreasurySessionContext {
  user: TreasuryUserSession;
  permissions: TreasuryPermissionSet;
}
`);

// 7. contracts/api.ts
write('src/lib/treasury/contracts/api.ts', `
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string | { code: string; message: string; details?: any };
  meta?: Record<string, any>;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
`);

// 8. schemas/common.ts
write('src/lib/treasury/schemas/common.ts', `
import { z } from 'zod';

export const entityIdSchema = z.string().uuid();
export const moneyAmountSchema = z.number();
export const currencyCodeSchema = z.string().length(3).toUpperCase();
export const isoDateSchema = z.string().datetime({ offset: true }).or(z.string().regex(/^\\d{4}-\\d{2}-\\d{2}/));

export const companyScopeSchema = z.object({
  company_id: entityIdSchema,
});
`);

// 9. schemas/reconciliation.ts
write('src/lib/treasury/schemas/reconciliation.ts', `
import { z } from 'zod';
import { entityIdSchema } from './common';
import { ReconciliationTargetType } from '../enums';

export const confirmReconciliationSchema = z.object({
  movement_id: entityIdSchema,
  target_id: entityIdSchema,
  target_type: z.nativeEnum(ReconciliationTargetType),
  rule: z.string().optional(),
  confidence_score: z.number().min(0).max(100).optional()
});

export const revertReconciliationSchema = z.object({
  reconciliation_id: entityIdSchema,
  reason: z.string().optional()
});

export const engineInputSchema = z.object({
  target_type: z.nativeEnum(ReconciliationTargetType),
  movement_ids: z.array(entityIdSchema).optional(),
  candidate_ids: z.array(entityIdSchema).optional()
});
`);

// 10. schemas/forecast.ts
write('src/lib/treasury/schemas/forecast.ts', `
import { z } from 'zod';
import { companyScopeSchema, moneyAmountSchema, currencyCodeSchema, isoDateSchema, entityIdSchema } from './common';

export const forecastLineInputSchema = companyScopeSchema.extend({
  category_id: entityIdSchema.optional(),
  amount: moneyAmountSchema,
  currency: currencyCodeSchema,
  expected_date: isoDateSchema,
  description: z.string().min(1),
  reference: z.string().optional(),
  probability: z.number().min(0).max(100).optional(),
  metadata: z.record(z.any()).optional()
});

export const forecastLineMutationSchema = z.object({
  amount: moneyAmountSchema.optional(),
  expected_date: isoDateSchema.optional(),
  description: z.string().min(1).optional(),
  category_id: entityIdSchema.optional(),
  metadata: z.record(z.any()).optional()
});
`);

// 11. schemas/banking.ts
write('src/lib/treasury/schemas/banking.ts', `
import { z } from 'zod';
import { companyScopeSchema, isoDateSchema, entityIdSchema } from './common';

export const bankTransactionListQuerySchema = companyScopeSchema.extend({
  start_date: isoDateSchema.optional(),
  end_date: isoDateSchema.optional(),
  account_id: entityIdSchema.optional(),
  is_reconciled: z.boolean().optional()
});
`);

// 12. mappers/banking.ts
write('src/lib/treasury/mappers/banking.ts', `
import { BankTransaction, BankTransactionListItem } from '../contracts/banking';

export function toBankTransactionDomain(row: any): BankTransaction {
  return {
    id: row.id,
    company_id: row.company_id,
    product_id: row.product_id || row.account_id,
    amount: Number(row.amount),
    currency: row.currency || 'EUR',
    description: row.description || '',
    reference: row.reference,
    value_date: row.value_date || row.date || row.posted_at,
    posted_date: row.posted_date || row.posted_at || row.date,
    balance_after: row.balance_after ? Number(row.balance_after) : undefined,
    is_reconciled: Boolean(row.is_reconciled || row.status === 'MATCHED_AUTO' || row.status === 'MATCHED_MANUAL'),
    metadata: row.metadata,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

export function toBankTransactionListItem(domain: BankTransaction): BankTransactionListItem {
  return {
    id: domain.id,
    date: domain.posted_date,
    description: domain.description,
    amount: domain.amount,
    currency: domain.currency,
    is_reconciled: domain.is_reconciled
  };
}
`);

// 13. mappers/forecast.ts
write('src/lib/treasury/mappers/forecast.ts', `
import { ForecastLine } from '../contracts/forecast';

export function toForecastLineDomain(row: any): ForecastLine {
  return {
    id: row.id,
    company_id: row.company_id,
    group_id: row.group_id,
    category_id: row.category_id,
    amount: Number(row.amount),
    currency: row.currency || 'EUR',
    expected_date: row.expected_date || row.date,
    description: row.description || '',
    reference: row.reference,
    probability: row.probability ? Number(row.probability) : undefined,
    tags: row.tags,
    metadata: row.metadata,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}
`);

// 14. mappers/reconciliation.ts
write('src/lib/treasury/mappers/reconciliation.ts', `
import { ReconciliationRecord } from '../contracts/reconciliation';
import { ReconciliationStatus, ReconciliationTargetType, DecisionSource } from '../enums';

export function toReconciliationDomain(row: any): ReconciliationRecord {
  return {
    id: row.id,
    company_id: row.company_id,
    group_id: row.group_id,
    movement_id: row.movement_id,
    target_id: row.target_id,
    target_type: row.target_type as ReconciliationTargetType || ReconciliationTargetType.FORECAST,
    status: row.status as ReconciliationStatus || ReconciliationStatus.PENDING,
    confidence_score: Number(row.confidence_score || 0),
    matching_rule: row.matching_rule || 'UNKNOWN',
    
    matched_by: row.matched_by,
    matched_at: row.matched_at,
    reverted_by: row.reverted_by,
    reverted_at: row.reverted_at,
    revert_reason: row.revert_reason,
    reviewed_by: row.reviewed_by,
    reviewed_at: row.reviewed_at,
    decision_source: row.decision_source as DecisionSource,
    batch_id: row.batch_id,
    
    metadata: row.metadata,
    created_at: row.created_at
  };
}
`);

// 15. utils/api-response.ts
write('src/lib/treasury/utils/api-response.ts', `
import { NextResponse } from 'next/server';
import { ApiResponse } from '../contracts/api';

export function createSuccessResponse<T>(data: T, meta?: Record<string, any>, status = 200) {
  const payload: ApiResponse<T> = { success: true, data };
  if (meta) payload.meta = meta;
  return NextResponse.json(payload, { status });
}

export function createErrorResponse(message: string, code = 'INTERNAL_ERROR', status = 500, details?: any) {
  const payload: ApiResponse<null> = {
    success: false,
    error: {
      code,
      message,
      details
    }
  };
  return NextResponse.json(payload, { status });
}
`);
