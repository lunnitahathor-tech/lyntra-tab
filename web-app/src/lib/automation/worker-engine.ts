/**
 * LYNTRA OS — Worker Engine v1.0
 * 
 * Asynchronous job processor. Claims pending jobs, executes them,
 * applies idempotency, backoff, and tracks success/failure terminal states.
 * Also processes schedules pushing them to the queue.
 */

import { supabaseAdmin } from '@/lib/supabase-admin';
import { logAudit } from '@/lib/audit';
import { calculateNextRun } from './cron-utils';
import { automationEngine } from './automation-engine';

export class WorkerEngine {
    
    /**
     * Entry point to trigger the background worker loop.
     * Processes due scheduled jobs, then processes pending queue items.
     */
    async runCycle(): Promise<any> {
        const stats = {
            schedules_processed: 0,
            jobs_processed: 0,
            jobs_succeeded: 0,
            jobs_failed: 0,
            errors: [] as string[]
        };

        try {
            // STEP 1: Process Scheduled Jobs
            const scheduled = await this.dispatchDueSchedules();
            stats.schedules_processed = scheduled;

            // STEP 2: Process Pending Queue
            const queueResults = await this.processQueue();
            stats.jobs_processed = queueResults.total;
            stats.jobs_succeeded = queueResults.success;
            stats.jobs_failed = queueResults.failed;
        } catch (err: any) {
            stats.errors.push(err.message);
            console.error('[WorkerEngine] runCycle error:', err.message);
        }

        return stats;
    }

    /**
     * Identify scheduled jobs whose next_run_at is due.
     * Enqueue a job for them and update next_run_at.
     */
    private async dispatchDueSchedules(): Promise<number> {
        let count = 0;
        try {
            // Fetch schedules where next_run_at <= now, or run_at <= now for ONCE
            const now = new Date().toISOString();
            
            const { data: schedules, error } = await supabaseAdmin
                .from('eth_scheduled_jobs')
                .select('*')
                .eq('is_active', true)
                .lte('next_run_at', now)
                .limit(50);
            
            if (error) {
                if (error.message.includes('does not exist')) return 0;
                throw error;
            }

            if (!schedules || schedules.length === 0) return 0;

            for (const schedule of schedules) {
                // 1. Enqueue job
                await supabaseAdmin.from('eth_job_queue').insert({
                    company_id: schedule.company_id,
                    job_type: schedule.job_type,
                    payload: { ...schedule.payload, source_schedule_id: schedule.id },
                    priority: 50,
                    created_by: schedule.created_by
                });

                // 2. Update next_run_at or deactivate if ONCE
                if (schedule.schedule_type === 'ONCE') {
                    await supabaseAdmin.from('eth_scheduled_jobs').update({
                        is_active: false,
                        last_run_at: now
                    }).eq('id', schedule.id);
                } else {
                    const nextRun = calculateNextRun(schedule.cron_expression || 'daily', new Date());
                    await supabaseAdmin.from('eth_scheduled_jobs').update({
                        last_run_at: now,
                        next_run_at: nextRun.toISOString()
                    }).eq('id', schedule.id);
                }
                count++;
            }
        } catch (err: any) {
            console.error('[WorkerEngine] dispatchDueSchedules error:', err.message);
        }
        return count;
    }

    /**
     * Process pending items in eth_job_queue
     */
    private async processQueue(): Promise<{ total: number, success: number, failed: number }> {
        const stats = { total: 0, success: 0, failed: 0 };
        const now = new Date().toISOString();

        // Query pending or retry explicitly where next_retry_at is mature
        // Note: we fetch globally because workers run system-wide in background
        const { data: candidates, error } = await supabaseAdmin
            .from('eth_job_queue')
            .select('*')
            .in('status', ['PENDING', 'RETRY'])
            .lte('run_at', now)
            .is('locked_at', null)
            .order('priority', { ascending: true })
            .order('created_at', { ascending: true })
            .limit(10);
        
        if (error || !candidates) return stats;

        for (const candidate of candidates) {
            // Check retry maturity
            if (candidate.status === 'RETRY' && candidate.next_retry_at && candidate.next_retry_at > now) {
                continue;
            }

            stats.total++;

            // 1. Claim Job
            const { data: job, error: claimErr } = await supabaseAdmin.rpc('eth_claim_next_job', {
                p_company_id: candidate.company_id
            });

            if (claimErr || !job || job.id !== candidate.id) {
                // Someone else claimed it or it failed
                continue;
            }

            // 2. Execute Job Logic
            try {
                const result = await this.executeJobLogic(job);
                
                // 3. Mark Complete
                await supabaseAdmin.rpc('eth_complete_job', {
                    p_job_id: job.id,
                    p_result: result || {}
                });
                stats.success++;

            } catch (jobErr: any) {
                // 4. Handle Failure & Backoff
                stats.failed++;
                
                // The ethical fail function (eth_fail_job) handles incrementing attempts,
                // determining if it's FAILED (DEAD_LETTER) or RETRY, and backoff next_retry_at.
                await supabaseAdmin.rpc('eth_fail_job', {
                    p_job_id: job.id,
                    p_error_details: jobErr.message || 'Execution error',
                    p_result: {}
                });

                // Check if it reached max attempts
                const { data: failedJob } = await supabaseAdmin
                    .from('eth_job_queue')
                    .select('status, attempts, max_attempts')
                    .eq('id', job.id)
                    .single();
                
                if (failedJob?.status === 'FAILED') {
                    // Log Terminal Failure (DEAD LETTER)
                    await logAudit({
                        action: 'JOB_DEAD_LETTER',
                        company_id: job.company_id,
                        result: 'ERROR',
                        details: { job_id: job.id, type: job.job_type, error: jobErr.message, attempts: failedJob.attempts }
                    });
                }
            }
        }

        return stats;
    }

    /**
     * Executes internal logic based on job_type.
     * Idempotency is up to the specific job types implementation.
     */
    private async executeJobLogic(job: any): Promise<any> {
        const { job_type, payload, company_id } = job;
        
        // Ensure idempotency for certain known payloads
        const idempotencyKey = payload?.idempotency_key || job.id;

        switch (job_type) {
            case 'AUTOMATION_TASK':
                // Simple placeholder logic for generic tasks
                if (payload.action === 'CREATE_ALARM') {
                    console.log(`[Worker] Alarm created: ${payload.message}`);
                }
                return { executed: true, time: new Date().toISOString() };

            case 'SYSTEM_CLEANUP':
                return { cleaned: 0 };
            
            case 'TRIGGER_EVENT':
                if (payload.trigger_event) {
                    await automationEngine.evaluateTrigger(
                        company_id,
                        payload.trigger_event,
                        payload.context || {},
                        'SYSTEM'
                    );
                }
                return { executed: true };

            default:
                // For any unhandled job type: mock external integration
                await new Promise(r => setTimeout(r, 500));
                return { status: 'mock_executed', idempotency_key: idempotencyKey };
        }
    }

}

export const workerEngine = new WorkerEngine();
