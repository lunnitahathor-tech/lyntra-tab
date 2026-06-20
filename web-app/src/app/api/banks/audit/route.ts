import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireAuth, rbacUnauthorized } from '@/lib/rbac';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    try {
        const { searchParams } = request.nextUrl;
        const companyId = searchParams.get('companyId');
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '50');
        const offset = (page - 1) * limit;

        let q = supabaseAdmin.from('eth_bank_audit_log')
            .select('*', { count: 'exact' })
            .order('created_at', { ascending: false })
            .range(offset, offset + limit - 1);
        if (companyId) q = q.eq('company_id', companyId);

        const { data, error, count } = await q;
        if (error) return NextResponse.json({ success: true, data: [], _tableNotReady: true });

        return NextResponse.json({
            success: true,
            data: data || [],
            meta: { total: count || 0, page, limit }
        });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
