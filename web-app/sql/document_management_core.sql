-- ==========================================
-- Lyntra OS: Document Management Core (Lean Logical Core + Enhanced Taxonomy & Workflow)
-- ==========================================

-- 1. Types & Enums
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'document_status') THEN
        CREATE TYPE document_status AS ENUM (
            'UPLOADED', 
            'PENDING_CLASSIFICATION', 
            'PENDING_REVIEW', 
            'APPROVED', 
            'REJECTED', 
            'ARCHIVED', 
            'EXPIRED',
            'REPLACEMENT_PENDING',
            'INFORMATION_REQUESTED'
        );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'external_storage_provider') THEN
        CREATE TYPE external_storage_provider AS ENUM (
            'LOCAL_SUPABASE', 
            'GOOGLE_DRIVE', 
            'ONEDRIVE', 
            'SHAREPOINT', 
            'S3', 
            'DROPBOX', 
            'SYNOLOGY', 
            'SFTP'
        );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'retention_status') THEN
        CREATE TYPE retention_status AS ENUM ('ACTIVE', 'PENDING_DESTRUCTION', 'EXTENDED', 'PERMANENT');
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'assignment_role') THEN
        CREATE TYPE assignment_role AS ENUM ('OWNER', 'REVIEWER', 'APPROVER', 'EDITOR', 'VIEWER');
    END IF;
END $$;

