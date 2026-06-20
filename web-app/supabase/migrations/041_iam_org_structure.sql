BEGIN;

-- ── 0. HELPER: eth_current_security_level (ALIAS FALTANTE) ──────────────────
-- Versión dinámica ajustada que comprueba el nombre exacto de la columna relacional 
-- (auth_user_id o supabase_user_id) para garantizar ejecución en cualquier DB actual.
CREATE OR REPLACE FUNCTION public.eth_current_security_level()
RETURNS integer
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_level integer := 0;
    has_auth_user_id boolean := false;
    has_supabase_user_id boolean := false;
BEGIN
    SELECT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'eth_users'
          AND column_name = 'auth_user_id'
    ) INTO has_auth_user_id;

    SELECT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'eth_users'
          AND column_name = 'supabase_user_id'
    ) INTO has_supabase_user_id;

    IF has_auth_user_id THEN
        EXECUTE $sql$
            SELECT COALESCE(
                (SELECT security_level
                 FROM public.eth_users
                 WHERE auth_user_id = auth.uid()
                 LIMIT 1),
                0
            )
        $sql$
        INTO v_level;

    ELSIF has_supabase_user_id THEN
        EXECUTE $sql$
            SELECT COALESCE(
                (SELECT security_level
                 FROM public.eth_users
                 WHERE supabase_user_id = auth.uid()
                 LIMIT 1),
                0
            )
        $sql$
        INTO v_level;
    ELSE
        v_level := 0;
    END IF;

    RETURN COALESCE(v_level, 0);
END;
$$;

-- ── 1. CREAR eth_departments ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.eth_departments (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id      UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    parent_id       UUID REFERENCES public.eth_departments(id) ON DELETE SET NULL,
    code            TEXT NOT NULL,
    name            TEXT NOT NULL,
    description     TEXT,
    is_active       BOOLEAN NOT NULL DEFAULT true,
    metadata        JSONB DEFAULT '{}',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(company_id, code)
);

-- Aseguramos la existencia de la restricción manual por si la tabla ya existía sin ella
DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'eth_departments_company_id_code_key'
    ) THEN
        ALTER TABLE public.eth_departments ADD CONSTRAINT eth_departments_company_id_code_key UNIQUE (company_id, code);
    END IF;
EXCEPTION WHEN OTHERS THEN NULL; END $$;

-- Trigger updated_at
DROP TRIGGER IF EXISTS tr_set_updated_at ON public.eth_departments;
CREATE TRIGGER tr_set_updated_at
    BEFORE UPDATE ON public.eth_departments
    FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();

-- Índices
CREATE INDEX IF NOT EXISTS idx_eth_dept_company   ON public.eth_departments(company_id);
CREATE INDEX IF NOT EXISTS idx_eth_dept_parent    ON public.eth_departments(parent_id);
CREATE INDEX IF NOT EXISTS idx_eth_dept_active    ON public.eth_departments(is_active) WHERE is_active = true;
CREATE INDEX IF NOT EXISTS idx_eth_dept_code      ON public.eth_departments(company_id, code);

-- ── 2. AMPLIAR eth_user_companies (NO RECREAR) ───────────────────────────────
ALTER TABLE public.eth_user_companies
    ADD COLUMN IF NOT EXISTS role_id            UUID,   -- FK futura a eth_roles (BLOQUE C)
    ADD COLUMN IF NOT EXISTS job_title          TEXT,
    ADD COLUMN IF NOT EXISTS department_id      UUID REFERENCES public.eth_departments(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS manager_user_id    UUID REFERENCES public.eth_users(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS is_default         BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS status             TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'invited', 'suspended', 'left')),
    ADD COLUMN IF NOT EXISTS joined_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ADD COLUMN IF NOT EXISTS left_at            TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Trigger updated_at para eth_user_companies
DROP TRIGGER IF EXISTS tr_set_updated_at ON public.eth_user_companies;
CREATE TRIGGER tr_set_updated_at
    BEFORE UPDATE ON public.eth_user_companies
    FOR EACH ROW EXECUTE FUNCTION public.fn_set_updated_at();

-- Índice para búsquedas por department_id
CREATE INDEX IF NOT EXISTS idx_eth_uc_dept   ON public.eth_user_companies(department_id);
CREATE INDEX IF NOT EXISTS idx_eth_uc_status ON public.eth_user_companies(status);
CREATE INDEX IF NOT EXISTS idx_eth_uc_default ON public.eth_user_companies(user_id, is_default) WHERE is_default = true;

-- ── 3. SYNC: Marcar memberships activas como status='active' ─────────────────
UPDATE public.eth_user_companies
SET status = CASE
    WHEN is_active = true  THEN 'active'
    WHEN is_active = false THEN 'left'
    ELSE 'active'
END
WHERE status = 'active';

-- ── 4. SYNC: Marcar primera membership como is_default ───────────────────────
WITH ranked AS (
    SELECT user_id, company_id,
           ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY joined_at ASC, created_at ASC) AS rn
    FROM public.eth_user_companies
    WHERE is_active = true
)
UPDATE public.eth_user_companies uc
SET is_default = true
FROM ranked r
WHERE uc.user_id = r.user_id AND uc.company_id = r.company_id
  AND r.rn = 1
  AND uc.is_default = false;

