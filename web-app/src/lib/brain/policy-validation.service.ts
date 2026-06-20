import { lyntraSupabase } from '@/lib/supabase';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { z } from 'zod';
import { 
    BrainPolicyDocument, 
    BrainPolicyType, 
    OperationalRiskSeverity 
} from './contracts';
import { 
    PolicyValidationSummary, 
    PolicyValidationError, 
    PolicyConflict, 
    PolicyReferenceCheck, 
    PolicyEffectPreview,
    PolicyReadinessState,
    PolicyValidationContext
} from './policy-validation';

/**
 * Poly Validation Service (Hardened V4.2D)
 * Single source of truth for policy integrity and gating.
 */

// --- ZOD SCHEMAS ---

const SelectorSchema = z.object({
    domain: z.string().optional(),
    severity_min: z.enum(['low', 'medium', 'high', 'critical'] as const).optional(),
    provider: z.string().optional(),
    incident_type: z.string().optional(),
    copilot_key: z.string().optional(),
});

const ConditionRuleSchema = z.object({
    field: z.string(),
    op: z.enum(['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'in', 'contains']),
    value: z.any(),
});

const PolicyEffectSchema = z.object({
    action: z.string(),
    params: z.record(z.string(), z.any()),
});

export const PolicyDocumentSchema = z.object({
    policy_key: z.string().min(3).max(64),
    label: z.string().min(3).max(128),
    description: z.string().max(512),
    type: z.enum([
        'visibility_policy', 'escalation_policy', 'automation_policy', 
        'ai_policy', 'federation_policy', 'priority_policy', 
        'exception_policy', 'governance_guardrail'
    ]),
    priority: z.number().int().min(0).max(100),
    scope: z.object({
        type: z.enum(['group', 'company', 'unit', 'domain', 'exception']),
        target_ids: z.array(z.string()).min(1),
    }),
    target_selector: SelectorSchema,
    conditions: z.object({
        operator: z.enum(['AND', 'OR']),
        rules: z.array(ConditionRuleSchema),
    }),
    effects: z.array(PolicyEffectSchema).min(1),
});

export class PolicyValidationService {
    private static VERSION = '1.0';

    /**
     * Executes the full multi-stage validation pipeline.
     */
    static async validateFull(
        doc: BrainPolicyDocument, 
        context: PolicyValidationContext
    ): Promise<PolicyValidationSummary> {
        const errors: PolicyValidationError[] = [];
        const conflicts: PolicyConflict[] = [];
        const reference_checks: PolicyReferenceCheck[] = [];
        const effect_preview: PolicyEffectPreview[] = [];

        // 1. Schema Validation
        const schemaRes = PolicyDocumentSchema.safeParse(doc);
        if (!schemaRes.success) {
            schemaRes.error.issues.forEach(err => {
                errors.push({
                    stage: 'schema',
                    message: err.message,
                    field: err.path.join('.'),
                    severity: 'error'
                });
            });
        }

        // 2. Semantic Validation (Stop if schema failed for critical fields)
        if (schemaRes.success) {
            this.validateSemantics(doc, errors);
        }

        // 3. Reference Validation
        if (errors.filter(e => e.severity === 'error').length === 0) {
            await this.validateReferences(doc, reference_checks, errors);
        }

        // 4. Conflict Detection
        if (errors.filter(e => e.severity === 'error').length === 0) {
            await this.detectConflicts(doc, context.company_id, conflicts);
        }

        // 5. Build Effect Preview
        this.buildEffectPreview(doc, effect_preview);

        // 6. Evaluate Readiness
        const readiness = this.evaluateReadiness(errors, conflicts, context.mode);

        return {
            is_valid: errors.filter(e => e.severity === 'error' || e.severity === 'critical').length === 0,
            readiness,
            errors,
            conflicts,
            reference_checks,
            effect_preview,
            validation_at: new Date().toISOString(),
            validator_version: this.VERSION
        };
    }

    private static validateSemantics(doc: BrainPolicyDocument, errors: PolicyValidationError[]) {
        // 1. Governance Guardrails must have high priority
        if (doc.type === 'governance_guardrail' && doc.priority < 90) {
            errors.push({
                stage: 'semantic',
                message: 'Governance guardrails must have priority >= 90',
                field: 'priority',
                severity: 'warning'
            });
        }

        // 2. AI Policy Specifics
        if (doc.type === 'ai_policy') {
            const hasControl = doc.effects.some(e => ['allow_commands', 'restrict_commands', 'set_risk_threshold'].includes(e.action));
            if (!hasControl) {
                errors.push({
                    stage: 'semantic',
                    message: 'AI Policies must specify command control or risk thresholds',
                    field: 'effects',
                    severity: 'error'
                });
            }
        }

        // 3. Effect Compatibility
        doc.effects.forEach(eff => {
            const compatRules: Record<string, string[]> = {
                'visibility_policy': ['hide_account', 'mask_data', 'limit_visibility'],
                'ai_policy': ['allow_commands', 'restrict_commands', 'set_risk_threshold', 'require_human_in_loop'],
                'governance_guardrail': ['enforce_limit', 'block_transaction', 'require_signature']
            };

            const allowed = compatRules[doc.type as string];
            if (allowed && !allowed.includes(eff.action)) {
                errors.push({
                    stage: 'semantic',
                    message: `Action "${eff.action}" is not typical for policy type "${doc.type}"`,
                    field: 'effects',
                    severity: 'warning'
                });
            }
        });

        // 4. Scope consistency
        if (doc.scope.type === 'company' && doc.scope.target_ids.includes('global')) {
             errors.push({
                stage: 'semantic',
                message: 'Company scope cannot target "global" keyword',
                field: 'scope.target_ids',
                severity: 'error'
            });
        }
    }

    private static async validateReferences(
        doc: BrainPolicyDocument, 
        checks: PolicyReferenceCheck[], 
        errors: PolicyValidationError[]
    ) {
        const realIds = doc.scope.target_ids.filter(id => !['all', 'global', 'self'].includes(id));
        
        if (realIds.length > 0) {
            // Check based on scope type
            let tableName = 'eth_companies';
            if (doc.scope.type === 'domain') tableName = 'eth_groups'; // Or appropriate domain table
            
            const { data, error } = await lyntraSupabase
                .from(tableName as any)
                .select('id, name')
                .in('id', realIds);

            realIds.forEach(id => {
                const found = data?.find(d => d.id === id);
                checks.push({
                    target_id: id,
                    exists: !!found,
                    entity_label: found?.name || found?.id // In case name field is named differently or missing
                });

                if (!found) {
                    errors.push({
                        stage: 'reference',
                        message: `Target ${doc.scope.type} ID "${id}" does not exist in ${tableName}`,
                        field: 'scope.target_ids',
                        severity: 'error'
                    });
                }
            });
        }
    }

    private static async detectConflicts(
        doc: BrainPolicyDocument, 
        companyId: string, 
        conflicts: PolicyConflict[]
    ) {
        // 1. Duplicate Key Check
        const { data: active } = await lyntraSupabase
            .from('brain_policy_registry')
            .select('id, policy_key, policy_type, status')
            .eq('status', 'active');

        if (active) {
            const duplicate = active.find(p => p.policy_key === doc.policy_key);
            if (duplicate) {
                conflicts.push({
                    type: 'duplicate_key',
                    severity: 'warning',
                    message: `Key "${doc.policy_key}" is already active. This proposal will create a new version.`,
                    conflicting_policy_key: doc.policy_key
                });
            }
        }

        // 2. Scope Overlap Detection (Advanced)
        // Query active sessions to find policies with same type and overlapping target_ids
        const { data: overlapping } = await lyntraSupabase
            .from('brain_policy_registry')
            .select(`
                id, 
                policy_key, 
                policy_type,
                current_version:brain_policy_versions!current_version_id(policy_document)
            `)
            .eq('policy_type', doc.type)
            .eq('status', 'active');

        if (overlapping) {
            overlapping.forEach((p: any) => {
                const otherDoc = p.current_version?.policy_document as BrainPolicyDocument;
                if (!otherDoc) return;

                // Check for overlapping target_ids
                const hasOverlap = doc.scope.target_ids.some(id => 
                    otherDoc.scope.target_ids.includes(id) || otherDoc.scope.target_ids.includes('all')
                );

                if (hasOverlap && p.policy_key !== doc.policy_key) {
                    const isHigher = doc.priority > otherDoc.priority;
                    conflicts.push({
                        type: isHigher ? 'priority_collision' : 'scope_shadowing',
                        severity: 'info',
                        message: `${isHigher ? 'Superior' : 'Inferior'} priority overlap with "${p.policy_key}" on targets: ${doc.scope.target_ids.join(', ')}`,
                        conflicting_policy_id: p.id,
                        conflicting_policy_key: p.policy_key
                    });
                }
            });
        }
    }

    private static buildEffectPreview(doc: BrainPolicyDocument, preview: PolicyEffectPreview[]) {
        doc.effects.forEach(eff => {
            preview.push({
                action: eff.action,
                applied_to_scopes: doc.scope.target_ids,
                priority_level: doc.priority,
                description: `Will apply "${eff.action}" to selected scopes with priority ${doc.priority}`
            });
        });
    }

    private static evaluateReadiness(
        errors: PolicyValidationError[], 
        conflicts: PolicyConflict[],
        mode: string
    ): PolicyReadinessState {
        const hasCritical = errors.some(e => e.severity === 'critical' || e.severity === 'error');
        const hasBlockingConflict = conflicts.some(c => c.severity === 'critical');

        if (hasCritical) return 'blocked';
        if (hasBlockingConflict) return 'blocked';

        if (mode === 'deployment') return 'valid_for_deployment';
        if (mode === 'approval') return 'valid_for_approval';
        if (mode === 'review') return 'valid_for_review';

        return 'draft_only';
    }

    /**
     * Persists a validation result to the database.
     */
    static async persistValidation(
        versionId: string, 
        summary: PolicyValidationSummary
    ): Promise<void> {
        const { error } = await supabaseAdmin
            .from('brain_policy_validations')
            .insert({
                version_id: versionId,
                is_valid: summary.is_valid,
                readiness: summary.readiness,
                result_payload: {
                    errors: summary.errors,
                    conflicts: summary.conflicts,
                    reference_checks: summary.reference_checks,
                    effect_preview: summary.effect_preview
                },
                validator_version: this.VERSION,
                validated_at: summary.validation_at
            });

        if (error) {
            console.error("[PolicyValidationService] Failed to persist validation:", error.message);
        }
    }
}



