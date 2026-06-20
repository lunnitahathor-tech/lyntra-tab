import { 
    BrainPolicyDocument, 
    LyntraModule 
} from './contracts';

/**
 * Policy Validation Contracts (V4.2D - Hardened)
 */

export type PolicyValidationSeverity = 'info' | 'warning' | 'error' | 'critical';

export type PolicyConflictType = 
    | 'duplicate_key' 
    | 'priority_collision' 
    | 'illegal_override' 
    | 'scope_shadowing'
    | 'redundant_effect';

export interface PolicyValidationError {
    stage: 'schema' | 'semantic' | 'reference' | 'conflict';
    message: string;
    field?: string;
    severity: PolicyValidationSeverity;
}

export interface PolicyConflict {
    type: PolicyConflictType;
    severity: PolicyValidationSeverity;
    message: string;
    conflicting_policy_id?: string;
    conflicting_policy_key?: string;
}

export interface PolicyReferenceCheck {
    target_id: string;
    exists: boolean;
    entity_label?: string;
}

export interface PolicyEffectPreview {
    action: string;
    applied_to_scopes: string[];
    priority_level: number;
    description: string;
}

export type PolicyReadinessState = 
    | 'draft_only'          // Not validated or has critical errors
    | 'valid_for_review'    // Schema and basic semantics OK
    | 'valid_for_approval'  // No critical errors or illegal overrides
    | 'valid_for_deployment'// All OK, references verified, no blocking conflicts
    | 'blocked';            // Has critical failures or security violations

export interface PolicyValidationSummary {
    is_valid: boolean;
    readiness: PolicyReadinessState;
    errors: PolicyValidationError[];
    conflicts: PolicyConflict[];
    reference_checks: PolicyReferenceCheck[];
    effect_preview: PolicyEffectPreview[];
    validation_at: string;
    validator_version: string;
}

export interface PolicyValidationContext {
    company_id: string;
    user_id: string;
    mode: 'draft' | 'review' | 'approval' | 'deployment';
}


