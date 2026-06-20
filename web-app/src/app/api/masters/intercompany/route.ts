import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { requireAuth, rbacUnauthorized } from '@/lib/rbac'

const superscriptAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(request: Request) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    const { searchParams } = new URL(request.url);
    const emitterId = searchParams.get('emitterId');
    const receiverId = searchParams.get('receiverId');

    try {
        let query = superscriptAdmin
            .from('eth_intercompany_operations')
            .select('*')
            .order('created_at', { ascending: false });

        if (emitterId) query = query.eq('emitter_id', emitterId);
        if (receiverId) query = query.eq('receiver_id', receiverId);

        const { data, error } = await query;
        if (error) throw error;

        return NextResponse.json({ success: true, data });
    } catch (e: any) {
        console.error('[GET Intercompany] Error:', e.message);
        return NextResponse.json({ success: false, error: 'DB_ERROR', message: e.message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    try {
        const body = await request.json();
        const { emitter_id, receiver_id, base_amount, markup_pct, concept } = body;

        if (!emitter_id || !receiver_id || !base_amount || !concept) {
            return NextResponse.json({ success: false, error: 'MISSING_FIELDS' }, { status: 400 });
        }

        const total_amount = Number(base_amount) * (1 + Number(markup_pct || 0) / 100);

        const { data, error } = await superscriptAdmin
            .from('eth_intercompany_operations')
            .insert({
                emitter_id,
                receiver_id,
                base_amount,
                markup_pct,
                total_amount,
                concept,
                status: 'pending',
                created_by: user.id
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, data });
    } catch (e: any) {
        console.error('[POST Intercompany] Error:', e.message);
        return NextResponse.json({ success: false, error: 'DB_ERROR', message: e.message }, { status: 500 });
    }
}

export async function PATCH(request: Request) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    try {
        const body = await request.json();
        const { id, status } = body;

        if (!id || !status) return NextResponse.json({ success: false, error: 'MISSING_FIELDS' }, { status: 400 });

        const { data, error } = await superscriptAdmin
            .from('eth_intercompany_operations')
            .update({ status, updated_at: new Date().toISOString() })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, data });
    } catch (e: any) {
        console.error('[PATCH Intercompany] Error:', e.message);
        return NextResponse.json({ success: false, error: 'DB_ERROR', message: e.message }, { status: 500 });
    }
}
