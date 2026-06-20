import { lyntraSupabase } from '@/lib/supabase';
import { BrainJobType, BrainJobPriority, BrainJobPayload, BrainJobContext } from './jobs';

/**
 * Job Dispatcher
 * Handles enqueuing jobs into the database.
 */

export async function enqueueJob(
    companyId: string,
    jobType: BrainJobType,
    payload: BrainJobPayload,
    options?: {
        priority?: BrainJobPriority;
        queueName?: string;
        context?: BrainJobContext;
        dedupeKey?: string;
        maxAttempts?: number;
        scheduledAt?: Date;
        createdBy?: string;
    }
) {
    // 0. Idempotency Check
    if (options?.dedupeKey) {
        const { data: existing } = await lyntraSupabase
            .from('brain_jobs')
            .select('id')
            .eq('company_id', companyId)
            .eq('dedupe_key', options.dedupeKey)
            .single();

        if (existing) {
            console.log(`[JobDispatcher] Job skipped (dedupe key already exists): ${options.dedupeKey}`);
            return existing;
        }
    }

    const { data, error } = await lyntraSupabase
        .from('brain_jobs')
        .insert({
            company_id: companyId,
            job_type: jobType,
            payload: payload,
            priority: options?.priority || 'normal',
            queue_name: options?.queueName || 'default',
            context_payload: options?.context || {},
            dedupe_key: options?.dedupeKey,
            max_attempts: options?.maxAttempts || 5,
            scheduled_at: options?.scheduledAt ? (options.scheduledAt as any).toISOString() : new (globalThis as any).Date().toISOString(),
            created_by: options?.createdBy
        })
        .select()
        .single();

    if (error) {
        console.error('[JobDispatcher] Error enqueuing job:', error);
        throw error;
    }

    // Log the initial event
    await lyntraSupabase.from('brain_job_events').insert({
        job_id: data.id,
        attempt_number: 0,
        event_type: 'log',
        message: `Job enqueued: ${jobType}`
    });

    return data;
}

export async function retryJob(jobId: string) {
    const { error } = await lyntraSupabase
        .from('brain_jobs')
        .update({
            status: 'queued',
            attempt_count: 0,
            error_message: null,
            scheduled_at: new (globalThis as any).Date().toISOString()
        })
        .eq('id', jobId);

    if (error) throw error;

    await lyntraSupabase.from('brain_job_events').insert({
        job_id: jobId,
        attempt_number: 0,
        event_type: 'log',
        message: 'Manual retry triggered'
    });
}

export async function cancelJob(jobId: string) {
    const { error } = await lyntraSupabase
        .from('brain_jobs')
        .update({ status: 'cancelled' })
        .eq('id', jobId);

    if (error) throw error;

    await lyntraSupabase.from('brain_job_events').insert({
        job_id: jobId,
        attempt_number: 0,
        event_type: 'cancel',
        message: 'Job manually cancelled'
    });
}



