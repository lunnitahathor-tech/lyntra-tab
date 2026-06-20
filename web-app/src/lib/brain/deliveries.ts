import { createClient } from "@/lib/supabase/client";
import { enqueueJob } from "./job-dispatcher";

import { BrainExternalDelivery } from "./contracts";
export type { BrainExternalDelivery };

export async function fetchThreadDeliveries(threadId: string): Promise<BrainExternalDelivery[]> {
    const lyntraSupabase = createClient();
    const { data, error } = await lyntraSupabase
        .from("brain_external_deliveries")
        .select("*")
        .eq("source_thread_id", threadId)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("fetchThreadDeliveries error:", error.message);
        throw new globalThis.Error((error as any).message);
    }

    return (data || []).map((row: any) => row as BrainExternalDelivery);
}

export async function createBrainDelivery(payload: any): Promise<BrainExternalDelivery> {
    const lyntraSupabase = createClient();
    const { data, error } = await lyntraSupabase
        .from("brain_external_deliveries")
        .insert(payload)
        .select()
        .single();

    if (error) {
        throw new globalThis.Error("createBrainDelivery error: " + (error as any).message);
    }

    // 2. Enqueue Background Job for the actual delivery
    try {
        await enqueueJob(data.company_id, 'external_delivery_send', {
            delivery_id: data.id
        }, {
            priority: 'normal',
            queueName: 'brain_delivery_queue'
        });
    } catch (e) {
        console.error("[Deliveries] Failed to enqueue delivery job:", e);
    }

    return data as BrainExternalDelivery;
}

export async function retryBrainDelivery(deliveryId: string): Promise<void> {
    const lyntraSupabase = createClient();

    // 1. Fetch current status to validate transition
    const { data: delivery, error: fetchError } = await lyntraSupabase
        .from("brain_external_deliveries")
        .select("delivery_status, attempt_count, company_id")
        .eq("id", deliveryId)
        .single();

    if (fetchError || !delivery) {
        throw new globalThis.Error("Could not fetch delivery: " + (fetchError as any).message);
    }

    // Machine: ONLY allow retry if status is FAILED or PENDING (if it got stuck)
    // Block: DELIVERED, CANCELLED, SENT (if already in flight)
    const allowed = ['FAILED', 'PENDING'];
    if (!allowed.includes(delivery.delivery_status)) {
        throw new globalThis.Error(`Cannot retry delivery in status: ${delivery.delivery_status}`);
    }

    // 2. Perform optimistic update to 'PENDING'/RETRYING
    const attemptCount = (delivery.attempt_count || 0) + 1;

    const { error: updateError } = await lyntraSupabase
        .from("brain_external_deliveries")
        .update({
            delivery_status: 'PENDING',
            error_message: null,
            sent_at: null,
            attempt_count: attemptCount,
            last_attempt_at: new globalThis.Date().toISOString()
        } as any)
        .eq("id", deliveryId);

    if (updateError) {
        throw new globalThis.Error("retryBrainDelivery update failed: " + (updateError as any).message);
    }

    // 3. Enqueue Background Job for retry
    try {
        await enqueueJob(delivery.company_id, 'external_delivery_retry', {
            delivery_id: deliveryId
        }, {
            priority: 'high', // Retries often get higher tactical priority
            queueName: 'brain_delivery_queue'
        });
    } catch (e) {
        console.error("[Deliveries] Failed to enqueue retry job:", e);
    }
}

export function getDeliveryStatusColor(status: BrainExternalDelivery['delivery_status']) {
    switch (status) {
        case 'DELIVERED': return 'text-green-400';
        case 'FAILED': return 'text-red-400';
        case 'PENDING': return 'text-amber-400';
        case 'SENT': return 'text-blue-400';
        case 'CANCELLED': return 'text-white/40';
        default: return 'text-white/20';
    }
}


