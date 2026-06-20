import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireAuth, guardPermission, guardCompanyAccess } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (guardPermission(user, 'documents', 'view')) return guardPermission(user, 'documents', 'view');

        const companyId = new URL(req.url).searchParams.get('company_id') || user.company_id;
        if (guardCompanyAccess(user, companyId)) return guardCompanyAccess(user, companyId);

        const { data, error } = await supabaseAdmin
            .from('eth_doc_expedientes')
            .select(`
               *,
               owner:eth_users(full_name, email)
            `)
            .eq('company_id', companyId)
            .order('created_at', { ascending: false });

        if (error) {
             if (error.code === '42P01') return NextResponse.json({ success: true, data: [] });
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
        if (guardPermission(user, 'documents', 'manage')) return guardPermission(user, 'documents', 'manage');

        const { company_id, name, description } = await req.json();
        const companyId = company_id || user.company_id;
        if (guardCompanyAccess(user, companyId)) return guardCompanyAccess(user, companyId);

        const { data, error } = await supabaseAdmin
            .from('eth_doc_expedientes')
            .insert({
                company_id: companyId,
                name,
                description,
                owner_id: user.id
            })
            .select()
            .single();

        if (error) throw new Error(error.message);

        await logAudit({
            userId: user.id!,
            action: 'EXPEDIENTE_CREATED',
            company_id: companyId,
            result: 'SUCCESS',
            details: { name },
        });

        return NextResponse.json({ success: true, data });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
