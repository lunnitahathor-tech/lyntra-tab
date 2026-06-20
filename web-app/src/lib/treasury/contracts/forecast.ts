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

export interface ForecastSnapshot extends CompanyScope, AuditMetadata {
  id: EntityID;
  scenario_id?: EntityID;
  snapshot_date: string;
  period: string; // ISO Week like '2026-W11'
  snapshot_type: 'WEEKLY_CLOSE' | 'DAILY' | 'MANUAL';
  batch_id?: string;
  is_locked: boolean;
  is_official: boolean;
  notes?: string;
}

export interface SnapshotCaptureInput extends CompanyScope {
  period: string;
  scenario_id?: EntityID;
  snapshot_type?: 'WEEKLY_CLOSE' | 'DAILY' | 'MANUAL';
  notes?: string;
}

export interface SnapshotCaptureResult {
  success: boolean;
  snapshot_id: EntityID;
  lines_captured: number;
}
