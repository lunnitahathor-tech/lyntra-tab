import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, guardPermission, guardCompanyAccess } from '@/lib/rbac';
import { automationEngine } from '@/lib/automation/automation-engine';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET: List business rules for a company */
export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        const denied = guardPermission(user, 'automation', 'view');
        if (denied) return denied;

        const companyId = new URL(req.url).searchParams.get('company_id') || user.company_id;
        const companyDenied = guardCompanyAccess(user, companyId);
        if (companyDenied) return companyDenied;

        const rules = await automationEngine.getRules(companyId!);
        return NextResponse.json({ success: true, data: rules });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}

/** POST: Create a new business rule */
export async function POST(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        const denied = guardPermission(user, 'automation', 'manage');
        if (denied) return denied;

        const body = await req.json();
        const companyId = body.company_id || user.company_id;
        const companyDenied = guardCompanyAccess(user, companyId);
        if (companyDenied) return companyDenied;

        const rule = await automationEngine.createRule({ ...body, company_id: companyId }, user.id!);
        return NextResponse.json({ success: true, data: rule });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}

/** PATCH: Toggle rule active/inactive */
export async function PATCH(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        const denied = guardPermission(user, 'automation', 'manage');
        if (denied) return denied;

        const { id, is_active, company_id } = await req.json();
        const companyId = company_id || user.company_id;
        const companyDenied = guardCompanyAccess(user, companyId);
        if (companyDenied) return companyDenied;

        await automationEngine.toggleRule(id, is_active, user.id!, companyId);
        return NextResponse.json({ success: true });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
