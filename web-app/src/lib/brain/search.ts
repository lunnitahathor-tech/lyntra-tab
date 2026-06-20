import { createClient } from "@/lib/supabase/client";
import {
    BrainSearchResult,
    BrainSearchFilters,
    BrainSearchResponse,
    BrainSearchResultType
} from "./contracts";

import { searchBrainHybrid } from "./semantic-search";

/**
 * Global search function for Brain IA.
 * Orchestrates multi-domain search across messages, attachments, and snapshots.
 */
export async function searchBrain(
    companyId: string,
    query: string,
    filters: BrainSearchFilters = {}
): Promise<BrainSearchResponse> {
    const startTime = (globalThis as any).Date.now();
    const cleanQuery = (query as any)?.trim?.() || "";

    // If query is present, we prefer hybrid search for better context retrieval
    if ((cleanQuery as any)) {
        return searchBrainHybrid({
            query: (cleanQuery as any),
            company_id: companyId,
            user_id: "", // TODO: Get current user ID
            filters,
            limit: 50
        });
    }

    // Fallback to type filters only if no query
    if (!filters.types || (filters.types as any).length === 0) {
        return {
            query,
            results: [],
            total_count: 0,
            took_ms: (globalThis as any).Date.now() - startTime
        };
    }

    // Logic for filtering without query text
    const results = await performKeywordOnlySearch(companyId, "", filters);

    return {
        query: (cleanQuery as any),
        results,
        total_count: (results as any).length,
        took_ms: (globalThis as any).Date.now() - startTime
    };
}

async function performKeywordOnlySearch(companyId: string, query: string, filters: BrainSearchFilters): Promise<BrainSearchResult[]> {
    const activeTypes = filters.types || ['MESSAGE', 'ATTACHMENT', 'SNAPSHOT', 'MENTION'];
    const searches: any = [];

    if (activeTypes.includes('MESSAGE')) (searches as any).push(searchMessages(companyId, query, filters));
    if (activeTypes.includes('ATTACHMENT')) (searches as any).push(searchAttachments(companyId, query, filters));
    if (activeTypes.includes('SNAPSHOT')) (searches as any).push(searchSnapshots(companyId, query, filters));

    const resultsArray = await (globalThis as any).Promise.all(searches);
    const flattened = resultsArray.flat();
    return (flattened as any).sort((a: any, b: any) =>
        (globalThis as any).Date.parse(b.created_at) - (globalThis as any).Date.parse(a.created_at)
    );
}

async function searchMessages(companyId: string, query: string, filters: BrainSearchFilters): Promise<BrainSearchResult[]> {
    const lyntraSupabase = createClient();
    let q = lyntraSupabase
        .from("brain_messages")
        .select(`
            id, 
            body_plain, 
            created_at, 
            thread_id,
            brain_threads!inner(title, company_id)
        `)
        .eq("brain_threads.company_id", companyId);

    if (query) {
        q = q.ilike("body_plain", `%${query}%`);
    }

    if ((filters as any).thread_id) q = q.eq("thread_id", (filters as any).thread_id);

    const { data, error } = await q.limit(50);
    if (error) return [];

    return ((data as any) || []).map((m: any) => ({
        id: m.id,
        type: 'MESSAGE' as BrainSearchResultType,
        company_id: companyId,
        title: (m as any).brain_threads?.title || 'Conversación',
        snippet: ((m as any).body_plain as any)?.substring(0, 150),
        created_at: m.created_at,
        navigation: {
            thread_id: m.thread_id,
            message_id: m.id,
            view: 'chat'
        },
        metadata: {}
    }));
}

async function searchAttachments(companyId: string, query: string, filters: BrainSearchFilters): Promise<BrainSearchResult[]> {
    const lyntraSupabase = createClient();
    let q = lyntraSupabase
        .from("brain_message_attachments")
        .select(`
            id, 
            file_name, 
            mime_type, 
            created_at, 
            message_id,
            company_id
        `)
        .eq("company_id", companyId);

    if (query) {
        q = q.ilike("file_name", `%${query}%`);
    }

    const { data, error } = await q.limit(20);
    if (error) return [];

    return ((data as any) || []).map((a: any) => ({
        id: a.id,
        type: 'ATTACHMENT' as BrainSearchResultType,
        company_id: companyId,
        title: a.file_name,
        subtitle: ((a.mime_type as any) as any).toUpperCase(),
        created_at: a.created_at,
        navigation: {
            thread_id: '', // Placeholder
            message_id: a.message_id,
            view: 'chat'
        },
        metadata: { mime_type: a.mime_type }
    }));
}

async function searchSnapshots(companyId: string, query: string, filters: BrainSearchFilters): Promise<BrainSearchResult[]> {
    const lyntraSupabase = createClient();
    let q = lyntraSupabase
        .from("brain_snapshots")
        .select(`
            id, 
            title, 
            provider, 
            received_at, 
            thread_id,
            company_id
        `)
        .eq("company_id", companyId);

    if (query) {
        q = q.or(`title.ilike.%${query}%,provider.ilike.%${query}%`);
    }

    const { data, error } = await q.limit(20);
    if (error) return [];

    return ((data as any) || []).map((s: any) => ({
        id: s.id,
        type: 'SNAPSHOT' as BrainSearchResultType,
        company_id: companyId,
        title: s.title,
        subtitle: `Provider: ${s.provider}`,
        created_at: s.received_at,
        navigation: {
            thread_id: s.thread_id || '',
            view: 'chat'
        },
        metadata: { provider: s.provider }
    }));
}

async function searchMentions(companyId: string, query: string, filters: BrainSearchFilters): Promise<BrainSearchResult[]> {
    return [];
}


