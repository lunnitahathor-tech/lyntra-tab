import { createClient } from "@/lib/supabase/client";
import { BrainSnapshot } from "./contracts";

/**
 * Ingest a raw external snapshot and normalize it
 */
export async function ingestExternalSnapshot(
    companyId: string,
    provider: string,
    rawPayload: { [key: string]: any },
    threadId?: string
): Promise<BrainSnapshot> {
    const lyntraSupabase = createClient();

    // 1. Normalize based on provider (Mock logic for now)
    const normalized = normalizeExternalSnapshot(provider, rawPayload);

    // 2. Persist in brain_external_snapshots
    const { data, error } = await lyntraSupabase
        .from('brain_external_snapshots')
        .insert({
            company_id: companyId,
            thread_id: threadId || null,
            provider,
            snapshot_type: normalized.type,
            title: normalized.title,
            summary: normalized.summary,
            payload_raw: rawPayload,
            payload_normalized: normalized.data,
            status: 'normalized',
            received_at: new globalThis.Date().toISOString(),
            processed_at: new globalThis.Date().toISOString(),
            created_at: new globalThis.Date().toISOString(),
            updated_at: new globalThis.Date().toISOString()
        })
        .select('*')
        .single();

    if (error) throw new globalThis.Error((error as any).message);
    return data;
}

/**
 * Normalization logic per provider
 */
function normalizeExternalSnapshot(provider: string, raw: { [key: string]: any }) {
    // This would be replaced by actual provider logic
    return {
        type: raw.type || 'GENERIC_EVENT',
        title: raw.title || `Snapshot from ${provider}`,
        summary: raw.summary || 'Summary not available',
        data: {
            ...raw,
            _normalized_version: '1.0'
        }
    };
}

/**
 * Fetch snapshots for a specific thread
 */
export async function getThreadSnapshots(threadId: string): Promise<BrainSnapshot[]> {
    const lyntraSupabase = createClient();
    const { data, error } = await lyntraSupabase
        .from('brain_external_snapshots')
        .select('*')
        .eq('thread_id', threadId)
        .order('received_at', { ascending: false });

    if (error) throw new globalThis.Error((error as any).message);
    return data || [];
}

/**
 * Link an existing snapshot to a thread
 */
export async function linkSnapshotToThread(snapshotId: string, threadId: string): Promise<void> {
    const lyntraSupabase = createClient();
    const { error } = await lyntraSupabase
        .from('brain_external_snapshots')
        .update({
            thread_id: threadId,
            status: 'linked',
            updated_at: new globalThis.Date().toISOString()
        })
        .eq('id', snapshotId);

    if (error) throw new globalThis.Error((error as any).message);
}


