import { NextRequest, NextResponse } from 'next/server';
import { workerEngine } from '@/lib/automation/worker-engine';
import { requireAuth, guardPermission } from '@/lib/rbac';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** 
 * POST /api/automation/worker/run 
 * Trigger the background execution loop.
 * Typically called by an external scheduling service (Vercel Cron) or internally.
 */
export async function POST(req: NextRequest) {
    try {
        // We can optionally verify auth if it's called from internal UI
        // or check an Authorization header if called by Vercel Cron.
        // For Lyntra UI, we require automation.jobs.view or higher.
        
        const authHeader = req.headers.get('authorization');
        
        // If it's not a cron secret (e.g. Bearer CRON_SECRET), force user auth
        if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
            const user = await requireAuth(req);
            const denied = guardPermission(user, 'automation', 'manage');
            if (denied) return denied;
        }

        const stats = await workerEngine.runCycle();

        return NextResponse.json({ success: true, data: stats });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
