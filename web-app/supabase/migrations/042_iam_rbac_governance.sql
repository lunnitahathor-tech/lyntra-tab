-- =============================================================================
-- LYNTRA OS — BLOQUE C: GOBERNANZA Y RBAC (RESILIENCIA TOTAL V5 — CITEXT FIX)
-- =============================================================================

BEGIN;

CREATE EXTENSION IF NOT EXISTS citext;

-- 1. LIMPIEZA DE DUPLICADOS EN eth_permissions
DELETE FROM public.eth_permissions
WHERE id IN (
    SELECT id FROM (
        SELECT id, ROW_NUMBER() OVER (PARTITION BY action_key ORDER BY created_at DESC) as row_num
        FROM public.eth_permissions
    ) t WHERE t.row_num > 1
);

-- Aseguramos restricción única en action_key (citext)
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'eth_permissions_action_key_uq') THEN
        ALTER TABLE public.eth_permissions ADD CONSTRAINT eth_permissions_action_key_uq UNIQUE (action_key);
    END IF;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

-- 2. CATÁLOGO DE ROLES (FASE 3)
CREATE TABLE IF NOT EXISTS public.eth_roles (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code            TEXT NOT NULL UNIQUE,
    name            TEXT NOT NULL,
    scope           TEXT NOT NULL CHECK (scope IN ('platform', 'company', 'module')),
    is_system       BOOLEAN NOT NULL DEFAULT true,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.eth_roles (code, name, scope)
VALUES 
    ('platform_super_admin', 'Super Administrador Plataforma', 'platform'),
    ('platform_admin', 'Administrador Plataforma', 'platform'),
    ('company_admin', 'Administrador de Empresa', 'company'),
    ('finance_director', 'Director Financiero', 'company'),
    ('treasury_manager', 'Responsable de Tesorería', 'company'),
    ('accountant', 'Contable', 'company'),
    ('controller', 'Controller', 'company'),
    ('auditor', 'Auditor', 'company'),
    ('approver', 'Aprobador', 'company'),
    ('operator', 'Operador', 'company'),
    ('viewer', 'Visualizador', 'company'),
    ('dashboard_viewer', 'Visualizador de Dashboard', 'module'),
    ('read_only_user', 'Usuario Solo Lectura', 'module')
ON CONFLICT (code) DO NOTHING;

-- 3. CONSOLIDACIÓN DE PERMISOS (FASE 4)
INSERT INTO public.eth_permissions (module, action_key, code, name, action)
VALUES 
    ('dashboard', 'dashboard.view', 'dashboard.view', 'Ver Dashboard', 'view'),
    ('users', 'users.view', 'users.view', 'Ver Usuarios', 'view'),
    ('users', 'users.create', 'users.create', 'Crear Usuarios', 'create'),
    ('treasury', 'treasury.view', 'treasury.view', 'Ver Tesorería', 'view'),
    ('treasury', 'treasury.approve', 'treasury.approve', 'Aprobar Tesorería', 'approve'),
    ('chat', 'chat.view', 'chat.view', 'Ver Chat', 'view'),
    ('chat', 'chat.send_message', 'chat.send_message', 'Enviar Mensajes', 'send_message')
ON CONFLICT (action_key) DO UPDATE SET 
    code = EXCLUDED.code,
    name = EXCLUDED.name,
    module = EXCLUDED.module,
    action = EXCLUDED.action;

-- 4. MATRIZ ROL -> PERMISO (FASE 5)
DROP TABLE IF EXISTS public.eth_role_permissions;
CREATE TABLE public.eth_role_permissions (
    role_id               UUID NOT NULL REFERENCES public.eth_roles(id) ON DELETE CASCADE,
    permission_action_key CITEXT NOT NULL REFERENCES public.eth_permissions(action_key) ON DELETE CASCADE,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (role_id, permission_action_key)
);

-- Seed de Matriz
INSERT INTO public.eth_role_permissions (role_id, permission_action_key)
SELECT r.id, p.action_key
FROM public.eth_roles r, public.eth_permissions p
WHERE r.code = 'company_admin' 
  AND p.module IN ('users', 'treasury', 'dashboard', 'chat')
ON CONFLICT DO NOTHING;

-- 5. MAPEO role_in_co -> role_id
UPDATE public.eth_user_companies uc
SET role_id = r.id
FROM public.eth_roles r
WHERE uc.role_id IS NULL
  AND LOWER(TRIM(uc.role_in_co)) IN ('admin', 'administrador') AND r.code = 'company_admin';

COMMIT;
