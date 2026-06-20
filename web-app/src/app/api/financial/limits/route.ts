import { createClient } from '@/lib/supabase/server';
import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('company_id');

    const query = supabase
        .from('financial_limits')
        .select(`
            *,
            product:financial_products(
                id,
                alias,
                product_type,
                company_id,
                entity:financial_entities(name)
            )
        `);

    // If companyId is provided, we filter through the joined products
    // Since we can't easily filter by a joined table column in a simple SELECT 
    // without a specific RPC or complex filter, we might need a different approach 
    // but for now, we'll fetch and filter if company access is handled by RLS.

    const { data, error } = await query;

    if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    // Manual filter if companyId is provided (as a fallback to RLS)
    const filteredData = companyId 
        ? data.filter((item: any) => item.product?.company_id === companyId)
        : data;

    return NextResponse.json({ success: true, data: filteredData });
}

export async function POST(request: Request) {
    const admin = getSupabaseAdmin();
    const body = await request.json();

    const { data, error } = await admin
        .from('financial_limits')
        .upsert({
            product_id: body.product_id,
            op_limit: body.op_limit,
            daily_limit: body.daily_limit,
            monthly_limit: body.monthly_limit,
            alert_threshold: body.alert_threshold,
            min_liquidity: body.min_liquidity,
            is_locked: body.is_locked ?? false
        }, { onConflict: 'product_id' })
        .select()
        .single();

    if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
}
