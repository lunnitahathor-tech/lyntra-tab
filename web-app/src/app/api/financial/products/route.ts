import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const companyIds = searchParams.get('company_ids');
    const type = searchParams.get('type');

    let query = supabase
        .from('financial_products')
        .select(`
            *,
            entity:financial_entities(*),
            company:eth_companies(id, name, legal_name)
        `)
        .order('created_at', { ascending: false });

    if (companyIds && companyIds !== 'all') {
        const ids = companyIds.split(',');
        query = query.in('company_id', ids);
    }

    if (type) {
        query = query.eq('product_type', type);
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
        .from('financial_products')
        .insert([{
            company_id: body.company_id,
            entity_id: body.entity_id,
            nexus_id: body.nexus_id,
            product_type: body.product_type,
            alias: body.alias,
            currency: body.currency || 'EUR',
            status: body.status || 'PENDING',
            risk_level: body.risk_level || 'LOW',
            opening_date: body.opening_date,
            expiry_date: body.expiry_date,
            responsible_id: body.responsible_id,
            meta: body.meta || {},
            created_by: body.created_by
        }])
        .select()
        .single();

    if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
}
