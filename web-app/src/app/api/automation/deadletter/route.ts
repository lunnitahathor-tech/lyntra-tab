import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireAuth, guardPermission, guardCompanyAccess } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Helper for HTTP operations
const getCompanyId = (req: NextRequest, user: any) => new URL(req.url).searchParams.get('company_id') || user.company_id;

/** GET: List dead-letter jobs */
export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (guardPermission(user, 'automation', 'view')) return guardPermission(user, 'automation', 'view');

        const companyId = getCompanyId(req, user);
        if (guardCompanyAccess(user, companyId)) return guardCompanyAccess(user, companyId);

        const { data, error } = await supabaseAdmin
            .from('eth_job_queue')
            .select('*')
            .eq('company_id', companyId)
            .eq('status', 'FAILED')
            .order('updated_at', { ascending: false })
            .limit(50);

        if (error) throw new Error(`[DLQ] GET: ${error.message}`);

        return NextResponse.json({ success: true, data: data || [] });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}

/** PATCH: Retry or Cancel a dead-letter job */
export async function PATCH(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (guardPermission(user, 'automation', 'manage')) return guardPermission(user, 'automation', 'manage');

        const { job_id, action, company_id } = await req.json();
        const companyId = company_id || user.company_id;
        if (guardCompanyAccess(user, companyId)) return guardCompanyAccess(user, companyId);

        if (!job_id || !['RETRY', 'CANCEL'].includes(action)) {
            return NextResponse.json({ error: "Invalid action or job_id" }, { status: 400 });
        }

        let updateData: any = {};
        if (action === 'RETRY') {
            updateData = { status: 'PENDING', attempts: 0, next_retry_at: null, error_details: null };
        } else {
            updateData = { status: 'CANCELLED' };
        }

        const { error } = await supabaseAdmin
            .from('eth_job_queue')
            .update(updateData)
            .eq('id', job_id)
            .eq('company_id', companyId)
            .eq('status', 'FAILED'); // Safety guard to only modify DLQ items

        if (error) throw new Error(`[DLQ] PATCH: ${error.message}`);

        await logAudit({
            userId: user.id!,
            action: action === 'RETRY' ? 'DLQ_JOB_RETRIED' : 'DLQ_JOB_CANCELLED',
            company_id: companyId,
            result: 'SUCCESS',
            details: { job_id },
        });

        return NextResponse.json({ success: true });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
