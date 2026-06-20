import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireAuth, guardPermission, guardCompanyAccess } from '@/lib/rbac';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        // Using automation.ops.view or existing automation.manage for ops view
        const denied = guardPermission(user, 'automation', 'manage');
        if (denied) return denied;

        const companyId = new URL(req.url).searchParams.get('company_id') || user.company_id;
        const companyDenied = guardCompanyAccess(user, companyId);
        if (companyDenied) return companyDenied;

        const metrics = {
            status: 'HEALTHY',
            db_connected: false,
            queue_pending: 0,
            queue_processing: 0,
            stuck_jobs: 0,
            dead_letter: 0,
            scheduled_active: 0,
            recent_completed: 0,
            recent_errors: 0,
            alerts: [] as string[]
        };

        // 1. Check DB Connectivity via simple query
        const { error: dbError } = await supabaseAdmin.from('eth_companies').select('id').limit(1);
        metrics.db_connected = !dbError;
        if (dbError) {
            metrics.status = 'DOWN';
            metrics.alerts.push('DB connection failed');
            return NextResponse.json({ success: true, data: metrics });
        }

        // 2. Queue Metrics
        const now = new Date();
        const thirtyMinsAgo = new Date(now.getTime() - 30 * 60000).toISOString();
        const oneDayAgo = new Date(now.getTime() - 24 * 3600 * 1000).toISOString();

        const { data: queueData } = await supabaseAdmin
            .from('eth_job_queue')
            .select('id, status, locked_at, error_details, updated_at')
            .eq('company_id', companyId);

        if (queueData) {
            metrics.queue_pending = queueData.filter(j => j.status === 'PENDING' || j.status === 'RETRY').length;
            metrics.queue_processing = queueData.filter(j => j.status === 'PROCESSING').length;
            metrics.dead_letter = queueData.filter(j => j.status === 'FAILED').length;
            metrics.recent_completed = queueData.filter(j => j.status === 'COMPLETED' && j.updated_at > oneDayAgo).length;
            
            // Stuck Jobs = Processing for more than 30 mins
            metrics.stuck_jobs = queueData.filter(j => j.status === 'PROCESSING' && j.locked_at && j.locked_at < thirtyMinsAgo).length;

            if (metrics.stuck_jobs > 0) {
                metrics.status = 'DEGRADED';
                metrics.alerts.push(`${metrics.stuck_jobs} jobs hung in PROCESSING state`);
            }
            if (metrics.dead_letter > 10) {
                metrics.status = metrics.status === 'DOWN' ? 'DOWN' : 'DEGRADED';
                metrics.alerts.push(`High number of dead-letter jobs (${metrics.dead_letter})`);
            }
            if (metrics.queue_pending > 100) {
                metrics.status = metrics.status === 'DOWN' ? 'DOWN' : 'DEGRADED';
                metrics.alerts.push(`Queue backing up (${metrics.queue_pending} pending)`);
            }
        }

        // 3. Scheduler Metrics
        const { data: schedData, error: schedError } = await supabaseAdmin
            .from('eth_scheduled_jobs')
            .select('id, is_active')
            .eq('company_id', companyId);

        if (!schedError && schedData) {
            metrics.scheduled_active = schedData.filter(s => s.is_active).length;
        }

        return NextResponse.json({ success: true, data: metrics });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
