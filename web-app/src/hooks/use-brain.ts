"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useTenantSupabase } from "@/hooks/useTenantSupabase";
import { useAuth } from "@/contexts/AuthContext";
import {
    fetchBrainChannels,
    fetchBrainThreads,
    fetchBrainMessages,
    fetchBrainThreadContext,
    fetchFederatedContext,
    fetchGraphNeighborhood
} from "@/lib/brain/api";
import { BrainThread, BrainMessage, BrainThreadMember, BrainIntegration, BrainSnapshot, BrainExternalDelivery } from "@/lib/brain/contracts";
import { uploadBrainAttachment, fetchThreadAttachments, BrainAttachment } from "@/lib/brain/uploads";
import { fetchThreadDeliveries, createBrainDelivery, retryBrainDelivery } from "@/lib/brain/deliveries";
import { getBrainIntegrations } from "@/lib/brain/integrations";
import { getThreadSnapshots } from "@/lib/brain/snapshots";

export function useBrainChannels(companyId: string | null) {
    const [data, setData] = useState<{ id: string, name: string, type: string }[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const fetchChannels = useCallback(async () => {
        if (!companyId) return;
        setLoading(true);
        setError(null);
        try {
            const res = await fetchBrainChannels(companyId);
            setData(res);
        } catch (err: any) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }, [companyId]);

    useEffect(() => {
        fetchChannels();
    }, [fetchChannels]);

    return {
        data,
        loading,
        error,
        empty: (data as any).length === 0 && !loading,
        refetch: fetchChannels
    };
}

export function useBrainThreads(companyId: string | null, channelId: string | null, refreshTrigger: number = 0) {
    const [data, setData] = useState<BrainThread[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const { supabase } = useTenantSupabase();

    const fetchThreads = useCallback(async () => {
        if (!companyId || !channelId) {
            setData([]);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const res = await fetchBrainThreads(companyId, channelId);

            // Calculate unread state based on last_read_at
            const enhanced = (res as BrainThread[]).map((thread) => {
                const member = ((thread as any).members || []).find((m: any) => true); // Future: find by user.id
                const lastRead = member?.last_read_at ? new globalThis.Date(member.last_read_at).getTime() : 0;
                const lastMsg = thread.last_message_at ? new globalThis.Date(thread.last_message_at).getTime() : 0;
                return {
                    ...thread,
                    unread: lastMsg > lastRead
                };
            });
            setData(enhanced);
        } catch (err: any) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }, [companyId, channelId, refreshTrigger]);

    useEffect(() => {
        fetchThreads();

        if (!companyId || !supabase) return;
        const channelName = `threads_${companyId}_${globalThis.Math.random().toString(36).substring(7)}`;
        const sub = supabase.channel(channelName)
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'brain_threads',
                filter: `company_id=eq.${companyId}`
            }, () => {
                fetchThreads(); 
            })
            .subscribe();

        return () => {
            supabase.removeChannel(sub);
        };
    }, [fetchThreads, companyId]);

    return {
        data,
        loading: !!channelId && loading,
        error,
        empty: (data as any).length === 0 && !loading && !!channelId,
        refetch: fetchThreads
    };
}

export function useBrainMessages(threadId: string | null) {
    const [data, setData] = useState<BrainMessage[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);
    const { supabase } = useTenantSupabase();

    const fetchMsgs = useCallback(async () => {
        if (!threadId) {
            setData([]);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const res = await fetchBrainMessages(threadId);
            setData(res);
        } catch (err: any) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }, [threadId]);

    useEffect(() => {
        fetchMsgs();

        if (!threadId || !supabase) return;
        const channelName = `msgs_${threadId}_${globalThis.Math.random().toString(36).substring(7)}`;
        const sub = supabase.channel(channelName)
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'brain_messages',
                filter: `thread_id=eq.${threadId}`
            }, (payload) => {
                setData(prev => {
                    if (prev.find(m => m.id === payload.new.id)) return prev;
                    return [...prev, payload.new as BrainMessage];
                });
            })
            .on('postgres_changes', {
                event: 'UPDATE',
                schema: 'public',
                table: 'brain_messages',
                filter: `thread_id=eq.${threadId}`
            }, (payload) => {
                 setData(prev => prev.map(m => m.id === payload.new.id ? { ...m, ...payload.new } : m));
            })
            .subscribe();

        return () => {
            supabase.removeChannel(sub);
        };
    }, [fetchMsgs, threadId]);

    return {
        data,
        loading: !!threadId && loading,
        error,
        empty: (data as any).length === 0 && !loading && !!threadId,
        refetch: fetchMsgs
    };
}

