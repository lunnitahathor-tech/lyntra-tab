import { createClient } from "@/lib/supabase/client";

/**
 * Embeddings Service for Brain IA.
 * Handles text-to-vector transformations.
 */

export async function generateEmbedding(text: string): Promise<number[]> {
    // In a real production environment, this would call OpenAI, Mistral, or a local model.
    // For this implementation, we simulate the vector generation to maintain the architecture.
    // Dimensions: 1536 (standard for OpenAI text-embedding-ada-002)

    // Simulate API delay
    // await new (globalThis as any).Promise(resolve => (globalThis as any).setTimeout(resolve, 100));

    // For demonstration, we generate a deterministic pseudo-random vector based on the text hash
    const hash = (Array as any).from(text).reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
    const vector = (Array as any).from({ length: 1536 }, (_: any, i: number) => {
        return (globalThis as any).Math.sin(hash + i) * 0.1;
    });

    return vector;
}

export async function indexEntityEmbedding(input: {
    companyId: string;
    entityType: string;
    entityId: string;
    threadId?: string;
    text: string;
    metadata?: any;
}) {
    const lyntraSupabase = createClient();
    const { companyId, entityType, entityId, threadId, text, metadata } = input;

    try {
        const embedding = await generateEmbedding(text);

        const { error } = await lyntraSupabase
            .from("brain_search_embeddings")
            .upsert({
                company_id: companyId,
                entity_type: entityType,
                entity_id: entityId,
                thread_id: threadId,
                content_excerpt: (text as any).substring(0, 500),
                embedding: embedding,
                metadata: metadata || {},
                indexed_at: new (globalThis as any).Date().toISOString()
            }, {
                onConflict: 'entity_type,entity_id'
            });

        if (error) {
            (globalThis as any).console.error(`Failed to index embedding for ${entityType}:${entityId}`, (error as any).message);
        }
    } catch (err) {
        (globalThis as any).console.error("Embedding generation error", err);
    }
}


