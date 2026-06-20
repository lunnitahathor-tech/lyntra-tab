-- =============================================================================
-- LYNTRA OS — RLS HELPER CONSOLIDATION (TREASURY HARDENING)
-- =============================================================================

BEGIN;

-- 1. Unificar current_user_id con fallback de sesión
CREATE OR REPLACE FUNCTION public.eth_current_user_id()
RETURNS UUID AS $$
DECLARE
    v_uid UUID;
BEGIN
    -- 1. Intentar auth.uid() de Supabase (JWT)
    v_uid := auth.uid();
    IF v_uid IS NOT NULL THEN
        -- Mapear a id interno de eth_users
        RETURN (SELECT id FROM public.eth_users WHERE supabase_user_id = v_uid LIMIT 1);
    END IF;

    -- 2. Intentar fallback de setting de sesión (app.user_id)
    BEGIN
        v_uid := NULLIF(current_setting('app.user_id', true), '')::UUID;
    EXCEPTION WHEN OTHERS THEN
        v_uid := NULL;
    END;

    RETURN v_uid;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- 2. Refinar eth_user_has_company_access (incluye bypass de superadmin lvl 9)
CREATE OR REPLACE FUNCTION public.eth_user_has_company_access(target_company_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    v_user_id UUID;
    v_level   INTEGER;
BEGIN
    v_user_id := public.eth_current_user_id();
    IF v_user_id IS NULL THEN RETURN false; END IF;

    SELECT security_level INTO v_level FROM public.eth_users WHERE id = v_user_id;

    -- Super-admin bypass (lvl 9)
    IF COALESCE(v_level, 0) >= 9 THEN RETURN true; END IF;

    -- Membresía directa
    IF EXISTS (
        SELECT 1 FROM public.eth_user_companies 
        WHERE user_id = v_user_id AND company_id = target_company_id AND is_active = true
    ) THEN RETURN true; END IF;

    -- Membresía por Grupo (visibilidad corporativa)
    IF EXISTS (
        SELECT 1 FROM public.eth_user_groups ug
        JOIN public.eth_companies c ON c.group_id = ug.group_id
        WHERE ug.user_id = v_user_id AND c.id = target_company_id AND ug.is_active = true
    ) THEN RETURN true; END IF;

    RETURN false;
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- 3. Nuevo helper: eth_user_has_company_write_access
CREATE OR REPLACE FUNCTION public.eth_user_has_company_write_access(target_company_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    v_user_id UUID;
    v_level   INTEGER;
BEGIN
    v_user_id := public.eth_current_user_id();
    IF v_user_id IS NULL THEN RETURN false; END IF;

    SELECT security_level INTO v_level FROM public.eth_users WHERE id = v_user_id;

    -- Super-admin bypass (lvl 9)
    IF COALESCE(v_level, 0) >= 9 THEN RETURN true; END IF;

    -- Validar membresía con rol no restringido
    RETURN EXISTS (
        SELECT 1 FROM public.eth_user_companies 
        WHERE user_id = v_user_id 
          AND company_id = target_company_id 
          AND is_active = true
          AND role_in_company NOT IN ('viewer', 'read_only', 'guest', 'auditor')
    );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

-- 4. Nuevo helper: eth_user_has_group_access (para logs intercompany)
CREATE OR REPLACE FUNCTION public.eth_user_has_group_access(target_group_id UUID)
RETURNS BOOLEAN AS $$
DECLARE
    v_user_id UUID;
    v_level   INTEGER;
BEGIN
    v_user_id := public.eth_current_user_id();
    IF v_user_id IS NULL THEN RETURN false; END IF;

    SELECT security_level INTO v_level FROM public.eth_users WHERE id = v_user_id;

    -- Super-admin bypass
    IF COALESCE(v_level, 0) >= 9 THEN RETURN true; END IF;

    RETURN EXISTS (
        SELECT 1 FROM public.eth_user_groups 
        WHERE user_id = v_user_id AND group_id = target_group_id AND is_active = true
    );
END;
$$ LANGUAGE plpgsql STABLE SECURITY DEFINER;

COMMIT;
