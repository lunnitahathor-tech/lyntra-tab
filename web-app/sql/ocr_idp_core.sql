-- ==========================================
-- LYNTRA OS — OCR / IDP CORE SCHEMA (CHAT 9 - FINAL SEAL)
-- ==========================================

BEGIN;

-- 1. INGESTION JOBS (ENTRYPOINTS)
-- Tracks the intent of bringing a document into the system
CREATE TABLE IF NOT EXISTS public.eth_idp_ingestion_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    source TEXT NOT NULL, -- 'MANUAL_UPLOAD', 'OPERATIONAL_INBOX', 'BATCH_IMPORT', 'SOURCE_CONNECTOR', 'BANK_FEED', 'EMAIL_PIPELINE', 'MOBILE_SCAN'
    status TEXT NOT NULL DEFAULT 'INITIATED', -- INITIATED, UPLOADING, TRANSFERRED, FAILED
    external_reference TEXT, -- Link to S3 path, Email ID, etc.
    owner_id UUID NOT NULL REFERENCES public.eth_users(id),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. OCR PROCESSING JOBS (PIPELINE ENGINE)
-- Tracks the specific processing attempts
CREATE TABLE IF NOT EXISTS public.eth_idp_ocr_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ingestion_job_id UUID NOT NULL REFERENCES public.eth_idp_ingestion_jobs(id) ON DELETE CASCADE,
    document_id UUID REFERENCES public.eth_documents(id) ON DELETE SET NULL, -- Logical doc link
    provider TEXT NOT NULL, -- 'TESSERACT', 'TEXTRACT', 'AZURE_DOC_AI', 'INTERNAL_VISION'
    status TEXT NOT NULL DEFAULT 'QUEUED', -- QUEUED, PROCESSING, EXTRACTED, FAILED
    error_message TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. RAW OCR RESULTS
-- Stores the captured text before domain extraction
CREATE TABLE IF NOT EXISTS public.eth_idp_raw_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ocr_job_id UUID NOT NULL REFERENCES public.eth_idp_ocr_jobs(id) ON DELETE CASCADE,
    full_text TEXT NOT NULL,
    pages_count INTEGER DEFAULT 1,
    language_detected TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. STRUCTURED EXTRACTIONS
-- Domain-specific data mapped from OCR or direct parsing
CREATE TABLE IF NOT EXISTS public.eth_idp_extractions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ocr_job_id UUID NOT NULL REFERENCES public.eth_idp_ocr_jobs(id) ON DELETE CASCADE,
    company_id UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    
    suggested_type TEXT, -- 'INVOICE', 'RECEIPT', 'STATEMENT', etc.
    confirmed_type TEXT,
    confidence_score NUMERIC(3,2),
    
    raw_extraction JSONB NOT NULL DEFAULT '{}', -- ExtractedField[]
    normalized_data JSONB NOT NULL DEFAULT '{}', -- Key-Value
    
    is_human_reviewed BOOLEAN DEFAULT FALSE,
    reviewed_by UUID REFERENCES public.eth_users(id),
    reviewed_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. VALIDATION ISSUES
CREATE TABLE IF NOT EXISTS public.eth_idp_validations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    extraction_id UUID NOT NULL REFERENCES public.eth_idp_extractions(id) ON DELETE CASCADE,
    rule_code TEXT NOT NULL,
    severity TEXT NOT NULL DEFAULT 'WARN',
    message TEXT NOT NULL,
    field_key TEXT,
    status TEXT NOT NULL DEFAULT 'ACTIVE',
    resolved_by UUID REFERENCES public.eth_users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. FIELD AUDIT TRAIL
CREATE TABLE IF NOT EXISTS public.eth_idp_field_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    extraction_id UUID NOT NULL REFERENCES public.eth_idp_extractions(id) ON DELETE CASCADE,
    field_key TEXT NOT NULL,
    old_value JSONB,
    new_value JSONB,
    changed_by UUID NOT NULL REFERENCES public.eth_users(id),
    changed_at TIMESTAMPTZ DEFAULT NOW(),
    change_reason TEXT
);

-- 7. CLASSIFICATIONS (Audit trail for document tagging)
CREATE TABLE IF NOT EXISTS public.eth_idp_classifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL REFERENCES public.eth_documents(id) ON DELETE CASCADE,
    suggested_type_id UUID,
    confidence NUMERIC(3,2),
    reasoning TEXT,
    is_confirmed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- BUSINESS CONSTRAINTS
CREATE UNIQUE INDEX IF NOT EXISTS idx_idp_duplicate_invoice_audit 
ON public.eth_idp_extractions (company_id, suggested_type, (normalized_data->>'invoice_number'), (normalized_data->>'counterparty_tax_id'))
WHERE suggested_type = 'INVOICE' AND normalized_data->>'invoice_number' IS NOT NULL;

-- RLS & SECURITY
ALTER TABLE public.eth_idp_ingestion_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_idp_ocr_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_idp_raw_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_idp_extractions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_idp_validations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_idp_field_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_idp_classifications ENABLE ROW LEVEL SECURITY;

-- Tenant Isolation Policies
CREATE POLICY "idp_ingestion_isolation" ON public.eth_idp_ingestion_jobs FOR ALL USING (public.eth_user_has_company_access(company_id));
CREATE POLICY "idp_ocr_isolation" ON public.eth_idp_ocr_jobs FOR ALL USING (EXISTS (SELECT 1 FROM public.eth_idp_ingestion_jobs i WHERE i.id = ingestion_job_id AND public.eth_user_has_company_access(i.company_id)));
CREATE POLICY "idp_raw_isolation" ON public.eth_idp_raw_results FOR ALL USING (EXISTS (SELECT 1 FROM public.eth_idp_ocr_jobs o JOIN public.eth_idp_ingestion_jobs i ON o.ingestion_job_id = i.id WHERE o.id = ocr_job_id AND public.eth_user_has_company_access(i.company_id)));
CREATE POLICY "idp_extraction_isolation" ON public.eth_idp_extractions FOR ALL USING (public.eth_user_has_company_access(company_id));

-- Add similar policies for validations and audit...

COMMIT;
