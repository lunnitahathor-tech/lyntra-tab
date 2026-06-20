-- =============================================================================
-- BRAIN IA RESTORATION — CONSOLIDATED SCHEMA V2
-- =============================================================================
-- Objetivo: Restaurar tablas, enums, índices, triggers y RLS de Brain IA.
-- Basado en los esquemas de arquitectura Enterprise de Lyntra OS.
-- =============================================================================

BEGIN;

-- 1. EXTENSIONES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUMS
DO $$ BEGIN
    CREATE TYPE public.brain_thread_type AS ENUM (
        'DIRECT', 'GROUP', 'CHANNEL', 'ENTITY_ROOM', 'AI_SESSION', 'HYBRID'
    );
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_member_role AS ENUM (
        'OWNER', 'ADMIN', 'MODERATOR', 'MEMBER', 'READONLY'
    );
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE public.brain_message_type AS ENUM (
        'TEXT', 'FILE', 'SYSTEM', 'AI', 'ALERT', 'SNAPSHOT', 'ACTION', 'ENTITY_REF'
    );
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- 3. TABLAS PRINCIPALES

-- 3.1. Hilos / Threads
CREATE TABLE IF NOT EXISTS public.brain_threads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL,
    group_id UUID NULL,
    thread_type public.brain_thread_type NOT NULL,
    title TEXT NULL,
    slug TEXT NULL,
    description TEXT NULL,
    linked_entity_type TEXT NULL,
    linked_entity_id UUID NULL,
    created_by UUID NOT NULL,
    is_private BOOLEAN NOT NULL DEFAULT true,
    is_archived BOOLEAN NOT NULL DEFAULT false,
    is_locked BOOLEAN NOT NULL DEFAULT false,
    last_message_at TIMESTAMPTZ NULL,
    archived_at TIMESTAMPTZ NULL,
    locked_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT brain_threads_company_fk FOREIGN KEY (company_id) REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    CONSTRAINT brain_threads_created_by_fk FOREIGN KEY (created_by) REFERENCES public.eth_users(id) ON DELETE RESTRICT
);

-- 3.2. Miembros / Thread Members
CREATE TABLE IF NOT EXISTS public.brain_thread_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    thread_id UUID NOT NULL,
    user_id UUID NOT NULL,
    member_role public.brain_member_role NOT NULL DEFAULT 'MEMBER',
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    invited_by UUID NULL,
    muted_until TIMESTAMPTZ NULL,
    is_pinned BOOLEAN NOT NULL DEFAULT false,
    is_archived BOOLEAN NOT NULL DEFAULT false,
    archived_at TIMESTAMPTZ NULL,
    last_read_message_id UUID NULL,
    last_read_at TIMESTAMPTZ NULL,
    can_post BOOLEAN NOT NULL DEFAULT true,
    can_upload BOOLEAN NOT NULL DEFAULT true,
    can_invite BOOLEAN NOT NULL DEFAULT false,
    is_active BOOLEAN NOT NULL DEFAULT true,
    removed_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT brain_thread_members_thread_fk FOREIGN KEY (thread_id) REFERENCES public.brain_threads(id) ON DELETE CASCADE,
    CONSTRAINT brain_thread_members_user_fk FOREIGN KEY (user_id) REFERENCES public.eth_users(id) ON DELETE CASCADE,
    CONSTRAINT brain_thread_members_thread_user_uk UNIQUE (thread_id, user_id)
);

-- 3.3. Mensajes / Messages
CREATE TABLE IF NOT EXISTS public.brain_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    thread_id UUID NOT NULL,
    sender_user_id UUID NULL,
    message_type public.brain_message_type NOT NULL,
    body TEXT NULL,
    body_plain TEXT NULL,
    parent_message_id UUID NULL,
    reply_count INTEGER NOT NULL DEFAULT 0,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_edited BOOLEAN NOT NULL DEFAULT false,
    edited_at TIMESTAMPTZ NULL,
    deleted_at TIMESTAMPTZ NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT brain_messages_thread_fk FOREIGN KEY (thread_id) REFERENCES public.brain_threads(id) ON DELETE CASCADE,
    CONSTRAINT brain_messages_sender_fk FOREIGN KEY (sender_user_id) REFERENCES public.eth_users(id) ON DELETE SET NULL,
    CONSTRAINT brain_messages_parent_fk FOREIGN KEY (parent_message_id) REFERENCES public.brain_messages(id) ON DELETE SET NULL
);

