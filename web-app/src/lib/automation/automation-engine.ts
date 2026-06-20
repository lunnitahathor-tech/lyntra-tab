/**
 * LYNTRA OS — Automation Engine v1.0
 * 
 * Central service for managing business rules, dispatching automated jobs,
 * and executing workflows. All operations are tenant-safe and auditable.
 * 
 * Uses existing DB tables: eth_job_queue, eth_approval_workflows, eth_notifications
 * Extends with: eth_business_rules (new)
 */

import { supabaseAdmin } from '@/lib/supabase-admin';
import { logAudit } from '@/lib/audit';

// ─── Types ───────────────────────────────────────────────────────────────────

export type RuleSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type RuleAction = 'CREATE_TASK' | 'CREATE_ALERT' | 'CREATE_NOTIFICATION' | 'CREATE_APPROVAL' | 'LOG_AUDIT' | 'ENQUEUE_JOB';
export type TriggerEvent = 
    | 'BALANCE_BELOW_THRESHOLD'
    | 'FORECAST_CASH_GAP'
    | 'AGING_CRITICAL'
    | 'FISCAL_DEADLINE'
    | 'CHECKLIST_STALLED'
    | 'TASK_OVERDUE'
    | 'IMPORT_FAILED'
    | 'AI_RISK_DETECTED'
    | 'RECONCILIATION_MISMATCH'
    | 'USER_CREATED'
    | 'USER_DEACTIVATED';

export interface BusinessRule {
    id?: string;
    company_id: string;
    name: string;
    description?: string;
    trigger_event: TriggerEvent;
    condition: Record<string, any>;  // e.g. { threshold: 50000, field: 'current_balance' }
    action: RuleAction;
    action_config: Record<string, any>;  // e.g. { task_title: '...', assignee: '...' }
    severity: RuleSeverity;
    is_active: boolean;
    created_by?: string;
}

export interface AutomationRunResult {
    ruleId: string;
    ruleName: string;
    trigger: TriggerEvent;
    action: RuleAction;
    status: 'SUCCESS' | 'FAILED' | 'SKIPPED';
    details: string;
    timestamp: string;
}

// ─── Automation Engine ───────────────────────────────────────────────────────

export class AutomationEngine {

    // ── RULE MANAGEMENT ──────────────────────────────────────────────────

    async getRules(companyId: string): Promise<BusinessRule[]> {
        try {
            const { data, error } = await supabaseAdmin
                .from('eth_business_rules')
                .select('*')
                .eq('company_id', companyId)
                .order('created_at', { ascending: false });
            
            if (error) {
                // Graceful fallback if table doesn't exist yet
                if (error.message?.includes('does not exist') || error.message?.includes('schema cache')) {
                    console.warn('[AutomationEngine] eth_business_rules table not found. Run migration 070.');
                    return [];
                }
                throw new Error(`[AutomationEngine] getRules: ${error.message}`);
            }
            return data || [];
        } catch (err: any) {
            console.error('[AutomationEngine] getRules error:', err.message);
            return [];
        }
    }

    async createRule(rule: BusinessRule, userId: string): Promise<BusinessRule> {
        const { data, error } = await supabaseAdmin
            .from('eth_business_rules')
            .insert({
                company_id: rule.company_id,
                name: rule.name,
                description: rule.description || '',
                trigger_event: rule.trigger_event,
                condition: rule.condition,
                action: rule.action,
                action_config: rule.action_config,
                severity: rule.severity,
                is_active: rule.is_active ?? true,
                created_by: userId,
            })
            .select()
            .single();
        
        if (error) throw new Error(`[AutomationEngine] createRule: ${error.message}`);

        await logAudit({
            userId,
            action: 'AUTOMATION_RULE_CREATED',
            company_id: rule.company_id,
            result: 'SUCCESS',
            details: { rule_name: rule.name, trigger: rule.trigger_event },
        });

        return data;
    }

