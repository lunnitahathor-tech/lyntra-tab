import {
    TreasuryApprovalRequest,
    TreasuryApprovalStep,
    TreasuryApprovalEvent
} from '../contracts/governance';
import {
    TreasuryApprovalEntityType,
    TreasuryApprovalRequestType,
    TreasuryApprovalStatus,
    TreasuryApprovalDecision,
    TreasuryRiskLevel,
    IntercompanyPriority
} from '../enums';

export function toApprovalRequestDomain(row: any): TreasuryApprovalRequest {
    return {
        id: row.id,
        company_id: row.company_id,
        entity_type: row.entity_type as TreasuryApprovalEntityType,
        entity_id: row.entity_id,
        request_type: row.request_type as TreasuryApprovalRequestType,
        status: row.status as TreasuryApprovalStatus,
        requested_by: row.requested_by,
        requested_at: row.requested_at,
        priority: row.priority as IntercompanyPriority || IntercompanyPriority.NORMAL,
        risk_level: row.risk_level as TreasuryRiskLevel || TreasuryRiskLevel.LOW,
        amount: Number(row.amount || 0),
        currency: row.currency,
        policy_id: row.policy_id,
        reason: row.reason,
        notes: row.notes,
        metadata: row.metadata,
        created_at: row.created_at,
        updated_at: row.updated_at
    };
}

export function toApprovalStepDomain(row: any): TreasuryApprovalStep {
    return {
        id: row.id,
        approval_request_id: row.approval_request_id,
        step_order: row.step_order,
        required_role: row.required_role,
        required_security_level: row.required_security_level,
        assigned_user_id: row.assigned_user_id,
        status: row.status as TreasuryApprovalStatus,
        acted_by: row.acted_by,
        acted_at: row.acted_at,
        decision: row.decision as TreasuryApprovalDecision,
        comment: row.comment
    };
}
