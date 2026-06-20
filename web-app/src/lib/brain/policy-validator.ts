import {
    BrainPolicyDocument,
    BrainPolicyVersion,
    OperationalRiskSeverity
} from './contracts';

/**
 * Policy Validator Service (V4.2C)
 * Validates policy documents against schema and detects semantic conflicts.
 */

export interface ValidationResult {
    isValid: boolean;
    errors: string[];
    warnings: string[];
    conflicts: string[];
}

export function validatePolicyDocument(doc: BrainPolicyDocument): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // 1. Schema & Basic Validation
    if (!doc.policy_key) errors.push('Missing policy_key');
    if (!doc.label) errors.push('Missing label');
    if (!doc.type) errors.push('Missing policy_type');
    if (doc.priority < 0 || doc.priority > 100) errors.push('Priority must be 0-100');

    // 2. Scope Validation
    if (!doc.scope || !doc.scope.target_ids || doc.scope.target_ids.length === 0) {
        errors.push('Policy must target at least one ID or ["all"]');
    }

    // 3. Deep Semantic Validation by Type
    switch (doc.type) {
        case 'visibility_policy':
            const hasVisibilityLevel = doc.effects.some(e => e.params?.visibility_level !== undefined);
            if (!hasVisibilityLevel) errors.push('Visibility policy must define visibility_level in effects');
            break;
        case 'escalation_policy':
            const hasTargetGroup = doc.effects.some(e => e.params?.target_group_id !== undefined);
            if (!hasTargetGroup) errors.push('Escalation policy must define target_group_id in effects');
            break;
        case 'ai_policy':
            const hasCommandControl = doc.effects.some(e => e.params?.allowed_commands || e.params?.blocked_commands);
            if (!hasCommandControl) errors.push('AI policy must define allowed_commands or blocked_commands');
            break;
        case 'governance_guardrail':
            if (doc.priority < 90) warnings.push('Governance guardrails should typically have high priority (>=90)');
            break;
    }

    // 4. Effects Sanitization
    if (!doc.effects || doc.effects.length === 0) {
        errors.push('Policy must define at least one effect');
    }

    return {
        isValid: errors.length === 0,
        errors,
        warnings,
        conflicts: []
    };
}

/**
 * Deep Conflict Detection (V4.2D)
 * Detects overlaps, identical keys, and priority inversions.
 */
export function detectPolicyConflicts(
    newDoc: BrainPolicyDocument,
    activePolicies: BrainPolicyDocument[]
): string[] {
    const conflicts: string[] = [];

    // 1. Duplicate Key Check
    const duplicateKey = activePolicies.find(p => p.policy_key === newDoc.policy_key);
    if (duplicateKey) {
        conflicts.push(`Duplicate policy_key: "${newDoc.policy_key}" is already in use`);
    }

    // 2. Overlap & Precedence Conflict
    const overlapping = activePolicies.filter((p) => {
        // Same type and shared target scope
        const sameType = p.type === newDoc.type;
        const sharedScope = p.scope.target_ids.includes('all') ||
            newDoc.scope.target_ids.includes('all') ||
            p.scope.target_ids.some((id: string) => newDoc.scope.target_ids.includes(id));
        
        return sameType && sharedScope;
    });

    overlapping.forEach(overlap => {
        // Warning about priority collisions (same priority on same scope)
        if (overlap.priority === newDoc.priority) {
            conflicts.push(`Priority collision with "${overlap.policy_key}" (both have priority ${overlap.priority})`);
        }
        
        // Illegal Override Detection: Lower priority cannot override a 'governance_guardrail'
        if (overlap.type === 'governance_guardrail' && newDoc.priority < overlap.priority) {
            conflicts.push(`Illegal Override: Proposed policy cannot override governance_guardrail "${overlap.policy_key}" with lower priority`);
        }
    });

    return conflicts;
}


