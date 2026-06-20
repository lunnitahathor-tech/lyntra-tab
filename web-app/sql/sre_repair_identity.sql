
-- ==========================================
-- LYNTRA OS - SRE IDENTITY REPAIR BLOCK
-- ==========================================

-- 1. Asegurar esquema eth_users
CREATE TABLE IF NOT EXISTS public.eth_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    supabase_user_id UUID UNIQUE,
    security_level INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Sincronizar Usuario lunnitahathor@gmail.com
-- Sustituye el UUID si es diferente, aunque el script ya lo detectó.
INSERT INTO public.eth_users (email, supabase_user_id, security_level, is_active)
VALUES ('lunnitahathor@gmail.com', 'f5ddca69-8798-4537-b825-8c9d41b63648', 9, true)
ON CONFLICT (email) DO UPDATE 
SET security_level = 9, 
    supabase_user_id = EXCLUDED.supabase_user_id,
    is_active = true;

-- 3. Bypass Temporal de RLS para Debug SRE (Opcional pero recomendado)
ALTER TABLE public.eth_users ENABLE ROW LEVEL SECURITY;

-- Asegurar que el usuario pueda verse a sí mismo
CREATE POLICY IF NOT EXISTS "Self visibility" ON public.eth_users
FOR SELECT USING (auth.uid() = supabase_user_id);

-- Asegurar que Super Admin (level 9) pueda ver todo
CREATE POLICY IF NOT EXISTS "Super Admin select" ON public.eth_users
FOR SELECT USING (
    (SELECT security_level FROM public.eth_users WHERE supabase_user_id = auth.uid()) = 9
);

-- 4. Verificar Sincronización
SELECT * FROM public.eth_users WHERE email = 'lunnitahathor@gmail.com';
