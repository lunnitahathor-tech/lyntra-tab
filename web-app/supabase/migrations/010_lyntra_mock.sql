-- ==========================================
-- LYNTRA OS - MOCK CORE ERP SCHEMA
-- ==========================================
-- Este script es temporal y sirve ÚNICAMENTE para que las migraciones de Brain IA 
-- puedan ejecutarse en un entorno local vacío sin fallar por Foreign Keys faltantes.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Mock eth_companies
CREATE TABLE IF NOT EXISTS public.eth_companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Mock eth_users (Asumiendo que extiende de auth.users o es independiente)
CREATE TABLE IF NOT EXISTS public.eth_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Mock eth_team_members (Para probar RLS)
CREATE TABLE IF NOT EXISTS public.eth_team_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    app_user_id UUID NOT NULL REFERENCES public.eth_users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'MEMBER',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(company_id, app_user_id)
);

-- Notas para Brain IA RLS: Las políticas base asumen auth.uid(). 
-- En un entorno mock, auth.uid() retornaría UUIDs que deben coincidir con app_user_id.
