-- ==========================================
-- BRAIN IA - 00_FOUNDATION
-- ==========================================
-- Objetivo: Crear extensiones necesarias y todos los tipos ENUM
-- que darán robustez al modelo de datos del módulo Brain IA.

-- 1. EXTENSIONES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUMS
-- Nota: Usamos bloques DO para crear ENUMs de forma idempotente (segura si ya existen)

DO $$ BEGIN
    CREATE TYPE public.brain_thread_type AS ENUM (
        'DIRECT',
        'GROUP',
        'CHANNEL',
        'ENTITY_ROOM',
        'AI_SESSION',
        'HYBRID'
    );
EXCEPTION 
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_member_role AS ENUM (
        'OWNER',
        'ADMIN',
        'MODERATOR',
        'MEMBER',
        'READONLY'
    );
EXCEPTION 
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_message_type AS ENUM (
        'TEXT',
        'FILE',
        'SYSTEM',
        'AI',
        'ALERT',
        'SNAPSHOT',
        'ACTION',
        'ENTITY_REF'
    );
EXCEPTION 
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_delivery_channel AS ENUM (
        'WHATSAPP',
        'TELEGRAM',
        'EMAIL',
        'WEBHOOK'
    );
EXCEPTION 
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_delivery_status AS ENUM (
        'PENDING',
        'SENT',
        'DELIVERED',
        'READ',
        'FAILED'
    );
EXCEPTION 
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_ai_run_status AS ENUM (
        'PENDING',
        'PROCESSING',
        'COMPLETED',
        'FAILED'
    );
EXCEPTION 
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_notification_type AS ENUM (
        'MENTION',
        'NEW_MESSAGE',
        'THREAD_INVITE',
        'THREAD_ARCHIVED',
        'AI_ANALYSIS_READY',
        'SNAPSHOT_DELIVERED',
        'ACTION_REQUIRED'
    );
EXCEPTION 
    WHEN duplicate_object THEN null;
END $$;

-- 3. COMENTARIOS DE ESQUEMA (Documentación en BD)
COMMENT ON TYPE public.brain_thread_type IS 'Tipos de conversaciones soportadas por el módulo Brain IA.';
COMMENT ON TYPE public.brain_member_role IS 'Niveles de permisos dentro de un hilo específico de Brain IA.';
COMMENT ON TYPE public.brain_message_type IS 'Clasificación del contenido del mensaje para renderizado en UI.';
