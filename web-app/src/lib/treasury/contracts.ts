
/**
 * LYNTRA OS — Treasury API Contracts (V2 - Matching)
 * --------------------------------------------------
 */

import { CurrencyCode } from "./types";
import { GRecord } from "../globals";

export interface ServiceResult<T> {
    data: T | null;
    warnings?: string[];
    error?: {
        code: string;
        message: string;
    };
}

export interface FinanceMetadata {
    generated_at: string;
    scope: 'COMPANY' | 'GLOBAL';
    company_ids: string[];
    group_ids?: string[];
    warnings?: string[];
}

export interface ApiResponse<T> {
    success: boolean;
    data: T | null;
    meta: FinanceMetadata;
    error: {
        code: string;
        message: string;
    } | null;
}

// --- ACCURACY CONTRACTS ---
export interface AccuracyPoint {
    forecasted: number;
    actual: number;
    error_abs: number;
    error_pct: number;
    bias: 'OVER' | 'UNDER' | 'EXACT';
}

export interface WeeklyAccuracy extends AccuracyPoint {
    week_label: string;
    date: string;
}

export interface AccuracySummary {
    global_score: number;
    mae: number;
    mape: number;
    total_bias_pct: number;
    status: 'STABLE' | 'DEVIATED' | 'CRITICAL';
    breakdown_by_category: GRecord<string, AccuracyPoint>;
    breakdown_by_company: GRecord<string, AccuracyPoint>;
    history: WeeklyAccuracy[];
}

// --- MATCHING & RECONCILIATION CONTRACTS ---

export type MatchStatus = 
    | 'unmatched' 
    | 'candidate' 
    | 'auto_matched' 
    | 'manually_matched' 
    | 'partial' 
    | 'rejected' 
    | 'ignored' 
    | 'needs_review'
    | 'reversed';

export interface MatchingProposal {
    movement_id: string;
    candidate_id: string;
    candidate_type: 'FORECAST' | 'SUPPLIER_INVOICE' | 'CLIENT_INVOICE';
    confidence: number;
    reason: string;
    rule: string;
    status: MatchStatus;
}

export interface ReconciliationSummary {
    pending_count: number;
    auto_matched_today: number;
    total_reconciled_vol: number;
    unreconciled_balance: number;
    exceptions_count: number;
}

export interface ReconciliationResult {
    matched_count: number;
    unmatched_count: number;
    proposals: MatchingProposal[];
}

export * from "./contracts/analysis";
