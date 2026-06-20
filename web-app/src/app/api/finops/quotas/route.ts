import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireAuth, guardPermission, guardCompanyAccess } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (guardPermission(user, 'automation', 'manage')) return guardPermission(user, 'automation', 'manage');
        
        const companyId = new URL(req.url).searchParams.get('company_id') || user.company_id;
        if (guardCompanyAccess(user, companyId)) return guardCompanyAccess(user, companyId);

        const { data, error } = await supabaseAdmin
            .from('eth_finops_quotas')
            .select('*')
            .eq('company_id', companyId)
            .order('created_at', { ascending: false });

        if (error) {
            if (error.code === '42P01') return NextResponse.json({ success: true, data: [] }); // table not created
            throw new Error(error.message);
        }
        return NextResponse.json({ success: true, data: data || [] });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (guardPermission(user, 'automation', 'manage')) return guardPermission(user, 'automation', 'manage');

        const { resource_type, limit_value, alert_threshold_percent, company_id } = await req.json();
        const companyId = company_id || user.company_id;
        if (guardCompanyAccess(user, companyId)) return guardCompanyAccess(user, companyId);

        // Upsert logic for simple quotas
        const { data, error } = await supabaseAdmin
            .from('eth_finops_quotas')
            .upsert({
                company_id: companyId,
                resource_type,
                limit_value,
                alert_threshold_percent: alert_threshold_percent || 80,
                created_by: user.id
            }, { onConflict: 'company_id, resource_type' })
            .select()
            .single();

        if (error) throw new Error(error.message);

        await logAudit({
            userId: user.id!,
            action: 'FINOPS_QUOTA_UPDATED',
            company_id: companyId,
            result: 'SUCCESS',
            details: { resource_type, limit_value },
        });

        return NextResponse.json({ success: true, data });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
