import { createClient } from "@/lib/supabase/client";
import { BrainAnalyticsEvent } from "./contracts";

/**
 * Global analytics service for Brain IA.
 * Handles event logging to the database.
 */
export async function trackBrainEvent(
    companyId: string,
    eventName: string,
    metadata: { [key: string]: any } = {},
    options: {
        userId?: string;
        threadId?: string;
        entityType?: string;
        entityId?: string;
    } = {}
): Promise<void> {
    const lyntraSupabase = createClient();

    const { error } = await lyntraSupabase
        .from("brain_analytics_events")
        .insert({
            company_id: companyId,
            user_id: options.userId,
            event_name: eventName,
            entity_type: options.entityType,
            entity_id: options.entityId,
            thread_id: options.threadId,
            metadata,
            occurred_at: new (globalThis as any).Date().toISOString()
        });

    if (error) {
        (globalThis as any).console.error("trackBrainEvent failed:", (error as any).message);
    }
}

/**
 * Specialized tracking helpers
 */

export async function trackBrainMessageSent(companyId: string, userId: string, threadId: string) {
    return trackBrainEvent(companyId, 'message_sent', {}, { userId, threadId });
}

export async function trackBrainAiRun(companyId: string, userId: string, command: string, success: boolean, metadata: any = {}) {
    const eventName = success ? 'ai_run_completed' : 'ai_run_failed';
    return trackBrainEvent(companyId, eventName, { ...metadata, command }, { userId });
}

export async function trackBrainAttachmentUpload(companyId: string, userId: string, success: boolean, metadata: any = {}) {
    const eventName = success ? 'attachment_upload_completed' : 'attachment_upload_failed';
    return trackBrainEvent(companyId, eventName, metadata, { userId });
}

export async function trackBrainSnapshotReceived(companyId: string, provider: string, success: boolean) {
    const eventName = success ? 'snapshot_processed' : 'snapshot_failed';
    return trackBrainEvent(companyId, eventName, { provider });
}

/**
 * METRICS RETRIEVAL
 */

export async function getBrainUsageMetrics(companyId: string) {
    const lyntraSupabase = createClient();

    const { data: usage, error } = await lyntraSupabase
        .from("brain_usage_summary")
        .select("*")
        .eq("company_id", companyId)
        .single();

    if (error || !usage) {
        return {
            active_users: 0,
            active_threads: 0,
            messages_sent: 0,
            attachments_shared: 0,
            message_volume_trend: []
        };
    }

    const u = usage as any;
    return {
        active_users: u.active_users,
        active_threads: u.active_threads,
        messages_sent: u.messages_sent,
        attachments_shared: u.attachments_shared,
        message_volume_trend: []
    };
}

export async function getBrainHealthSignals(companyId: string) {
    const lyntraSupabase = createClient();

    const { data: health, error } = await lyntraSupabase
        .from("brain_health_summary")
        .select("*")
        .eq("company_id", companyId)
        .single();

    if (error) {
        return {
            status: 'healthy',
            message_delivery_failure_rate: 0,
            attachment_upload_failure_rate: 0,
            ai_run_failure_rate: 0,
            snapshot_processing_failure_rate: 0,
            last_updated: new (globalThis as any).Date().toISOString()
        };
    }

    const h = health as any;
    const isWarning = h.failed_messages > 10 || h.failed_uploads > 5 || h.failed_ai_runs > 5;
    const isCritical = h.failed_messages > 50 || h.failed_uploads > 20 || h.failed_ai_runs > 20;

    return {
        status: isCritical ? 'critical' : isWarning ? 'warning' : 'healthy',
        message_delivery_failure_rate: h.failed_messages,
        attachment_upload_failure_rate: h.failed_uploads,
        ai_run_failure_rate: h.failed_ai_runs,
        snapshot_processing_failure_rate: 0,
        last_updated: h.last_calculated
    };
}

export async function getBrainTenantHealthRanks(companyId: string) {
    // In a real system, this would query aggregated stats for the single tenant 
    // or multiple tenants if user is superadmin.
    // For V2 prototype, we mock a list.
    return [
        {
            company_id: companyId,
            company_name: "Acme Corp",
            health_score: 98,
            status: "healthy",
            ai_runs: 1240,
            error_count: 5,
            trend: "improving"
        },
        {
            company_id: "tenant-b",
            company_name: "Stark Industries",
            health_score: 75,
            status: "warning",
            ai_runs: 850,
            error_count: 24,
            trend: "declining"
        },
        {
            company_id: "tenant-c",
            company_name: "Wayne Enterprises",
            health_score: 45,
            status: "critical",
            ai_runs: 3200,
            error_count: 145,
            trend: "declining"
        }
    ];
}



