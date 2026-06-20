import { createClient } from '@/lib/supabase/server';
import { getSupabaseAdmin } from '@/lib/supabase/admin';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get('company_id');

    let query = supabase
        .from('financial_rules')
        .select('*')
        .order('priority', { ascending: true });

    if (companyId) {
        query = query.eq('company_id', companyId);
    }

    const { data, error } = await query;

    if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
}

export async function POST(request: Request) {
    const admin = getSupabaseAdmin();
    const body = await request.json();

    const { data, error } = await admin
        .from('financial_rules')
        .insert([{
            company_id: body.company_id,
            name: body.name,
            description: body.description,
            trigger_type: body.trigger_type,
            logic_operator: body.logic_operator,
            logic_value: body.logic_value,
            action_type: body.action_type,
            action_value: body.action_value,
            priority: body.priority || 1,
            is_active: body.is_active ?? true,
            scope: body.scope || 'COMPANY'
        }])
        .select()
        .single();

    if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
}

export async function DELETE(request: Request) {
    const admin = getSupabaseAdmin();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) return NextResponse.json({ success: false, error: 'ID is required' }, { status: 400 });

    const { error } = await admin
        .from('financial_rules')
        .delete()
        .eq('id', id);

    if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
}
