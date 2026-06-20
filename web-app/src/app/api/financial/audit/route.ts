import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('product_id');
    const entityId = searchParams.get('entity_id');

    let query = supabase
        .from('financial_audit_events')
        .select('*')
        .order('created_at', { ascending: false });

    if (productId) {
        query = query.eq('product_id', productId);
    }
    if (entityId) {
        query = query.eq('entity_id', entityId);
    }

    const { data, error } = await query.limit(50);

    if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
}

export async function POST(request: Request) {
    const supabase = await createClient();
    const body = await request.json();

    const { data, error } = await supabase
        .from('financial_audit_events')
        .insert([{
            event_type: body.event_type,
            entity_id: body.entity_id,
            product_id: body.product_id,
            change_payload: body.change_payload || {},
            user_id: body.user_id,
            ip_address: body.ip_address,
            severity: body.severity || 'INFO'
        }])
        .select()
        .single();

    if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
}
