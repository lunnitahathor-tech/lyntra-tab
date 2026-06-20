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
            .from('eth_doc_providers')
            .select('*')
            .eq('company_id', companyId);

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

        const { company_id, connection_name, provider_type, base_path, credentials_ref } = await req.json();
        const companyId = company_id || user.company_id;
        if (guardCompanyAccess(user, companyId)) return guardCompanyAccess(user, companyId);

        const normalizedProvider = (provider_type || 'LOCAL_SUPABASE').toUpperCase();
        const normalizedCredentialRef =
            normalizedProvider === 'LOCAL_SUPABASE'
                ? null
                : typeof credentials_ref === 'string' && credentials_ref.trim().length > 0
                    ? credentials_ref.trim()
                    : null;

        const { data, error } = await supabaseAdmin
            .from('eth_doc_providers')
            .insert({
                company_id: companyId,
                connection_name,
                provider_type: normalizedProvider,
                base_path,
                credentials_ref: normalizedCredentialRef,
                status: 'ACTIVE'
            })
            .select()
            .single();

        if (error) throw new Error(error.message);

        await logAudit({
            userId: user.id!,
            action: 'DOCUMENT_PROVIDER_CREATED',
            company_id: companyId,
            result: 'SUCCESS',
            details: { provider_type: normalizedProvider, has_credentials_ref: !!normalizedCredentialRef },
        });

        return NextResponse.json({ success: true, data });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
