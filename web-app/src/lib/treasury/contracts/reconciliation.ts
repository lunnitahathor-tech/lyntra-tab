import { EntityID, CompanyScope, AuditMetadata, BatchMetadata } from '../types';

export type ReconciliationTargetType = 'movement' | 'invoice' | 'forecast';
export type DecisionSource = 'system' | 'manual';

export type ReconciliationStatus = 
    | 'unmatched' 
    | 'candidate' 
    | 'auto_matched' 
    | 'manually_matched' 
    | 'partial' 
    | 'rejected' 
    | 'ignored' 
    | 'needs_review';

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
  score_breakdown: {
    amount: number;
    date: number;
    reference: number;
    counterparty: number;
  };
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
