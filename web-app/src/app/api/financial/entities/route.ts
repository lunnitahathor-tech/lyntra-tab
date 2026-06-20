import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
    const supabase = await createClient();
    
    const { data, error } = await supabase
        .from('financial_entities')
        .select('*')
        .order('name', { ascending: true });

    if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
}

export async function POST(request: Request) {
    const supabase = await createClient();
    const body = await request.json();

    const { data, error } = await supabase
        .from('financial_entities')
        .insert([{
            name: body.name,
            legal_name: body.legal_name,
            country_code: body.country_code,
            bic_swift: body.bic_swift,
            logo_url: body.logo_url,
            rating_internal: body.rating_internal,
            status: body.status || 'ACTIVE',
            meta: body.meta || {}
        }])
        .select()
        .single();

    if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
}
