import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, guardPermission, guardCompanyAccess } from '@/lib/rbac';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { logAudit } from '@/lib/audit';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET: List scheduled jobs for a company */
export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        const denied = guardPermission(user, 'automation', 'view');
        if (denied) return denied;

        const companyId = new URL(req.url).searchParams.get('company_id') || user.company_id;
        const companyDenied = guardCompanyAccess(user, companyId);
        if (companyDenied) return companyDenied;

        let data = [];
        let errorObj = null;

        try {
            const { data: d, error } = await supabaseAdmin
                .from('eth_scheduled_jobs')
                .select('*')
                .eq('company_id', companyId)
                .order('created_at', { ascending: false });
            
            errorObj = error;
            data = d || [];
        } catch (e: any) {
            errorObj = e;
        }

        if (errorObj) {
            if (errorObj?.message?.includes('does not exist') || errorObj?.message?.includes('schema cache')) {
                // Table doesn't exist yet, return empty list safely
                return NextResponse.json({ success: true, data: [] });
            }
            throw new Error(`[Scheduler API] GET: ${errorObj.message}`);
        }

        return NextResponse.json({ success: true, data });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}

/** POST: Create a new scheduled job */
export async function POST(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        const denied = guardPermission(user, 'automation', 'manage');
        if (denied) return denied;

        const body = await req.json();
        const companyId = body.company_id || user.company_id;
        const companyDenied = guardCompanyAccess(user, companyId);
        if (companyDenied) return companyDenied;

        const { data, error } = await supabaseAdmin
            .from('eth_scheduled_jobs')
            .insert({ ...body, company_id: companyId, created_by: user.id })
            .select()
            .single();

        if (error) {
            if (error.message?.includes('does not exist') || error.message?.includes('schema cache')) {
                 return NextResponse.json({ error: "DB Migration 071 required" }, { status: 400 });
            }
            throw new Error(`[Scheduler API] POST: ${error.message}`);
        }

        await logAudit({
            userId: user.id!,
            action: 'SCHEDULED_JOB_CREATED',
            company_id: companyId,
            result: 'SUCCESS',
            details: { job_name: body.name, job_type: body.job_type },
        });

        return NextResponse.json({ success: true, data });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}

/** PATCH: Toggle active/inactive */
export async function PATCH(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        const denied = guardPermission(user, 'automation', 'manage');
        if (denied) return denied;

        const { id, is_active, company_id } = await req.json();
        const companyId = company_id || user.company_id;
        const companyDenied = guardCompanyAccess(user, companyId);
        if (companyDenied) return companyDenied;

        const { error } = await supabaseAdmin
            .from('eth_scheduled_jobs')
            .update({ is_active: is_active, updated_at: new Date().toISOString() })
            .eq('id', id)
            .eq('company_id', companyId);
        
        if (error) throw new Error(`[Scheduler API] PATCH: ${error.message}`);

        await logAudit({
            userId: user.id!,
            action: is_active ? 'SCHEDULED_JOB_ACTIVATED' : 'SCHEDULED_JOB_DEACTIVATED',
            company_id: companyId,
            result: 'SUCCESS',
            details: { scheduled_job_id: id },
        });

        return NextResponse.json({ success: true });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
