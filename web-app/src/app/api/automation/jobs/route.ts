import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, guardPermission, guardCompanyAccess } from '@/lib/rbac';
import { automationEngine } from '@/lib/automation/automation-engine';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET: List jobs for a company */
export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        const denied = guardPermission(user, 'automation', 'view');
        if (denied) return denied;

        const companyId = new URL(req.url).searchParams.get('company_id') || user.company_id;
        const companyDenied = guardCompanyAccess(user, companyId);
        if (companyDenied) return companyDenied;

        const jobs = await automationEngine.getJobQueue(companyId!);
        return NextResponse.json({ success: true, data: jobs });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
