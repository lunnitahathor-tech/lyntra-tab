import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('product_id');

    let query = supabase
        .from('financial_signatories')
        .select(`
            *,
            user:auth_users_config(id, full_name, email, avatar_url)
        `)
        .order('created_at', { ascending: false });

    if (productId) {
        query = query.eq('product_id', productId);
    }

    const { data, error } = await query;

    if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
}

export async function POST(request: Request) {
    const supabase = await createClient();
    const body = await request.json();

    const { data, error } = await supabase
        .from('financial_signatories')
        .insert([{
            product_id: body.product_id,
            signatory_id: body.signatory_id,
            signatory_type: body.signatory_type || 'INDIVIDUAL',
            limit_amount: body.limit_amount,
            valid_thru: body.valid_thru,
            meta: body.meta || {}
        }])
        .select()
        .single();

    if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
}
