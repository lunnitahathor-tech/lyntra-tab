/**
 * Lyntra OS — Governance Audit Contracts
 * ──────────────────────────────────────
 * Canonical types for superior auditing of high-privilege actions,
 * policy lifecycle, and federated access.
 */

export type GovernanceAuditAction =
  | 'POLICY_PROPOSE'
  | 'POLICY_VALIDATE'
  | 'POLICY_APPROVE'
  | 'POLICY_ACTIVATE'
  | 'POLICY_REJECT'
  | 'POLICY_ROLLBACK'
  | 'POLICY_RETIRE'
  | 'FEDERATED_ACCESS_SENSITIVE'
  | 'FEDERATED_DRILLDOWN'
  | 'INCIDENT_ESCALATE'
  | 'INCIDENT_ASSIGN'
  | 'INCIDENT_STATE_CHANGED'
  | 'SANDBOX_SNAPSHOT'
  | 'SANDBOX_SIMULATE'
  | 'SANDBOX_PROMOTE'
  | 'SECURITY_GATING_DENIED'
  | 'SOD_VIOLATION_DETECTED';

export type GovernanceAuditCategory =
  | 'POLICY'
  | 'FEDERATED'
  | 'COMMAND'
  | 'SANDBOX'
  | 'SECURITY';

export type GovernanceAuditResult = 'SUCCESS' | 'BLOCKED' | 'DENIED' | 'FAILED' | 'PARTIAL';

export type GovernanceAuditSeverity = 'INFO' | 'WARNING' | 'CRITICAL';

export interface GovernanceAuditEntry {
  actor_id: string;
  actor_roles: string[];
  action: GovernanceAuditAction;
  category: GovernanceAuditCategory;
  target_type: string;
  target_id: string;
  scope_id: string; // company_id, group_id, or 'global'
  result: GovernanceAuditResult;
  reason_code?: string;
  correlation_id?: string;
  message?: string;
  metadata?: Record<string, any>;
  severity: GovernanceAuditSeverity;
}

export interface GovernanceAuditQuery {
  category?: GovernanceAuditCategory;
  action?: GovernanceAuditAction;
  actor_id?: string;
  scope_id?: string;
  result?: GovernanceAuditResult;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}


