-- ==========================================
-- BRAIN IA - SEMANTIC SEARCH SCHEMA (V2.6)
-- ==========================================

-- 1. Enable pgvector extension
-- Note: Requires Superuser or appropriate cloud provider setup
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Embeddings Storage
-- Centralized table for all vector-searchable content
CREATE TABLE IF NOT EXISTS brain_search_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL,
    entity_type TEXT NOT NULL, -- 'MESSAGE', 'ATTACHMENT', 'SNAPSHOT', 'AI_RUN'
    entity_id UUID NOT NULL,
    thread_id UUID,
    
    content_excerpt TEXT NOT NULL, -- Fragmento legible para previsualización
    content_hash TEXT, -- Para evitar reindexar si no hay cambios
    
    embedding vector(1536), -- Vector de 1536 dimensiones (estándar OpenAI)
    
    metadata JSONB DEFAULT '{}', -- Datos adicionales filtrables
    
    status TEXT NOT NULL DEFAULT 'indexed', -- indexed, stale, pending, failed
    error_message TEXT,
    
    indexed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Performance Indexes
-- HNSW (Hierarchical Navigable Small Worlds) for efficient ANN search
CREATE INDEX IF NOT EXISTS idx_brain_embeddings_vector ON brain_search_embeddings 
USING hnsw (embedding vector_cosine_ops);

CREATE INDEX IF NOT EXISTS idx_brain_embeddings_company ON brain_search_embeddings(company_id);
CREATE INDEX IF NOT EXISTS idx_brain_embeddings_entity ON brain_search_embeddings(entity_type, entity_id);

-- 4. RLS Policies
ALTER TABLE brain_search_embeddings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Embeddings tenant isolation"
ON brain_search_embeddings FOR SELECT
TO authenticated
USING (company_id = ((auth.jwt() -> 'user_metadata' ->> 'company_id')::uuid));

-- 5. Semantic Search Function (RPC)
-- Allows frontend to perform cosine similarity searches securely
CREATE OR REPLACE FUNCTION match_brain_embeddings (
  query_embedding vector(1536),
  match_threshold float,
  match_count int,
  p_company_id uuid,
  p_thread_id uuid DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  entity_type text,
  entity_id uuid,
  thread_id uuid,
  content_excerpt text,
  metadata jsonb,
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    be.id,
    be.entity_type,
    be.entity_id,
    be.thread_id,
    be.content_excerpt,
    be.metadata,
    1 - (be.embedding <=> query_embedding) AS similarity
  FROM brain_search_embeddings be
  WHERE be.company_id = p_company_id
    AND (p_thread_id IS NULL OR be.thread_id = p_thread_id)
    AND 1 - (be.embedding <=> query_embedding) > match_threshold
  ORDER BY be.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
