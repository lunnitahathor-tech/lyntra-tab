/**
 * LYNTRA OS — Simple Cron Utilities
 * Fallback for cron-parser dependency
 */

export function calculateNextRun(cronExpression: string, fromDate = new Date()): Date {
    const now = new Date(fromDate);
    const exp = cronExpression.toLowerCase().trim();

    // Naive parsing for fixed strings
    if (exp === 'hourly') {
        now.setHours(now.getHours() + 1);
        now.setMinutes(0, 0, 0);
        return now;
    }
    if (exp === 'daily') {
        now.setDate(now.getDate() + 1);
        now.setHours(0, 0, 0, 0);
        return now;
    }
    if (exp === 'weekly') {
        now.setDate(now.getDate() + 7);
        now.setHours(0, 0, 0, 0);
        return now;
    }
    if (exp === 'monthly') {
        now.setMonth(now.getMonth() + 1);
        now.setHours(0, 0, 0, 0);
        return now;
    }

    // Default fallback: 1 hour if unknown
    console.warn(`[CronUtils] Unknown expression '${cronExpression}'. Defaulting to +1 hour.`);
    now.setHours(now.getHours() + 1);
    return now;
}
