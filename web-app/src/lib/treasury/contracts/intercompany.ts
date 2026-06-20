import { EntityID, CurrencyCode, MoneyAmount, GroupScope, AuditMetadata, BatchMetadata } from '../types';
import { IntercompanyOperationType, IntercompanyStatus, IntercompanyPriority } from '../enums';

export interface IntercompanyOperation extends GroupScope, AuditMetadata, BatchMetadata {
    id: EntityID;
    source_company_id: EntityID;
    target_company_id: EntityID;
    operation_type: IntercompanyOperationType;
    status: IntercompanyStatus;
    currency: CurrencyCode;
    amount: MoneyAmount;

    proposed_at?: string;
    proposed_by?: EntityID;
    approved_at?: string;
    approved_by?: EntityID;
    executed_at?: string;
    executed_by?: EntityID;
    settled_at?: string;

    reference_code?: string;
    reason?: string;
    notes?: string;
    priority: IntercompanyPriority;
    metadata?: Record<string, any>;
}

export interface IntercompanyEvent extends BatchMetadata {
    id: EntityID;
    operation_id: EntityID;
    event_type: string;
    from_status?: IntercompanyStatus;
    to_status?: IntercompanyStatus;
    performed_by?: EntityID;
    performed_at: string;
    payload?: Record<string, any>;
}

export interface IntercompanyExposureRecord extends GroupScope {
    creditor_company_id: EntityID;
    debtor_company_id: EntityID;
    currency: CurrencyCode;
    total_exposure_amount: MoneyAmount;
}

// ---- Inputs ----

export interface IntercompanyProposalInput {
    source_company_id: EntityID;
    target_company_id: EntityID;
    operation_type: IntercompanyOperationType;
    currency: CurrencyCode;
    amount: MoneyAmount;
    reason?: string;
    notes?: string;
    reference_code?: string;
    priority?: IntercompanyPriority;
    metadata?: Record<string, any>;
}

export interface IntercompanyApprovalInput {
    operation_id: EntityID;
    notes?: string;
}

export interface IntercompanyExecutionInput {
    operation_id: EntityID;
    notes?: string;
    // Here we could pass associated bank movements if desired in the future
}

export interface IntercompanyReversalInput {
    operation_id: EntityID;
    reason: string;
}

export interface IntercompanySettlementInput {
    operation_id: EntityID;
    notes?: string;
}
