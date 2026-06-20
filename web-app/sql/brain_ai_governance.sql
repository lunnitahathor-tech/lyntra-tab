-- ==========================================
-- BRAIN IA - AI GOVERNANCE SCHEMA (V2.5)
-- ==========================================

-- 1. AI Command Registry
-- Catálogo global de comandos autorizados
CREATE TABLE IF NOT EXISTS brain_ai_command_registry (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    command_key TEXT UNIQUE NOT NULL,
    label TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'ACTIVE', -- ACTIVE, DEPRECATED, IN_DEVELOPMENT
    risk_level TEXT NOT NULL DEFAULT 'LOW', -- LOW, MEDIUM, HIGH, CRITICAL
    default_model TEXT NOT NULL,
    default_prompt_version TEXT,
    supports_attachments BOOLEAN DEFAULT false,
    supports_snapshots BOOLEAN DEFAULT false,
    required_security_level INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. AI Policies
-- Políticas por tenant (compañía)
CREATE TABLE IF NOT EXISTS brain_ai_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL, -- FK to companies
    policy_name TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    allowed_commands TEXT[] DEFAULT '{}',
    blocked_commands TEXT[] DEFAULT '{}',
    max_runs_per_user_day INTEGER DEFAULT 50,
    max_runs_per_company_day INTEGER DEFAULT 500,
    max_attachment_size_mb INTEGER DEFAULT 10,
    allow_snapshot_analysis BOOLEAN DEFAULT true,
    allow_sensitive_analysis BOOLEAN DEFAULT false,
    created_by UUID, -- FK to profiles
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. AI Prompt Versions
-- Trazabilidad de qué prompt se usa en cada comando
CREATE TABLE IF NOT EXISTS brain_ai_prompt_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    command_key TEXT NOT NULL, -- FK to registry
    version_tag TEXT NOT NULL, -- ej: 'v1.0.2'
    prompt_template TEXT NOT NULL,
    is_active BOOLEAN DEFAULT false,
    notes TEXT,
    created_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(command_key, version_tag)
);

-- 4. Audit Log for Governance
-- Registros de bloqueos y cambios de política
CREATE TABLE IF NOT EXISTS brain_ai_governance_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL,
    user_id UUID,
    action TEXT NOT NULL, -- 'POLICY_VIOLATION', 'POLICY_UPDATED', 'COMMAND_REGISTERED', 'PROMPT_UPDATED'
    command_key TEXT,
    policy_id UUID,
    details JSONB DEFAULT '{}',
    client_ip TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indices for Performance
CREATE INDEX IF NOT EXISTS idx_brain_ai_policies_company ON brain_ai_policies(company_id);
CREATE INDEX IF NOT EXISTS idx_brain_ai_prompt_versions_command ON brain_ai_prompt_versions(command_key);
CREATE INDEX IF NOT EXISTS idx_brain_ai_governance_audit_company ON brain_ai_governance_audit(company_id);

-- RLS Policies
ALTER TABLE brain_ai_command_registry ENABLE ROW LEVEL SECURITY;
ALTER TABLE brain_ai_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE brain_ai_prompt_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE brain_ai_governance_audit ENABLE ROW LEVEL SECURITY;

-- 1. Registry is public for READ to authenticated users
CREATE POLICY "Registry public read" 
ON brain_ai_command_registry FOR SELECT 
TO authenticated 
USING (true);

-- 2. Policies are tenant-isolated
CREATE POLICY "Policies tenant isolation" 
ON brain_ai_policies FOR ALL
TO authenticated 
USING (company_id = ((auth.jwt() -> 'user_metadata' ->> 'company_id')::uuid));

-- 3. Prompt versions read for authenticated
CREATE POLICY "Prompt versions read" 
ON brain_ai_prompt_versions FOR SELECT 
TO authenticated 
USING (true);

-- 4. Governance Audit tenant-isolated
CREATE POLICY "Governance audit tenant isolation" 
ON brain_ai_governance_audit FOR SELECT
TO authenticated 
USING (company_id = ((auth.jwt() -> 'user_metadata' ->> 'company_id')::uuid));

-- Initial Data Seed (minimal)
INSERT INTO brain_ai_command_registry (command_key, label, description, status, risk_level, default_model, required_security_level)
VALUES 
    ('/summary', 'Resumen Inteligente', 'Genera un resumen ejecutivo del hilo actual.', 'ACTIVE', 'LOW', 'gpt-4', 1),
    ('/risks', 'Detección de Riesgos', 'Identifica riesgos financieros o operativos en la conversación.', 'ACTIVE', 'MEDIUM', 'gpt-4', 2),
    ('/analyze-attachment', 'Análisis de Adjunto', 'Analiza el contenido de un archivo adjunto.', 'ACTIVE', 'MEDIUM', 'gpt-4', 2)
ON CONFLICT (command_key) DO NOTHING;
