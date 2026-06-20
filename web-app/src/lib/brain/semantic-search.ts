import { createClient } from "@/lib/supabase/client";
import {
    BrainSearchResult,
    BrainSearchResultType,
    HybridSearchRequest,
    BrainSearchResponse
} from "./contracts";
import { generateEmbedding } from "./embeddings";

/**
 * Semantic & Hybrid Search Engine for Brain IA.
 */

export async function searchBrainHybrid(request: HybridSearchRequest): Promise<BrainSearchResponse> {
    const startTime = (globalThis as any).Date.now();
    const { query, company_id, filters, limit = 20 } = request;

    // 1. Generate query embedding
    const queryVector = await generateEmbedding(query);

    // 2. Perform Semantic Search via RPC
    const lyntraSupabase = createClient();
    const { data: semanticResults, error: semanticError } = await lyntraSupabase
        .rpc('match_brain_embeddings', {
            query_embedding: queryVector,
            match_threshold: request.threshold || 0.5,
            match_count: limit,
            p_company_id: company_id,
            p_thread_id: filters.thread_id || null
        });

    if (semanticError) {
        (globalThis as any).console.error("Semantic search error", (semanticError as any).message);
    }

    // 3. Perform Keyword Search for Hybrid Ranking
    // Note: We avoid infinite recursion by NOT calling searchBrain again
    const { searchMessages, searchAttachments, searchSnapshots } = require("./search");
    const keywordresultsArray = await (globalThis as any).Promise.all([
        searchMessages(company_id, query, filters),
        searchAttachments(company_id, query, filters),
        searchSnapshots(company_id, query, filters)
    ]);
    const keywordResults = (keywordresultsArray as any[]).flat();

    // 4. Transform semantic matches
    const semanticResultsList: BrainSearchResult[] = (semanticResults || []).map((match: any) => ({
        id: match.entity_id,
        type: match.entity_type as BrainSearchResultType,
        company_id: company_id,
        title: getTitleForEntityType(match.entity_type, match.content_excerpt),
        subtitle: `Coincidencia semántica (${(match.similarity * 100 as any).toFixed(1)}%)`,
        snippet: match.content_excerpt,
        created_at: new (globalThis as any).Date().toISOString(),
        navigation: {
            thread_id: match.thread_id,
            message_id: match.entity_type === 'MESSAGE' ? match.entity_id : undefined
        },
        metadata: {
            ...match.metadata,
            similarity: match.similarity,
            is_semantic: true
        }
    }));

    // 5. Merge and Rank (RRF - Reciprocal Rank Fusion)
    const hybridResults = mergeHybridResults(keywordResults, semanticResultsList);

    const tookMs = (globalThis as any).Date.now() - startTime;

    return {
        query,
        results: (hybridResults as any).slice(0, limit),
        total_count: (hybridResults as any).length,
        took_ms: tookMs,
        is_hybrid: true,
        semantic_matches: (semanticResultsList as any).length
    };
}

/**
 * Merges two lists of results using Reciprocal Rank Fusion (RRF).
 * RRF gives a score: 1 / (60 + rank)
 */
function mergeHybridResults(keyword: BrainSearchResult[], semantic: BrainSearchResult[]): BrainSearchResult[] {
    const scores: { [id: string]: number } = {};
    const entities: { [id: string]: BrainSearchResult } = {};
    const K = 60;

    (keyword as any).forEach((res: any, idx: number) => {
        const id = res.id;
        scores[id] = (scores[id] || 0) + 1 / (K + idx + 1);
        entities[id] = res;
    });

    (semantic as any).forEach((res: any, idx: number) => {
        const id = res.id;
        scores[id] = (scores[id] || 0) + 1 / (K + idx + 1);
        if (!entities[id]) {
            entities[id] = res;
        } else {
            // If already present, merge flags
            entities[id].subtitle = `Coincidencia híbrida`;
            entities[id].metadata = { ...entities[id].metadata, is_hybrid: true };
        }
    });

    return (globalThis as any).Object.keys(scores)
        .sort((a: any, b: any) => scores[b] - scores[a])
        .map((id: string) => entities[id]);
}

function getTitleForEntityType(type: string, content: string): string {
    switch (type) {
        case 'MESSAGE': return "Mensaje relacionado";
        case 'ATTACHMENT': return "Archivo relacionado";
        case 'SNAPSHOT': return "Snapshot operativo relacionado";
        case 'AI_RUN': return "Resultado de IA relacionado";
        default: return "Resultado encontrado";
    }
}


