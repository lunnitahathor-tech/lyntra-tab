import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, safeQuery } from '@/lib/supabase-admin';
import { requireAuth, rbacUnauthorized } from '@/lib/rbac';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    try {
        const { searchParams } = request.nextUrl;
        const companyId = searchParams.get('companyId');

        let query = supabaseAdmin.from('eth_bank_rules').select('*').order('priority', { ascending: true });
        if (companyId) query = query.eq('company_id', companyId);

        const { data, error } = await query;
        if (error) {
            if (error.message.includes('does not exist') || error.message.includes('schema cache')) {
                return NextResponse.json({ success: true, data: [], _tableNotReady: true });
            }
            throw error;
        }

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
        const { data, error } = await supabaseAdmin
            .from('eth_bank_rules')
            .insert([{ ...body, created_by: user.id }])
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json({ success: true, data });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function PUT(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    try {
        const body = await request.json();
        const { id, ...updates } = body;
        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

        const { data, error } = await supabaseAdmin
            .from('eth_bank_rules')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json({ success: true, data });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    try {
        const { searchParams } = request.nextUrl;
        const id = searchParams.get('id');
        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

        const { error } = await supabaseAdmin.from('eth_bank_rules').delete().eq('id', id);
        if (error) throw error;
        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
