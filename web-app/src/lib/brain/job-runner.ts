import { lyntraSupabase } from '@/lib/supabase';
import { BrainJob, BrainJobStatus } from './jobs';

/**
 * Job Runner & Leasing Mechanism
 * Safely consumes jobs from the queue.
 */

const LEASE_DURATION_MS = 1000 * 60 * 5; // 5 minutes

export async function leaseJobs(
    queueName: string,
    batchSize: number = 5
): Promise<BrainJob[]> {
    const now = new (globalThis as any).Date();
    const leaseExpiresAt = new (globalThis as any).Date(now.getTime() + LEASE_DURATION_MS);
    const leaseToken = (globalThis as any).crypto.randomUUID();

    // Optimized Polling with Atomic Lease
    // In a real environment, we'd use a postgres function for true atomicity,
    // but let's implement a robust update-then-select pattern.

    const { data: leasedJobs, error } = await (lyntraSupabase as any).rpc('lease_brain_jobs', {
        p_queue_name: queueName,
        p_batch_size: batchSize,
        p_lease_token: leaseToken,
        p_lease_duration_ms: LEASE_DURATION_MS
    });

    if (error) {
        console.error('[JobRunner] Error leasing jobs:', error);
        return [];
    }

    return leasedJobs || [];
}

export async function updateJobStatus(
    jobId: string,
    status: BrainJobStatus,
    options?: {
        errorMessage?: string;
        resultPayload?: any;
        attemptCount?: number;
        retryInMs?: number;
    }
) {
    const updates: any = {
        status,
        updated_at: new (globalThis as any).Date().toISOString()
    };

    if (status === 'running') updates.started_at = new (globalThis as any).Date().toISOString();
    if (status === 'completed') updates.completed_at = new (globalThis as any).Date().toISOString();
    if (status === 'failed' || status === 'dead_letter') updates.failed_at = new (globalThis as any).Date().toISOString();

    if (options?.errorMessage) updates.error_message = options.errorMessage;
    if (options?.resultPayload) updates.result_payload = options.resultPayload;
    if (options?.attemptCount !== undefined) updates.attempt_count = options.attemptCount;

    if (status === 'retry_scheduled' && options?.retryInMs) {
        updates.scheduled_at = new (globalThis as any).Date((globalThis as any).Date.now() + options.retryInMs).toISOString();
    } else if (status === 'dead_letter') {
        updates.dead_lettered_at = new (globalThis as any).Date().toISOString();
    }

    const { error } = await lyntraSupabase
        .from('brain_jobs')
        .update(updates)
        .eq('id', jobId);

    if (error) {
        console.error(`[JobRunner] Error updating job ${jobId}:`, error);
    }

    // Record event
    await lyntraSupabase.from('brain_job_events').insert({
        job_id: jobId,
        attempt_number: options?.attemptCount || 0,
        event_type: status === 'completed' ? 'success' : status === 'failed' ? 'fail' : status === 'retry_scheduled' ? 'retry' : 'log',
        message: status === 'retry_scheduled' ? `Retry scheduled: ${options?.errorMessage}` : options?.errorMessage,
        metadata: options?.resultPayload
    });
}



