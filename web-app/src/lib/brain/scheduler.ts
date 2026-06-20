import { AutomationSchedule } from "./contracts";

/**
 * Computes the next run time based on frequency.
 * Basic implementation of daily, weekly, monthly.
 */
export function computeNextRunAt(schedule: Partial<AutomationSchedule>): Date {
    const now = new Date();
    const base = schedule.last_run_at ? new Date(schedule.last_run_at) : now;
    
    let next = new Date(base);

    switch (schedule.frequency_type) {
        case 'daily':
            next.setDate(next.getDate() + 1);
            break;
        case 'weekly':
            next.setDate(next.getDate() + 7);
            break;
        case 'monthly':
            next.setMonth(next.getMonth() + 1);
            break;
        case 'once':
            // Should be disabled after first run
            return new Date(8640000000000000); // Far future
        default:
            // Fallback to daily
            next.setDate(next.getDate() + 1);
    }

    // Ensure next run is in the future
    if (next <= now) {
        next = new Date(now);
        next.setSeconds(next.getSeconds() + 1);
    }

    return next;
}


