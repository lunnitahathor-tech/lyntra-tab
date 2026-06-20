
-- 🛡️ LYNTRA OS v16.0 - PROTOCOLO DE RECONSTRUCCIÓN DE IDENTIDAD
-- EJECUTAR EN EL SQL EDITOR DE SUPABASE

DO $$
DECLARE
    v_admin_email TEXT := 'lunnitahathor@gmail.com';
    v_auth_id UUID;
BEGIN
    -- 1. Obtener UUID de Auth (Sincronización Maestra)
    SELECT id INTO v_auth_id FROM auth.users WHERE email = v_admin_email;

    IF v_auth_id IS NULL THEN
        RAISE NOTICE '❌ ERROR: Usuario % no encontrado en auth.users.', v_admin_email;
    ELSE
        -- 2. Asegurar existencia en public.eth_users con Nivel 9
        INSERT INTO public.eth_users (email, supabase_user_id, security_level, is_active)
        VALUES (v_admin_email, v_auth_id, 9, true)
        ON CONFLICT (email) DO UPDATE 
        SET security_level = 9, 
            supabase_user_id = v_auth_id,
            is_active = true;

        RAISE NOTICE '✅ ÉXITO: Usuario % sincronizado con UUID % y Nivel 9.', v_admin_email, v_auth_id;
    END IF;
END $$;

-- 3. Bypass de RLS para el Super Admin si no existe
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'eth_users' AND policyname = 'Super Admin select'
    ) THEN
        CREATE POLICY "Super Admin select" ON public.eth_users
        FOR SELECT USING (
            (SELECT security_level FROM public.eth_users WHERE supabase_user_id = auth.uid()) = 9
        );
    END IF;
END $$;

-- 4. Verificación Final
SELECT * FROM public.eth_users WHERE email = 'lunnitahathor@gmail.com';
