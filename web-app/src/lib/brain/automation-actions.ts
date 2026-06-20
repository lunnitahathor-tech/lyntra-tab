import { sendBrainMessage } from "./api";
import { createClient } from "@/lib/supabase/client";
import { enqueueJob } from "./job-dispatcher";

/**
 * Predefined actions for Brain IA Automation.
 */

export async function postAutomatedMessage(
    threadId: string,
    body: string,
    metadata: any = {}
) {
    if (!threadId || !body) throw new Error("Missing threadId or body for automated message");

    const lyntraSupabase = createClient();
    const preferredActorId = typeof metadata?.actorUserId === "string" ? metadata.actorUserId : null;
    let actorUserId = preferredActorId;

    if (!actorUserId) {
        const { data: member, error } = await lyntraSupabase
            .from("brain_thread_members")
            .select("user_id")
            .eq("thread_id", threadId)
            .eq("is_active", true)
            .limit(1)
            .single();

        if (error || !member?.user_id) {
            throw new Error("Unable to resolve a real actor for automated message");
        }

        actorUserId = member.user_id;
    }

    const enhancedBody = `🤖 [AUTO] ${body}`;

    return await sendBrainMessage(threadId, actorUserId, enhancedBody);
}

export async function createOperationalAlertAction(companyId: string, message: string, severity: 'INFO' | 'WARN' | 'CRIT') {
    const lyntraSupabase = createClient();
    const { data, error } = await lyntraSupabase.from('alerts').insert({
        company_id: companyId,
        message,
        severity,
        status: 'OPEN',
        source: 'AUTOMATION'
    }).select().single();

    if (error) throw error;
    return data;
}

export async function updateEntityStatusAction(entityType: string, entityId: string, status: string) {
    const lyntraSupabase = createClient();
    // This is a generic status updater. Mapping might be needed per entity type.
    const tableNameMapping: Record<string, string> = {
        'payment': 'treasury_payments',
        'movement': 'movements',
        'document': 'documents',
        'alert': 'alerts'
    };

    const tableName = tableNameMapping[entityType.toLowerCase()];
    if (!tableName) throw new Error(`Status update not supported for entity type: ${entityType}`);

    const { error } = await lyntraSupabase
        .from(tableName)
        .update({ status })
        .eq('id', entityId);

    if (error) throw error;
    return { success: true, newStatus: status };
}

export async function triggerWebhookAction(companyId: string, webhookId: string, payload: any) {
    const lyntraSupabase = createClient();
    const { data: webhook, error } = await lyntraSupabase
        .from('brain_automation_webhooks')
        .select('*')
        .eq('id', webhookId)
        .eq('company_id', companyId)
        .single();

    if (error || !webhook) throw new Error(`Webhook not found or access denied: ${webhookId}`);

    // Enqueue a job for the webhook delivery to handle retries and non-blocking execution
    return await enqueueJob(companyId, 'webhook_delivery', {
        webhook_id: webhookId,
        url: webhook.url,
        payload,
        auth_config: webhook.auth_config
    }, { priority: 'normal' });
}

export async function assignOwnerAction(entityType: string, entityId: string, userId: string) {
    const lyntraSupabase = createClient();
    const tableNameMapping: Record<string, string> = {
        'payment': 'treasury_payments',
        'movement': 'movements',
        'document': 'documents',
        'alert': 'alerts',
        'case': 'cases'
    };

    const tableName = tableNameMapping[entityType.toLowerCase()];
    if (!tableName) throw new Error(`Assignment not supported for entity type: ${entityType}`);

    const { error } = await lyntraSupabase
        .from(tableName)
        .update({ assigned_to: userId, updated_at: new Date().toISOString() })
        .eq('id', entityId);

    if (error) throw error;
    return { success: true, assignedTo: userId };
}

export async function addCommentAction(companyId: string, threadId: string, body: string, metadata: any = {}) {
    // Reusing postAutomatedMessage as comments in Brain are messages in threads
    return await postAutomatedMessage(threadId, body, metadata);
}


