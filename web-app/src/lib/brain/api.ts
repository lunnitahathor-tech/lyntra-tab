import { createClient } from "@/lib/supabase/client";
import { BrainThread, BrainMessage, BrainThreadMember } from "./contracts";
import { trackBrainMessageSent } from "./analytics";

export async function fetchBrainChannels(companyId: string): Promise<{ id: string, name: string, type: string }[]> {
    return [
        { id: 'channels', name: 'Canales (Públicos)', type: 'CHANNEL' },
        { id: 'direct', name: 'Mensajes Directos', type: 'DIRECT' },
        { id: 'alerts', name: 'Entity Rooms', type: 'ENTITY_ROOM' }
    ];
}

export async function fetchBrainThreads(companyId: string, channelId: string | null): Promise<BrainThread[]> {
    const lyntraSupabase = createClient();
    if (!channelId) return [];

    let query = lyntraSupabase
        .from("brain_threads")
        .select(`*, members:brain_thread_members(user_id)`)
        .eq("company_id", companyId)
        .order("last_message_at", { ascending: false });

    if (channelId === 'channels') {
        query = query.in("thread_type", ["CHANNEL", "GROUP"]);
    } else if (channelId === 'direct') {
        query = query.in("thread_type", ["DIRECT", "AI_SESSION"]);
    } else if (channelId === 'alerts') {
        query = query.eq("thread_type", "ENTITY_ROOM");
    }

    const { data, error } = await query;
    if (error) {
        (globalThis as any).console.error("fetchBrainThreads error:", (error as any).message);
        throw new (globalThis as any).Error((error as any).message);
    }

    return ((data as any) || []).map((row: any) => row as BrainThread);
}

export async function fetchBrainMessages(threadId: string): Promise<BrainMessage[]> {
    const lyntraSupabase = createClient();
    const { data, error } = await lyntraSupabase
        .from("brain_messages")
        .select("*")
        .eq("thread_id", threadId)
        .order("created_at", { ascending: true });

    if (error) {
        (globalThis as any).console.error("fetchBrainMessages error:", (error as any).message);
        throw new (globalThis as any).Error((error as any).message);
    }

    return ((data as any) || []).map((row: any) => row as BrainMessage);
}

export async function fetchBrainThreadContext(threadId: string) {
    const lyntraSupabase = createClient();
    const [membersRes, entitiesRes] = await (globalThis as any).Promise.all([
        lyntraSupabase.from("brain_thread_members").select("*").eq("thread_id", threadId).eq("is_active", true),
        lyntraSupabase.from("brain_linked_entities").select("*").eq("thread_id", threadId)
    ]);

    if ((membersRes as any).error) throw new (globalThis as any).Error(((membersRes as any).error as any).message);
    if ((entitiesRes as any).error) throw new (globalThis as any).Error(((entitiesRes as any).error as any).message);

    return {
        members: ((membersRes as any).data || []) as BrainThreadMember[],
        entities: (entitiesRes as any).data || []
    };
}

/**
 * PHASE 13: Transversal Context API
 */
export async function fetchFederatedContext(module: string, entityType: string, entityId: string) {
    const lyntraSupabase = createClient();
    const { data, error } = await lyntraSupabase
        .from('brain_linked_entities')
        .select('*')
        .eq('entity_type', entityType)
        .eq('entity_id', entityId)
        .single();
    
    // For now we return the basic record, in a full Federated model we'd 
    // join with actual module tables or call specific view functions.
    if (error) return null;
    return data;
}

export async function fetchGraphNeighborhood(companyId: string, entityType: string, entityId: string) {
    const lyntraSupabase = createClient();
    // Simplified fetch for V1
    const { data: nodes } = await lyntraSupabase.from('brain_graph_nodes')
        .select('*').eq('company_id', companyId).eq('entity_type', entityType).eq('entity_id', entityId);
    
    return { nodes: nodes || [] };
}

export async function sendBrainMessage(threadId: string, authorId: string, content: string): Promise<BrainMessage> {
    const lyntraSupabase = createClient();

    const { data, error } = await lyntraSupabase
        .from("brain_messages")
        .insert({
            thread_id: threadId,
            sender_user_id: authorId,
            message_type: 'TEXT',
            body_plain: content
        })
        .select()
        .single();

    if (error) {
        (globalThis as any).console.error("sendBrainMessage error:", (error as any).message);
        throw new (globalThis as any).Error((error as any).message);
    }

    // Instrumentation
    try {
        const threadRes = await lyntraSupabase.from("brain_threads").select("company_id").eq("id", threadId).single();
        if (threadRes.data) {
            await trackBrainMessageSent((threadRes.data as any).company_id, authorId, threadId);
        }
    } catch (e) {
        (globalThis as any).console.warn("Analytics tracking failed for message", e);
    }

    return data as BrainMessage;
}

export async function markThreadAsRead(threadId: string, userId: string, lastReadMessageId?: string): Promise<void> {
    const lyntraSupabase = createClient();

    // Check if member exists
    const { data: member } = await lyntraSupabase
        .from("brain_thread_members")
        .select("id")
        .eq("thread_id", threadId)
        .eq("user_id", userId)
        .single();

    if (member) {
        await lyntraSupabase
            .from("brain_thread_members")
            .update({
                last_read_at: new (globalThis as any).Date().toISOString(),
                last_read_message_id: lastReadMessageId
            })
            .eq("id", (member as any).id);
    }
}


