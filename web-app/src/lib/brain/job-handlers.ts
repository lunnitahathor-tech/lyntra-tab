import { BrainJob } from './jobs';
import { updateJobStatus } from './job-runner';

/**
 * Job Handlers Registry
 * Maps job types to their respective execution logic.
 */

export type JobHandler = (job: BrainJob) => Promise<any>;

const registry: Map<string, JobHandler> = new Map();

export function registerHandler(type: string, handler: JobHandler) {
    registry.set(type, handler);
}

export async function executeJob(job: BrainJob) {
    const handler = registry.get(job.job_type);

    if (!handler) {
        console.error(`[JobHandlers] No handler registered for type: ${job.job_type}`);
        await updateJobStatus(job.id, 'failed', {
            errorMessage: `No handler registered for type: ${job.job_type}`,
            attemptCount: job.attempt_count + 1
        });
        return;
    }

    try {
        await updateJobStatus(job.id, 'running');

        const result = await handler(job);

        await updateJobStatus(job.id, 'completed', {
            resultPayload: result,
            attemptCount: job.attempt_count + 1
        });
    } catch (error: any) {
        console.error(`[JobHandlers] Error executing job ${job.id}:`, error);

        const isRetryable = error.retryable !== false;
        const nextStatus = (job.attempt_count + 1 >= job.max_attempts)
            ? 'dead_letter'
            : isRetryable ? 'retry_scheduled' : 'failed';

        // Exponential backoff logic
        const backoffMs = (globalThis as any).Math.pow(2, job.attempt_count) * 1000 * 30; // 30s, 60s, 120s...

        await updateJobStatus(job.id, nextStatus, {
            errorMessage: error.message || (globalThis as any).String(error),
            attemptCount: job.attempt_count + 1,
            retryInMs: nextStatus === 'retry_scheduled' ? backoffMs : undefined
        });
    }
}

// Initial Handlers Registry
import { handleExternalDeliverySend } from './job-handlers/delivery-handlers';
import { handleSnapshotIngest, handleSnapshotNormalize, handleSnapshotLinkThread } from './job-handlers/snapshot-handlers';
import { handleAutomationActionExecute, handleWebhookDelivery, handleSchedulerTick } from './job-handlers/automation-handlers';

registerHandler('external_delivery_send', handleExternalDeliverySend);
registerHandler('external_delivery_retry', handleExternalDeliverySend);
registerHandler('snapshot_ingest', handleSnapshotIngest);
registerHandler('snapshot_normalize', handleSnapshotNormalize);
registerHandler('snapshot_link_thread', handleSnapshotLinkThread);
registerHandler('automation_action_execute', handleAutomationActionExecute);
registerHandler('webhook_delivery', handleWebhookDelivery);
registerHandler('scheduler_trigger', handleSchedulerTick);