export function useBrainThreadContext(threadId: string | null) {
    const [data, setData] = useState<{ members: BrainThreadMember[], entities: any[] } | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const fetchCtx = useCallback(async () => {
        if (!threadId) {
            setData(null);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const res = await fetchBrainThreadContext(threadId);
            setData(res);
        } catch (err: any) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }, [threadId]);

    useEffect(() => {
        fetchCtx();
    }, [fetchCtx]);

    return {
        data,
        loading: !!threadId && loading,
        error,
        empty: !data && !loading && !!threadId,
        refetch: fetchCtx
    };
}

// ----------------------------------------------------------------------------
// PHASE 13: PRESENCE & TYPING
// ----------------------------------------------------------------------------

export function useBrainPresence(companyId: string | null) {
    const { user } = useAuth();
    const [presenceData, setPresenceData] = useState<{ [key: string]: any }>({});
    const { supabase } = useTenantSupabase();

    useEffect(() => {
        if (!companyId || !user || !supabase) return;
        const room = supabase.channel(`presence_${companyId}`, {
            config: { presence: { key: user.id } }
        });

        room.on('presence', { event: 'sync' }, () => {
            const newState = room.presenceState();
            setPresenceData(newState);
        })
            .on('presence', { event: 'join' }, ({ key, newPresences }) => {
                // Future use
            })
            .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
                // Future use
            })
            .subscribe(async (status) => {
                if (status === 'SUBSCRIBED') {
                    await room.track({
                        online_at: new globalThis.Date().toISOString(),
                        email: user.email,
                        user_id: user.id
                    });
                }
            });

        return () => {
            supabase.removeChannel(room);
        };
    }, [companyId]);

    return { presenceData };
}

export function useBrainTyping(threadId: string | null) {
    const { user } = useAuth();
    const [typingUsers, setTypingUsers] = useState<string[]>([]);
    const channelRef = useRef<any>(null);
    const { supabase } = useTenantSupabase();

    useEffect(() => {
        if (!threadId || !user || !supabase) return;
        const room = supabase.channel(`typing_${threadId}`);

        room.on('broadcast', { event: 'typing' }, (payload) => {
            const { email, isTyping } = payload.payload;
            if (email === user.email) return; // ignore self
            setTypingUsers(prev => {
                if (isTyping && !prev.includes(email)) return [...prev, email];
                if (!isTyping) return prev.filter(u => u !== email);
                return prev;
            });
        }).subscribe();

        channelRef.current = room;

        return () => {
            supabase.removeChannel(room);
        };
    }, [threadId, user]);

    const broadcastTyping = useCallback((isTyping: boolean) => {
        if (!channelRef.current || !threadId || !user) return;
        channelRef.current.send({
            type: 'broadcast',
            event: 'typing',
            payload: { email: user.email, isTyping }
        });
    }, [threadId, user]);

    return { typingUsers, broadcastTyping };
}

// ----------------------------------------------------------------------------
// PHASE 14: ATTACHMENTS & DELIVERIES
// ----------------------------------------------------------------------------

export function useUploadBrainAttachment() {
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);

    const upload = async (file: File, companyId: string, threadId: string, messageId: string, authorId: string) => {
        setIsUploading(true);
        setUploadError(null);
        try {
            const result = await uploadBrainAttachment(file, companyId, threadId, messageId, authorId);
            return result;
        } catch (e: any) {
            setUploadError(e.message);
            throw e;
        } finally {
            setIsUploading(false);
        }
    };

    return { upload, isUploading, uploadError };
}

