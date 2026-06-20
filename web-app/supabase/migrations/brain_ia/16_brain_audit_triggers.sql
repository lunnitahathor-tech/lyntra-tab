-- ==========================================
-- BRAIN IA - 16_AUDIT_TRIGGERS
-- ==========================================
-- Objetivo: Configurar triggers automáticos para `updated_at`, contabilidad de respuestas, y bloqueos por archivo.

-- 16.A Trigger Genérico de Updated At
CREATE OR REPLACE FUNCTION public.brain_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar a tablas críticas
CREATE TRIGGER set_brain_threads_updated_at
BEFORE UPDATE ON public.brain_threads
FOR EACH ROW EXECUTE FUNCTION public.brain_set_updated_at();

CREATE TRIGGER set_brain_thread_members_updated_at
BEFORE UPDATE ON public.brain_thread_members
FOR EACH ROW EXECUTE FUNCTION public.brain_set_updated_at();

CREATE TRIGGER set_brain_messages_updated_at
BEFORE UPDATE ON public.brain_messages
FOR EACH ROW EXECUTE FUNCTION public.brain_set_updated_at();

CREATE TRIGGER set_brain_presence_state_updated_at
BEFORE UPDATE ON public.brain_presence_state
FOR EACH ROW EXECUTE FUNCTION public.brain_set_updated_at();


-- 16.B Trigger contador de respuestas (reply_count)
CREATE OR REPLACE FUNCTION public.brain_update_reply_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' AND NEW.parent_message_id IS NOT NULL THEN
        UPDATE public.brain_messages
        SET reply_count = reply_count + 1
        WHERE id = NEW.parent_message_id;
    ELSIF TG_OP = 'DELETE' AND OLD.parent_message_id IS NOT NULL THEN
        UPDATE public.brain_messages
        SET reply_count = GREATEST(0, reply_count - 1)
        WHERE id = OLD.parent_message_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER maintain_brain_reply_count
AFTER INSERT OR DELETE ON public.brain_messages
FOR EACH ROW EXECUTE FUNCTION public.brain_update_reply_count();


-- 16.C Trigger last_message_at en threads
CREATE OR REPLACE FUNCTION public.brain_update_thread_last_message_at()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.brain_threads
        SET last_message_at = NEW.created_at
        WHERE id = NEW.thread_id;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER maintain_brain_thread_last_message
AFTER INSERT ON public.brain_messages
FOR EACH ROW EXECUTE FUNCTION public.brain_update_thread_last_message_at();
