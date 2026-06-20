import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, guardPermission, guardCompanyAccess } from '@/lib/rbac';
import { automationEngine } from '@/lib/automation/automation-engine';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { logAudit } from '@/lib/audit';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET: List pending and resolved approvals */
export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        const denied = guardPermission(user, 'automation', 'view');
        if (denied) return denied;

        const { searchParams } = new URL(req.url);
        const companyId = searchParams.get('company_id') || user.company_id;
        const status = searchParams.get('status') || undefined;

        const companyDenied = guardCompanyAccess(user, companyId);
        if (companyDenied) return companyDenied;

        const approvals = await automationEngine.getApprovals(companyId!, status);
        return NextResponse.json({ success: true, data: approvals });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}

/** PATCH: Resolve an approval (approve/reject) */
export async function PATCH(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        const denied = guardPermission(user, 'automation', 'approve');
        if (denied) return denied;

        const { approval_id, decision, reason } = await req.json();

        if (!approval_id || !decision) {
            return NextResponse.json({ error: "approval_id and decision are required" }, { status: 400 });
        }

        if (!['APPROVED', 'REJECTED'].includes(decision)) {
            return NextResponse.json({ error: "decision must be APPROVED or REJECTED" }, { status: 400 });
        }

        // Fetch the approval to verify company access
        const { data: approval } = await supabaseAdmin
            .from('eth_approval_workflows')
            .select('company_id, status')
            .eq('id', approval_id)
            .single();

        if (!approval) {
            return NextResponse.json({ error: "Approval not found" }, { status: 404 });
        }

        const companyDenied = guardCompanyAccess(user, approval.company_id);
        if (companyDenied) return companyDenied;

        if (approval.status !== 'PENDING') {
            return NextResponse.json({ error: "Approval already resolved" }, { status: 409 });
        }

        const { error } = await supabaseAdmin
            .from('eth_approval_workflows')
            .update({
                status: decision,
                approver_id: user.id,
                reason: reason || null,
                resolved_at: new Date().toISOString(),
            })
            .eq('id', approval_id);

        if (error) throw error;

        await logAudit({
            userId: user.id!,
            action: `APPROVAL_${decision}`,
            company_id: approval.company_id,
            result: 'SUCCESS',
            details: { approval_id, decision, reason },
        });

        return NextResponse.json({ success: true, decision });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
