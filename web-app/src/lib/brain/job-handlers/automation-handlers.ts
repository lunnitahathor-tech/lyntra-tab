import { BrainJob } from "../jobs";
import { executeAutomationRule, processAutomationTrigger } from "../automation";
import { dispatchAction } from "../automation"; // I need to export dispatchAction in automation.ts
import { computeNextRunAt } from "../scheduler";
import { createClient } from "@/lib/supabase/client";

/**
 * Handler for executing a specific automation action asynchronously.
 */
export async function handleAutomationActionExecute(job: BrainJob) {
    const { action, context, execution_id } = job.payload;
    const { type, params } = action;

    // Use the already defined dispatchAction (needs to be exported)
    // For now, we'll re-implement or call it if we export it.
    // Let's assume we exported it for cleaner code.
    return await dispatchAction(type, params, context);
}

/**
 * Handler for delivering an outbound webhook.
 */
export async function handleWebhookDelivery(job: BrainJob) {
    const { url, payload, auth_config, webhook_id } = job.payload;
    
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...(auth_config || {})
        },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        throw new Error(`Webhook delivery failed: ${response.status} ${response.statusText}`);
    }

    return { status: response.status, statusText: response.statusText };
}

/**
 * Handler for evaluating scheduled rules.
 * This runs periodically to check which schedules are due.
 */
export async function handleSchedulerTick(job: BrainJob) {
    const supabase = createClient();
    const now = new Date().toISOString();

    // 1. Fetch due schedules
    const { data: schedules, error } = await supabase
        .from('brain_automation_schedules')
        .select('*, rule:brain_automation_rules(*)')
        .eq('is_active', true)
        .lte('next_run_at', now);

    if (error || !schedules) return;

    for (const schedule of schedules) {
        try {
            // 2. Trigger Rule
            await processAutomationTrigger(schedule.company_id, 'schedule_trigger', {}, {
                eventName: 'scheduled_time_trigger'
            });

            // 3. Update next_run_at
            const nextRunAt = computeNextRunAt(schedule);
            await supabase
                .from('brain_automation_schedules')
                .update({
                    last_run_at: now,
                    next_run_at: nextRunAt.toISOString()
                })
                .eq('id', schedule.id);

        } catch (err) {
            console.error(`Error processing schedule ${schedule.id}:`, err);
        }
    }
}