    async toggleRule(ruleId: string, isActive: boolean, userId: string, companyId: string): Promise<void> {
        const { error } = await supabaseAdmin
            .from('eth_business_rules')
            .update({ is_active: isActive, updated_at: new Date().toISOString() })
            .eq('id', ruleId)
            .eq('company_id', companyId);
        
        if (error) throw new Error(`[AutomationEngine] toggleRule: ${error.message}`);

        await logAudit({
            userId,
            action: isActive ? 'AUTOMATION_RULE_ACTIVATED' : 'AUTOMATION_RULE_DEACTIVATED',
            company_id: companyId,
            result: 'SUCCESS',
            details: { rule_id: ruleId },
        });
    }

    // ── TRIGGER EVALUATION ───────────────────────────────────────────────

    /**
     * Evaluate all active rules for a company against a specific trigger event.
     * This is the core dispatcher.
     */
    async evaluateTrigger(
        companyId: string,
        trigger: TriggerEvent,
        context: Record<string, any>,
        userId?: string
    ): Promise<AutomationRunResult[]> {
        const results: AutomationRunResult[] = [];

        // 1. Fetch active rules for this trigger
        const { data: rules } = await supabaseAdmin
            .from('eth_business_rules')
            .select('*')
            .eq('company_id', companyId)
            .eq('trigger_event', trigger)
            .eq('is_active', true);

        if (!rules || rules.length === 0) return results;

        // 2. Evaluate each rule
        for (const rule of rules) {
            try {
                const conditionMet = this.evaluateCondition(rule.condition, context);
                
                if (!conditionMet) {
                    results.push({
                        ruleId: rule.id,
                        ruleName: rule.name,
                        trigger,
                        action: rule.action,
                        status: 'SKIPPED',
                        details: 'Condición no cumplida',
                        timestamp: new Date().toISOString(),
                    });
                    continue;
                }

                // 3. Execute the action
                await this.executeAction(rule, companyId, context, userId);

                results.push({
                    ruleId: rule.id,
                    ruleName: rule.name,
                    trigger,
                    action: rule.action,
                    status: 'SUCCESS',
                    details: `Acción '${rule.action}' ejecutada correctamente`,
                    timestamp: new Date().toISOString(),
                });

            } catch (err: any) {
                results.push({
                    ruleId: rule.id,
                    ruleName: rule.name,
                    trigger,
                    action: rule.action,
                    status: 'FAILED',
                    details: err.message || 'Error desconocido',
                    timestamp: new Date().toISOString(),
                });
            }
        }

        // 4. Log all results to audit
        if (results.length > 0) {
            await logAudit({
                userId: userId || 'SYSTEM',
                action: 'AUTOMATION_TRIGGER_PROCESSED',
                company_id: companyId,
                result: results.some(r => r.status === 'FAILED') ? 'ERROR' : 'SUCCESS',
                details: {
                    trigger,
                    rules_evaluated: results.length,
                    succeeded: results.filter(r => r.status === 'SUCCESS').length,
                    failed: results.filter(r => r.status === 'FAILED').length,
                    skipped: results.filter(r => r.status === 'SKIPPED').length,
                },
            });
        }

        return results;
    }

    // ── CONDITION EVALUATION ─────────────────────────────────────────────

    private evaluateCondition(condition: Record<string, any>, context: Record<string, any>): boolean {
        if (!condition || Object.keys(condition).length === 0) return true;

        const { operator = 'LT', field, threshold } = condition;
        const value = context[field];

        if (value === undefined || value === null) return false;

        switch (operator) {
            case 'LT': return Number(value) < Number(threshold);
            case 'GT': return Number(value) > Number(threshold);
            case 'EQ': return String(value) === String(threshold);
            case 'GTE': return Number(value) >= Number(threshold);
            case 'LTE': return Number(value) <= Number(threshold);
            case 'EXISTS': return value !== undefined && value !== null;
            default: return false;
        }
    }

    // ── ACTION EXECUTION ─────────────────────────────────────────────────