-- ── 5. CREAR eth_user_dept_memberships (MULTI-DEPARTAMENTO) ──────────────────
CREATE TABLE IF NOT EXISTS public.eth_user_dept_memberships (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES public.eth_users(id) ON DELETE CASCADE,
    company_id      UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    department_id   UUID NOT NULL REFERENCES public.eth_departments(id) ON DELETE CASCADE,
    is_primary      BOOLEAN NOT NULL DEFAULT false,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, company_id, department_id)
);

CREATE INDEX IF NOT EXISTS idx_eth_udm_user     ON public.eth_user_dept_memberships(user_id);
CREATE INDEX IF NOT EXISTS idx_eth_udm_dept     ON public.eth_user_dept_memberships(department_id);
CREATE INDEX IF NOT EXISTS idx_eth_udm_company  ON public.eth_user_dept_memberships(company_id);
CREATE INDEX IF NOT EXISTS idx_eth_udm_primary  ON public.eth_user_dept_memberships(user_id, is_primary) WHERE is_primary = true;

-- ── 6. RLS — eth_departments ─────────────────────────────────────────────────
ALTER TABLE public.eth_departments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "dept_company_access" ON public.eth_departments;
CREATE POLICY "dept_company_access" ON public.eth_departments
FOR SELECT USING (
    public.eth_user_has_company_access(company_id)
);

DROP POLICY IF EXISTS "dept_admin_write" ON public.eth_departments;
CREATE POLICY "dept_admin_write" ON public.eth_departments
FOR ALL USING (
    public.eth_current_security_level() >= 7
    AND public.eth_user_has_company_access(company_id)
);

-- ── 7. RLS — eth_user_dept_memberships ───────────────────────────────────────
ALTER TABLE public.eth_user_dept_memberships ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "udm_self_read" ON public.eth_user_dept_memberships;
CREATE POLICY "udm_self_read" ON public.eth_user_dept_memberships
FOR SELECT USING (
    user_id = auth.uid()
    OR public.eth_user_has_company_access(company_id)
);

DROP POLICY IF EXISTS "udm_admin_write" ON public.eth_user_dept_memberships;
CREATE POLICY "udm_admin_write" ON public.eth_user_dept_memberships
FOR ALL USING (
    public.eth_current_security_level() >= 7
    AND public.eth_user_has_company_access(company_id)
);

-- ── 8. SEED BASE DE DEPARTAMENTOS ────────────────────────────────────────────
DO $$
DECLARE
    v_company RECORD;
    dept_catalog TEXT[][] := ARRAY[
        ['DIR',  'Dirección'],
        ['ADM',  'Administración'],
        ['TES',  'Tesorería'],
        ['CONT', 'Contabilidad'],
        ['FISC', 'Fiscalidad'],
        ['AUD',  'Auditoría'],
        ['OPS',  'Operaciones'],
        ['COMP', 'Compras'],
        ['RRHH', 'Recursos Humanos'],
        ['DFIN', 'Dirección Financiera']
    ];
    dept TEXT[];
BEGIN
    FOR v_company IN
        SELECT id FROM public.eth_companies
        -- Retiramos el WHERE status para mayor compatibilidad
    LOOP
        FOREACH dept SLICE 1 IN ARRAY dept_catalog LOOP
            INSERT INTO public.eth_departments (company_id, code, name, is_active)
            VALUES (v_company.id, dept[1], dept[2], true)
            ON CONFLICT (company_id, code) DO NOTHING;
        END LOOP;
    END LOOP;
END $$;

-- ── 9. SYNC: department TEXT → eth_user_dept_memberships ─────────────────────
DO $$
DECLARE
    v_user RECORD;
    v_company_id UUID;
    v_dept_id UUID;
BEGIN
    FOR v_user IN
        SELECT u.id, u.department
        FROM public.eth_users u
        WHERE u.department IS NOT NULL
          AND u.department != ''
    LOOP
        -- Obtener una empresa activa del usuario (sin ID, usando user_id/company_id)
        SELECT company_id INTO v_company_id
        FROM public.eth_user_companies
        WHERE user_id = v_user.id
          AND is_active = true
        LIMIT 1;

        IF v_company_id IS NULL THEN CONTINUE; END IF;

        -- Buscar departamento matching
        SELECT id INTO v_dept_id
        FROM public.eth_departments
        WHERE company_id = v_company_id
          AND (
            LOWER(name) = LOWER(v_user.department)
            OR LOWER(code) = LOWER(v_user.department)
          )
          AND is_active = true
        LIMIT 1;

        IF v_dept_id IS NULL THEN CONTINUE; END IF;

        -- Insertar en la nueva tabla puente
        INSERT INTO public.eth_user_dept_memberships (user_id, company_id, department_id, is_primary)
        VALUES (v_user.id, v_company_id, v_dept_id, true)
        ON CONFLICT (user_id, company_id, department_id) DO NOTHING;

        -- Intentar actualizar department_id en memberships (si la columna existe)
        BEGIN
            UPDATE public.eth_user_companies
            SET department_id = v_dept_id
            WHERE user_id = v_user.id
              AND company_id = v_company_id;
        EXCEPTION WHEN OTHERS THEN
            NULL; -- ignorar si falla
        END;

    END LOOP;
END $$;

COMMIT;