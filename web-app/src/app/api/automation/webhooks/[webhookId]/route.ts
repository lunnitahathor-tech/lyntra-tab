import { NextRequest, NextResponse } from 'next/server';
import { webhookService } from '@/lib/webhook-service';
import { createClient } from '@/lib/supabase/server';

export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ webhookId: string }> }
) {
    try {
        const { webhookId } = await params;
        const payload = await req.json();

        const supabase = await createClient();
        
        // 1. Resolve company_id from webhookId (Security Check)
        const { data: webhook, error } = await supabase
            .from('brain_automation_webhooks')
            .select('company_id, direction, is_active')
            .eq('id', webhookId)
            .single();

        if (error || !webhook || webhook.direction !== 'inbound' || !webhook.is_active) {
            return NextResponse.json({ error: 'Webhook not found or inactive' }, { status: 404 });
        }

        // 2. Process via automation engine
        await webhookService.handleIncoming(webhook.company_id, webhookId, payload);

        return NextResponse.json({ success: true });

    } catch (err: any) {
        console.error('[Webhook API] Error:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
