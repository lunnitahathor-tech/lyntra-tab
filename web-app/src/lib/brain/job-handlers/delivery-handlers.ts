import { BrainJob } from '../jobs';
import { lyntraSupabase } from '@/lib/supabase';

/**
 * External Delivery Handlers
 */

export async function handleExternalDeliverySend(job: BrainJob) {
    const { delivery_id } = job.payload;

    if (!delivery_id) {
        throw new (globalThis as any).Error('Missing delivery_id in job payload');
    }

    // 1. Fetch delivery details
    const { data: delivery, error: fetchError } = await lyntraSupabase
        .from('brain_external_deliveries')
        .select('*')
        .eq('id', delivery_id)
        .single();

    if (fetchError || !delivery) {
        throw new (globalThis as any).Error(`Delivery ${delivery_id} not found`);
    }

    // 2. Perform actual delivery (mocking the external call)
    console.log(`[DeliveryHandler] Sending delivery ${delivery_id} to ${delivery.provider}...`);

    // Simulate network flight
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 3. Update delivery record
    const { error: updateError } = await lyntraSupabase
        .from('brain_external_deliveries')
        .update({
            status: 'delivered',
            delivered_at: new (globalThis as any).Date().toISOString(),
            metadata: { ...delivery.metadata, job_id: job.id }
        })
        .eq('id', delivery_id);

    if (updateError) {
        throw updateError;
    }

    return { success: true, delivery_id };
}
