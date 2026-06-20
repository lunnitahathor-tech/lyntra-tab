-- =============================================================================
-- 074_document_management.sql
-- Lyntra OS — Gestión Documental (Architecture Without Blobs)
-- =============================================================================

-- 1. External Providers (Where blobs actually live)
CREATE TABLE IF NOT EXISTS public.eth_doc_providers (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    provider_type varchar(50) NOT NULL CHECK (provider_type IN ('GOOGLE_DRIVE', 'ONEDRIVE', 'SHAREPOINT', 'DROPBOX', 'S3', 'MINIO', 'SFTP', 'NEXTCLOUD')),
    connection_name varchar(150) NOT NULL,
    base_path text,
    credentials_ref varchar(255), -- Secure vault reference, not plaintext
    status varchar(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'DISCONNECTED', 'ERROR')),
    last_sync_at timestamptz,
    last_error text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Document Folders / Expedientes
CREATE TABLE IF NOT EXISTS public.eth_doc_expedientes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    name varchar(255) NOT NULL,
    description text,
    status varchar(30) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'REVIEW', 'CLOSED', 'ARCHIVED')),
    owner_id uuid REFERENCES public.eth_users(id),
    created_at timestamptz NOT NULL DEFAULT now(),
    closed_at timestamptz
);

-- 3. Document Types
CREATE TABLE IF NOT EXISTS public.eth_doc_types (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    code varchar(50) NOT NULL,
    name varchar(150) NOT NULL,
    default_retention_days integer,
    UNIQUE(company_id, code)
);

-- 4. Documents (Metadata Only)
CREATE TABLE IF NOT EXISTS public.eth_documents (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    provider_id uuid REFERENCES public.eth_doc_providers(id) ON DELETE RESTRICT,
    expediente_id uuid REFERENCES public.eth_doc_expedientes(id) ON DELETE SET NULL,
    document_type_id uuid REFERENCES public.eth_doc_types(id) ON DELETE SET NULL,
    
    external_reference text, -- ID in S3, Drive, etc.
    external_url text,       -- Viewable URL
    
    filename varchar(255) NOT NULL,
    mime_type varchar(100),
    size_bytes bigint,
    hash_sha256 varchar(64),
    
    status varchar(50) NOT NULL DEFAULT 'RECEIVED' CHECK (status IN ('RECEIVED', 'CLASSIFIED', 'IN_REVIEW', 'VALIDATED', 'REJECTED', 'ARCHIVED', 'RETENTION')),
    version_number integer NOT NULL DEFAULT 1,
    
    linked_module varchar(50),      -- e.g., 'TREASURY', 'FISCAL'
    linked_entity_type varchar(50), -- e.g., 'BANK_TRANSACTION'
    linked_entity_id uuid,
    
    tags text[],
    ocr_metadata jsonb,             -- Extraction targets
    
    created_by uuid REFERENCES public.eth_users(id),
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz
);

-- 5. Document Versions
CREATE TABLE IF NOT EXISTS public.eth_doc_versions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id uuid NOT NULL REFERENCES public.eth_documents(id) ON DELETE CASCADE,
    version_number integer NOT NULL,
    external_reference text,
    external_url text,
    filename varchar(255),
    size_bytes bigint,
    hash_sha256 varchar(64),
    change_comment text,
    created_by uuid REFERENCES public.eth_users(id),
    created_at timestamptz NOT NULL DEFAULT now()
);

-- 6. RLS Policies
ALTER TABLE public.eth_doc_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_doc_expedientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_doc_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_doc_versions ENABLE ROW LEVEL SECURITY;

CREATE POLICY p_docs_company_iso ON public.eth_documents FOR ALL USING (public.eth_has_company_access(company_id) OR current_setting('role', true) = 'service_role');
CREATE POLICY p_expedientes_iso ON public.eth_doc_expedientes FOR ALL USING (public.eth_has_company_access(company_id) OR current_setting('role', true) = 'service_role');
CREATE POLICY p_providers_iso ON public.eth_doc_providers FOR ALL USING (public.eth_has_company_access(company_id) OR current_setting('role', true) = 'service_role');

-- Create dummy data so tests pass safely
INSERT INTO public.eth_doc_providers (company_id, provider_type, connection_name, status) 
SELECT id, 'S3', 'Corporate S3 Vault', 'ACTIVE' FROM public.eth_companies LIMIT 1 ON CONFLICT DO NOTHING;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_documents TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_doc_expedientes TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_doc_types TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_doc_providers TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_doc_versions TO authenticated;
GRANT ALL ON public.eth_documents TO service_role;
