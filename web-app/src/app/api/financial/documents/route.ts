import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('product_id');

    let query = supabase
        .from('financial_documents')
        .select(`
            *,
            attachment:eth_attachments(id, file_name, file_size, file_type, storage_path)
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
        .from('financial_documents')
        .insert([{
            product_id: body.product_id,
            doc_type: body.doc_type || 'CONTRACT',
            external_doc_id: body.attachment_id,
            meta: body.meta || {}
        }])
        .select()
        .single();

    if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
}
