import { createClient } from "@/lib/supabase/client";
import { 
    AutomationRule, 
    AutomationExecutionStatus, 
    AutomationCondition, 
    AutomationAction,
    AutomationTriggerType
} from "./contracts";
import { 
    postAutomatedMessage, 
    createOperationalAlertAction, 
    updateEntityStatusAction, 
    triggerWebhookAction,
    assignOwnerAction,
    addCommentAction
} from "./automation-actions";

/**
 * Core Automation Engine for Brain IA.
 * This service evaluates triggers and executes matching rules.
 */

export async function processAutomationTrigger(
    companyId: string,
    triggerType: AutomationTriggerType,
    eventData: any,
    context: {
        entityId?: string;
        entityType?: string;
        threadId?: string;
        eventName?: string;
    } = {}
) {
    const lyntraSupabase = createClient();

    // 1. Fetch active rules for this trigger and company
    let query = lyntraSupabase
        .from("brain_automation_rules")
        .select("*")
        .eq("company_id", companyId)
        .eq("trigger_type", triggerType)
        .eq("status", 'active');

    if (context.eventName) {
        query = query.eq("event_name", context.eventName);
    }

    const { data: rules, error } = await query;

    if (error || !rules || rules.length === 0) return;

    // 2. Evaluate each rule
    for (const rule of rules) {
        if (await matchesConditions(rule as any as AutomationRule, eventData)) {
            await executeAutomationRule(rule as any as AutomationRule, eventData, context);
        }
    }
}

async function matchesConditions(rule: AutomationRule, eventData: any): Promise<boolean> {
    const { condition_payload } = rule;
    if (!condition_payload || !condition_payload.conditions || condition_payload.conditions.length === 0) return true;

    const { conditions, logic } = condition_payload;

    const results = conditions.map(cond => evaluateCondition(cond, eventData));

    if (logic === 'OR') {
        return results.some(r => r === true);
    } else {
        return results.every(r => r === true);
    }
}

function evaluateCondition(cond: AutomationCondition, eventData: any): boolean {
    const { field, operator, value } = cond;
    const actualValue = getNestedValue(eventData, field);

    switch (operator) {
        case 'eq': return actualValue === value;
        case 'neq': return actualValue !== value;
        case 'gt': return actualValue > value;
        case 'gte': return actualValue >= value;
        case 'lt': return actualValue < value;
        case 'lte': return actualValue <= value;
        case 'in': return Array.isArray(value) && value.includes(actualValue);
        case 'not_in': return Array.isArray(value) && !value.includes(actualValue);
        case 'contains': return typeof actualValue === 'string' && actualValue.includes(value);
        case 'exists': return actualValue !== undefined && actualValue !== null;
        case 'is_empty': return actualValue === undefined || actualValue === null || actualValue === '';
        default: return true;
    }
}

function getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj);
}