-- 3.4. Entidades Vinculadas / Linked Entities
CREATE TABLE IF NOT EXISTS public.brain_linked_entities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL,
    thread_id UUID NULL,
    message_id UUID NULL,
    entity_type TEXT NOT NULL,
    entity_id UUID NOT NULL,
    relation_type TEXT NOT NULL DEFAULT 'REFERENCE',
    created_by UUID NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT brain_linked_entities_company_fk FOREIGN KEY (company_id) REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    CONSTRAINT brain_linked_entities_thread_fk FOREIGN KEY (thread_id) REFERENCES public.brain_threads(id) ON DELETE CASCADE,
    CONSTRAINT brain_linked_entities_message_fk FOREIGN KEY (message_id) REFERENCES public.brain_messages(id) ON DELETE CASCADE,
    CONSTRAINT brain_linked_entities_user_fk FOREIGN KEY (created_by) REFERENCES public.eth_users(id) ON DELETE SET NULL,
    CONSTRAINT brain_linked_entities_target_chk CHECK (thread_id IS NOT NULL OR message_id IS NOT NULL)
);

-- 4. ÍNDICES DE RENDIMIENTO
CREATE INDEX IF NOT EXISTS idx_brain_threads_company ON public.brain_threads(company_id);
CREATE INDEX IF NOT EXISTS idx_brain_thread_members_user ON public.brain_thread_members(user_id);
CREATE INDEX IF NOT EXISTS idx_brain_thread_members_thread ON public.brain_thread_members(thread_id);
CREATE INDEX IF NOT EXISTS idx_brain_messages_thread ON public.brain_messages(thread_id);
CREATE INDEX IF NOT EXISTS idx_brain_messages_created_at ON public.brain_messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_brain_threads_last_message ON public.brain_threads(last_message_at DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS idx_brain_linked_entities_target ON public.brain_linked_entities(entity_type, entity_id);

-- 5. RLS (SEGURIDAD)
ALTER TABLE public.brain_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_thread_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_linked_entities ENABLE ROW LEVEL SECURITY;

-- Políticas
DROP POLICY IF EXISTS "brain_threads_select" ON public.brain_threads;
CREATE POLICY "brain_threads_select" ON public.brain_threads FOR SELECT 
USING (company_id IN (SELECT company_id FROM public.eth_user_companies WHERE user_id = public.eth_current_user_id()));

DROP POLICY IF EXISTS "brain_messages_select" ON public.brain_messages;
CREATE POLICY "brain_messages_select" ON public.brain_messages FOR SELECT 
USING (EXISTS (SELECT 1 FROM public.brain_threads WHERE id = thread_id));

DROP POLICY IF EXISTS "brain_messages_insert" ON public.brain_messages;
CREATE POLICY "brain_messages_insert" ON public.brain_messages FOR INSERT 
WITH CHECK (EXISTS (SELECT 1 FROM public.brain_thread_members btm WHERE btm.thread_id = thread_id AND btm.user_id = public.eth_current_user_id() AND btm.is_active = true));

-- 6. RPC HELPERS
CREATE OR REPLACE FUNCTION public.brain_mark_thread_read(p_thread_id uuid, p_user_id uuid, p_message_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
    UPDATE public.brain_thread_members
    SET last_read_message_id = p_message_id, last_read_at = now(), updated_at = now()
    WHERE thread_id = p_thread_id AND user_id = p_user_id;
END;
$$;

-- 7. TRIGGERS
CREATE OR REPLACE FUNCTION public.brain_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Updated At Triggers
CREATE TRIGGER set_brain_threads_updated_at BEFORE UPDATE ON public.brain_threads FOR EACH ROW EXECUTE FUNCTION public.brain_set_updated_at();
CREATE TRIGGER set_brain_thread_members_updated_at BEFORE UPDATE ON public.brain_thread_members FOR EACH ROW EXECUTE FUNCTION public.brain_set_updated_at();
CREATE TRIGGER set_brain_messages_updated_at BEFORE UPDATE ON public.brain_messages FOR EACH ROW EXECUTE FUNCTION public.brain_set_updated_at();

-- Reply Count & Last Message Trigger
CREATE OR REPLACE FUNCTION public.brain_sync_message_stats()
RETURNS TRIGGER AS $$
BEGIN
    -- Update last_message_at on thread
    IF (TG_OP = 'INSERT') THEN
        UPDATE public.brain_threads SET last_message_at = NEW.created_at WHERE id = NEW.thread_id;
        
        -- Update reply count if it's a reply
        IF (NEW.parent_message_id IS NOT NULL) THEN
            UPDATE public.brain_messages SET reply_count = reply_count + 1 WHERE id = NEW.parent_message_id;
        END IF;
    END IF;
    
    IF (TG_OP = 'DELETE' AND OLD.parent_message_id IS NOT NULL) THEN
        UPDATE public.brain_messages SET reply_count = GREATEST(0, reply_count - 1) WHERE id = OLD.parent_message_id;
    END IF;
    
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_brain_sync_message_stats AFTER INSERT OR DELETE ON public.brain_messages FOR EACH ROW EXECUTE FUNCTION public.brain_sync_message_stats();

COMMIT;
