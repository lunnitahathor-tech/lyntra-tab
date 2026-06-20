import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    const supabase = await createClient();
    const body = await request.json();
    const { product_id } = body;

    if (!product_id) {
        return NextResponse.json({ success: false, error: "Product ID required" }, { status: 400 });
    }

    // 1. Fetch current product
    const { data: product, error: fetchError } = await supabase
        .from('financial_products')
        .select('*')
        .eq('id', product_id)
        .single();

    if (fetchError || !product) {
        return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    // 2. Simulate Bank Connectivity (Mocking actual balance retrieval)
    // In a real scenario, this would call Tink/Plaid/Nexus API
    const simulatedBalance = Math.floor(Math.random() * 100000) + 50000;
    const lastSync = new Date().toISOString();

    const updatedMeta = {
        ...product.meta,
        exposure_amount: simulatedBalance,
        last_sync_at: lastSync,
        sync_status: 'SUCCESS'
    };

    // 3. Update product with new balance and sync timestamp
    const { data: updated, error: updateError } = await supabase
        .from('financial_products')
        .update({ meta: updatedMeta })
        .eq('id', product_id)
        .select()
        .single();

    if (updateError) {
        return NextResponse.json({ success: false, error: updateError.message }, { status: 500 });
    }

    // 4. Log Audit Event for this sync
    await supabase
        .from('financial_audit_events')
        .insert([{
            product_id,
            event_type: 'BANK_SYNC_PERFORMED',
            severity: 'INFO',
            change_payload: {
                summary: "Sincronización bancaria automatizada vía Nexus Gateway",
                previous_balance: product.meta?.exposure_amount || 0,
                new_balance: simulatedBalance,
                timestamp: lastSync
            }
        }]);

    return NextResponse.json({ success: true, data: updated });
}
