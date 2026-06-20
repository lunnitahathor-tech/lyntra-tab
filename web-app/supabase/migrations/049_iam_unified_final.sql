-- =============================================================================
-- LYNTRA OS — BUNDLE MIGRATION: ORGANIZACIÓN + GOBERNANZA (REENCUADRE TOTAL)
-- =============================================================================
-- Soluciona el conflicto de PK en eth_permissions y consolida Bloque B + C.
-- =============================================================================

BEGIN;

-- ── 1. LIMPIEZA DE CONFLICTOS — GOBERNANZA (BLOQUE C) ────────────────────────
-- El reporte indica: eth_permissions_pkey [p]: PRIMARY KEY (action_key)
-- Esto es un error de diseño (no permite multi-módulo). Lo corregimos.

-- 1.1 Desvincular temporalmente FKs si existen
DO $$ BEGIN
    ALTER TABLE public.eth_role_permissions DROP CONSTRAINT IF EXISTS eth_role_permissions_permission_id_fkey;
    ALTER TABLE public.eth_user_permission_overrides DROP CONSTRAINT IF EXISTS eth_user_permission_overrides_permission_id_fkey;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

-- 1.2 Cambiar PK de eth_permissions a (module, action_key) o añadir id
DO $$ BEGIN
    -- Borrar PK antigua
    ALTER TABLE public.eth_permissions DROP CONSTRAINT IF EXISTS eth_permissions_pkey;
    
    -- Añadir columna id si no existe
    ALTER TABLE public.eth_permissions ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
    
    -- Nueva PK robusta en ID
    ALTER TABLE public.eth_permissions ADD PRIMARY KEY (id);
    
    -- UNIQUE estructural para evitar duplicados module.action
    CREATE UNIQUE INDEX IF NOT EXISTS uq_eth_permissions_module_action ON public.eth_permissions(module, action_key);
EXCEPTION WHEN OTHERS THEN NULL; END $$;

-- ── 2. TABLAS BASE (BLOQUE C) ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.eth_roles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code            TEXT NOT NULL UNIQUE,
    name            TEXT NOT NULL,
    scope           TEXT NOT NULL CHECK (scope IN ('platform', 'company', 'module')),
    is_system       BOOLEAN NOT NULL DEFAULT true,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.eth_role_permissions (
    role_id         UUID NOT NULL REFERENCES public.eth_roles(id) ON DELETE CASCADE,
    permission_id   UUID NOT NULL REFERENCES public.eth_permissions(id) ON DELETE CASCADE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (role_id, permission_id)
);

-- ── 3. SEED DE GESTIÓN ───────────────────────────────────────────────────────
INSERT INTO public.eth_roles (code, name, scope)
VALUES ('platform_admin', 'Admin Plataforma', 'platform'), ('company_admin', 'Admin Empresa', 'company')
ON CONFLICT (code) DO NOTHING;

-- Insertar permisos base con detección de conflictos
INSERT INTO public.eth_permissions (module, action_key, description, min_sec_level)
VALUES 
    ('users', 'view', 'Ver usuarios', 1),
    ('treasury', 'view', 'Ver tesorería', 1),
    ('dashboard', 'view', 'Ver dashboard', 1),
    ('users', 'create', 'Refuerzo creación', 7)
ON CONFLICT (module, action_key) DO NOTHING;

-- ── 4. ORGANIZACIÓN (BLOQUE B) ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.eth_departments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    code            TEXT NOT NULL,
    name            TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(company_id, code)
);

ALTER TABLE public.eth_user_companies
    ADD COLUMN IF NOT EXISTS role_id            UUID,
    ADD COLUMN IF NOT EXISTS department_id      UUID REFERENCES public.eth_departments(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS is_default         BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS status             TEXT NOT NULL DEFAULT 'active';

COMMIT;
