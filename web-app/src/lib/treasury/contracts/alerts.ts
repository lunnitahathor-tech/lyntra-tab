import { EntityID, CompanyScope, AuditMetadata } from '../types';

export type AlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type RiskLevel = 'INSIGNIFICANT' | 'LOW' | 'MODERATE' | 'HIGH' | 'EXTREME';
export type OperationalPriority = 'P1_CRITICAL' | 'P2_HIGH' | 'P3_NORMAL' | 'P4_LOW';

export type AlertStatus = 'PENDING' | 'ACKNOWLEDGED' | 'ESCALATED' | 'RESOLVED' | 'DISMISSED';
export type CaseStatus = 'OPEN' | 'INVESTIGATING' | 'ESCALATED' | 'READY_FOR_DECISION' | 'CLOSED' | 'REOPENED';
export type AlertCategory = 'TREASURY' | 'COMPLIANCE' | 'CONNECTIVITY' | 'SECURITY' | 'RISK';

export type AlertActionType = 
    | 'ACKNOWLEDGE' 
    | 'ESCALATE' 
    | 'RESOLVE' 
    | 'IGNORE' 
    | 'INVESTIGATE' 
    | 'REASSIGN' 
    | 'ADD_EVIDENCE' 
    | 'PROVIDE_DECISION';

/** 
 * [FREEZE] LyntraAlert - Canonical Governance Entity 
 */
export interface LyntraAlert extends CompanyScope, AuditMetadata {
    id: EntityID;
    category: AlertCategory;
    severity: AlertSeverity;
    priority?: OperationalPriority;
    status: AlertStatus;
    
    title: string;
    description?: string;
    payload?: Record<string, any>;
    
    assigned_to?: EntityID;
    case_id?: EntityID;
    resolved_at?: string;
    fingerprint?: string;
}

/**
 * [FREEZE] ComplianceCase - Full Investigative Domain
 */
export interface ComplianceCase extends CompanyScope, AuditMetadata {
    id: EntityID;
    case_number: string;
    title: string;
    description?: string;
    status: CaseStatus;
    severity: AlertSeverity;
    risk_level?: RiskLevel;
    
    owner_id: EntityID;
    analyst_id?: EntityID;
    
    evidence_refs?: string[]; // IDs or URLs to evidence
    decision_summary?: string;
    
    created_at: string;
    updated_at: string;
    closed_at?: string;
    
    metadata?: Record<string, any>;
}

export interface AlertAction {
    id: EntityID;
    alert_id?: EntityID;
    case_id?: EntityID;
    performed_by: EntityID;
    action: AlertActionType;
    comment?: string;
    created_at: string;
}