export function useBrainDeliveries(threadId: string | null) {
    const [data, setData] = useState<BrainExternalDelivery[]>([]);
    const [loading, setLoading] = useState(false);
    const { supabase } = useTenantSupabase();

    const fetchDeliveries = useCallback(async () => {
        if (!threadId) return;
        setLoading(true);
        try {
            const res = await fetchThreadDeliveries(threadId);
            setData(res);
        } catch (e: any) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [threadId]);

    useEffect(() => {
        fetchDeliveries();

        if (!threadId || !supabase) return;
        const channelName = `deliv_${threadId}_${globalThis.Math.random().toString(36).substring(7)}`;
        const sub = supabase.channel(channelName)
            .on('postgres_changes', {
                event: '*',
                schema: 'public',
                table: 'brain_external_deliveries',
                filter: `source_thread_id=eq.${threadId}`
            }, () => {
                fetchDeliveries();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(sub);
        };
    }, [threadId, fetchDeliveries]);

    return { data, loading, refetch: fetchDeliveries };
}

export function useBrainThreadAttachments(threadId: string | null) {
    const [data, setData] = useState<BrainAttachment[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchAtt = useCallback(async () => {
        if (!threadId) return;
        setLoading(true);
        try {
            const res = await fetchThreadAttachments(threadId);
            setData(res);
        } catch (e: any) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    }, [threadId]);

    useEffect(() => {
        fetchAtt();
    }, [fetchAtt]);

    return { data, loading, refetch: fetchAtt };
}

// ----------------------------------------------------------------------------
// PHASE 17: INTEGRATIONS & SNAPSHOTS
// ----------------------------------------------------------------------------

export function useBrainIntegrations(companyId: string | null) {
    const [data, setData] = useState<BrainIntegration[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<globalThis.Error | null>(null);

    const fetchInt = useCallback(async () => {
        if (!companyId) return;
        setLoading(true);
        setError(null);
        try {
            const res = await getBrainIntegrations(companyId);
            setData(res);
        } catch (err: any) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }, [companyId]);

    useEffect(() => {
        fetchInt();
    }, [fetchInt]);

    return {
        data,
        loading,
        error,
        empty: (data as any).length === 0 && !loading,
        refetch: fetchInt
    };
}

export function useBrainSnapshots(threadId: string | null) {
    const [data, setData] = useState<BrainSnapshot[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<globalThis.Error | null>(null);

    const fetchSnaps = useCallback(async () => {
        if (!threadId) return;
        setLoading(true);
        setError(null);
        try {
            const res = await getThreadSnapshots(threadId);
            setData(res as BrainSnapshot[]);
        } catch (err: any) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }, [threadId]);

    useEffect(() => {
        fetchSnaps();
    }, [fetchSnaps]);

    return {
        data,
        loading,
        error,
        empty: (data as any).length === 0 && !loading,
        refetch: fetchSnaps
    };
}

export function useBrainFederatedContext(module: string, entityType: string, entityId: string) {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const fetch = useCallback(async () => {
        if (!entityType || !entityId) return;
        setLoading(true);
        try {
            const res = await fetchFederatedContext(module, entityType, entityId);
            setData(res);
        } catch (err: any) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }, [module, entityType, entityId]);

    useEffect(() => {
        fetch();
    }, [fetch]);

    return { data, loading, error };
}

export function useBrainGraph(companyId: string, entityType: string, entityId: string) {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    const fetch = useCallback(async () => {
        if (!companyId || !entityType || !entityId) return;
        setLoading(true);
        try {
            const res = await fetchGraphNeighborhood(companyId, entityType, entityId);
            setData(res);
        } catch (err: any) {
            setError(err);
        } finally {
            setLoading(false);
        }
    }, [companyId, entityType, entityId]);

    useEffect(() => {
        fetch();
    }, [fetch]);

    return { data, loading, error };
}
