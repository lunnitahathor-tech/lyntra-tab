import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, guardPermission, guardCompanyAccess } from '@/lib/rbac';
import { automationEngine, TriggerEvent } from '@/lib/automation/automation-engine';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST: Dispatch a trigger event for evaluation against active rules
 * This is the main entry point for other modules to fire automations.
 */
export async function POST(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        const denied = guardPermission(user, 'automation', 'manage');
        if (denied) return denied;

        const { trigger_event, context, company_id } = await req.json();
        const companyId = company_id || user.company_id;

        if (!trigger_event) {
            return NextResponse.json({ error: "trigger_event is required" }, { status: 400 });
        }

        const companyDenied = guardCompanyAccess(user, companyId);
        if (companyDenied) return companyDenied;

        const results = await automationEngine.evaluateTrigger(
            companyId!,
            trigger_event as TriggerEvent,
            context || {},
            user.id
        );

        return NextResponse.json({
            success: true,
            data: {
                trigger: trigger_event,
                rules_evaluated: results.length,
                succeeded: results.filter(r => r.status === 'SUCCESS').length,
                failed: results.filter(r => r.status === 'FAILED').length,
                skipped: results.filter(r => r.status === 'SKIPPED').length,
                results,
            },
        });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