-- 2. Taxonomy & Metadata Definition (Governance Layer)
CREATE TABLE IF NOT EXISTS document_classification_scopes (
    id TEXT PRIMARY KEY, -- e.g. 'LEGAL', 'FINANCE', 'HR', 'COMPLIANCE', 'TECHNICAL'
    tenant_id UUID NOT NULL,
    label TEXT NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS document_metadata_schemas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    name TEXT NOT NULL,
    schema_definition JSONB NOT NULL, -- JSON Schema for validation
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS document_types (
    id TEXT PRIMARY KEY, -- e.g. 'TAX_ID', 'INCORPORATION_DEED'
    tenant_id UUID NOT NULL,
    company_id UUID, -- NULL if global
    scope_id TEXT REFERENCES document_classification_scopes(id),
    label TEXT NOT NULL,
    description TEXT,
    is_required_globally BOOLEAN DEFAULT false,
    metadata_schema_id UUID REFERENCES document_metadata_schemas(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Storage Infrastructure (Connector Layer)
CREATE TABLE IF NOT EXISTS external_storage_connections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    company_id UUID,
    provider external_storage_provider NOT NULL,
    name TEXT NOT NULL,
    config JSONB DEFAULT '{}', -- Connection strings, endpoints
    is_active BOOLEAN DEFAULT true,
    health_status TEXT DEFAULT 'OK',
    last_check_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS external_storage_locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    connection_id UUID REFERENCES external_storage_connections(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL,
    company_id UUID,
    path_root TEXT NOT NULL,
    friendly_name TEXT,
    is_default BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Case Files (Context Layer)
CREATE TABLE IF NOT EXISTS document_case_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    company_id UUID NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'OPEN',
    owner_id UUID NOT NULL,
    linked_entity_type TEXT, -- 'LOAN', 'PAYMENT', etc.
    linked_entity_id UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    closed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS document_case_file_requirements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_file_id UUID REFERENCES document_case_files(id) ON DELETE CASCADE,
    document_type_id TEXT REFERENCES document_types(id),
    is_mandatory BOOLEAN DEFAULT true,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. DOCUMENTS (The Lean Logical Registry)
CREATE TABLE IF NOT EXISTS documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    company_id UUID NOT NULL,
    
    -- Identidad Lógica
    title TEXT NOT NULL,
    
    -- Clasificación Principal
    document_type_id TEXT REFERENCES document_types(id),
    classification_scope_id TEXT REFERENCES document_classification_scopes(id),
    
    -- Estado Actual
    status document_status DEFAULT 'UPLOADED',
    
    -- Ownership
    owner_id UUID NOT NULL,
    
    -- Relación con Entidad/Caso
    case_file_id UUID REFERENCES document_case_files(id),
    
    -- Versión Actual
    current_version_id UUID, -- Forward reference
    
    -- Fechas Relevantes
    issued_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    archived_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Document Versions (The Artifact Registry)
CREATE TABLE IF NOT EXISTS document_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    
    -- Artifact Metadata (Specific to this file instance)
    mime_type TEXT,
    file_extension TEXT,
    size_bytes BIGINT,
    checksum TEXT,
    metadata JSONB DEFAULT '{}', -- Flexible metadata per version (e.g. OCR results)
    
    change_notes TEXT,
    created_by UUID NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE documents ADD CONSTRAINT fk_current_version FOREIGN KEY (current_version_id) REFERENCES document_versions(id) ON DELETE SET NULL;

-- 7. Governance & Workflow Extensions
CREATE TABLE IF NOT EXISTS document_storage_bindings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    version_id UUID REFERENCES document_versions(id) ON DELETE CASCADE,
    connection_id UUID REFERENCES external_storage_connections(id),
    location_id UUID REFERENCES external_storage_locations(id),
    remote_object_id TEXT NOT NULL, 
    sync_status TEXT DEFAULT 'SYNCED',
    last_sync_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS document_workflow_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    from_status document_status,
    to_status document_status,
    performed_by UUID NOT NULL,
    comment TEXT,
    metadata JSONB DEFAULT '{}', -- Details about approval/rejection reasons
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS document_tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    company_id UUID,
    label TEXT NOT NULL,
    color_hex TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS document_tag_assignments (
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    tag_id UUID REFERENCES document_tags(id) ON DELETE CASCADE,
    PRIMARY KEY (document_id, tag_id)
);

CREATE TABLE IF NOT EXISTS document_assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    assigned_to UUID NOT NULL,
    assigned_by UUID NOT NULL,
    role_scope assignment_role DEFAULT 'REVIEWER',
    expires_at TIMESTAMPTZ,
    status TEXT DEFAULT 'ACTIVE', -- 'ACTIVE', 'COMPLETED', 'REVOKED'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS document_retention_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    document_type_id TEXT REFERENCES document_types(id),
    retention_period_years INTEGER NOT NULL,
    action_after_period TEXT DEFAULT 'ARCHIVE',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS document_expiry_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    expiration_date TIMESTAMPTZ NOT NULL,
    alert_triggered BOOLEAN DEFAULT false,
    alert_date TIMESTAMPTZ,
    status retention_status DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Many-to-Many Context
CREATE TABLE IF NOT EXISTS document_case_file_documents (
    case_file_id UUID REFERENCES document_case_files(id) ON DELETE CASCADE,
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    PRIMARY KEY (case_file_id, document_id)
);

-- 9. Indices & RLS
ALTER TABLE document_classification_scopes ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_metadata_schemas ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE external_storage_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE external_storage_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_case_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_case_file_requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_workflow_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_assignments ENABLE ROW LEVEL SECURITY;

CREATE INDEX idx_docs_tenant_company ON documents(tenant_id, company_id);
CREATE INDEX idx_docs_type ON documents(document_type_id);
CREATE INDEX idx_docs_scope ON documents(classification_scope_id);
-- 10. MIGRATION AUDITABILITY
CREATE TABLE IF NOT EXISTS legacy_document_migrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    legacy_table TEXT NOT NULL, -- e.g. 'eth_company_documents'
    legacy_id TEXT NOT NULL,
    new_document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    new_version_id UUID REFERENCES document_versions(id) ON DELETE CASCADE,
    migrated_at TIMESTAMPTZ DEFAULT NOW(),
    migrated_by UUID NOT NULL,
    migration_batch_id TEXT,
    status TEXT DEFAULT 'SUCCESS', -- 'SUCCESS', 'FAILED', 'PENDING'
    notes TEXT,
    UNIQUE(legacy_table, legacy_id)
);

ALTER TABLE legacy_document_migrations ENABLE ROW LEVEL SECURITY;
CREATE INDEX idx_migration_legacy ON legacy_document_migrations(legacy_table, legacy_id);
