import { ReconciliationRecord } from '../contracts/reconciliation';

export function toReconciliationDomain(row: any): ReconciliationRecord {
  return {
    id: row.id,
    company_id: row.company_id,
    group_id: row.group_id,
    movement_id: row.movement_id,
    target_id: row.target_id,
    target_type: (row.target_type as ReconciliationRecord['target_type']) || 'forecast',
    status: (row.status as ReconciliationRecord['status']) || 'needs_review',
    confidence_score: Number(row.confidence_score || 0),
    matching_rule: row.matching_rule || 'UNKNOWN',
    
    matched_by: row.matched_by,
    matched_at: row.matched_at,
    reverted_by: row.reverted_by,
    reverted_at: row.reverted_at,
    revert_reason: row.revert_reason,
    reviewed_by: row.reviewed_by,
    reviewed_at: row.reviewed_at,
    decision_source: row.decision_source as ReconciliationRecord['decision_source'],
    batch_id: row.batch_id,
    
    metadata: row.metadata,
    created_at: row.created_at
  };
}
