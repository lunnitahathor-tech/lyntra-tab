import { IntercompanyOperation, IntercompanyEvent, IntercompanyExposureRecord } from '../contracts/intercompany';
import { IntercompanyOperationType, IntercompanyStatus, IntercompanyPriority } from '../enums';

export function toIntercompanyOperationDomain(row: any): IntercompanyOperation {
    return {
        id: row.id,
        group_id: row.group_id,
        source_company_id: row.source_company_id,
        target_company_id: row.target_company_id,
        operation_type: row.operation_type as IntercompanyOperationType,
        status: row.status as IntercompanyStatus,
        currency: row.currency || 'EUR',
        amount: Number(row.amount),

        proposed_at: row.proposed_at,
        proposed_by: row.proposed_by,
        approved_at: row.approved_at,
        approved_by: row.approved_by,
        executed_at: row.executed_at,
        executed_by: row.executed_by,
        settled_at: row.settled_at,

        reference_code: row.reference_code,
        reason: row.reason,
        notes: row.notes,
        priority: row.priority as IntercompanyPriority || IntercompanyPriority.NORMAL,
        metadata: row.metadata,
        created_at: row.created_at,
        updated_at: row.updated_at,
        batch_id: row.batch_id
    };
}

export function toIntercompanyEventDomain(row: any): IntercompanyEvent {
    return {
        id: row.id,
        operation_id: row.operation_id,
        event_type: row.event_type,
        from_status: row.from_status as IntercompanyStatus,
        to_status: row.to_status as IntercompanyStatus,
        performed_by: row.performed_by,
        performed_at: row.performed_at,
        payload: row.payload,
        batch_id: row.batch_id
    };
}

export function toIntercompanyExposureDomain(row: any): IntercompanyExposureRecord {
    return {
        group_id: row.group_id,
        creditor_company_id: row.creditor_company_id,
        debtor_company_id: row.debtor_company_id,
        currency: row.currency || 'EUR',
        total_exposure_amount: Number(row.total_exposure_amount)
    };
}
