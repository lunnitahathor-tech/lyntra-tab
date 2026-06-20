import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireAuth, rbacUnauthorized } from '@/lib/rbac';

export const dynamic = 'force-dynamic';

// GET taxonomies
export async function GET(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    try {
        const { searchParams } = request.nextUrl;
        const companyId = searchParams.get('companyId');
        const type = searchParams.get('type'); // 'taxonomies' or 'tags'

        if (type === 'tags') {
            let q = supabaseAdmin.from('eth_tags').select('*, taxonomy:eth_tag_taxonomies(id, name, color)').order('created_at', { ascending: false });
            if (companyId) q = q.eq('company_id', companyId);
            const { data, error } = await q;
            if (error) return NextResponse.json({ success: true, data: [], _tableNotReady: true });
            return NextResponse.json({ success: true, data: data || [] });
        }

        // Default: taxonomies
        let q = supabaseAdmin.from('eth_tag_taxonomies').select('*').order('created_at', { ascending: false });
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
        const table = body._type === 'tag' ? 'eth_tags' : 'eth_tag_taxonomies';
        delete body._type;

        const { data, error } = await supabaseAdmin.from(table).insert([body]).select().single();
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
        const table = searchParams.get('type') === 'tag' ? 'eth_tags' : 'eth_tag_taxonomies';
        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

        const { error } = await supabaseAdmin.from(table).delete().eq('id', id);
        if (error) throw error;
        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
