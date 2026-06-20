import { EntityID, MoneyAmount, CurrencyCode, GroupScope, CompanyScope } from '../types';
import {
    TreasuryApprovalEntityType,
    TreasuryApprovalRequestType,
    TreasuryApprovalStatus,
    TreasuryApprovalDecision,
    TreasuryApprovalStepType,
    TreasuryRiskLevel,
    IntercompanyPriority
} from '../enums';

export interface TreasuryApprovalPolicy extends GroupScope {
    id: EntityID;
    company_id?: EntityID;
    name: string;
    entity_type: TreasuryApprovalEntityType;
    is_active: boolean;
}

export interface TreasuryApprovalRule {
    id: EntityID;
    policy_id: EntityID;
    min_amount?: MoneyAmount;
    max_amount?: MoneyAmount;
    required_role?: string;
    required_security_level: number;
    required_approvals: number;
    priority: number;
}

export interface TreasuryApprovalRequest extends CompanyScope {
    id: EntityID;
    entity_type: TreasuryApprovalEntityType;
    entity_id: EntityID;
    request_type: TreasuryApprovalRequestType;
    status: TreasuryApprovalStatus;

    requested_by: EntityID;
    requested_at: string;

    priority: IntercompanyPriority;
    risk_level: TreasuryRiskLevel;
    amount: MoneyAmount;
    currency: CurrencyCode;

    policy_id?: EntityID;
    reason?: string;
    notes?: string;
    metadata?: Record<string, any>;

    created_at: string;
    updated_at: string;
}

export interface TreasuryApprovalStep {
    id: EntityID;
    approval_request_id: EntityID;
    step_order: number;
    required_role?: string;
    required_security_level: number;
    assigned_user_id?: EntityID;

    status: TreasuryApprovalStatus;
    acted_by?: EntityID;
    acted_at?: string;
    decision?: TreasuryApprovalDecision;
    comment?: string;
}

export interface TreasuryApprovalEvent {
    id: EntityID;
    approval_request_id: EntityID;
    event_type: string;
    from_status?: TreasuryApprovalStatus;
    to_status?: TreasuryApprovalStatus;
    performed_by: EntityID;
    performed_at: string;
    payload?: Record<string, any>;
}

// Inputs
export interface TreasuryApprovalCreateInput {
    company_id: EntityID;
    entity_type: TreasuryApprovalEntityType;
    entity_id: EntityID;
    request_type: TreasuryApprovalRequestType;
    amount: MoneyAmount;
    currency: CurrencyCode;
    priority?: IntercompanyPriority;
    risk_level?: TreasuryRiskLevel;
    reason?: string;
    notes?: string;
    metadata?: Record<string, any>;
}

export interface TreasuryApprovalDecisionInput {
    request_id: EntityID;
    step_id: EntityID;
    decision: TreasuryApprovalDecision;
    comment?: string;
}
