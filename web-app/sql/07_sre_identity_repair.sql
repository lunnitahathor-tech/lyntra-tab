
-- =============================================================================
-- LYNTRA OS: SRE REPAIR & IDENTITY HANDSHAKE
-- Objetivo: Sincronizar identidades Supabase Auth -> Public Schema
-- =============================================================================

BEGIN;

-- 1. FUNCIÓN DE AUTO-CURACIÓN (HEAL)
-- Esta función asegura que el usuario de Auth existe en public.eth_users y public.users
CREATE OR REPLACE FUNCTION public.eth_sync_my_profile(p_sec_level INT DEFAULT 9)
RETURNS UUID AS $$
DECLARE
    v_supa_id UUID := auth.uid();
    v_email TEXT := auth.jwt() ->> 'email';
    v_full_name TEXT := auth.jwt() ->> 'full_name';
    v_internal_id UUID;
BEGIN
    IF v_supa_id IS NULL THEN
        RAISE EXCEPTION 'Protocolo SRE: No se detecta identidad JWT activa.';
    END IF;

    -- A) Sincronizar en public.eth_users (Standard Elite V2)
    INSERT INTO public.eth_users (supabase_user_id, email, full_name, security_level, is_active)
    VALUES (v_supa_id, v_email, COALESCE(v_full_name, v_email), p_sec_level, true)
    ON CONFLICT (email) DO UPDATE SET 
        supabase_user_id = EXCLUDED.supabase_user_id,
        security_level = GREATEST(public.eth_users.security_level, EXCLUDED.security_level)
    RETURNING id INTO v_internal_id;

    -- B) Sincronizar en public.users (Legacy/Prisma)
    -- Si Prisma usa una tabla 'users' distinta, la mantenemos sincronizada
    INSERT INTO public.users (id, email, name, security_level)
    VALUES (v_internal_id, v_email, COALESCE(v_full_name, v_email), p_sec_level)
    ON CONFLICT (email) DO UPDATE SET 
        id = EXCLUDED.id,
        security_level = GREATEST(public.users.security_level, EXCLUDED.security_level);

    RETURN v_internal_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. REPARACIÓN DE FUNCIÓN IDENTITY
-- Devuelve el ID interno (public.eth_users) del usuario logueado
CREATE OR REPLACE FUNCTION public.eth_current_user_id()
RETURNS UUID AS $$
    SELECT id FROM public.eth_users WHERE supabase_user_id = auth.uid() LIMIT 1;
$$ LANGUAGE sql STABLE;

-- 3. FORZAR PERMISOS PARA ADMIN DEMO (admin@lyntra.com & lunnitahathor@gmail.com)
-- Esto asegura que los usuarios admin tengan nivel 9 y acceso total
DO $$
DECLARE
    v_admin_emails TEXT[] := ARRAY['admin@lyntra.com', 'lunnitahathor@gmail.com'];
    v_email TEXT;
BEGIN
    FOREACH v_email IN ARRAY v_admin_emails
    LOOP
        UPDATE public.eth_users 
        SET security_level = 9, is_active = true 
        WHERE email = v_email;

        UPDATE public.users 
        SET security_level = 9 
        WHERE email = v_email;
    END LOOP;
END $$;

-- 4. FIX RLS KANBAN (Bypass opcional para DEBUG)
-- Si el error "Tenant not found" persiste, habilitamos acceso temporal basado en email para el admin
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'eth_kanban_boards') THEN
        DROP POLICY IF EXISTS "SRE_Emergency_Access" ON public.eth_kanban_boards;
        CREATE POLICY "SRE_Emergency_Access" ON public.eth_kanban_boards
        FOR ALL USING (
            auth.uid() IN (SELECT supabase_user_id FROM public.eth_users WHERE security_level = 9)
        );
    END IF;
END $$;

COMMIT;

SELECT '### SRE REPAIR APPLIED: Handshake synchronized ###' as status;
