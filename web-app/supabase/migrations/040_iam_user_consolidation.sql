-- =============================================================================
-- LYNTRA OS — FASE 1: CONSOLIDACIÓN DEL PERFIL BASE DE USUARIO
-- =============================================================================
-- Migración incremental — NO DESTRUCTIVA
-- Solo ADD COLUMN IF NOT EXISTS — sin DROP, sin DROP COLUMN, sin recreación
-- Compatible con: supabase/migrations/foundation/000_foundation.sql
-- Fecha: 2026-03-28 | BLOQUE A — Chat: USUARIOS
-- =============================================================================

BEGIN;

-- ── 1. COLUMNAS FALTANTES EN eth_users ──────────────────────────────────────
-- Se añaden solo si no existen. Ninguna columna existente se toca.

ALTER TABLE public.eth_users
    ADD COLUMN IF NOT EXISTS first_name         TEXT,
    ADD COLUMN IF NOT EXISTS last_name          TEXT,
    ADD COLUMN IF NOT EXISTS phone              TEXT,
    ADD COLUMN IF NOT EXISTS preferred_language TEXT NOT NULL DEFAULT 'es',
    ADD COLUMN IF NOT EXISTS timezone           TEXT NOT NULL DEFAULT 'Europe/Madrid',
    ADD COLUMN IF NOT EXISTS status             TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('invited', 'active', 'blocked', 'archived')),
    ADD COLUMN IF NOT EXISTS last_login_at      TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS created_by         UUID REFERENCES public.eth_users(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS updated_by         UUID REFERENCES public.eth_users(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS department         TEXT,
    ADD COLUMN IF NOT EXISTS accent_color       TEXT,
    ADD COLUMN IF NOT EXISTS is_super_admin     BOOLEAN NOT NULL DEFAULT false;

-- ── 2. SYNC is_super_admin DESDE security_level ──────────────────────────────
-- Usuarios con security_level = 9 ya eran SuperAdmin efectivos.
-- Ponemos la columna en sincronía con esa realidad.
UPDATE public.eth_users
SET is_super_admin = true
WHERE security_level >= 9
  AND is_super_admin = false;

-- ── 3. SYNC status DESDE is_active ───────────────────────────────────────────
-- Usuarios activos → 'active', inactivos → 'archived'
-- Solo actúa sobre usuarios que aún tienen el valor por defecto 'active'
-- para no sobreescribir estados que pudieran haberse seteado manualmente.
UPDATE public.eth_users
SET status = CASE
    WHEN is_active = true  THEN 'active'
    WHEN is_active = false THEN 'archived'
    ELSE 'active'
END
WHERE status = 'active'; -- default aplicado solo a los que están en default

-- ── 4. SYNC accent_color DESDE preferences JSONB ─────────────────────────────
-- La preferencia estaba enterrada en el JSONB. Ahora la promovemos a columna.
-- No se sobrescribe si ya existe un valor explícito.
UPDATE public.eth_users
SET accent_color = preferences->>'accent_color'
WHERE accent_color IS NULL
  AND preferences IS NOT NULL
  AND preferences->>'accent_color' IS NOT NULL;

-- También intentar desde metadata si preferences no lo tenía
UPDATE public.eth_users
SET accent_color = metadata->>'accent_color'
WHERE accent_color IS NULL
  AND metadata IS NOT NULL
  AND metadata->>'accent_color' IS NOT NULL;

-- ── 5. SYNC first_name / last_name DESDE full_name ───────────────────────────
-- Para usuarios existentes con full_name pero sin first_name / last_name.
-- Estrategia simple: primer token = first_name, el resto = last_name.
UPDATE public.eth_users
SET
    first_name = TRIM(SPLIT_PART(COALESCE(full_name, ''), ' ', 1)),
    last_name  = CASE
        WHEN POSITION(' ' IN COALESCE(full_name, '')) > 0
        THEN TRIM(SUBSTRING(full_name FROM POSITION(' ' IN full_name) + 1))
        ELSE NULL
    END
WHERE full_name IS NOT NULL
  AND first_name IS NULL;

-- ── 6. SYNC department DESDE metadata JSONB ─────────────────────────────────
-- El departamento solo existía en metadata.department.
-- Lo promovemos a columna directa sin eliminar el original.
UPDATE public.eth_users
SET department = metadata->>'department'
WHERE department IS NULL
  AND metadata IS NOT NULL
  AND metadata->>'department' IS NOT NULL;

-- ── 7. ÍNDICES NUEVOS ────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_eth_users_status
    ON public.eth_users(status);

CREATE INDEX IF NOT EXISTS idx_eth_users_is_super_admin
    ON public.eth_users(is_super_admin)
    WHERE is_super_admin = true;

CREATE INDEX IF NOT EXISTS idx_eth_users_department
    ON public.eth_users(department)
    WHERE department IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_eth_users_preferred_language
    ON public.eth_users(preferred_language);

-- ── 8. TRIGGER updated_at ────────────────────────────────────────────────────
-- El trigger tr_set_updated_at ya existe desde 000_foundation.sql
-- No es necesario recrearlo. Solo se confirma aquí por documentación.
-- TRIGGER: tr_set_updated_at → fn_set_updated_at() en eth_users ✅

-- ── 9. RLS — Las políticas existentes ya cubren los nuevos campos ─────────────
-- users_self_read:   supabase_user_id = auth.uid() OR security_level >= 9
-- users_self_update: supabase_user_id = auth.uid() OR security_level >= 9
-- Los nuevos campos heredan estas políticas automáticamente.
-- No se necesitan cambios en RLS para FASE 1.

COMMIT;

-- =============================================================================
-- VERIFICACIÓN POST-MIGRACIÓN (ejecutar manualmente en Supabase SQL editor)
-- =============================================================================
-- Confirmar columnas nuevas:
-- SELECT column_name, data_type, column_default, is_nullable
-- FROM information_schema.columns
-- WHERE table_name = 'eth_users' AND table_schema = 'public'
-- ORDER BY ordinal_position;
--
-- Confirmar sync de is_super_admin:
-- SELECT id, email, security_level, is_super_admin FROM public.eth_users ORDER BY security_level DESC;
--
-- Confirmar sync de status:
-- SELECT status, COUNT(*) FROM public.eth_users GROUP BY status;
--
-- Confirmar índices nuevos:
-- SELECT indexname FROM pg_indexes WHERE tablename = 'eth_users';
