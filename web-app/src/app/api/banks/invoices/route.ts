import { NextRequest, NextResponse } from 'next/server';
import { getTenantClientFromRequest } from '@/lib/server-tenant-client';
import { requireAuth, rbacUnauthorized } from '@/lib/rbac';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    try {
        const { searchParams } = request.nextUrl;
        const companyId = searchParams.get('companyId');
        
        const { supabase } = await getTenantClientFromRequest(request);

        let q = supabase.from('eth_invoices').select('*').order('created_at', { ascending: false });
        if (companyId) q = q.eq('company_id', companyId);
        
        const { data, error } = await q;
        if (error) return NextResponse.json({ success: true, data: [], _tableNotReady: true });
        
        return NextResponse.json({ success: true, data: data || [] });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    try {
        const body = await request.json();
        
        const { supabase } = await getTenantClientFromRequest(request);
        
        const { data, error } = await supabase.from('eth_invoices').insert([body]).select().single();
        if (error) throw error;
        
        return NextResponse.json({ success: true, data });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
