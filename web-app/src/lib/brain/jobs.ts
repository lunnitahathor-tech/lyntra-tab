/**
 * Brain Jobs System Contracts
 * Defined according to Phase V2.9 specifications.
 */

export type BrainJobStatus =
    | 'queued'          // Waiting for a worker
    | 'leased'          // Reserved by a worker
    | 'running'         // Processing
    | 'completed'       // Finished successfully
    | 'failed'          // Finished with error, might retry
    | 'retry_scheduled' // Scheduled for next attempt after backoff
    | 'dead_letter'     // Exhausted retries, requires manual intervention
    | 'cancelled'       // Manually cancelled
    | 'skipped';         // Condition not met, skipped execution

export type BrainJobPriority = 'high' | 'normal' | 'low';

export type BrainJobType =
    | 'snapshot_ingest'
    | 'snapshot_normalize'
    | 'snapshot_link_thread'
    | 'external_delivery_send'
    | 'external_delivery_retry'
    | 'ai_run_execute'
    | 'ai_attachment_analysis'
    | 'automation_rule_evaluate'
    | 'automation_action_execute'
    | 'attachment_postprocess'
    | 'search_reindex'
    | 'analytics_aggregate'
    | 'webhook_delivery';

export interface BrainJobPayload {
    [key: string]: any;
}

export interface BrainJobContext {
    userId?: string;
    source?: string;
    requestId?: string;
    [key: string]: any;
}

export interface BrainJob {
    id: string;
    company_id: string;
    queue_name: string;
    job_type: BrainJobType;
    priority: BrainJobPriority;
    status: BrainJobStatus;
    payload: BrainJobPayload;
    context_payload: BrainJobContext;
    dedupe_key?: string;
    attempt_count: number;
    max_attempts: number;
    lease_token?: string;
    leased_at?: string;
    lease_expires_at?: string;
    scheduled_at: string;
    started_at?: string;
    completed_at?: string;
    failed_at?: string;
    dead_lettered_at?: string;
    error_message?: string;
    result_payload?: any;
    created_by?: string;
    created_at: string;
    updated_at: string;
}

export interface BrainJobEvent {
    id: string;
    job_id: string;
    attempt_number: number;
    event_type: 'start' | 'success' | 'fail' | 'retry' | 'dead_letter' | 'cancel' | 'log';
    message?: string;
    metadata?: any;
    created_at: string;
}


