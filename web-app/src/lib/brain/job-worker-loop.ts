import { leaseJobs } from './job-runner';
import { executeJob } from './job-handlers';

/**
 * Job Worker Loop
 * Background process that polls and executes jobs.
 * In a real Next.js environment, this would run in a separate process/worker
 * or be triggered by an Edge Function / Cron Job.
 */

let isRunning = false;

export async function startWorker(queueName: string = 'default') {
    if (isRunning) return;
    isRunning = true;
    console.log(`[Worker] Starting worker for queue: ${queueName}`);

    while (isRunning) {
        try {
            const jobs: any[] = await leaseJobs(queueName, 5);

            if (!jobs || jobs.length === 0) {
                // Long poll interval
                await new (globalThis as any).Promise(resolve => (globalThis as any).setTimeout(resolve, 5000));
                continue;
            }

            console.log(`[Worker] Processing ${jobs.length} jobs from ${queueName}`);

            // Process in parallel with controlled concurrency
            await (globalThis as any).Promise.all(jobs.map((job: any) => executeJob(job)));

        } catch (error) {
            console.error('[Worker] Loop error:', error);
            await new Promise(resolve => setTimeout(resolve, 10000));
        }
    }
}

export function stopWorker() {
    isRunning = false;
    console.log(`[Worker] Stopping worker...`);
}