    private async executeAction(
        rule: any,
        companyId: string,
        context: Record<string, any>,
        userId?: string
    ): Promise<void> {
        const config = rule.action_config || {};

        switch (rule.action as RuleAction) {
            case 'CREATE_NOTIFICATION': {
                await supabaseAdmin.from('eth_notifications').insert({
                    company_id: companyId,
                    user_id: config.user_id || null,
                    title: config.title || `Alerta: ${rule.name}`,
                    message: config.message || `Regla "${rule.name}" disparada.`,
                    type: rule.severity === 'CRITICAL' ? 'ERROR' : rule.severity === 'HIGH' ? 'WARNING' : 'INFO',
                });
                break;
            }

            case 'CREATE_TASK': {
                await supabaseAdmin.from('eth_kanban_tasks').insert({
                    company_id: companyId,
                    title: config.task_title || `[Auto] ${rule.name}`,
                    description: config.task_description || `Generada automáticamente por regla: ${rule.name}`,
                    status: 'TODO',
                    priority: rule.severity === 'CRITICAL' ? 'URGENT' : 'HIGH',
                    created_by: userId || null,
                });
                break;
            }

            case 'CREATE_ALERT': {
                await supabaseAdmin.from('eth_notifications').insert({
                    company_id: companyId,
                    title: `⚠️ ${config.alert_title || rule.name}`,
                    message: config.alert_message || `Alerta automática: ${rule.description || rule.name}`,
                    type: 'WARNING',
                });
                break;
            }

            case 'CREATE_APPROVAL': {
                await supabaseAdmin.from('eth_approval_workflows').insert({
                    company_id: companyId,
                    entity_type: config.entity_type || 'automation_rule',
                    entity_id: rule.id,
                    requested_by: userId || null,
                    status: 'PENDING',
                    reason: config.reason || `Aprobación requerida por regla: ${rule.name}`,
                });
                break;
            }

            case 'ENQUEUE_JOB': {
                await supabaseAdmin.from('eth_job_queue').insert({
                    company_id: companyId,
                    job_type: config.job_type || 'AUTOMATION_TASK',
                    payload: { rule_id: rule.id, context, ...config.payload },
                    priority: rule.severity === 'CRITICAL' ? 10 : 100,
                    created_by: userId || null,
                });
                break;
            }

            case 'LOG_AUDIT': {
                await logAudit({
                    userId: userId || 'SYSTEM',
                    action: config.audit_action || 'AUTOMATION_EVENT',
                    company_id: companyId,
                    result: 'SUCCESS',
                    details: { rule_name: rule.name, context },
                });
                break;
            }
        }
    }

    // ── JOB QUEUE QUERIES ────────────────────────────────────────────────

    async getJobQueue(companyId: string, limit = 20): Promise<any[]> {
        const { data, error } = await supabaseAdmin
            .from('eth_job_queue')
            .select('*')
            .eq('company_id', companyId)
            .order('created_at', { ascending: false })
            .limit(limit);
        
        if (error) throw error;
        return data || [];
    }

    async getApprovals(companyId: string, status?: string): Promise<any[]> {
        let query = supabaseAdmin
            .from('eth_approval_workflows')
            .select('*, requester:eth_users!requested_by(full_name, email), approver:eth_users!approver_id(full_name, email)')
            .eq('company_id', companyId)
            .order('created_at', { ascending: false })
            .limit(20);

        if (status) query = query.eq('status', status);

        const { data, error } = await query;
        if (error) throw error;
        return data || [];
    }

    async getNotifications(companyId: string, userId?: string, limit = 15): Promise<any[]> {
        let query = supabaseAdmin
            .from('eth_notifications')
            .select('*')
            .eq('company_id', companyId)
            .order('created_at', { ascending: false })
            .limit(limit);

        if (userId) query = query.or(`user_id.eq.${userId},user_id.is.null`);

        const { data, error } = await query;
        if (error) throw error;
        return data || [];
    }
}

export const automationEngine = new AutomationEngine();