export async function executeAutomationRule(
    rule: AutomationRule,
    eventData: any,
    context: any
) {
    const lyntraSupabase = createClient();
    const executionId = (globalThis as any).crypto.randomUUID();

    // 0. Safeguards check
    if (!(await shouldExecuteSafeguard(rule, context))) {
        return;
    }

    // 1. Record execution started
    const { error: createError } = await lyntraSupabase
        .from("brain_automation_executions")
        .insert({
            id: executionId,
            company_id: rule.company_id,
            rule_id: rule.id,
            trigger_event: rule.trigger_type,
            trigger_entity_type: context.entityType,
            trigger_entity_id: context.entityId,
            thread_id: context.threadId,
            status: 'running' as AutomationExecutionStatus,
            started_at: new (globalThis as any).Date().toISOString()
        });

    if (createError) {
        (globalThis as any).console.error("Failed to start automation execution", (createError as any).message);
        return;
    }

    try {
        // 2. Execute Actions (Loop through multiple actions)
        const actionResults = [];
        const actions = Array.isArray(rule.action_payload) ? rule.action_payload : [rule.action_payload];

        for (const action of actions) {
            let result;
            if (action.is_async) {
                // Enqueue job for async execution
                result = await lyntraSupabase.from('brain_jobs').insert({
                    company_id: rule.company_id,
                    job_type: 'automation_action_execute',
                    payload: { 
                        action, 
                        context,
                        execution_id: executionId
                    },
                    priority: 'normal'
                }).select().single();
                
                await logExecutionEvent(executionId, 'info', `Enqueued async action: ${action.type}`, { action, jobId: (result.data as any).id });
            } else {
                // Execute synchronously
                result = await dispatchAction(action.type, action.params, context);
                await logExecutionEvent(executionId, 'info', `Executed sync action: ${action.type}`, { action, result });
            }
            actionResults.push({ type: action.type, result, is_async: action.is_async });
        }

        // 3. Mark as completed
        await lyntraSupabase
            .from("brain_automation_executions")
            .update({
                status: 'completed' as AutomationExecutionStatus,
                completed_at: new (globalThis as any).Date().toISOString(),
                result_payload: { actions: actionResults }
            })
            .eq("id", executionId);

    } catch (err: any) {
        // 4. Mark as failed
        await lyntraSupabase
            .from("brain_automation_executions")
            .update({
                status: 'failed' as AutomationExecutionStatus,
                failed_at: new (globalThis as any).Date().toISOString(),
                error_message: err.message
            })
            .eq("id", executionId);
        
        await logExecutionEvent(executionId, 'error', `Execution failed: ${err.message}`);
    }
}

async function logExecutionEvent(executionId: string, level: 'info' | 'warn' | 'error', message: string, metadata: any = {}) {
    const lyntraSupabase = createClient();
    await lyntraSupabase.from("brain_automation_execution_logs").insert({
        execution_id: executionId,
        level,
        message,
        metadata
    });
}

async function shouldExecuteSafeguard(rule: AutomationRule, context: any): Promise<boolean> {
    const lyntraSupabase = createClient();

    // 1. Anti-loop: callers can explicitly mark automation-originated events.
    if (rule.trigger_type === 'message_sent' && context.isAutomationActor === true) {
        (globalThis as any).console.warn("Anti-loop: Blocking automation-originated message from triggering rule");
        return false;
    }

    // 2. Cooldown: Check last execution for this rule in this thread/entity
    const { data: lastExec } = await lyntraSupabase
        .from("brain_automation_executions")
        .select("created_at")
        .eq("rule_id", rule.id)
        .eq("trigger_entity_id", context.entityId)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

    if (lastExec && rule.cooldown_seconds) {
        const lastRun = new (globalThis as any).Date((lastExec as any).created_at).getTime();
        const now = new (globalThis as any).Date().getTime();
        if (now - lastRun < (rule.cooldown_seconds as any) * (1000 as any)) {
            (globalThis as any).console.warn(`Cooldown: Rule ${rule.id} skipped for entity ${context.entityId}`);
            return false;
        }
    }

    return true;
}

export async function dispatchAction(type: string, params: any, context: any) {
    switch (type) {
        case 'post_message':
            return await postAutomatedMessage(context.threadId, params.body, params.metadata);
        case 'ai_analyze':
            // Placeholder for AI dispatch logic
            return { status: 'ai_triggered', params };
        case 'create_alert':
            return await createOperationalAlertAction(context.companyId, params.message || params.body, params.severity || 'INFO');
        case 'update_entity_status':
            return await updateEntityStatusAction(params.entityType, params.entityId, params.status);
        case 'trigger_webhook':
            return await triggerWebhookAction(context.companyId, params.webhookId, params.payload);
        case 'assign_owner':
            return await assignOwnerAction(params.entityType, params.entityId, params.userId);
        case 'add_comment':
            return await addCommentAction(context.companyId, context.threadId, params.body, params.metadata);
        default:
            throw new (globalThis as any).Error(`Unknown action type: ${type}`);
    }
}


