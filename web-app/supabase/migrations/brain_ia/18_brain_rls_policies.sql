-- ==========================================
-- BRAIN IA - 18_RLS_POLICIES
-- ==========================================
-- Objetivo: Restringir por Tenant (company_id) y Membresía la visibilidad y acción.

-- 18.A Habilitar RLS en todas las tablas
ALTER TABLE public.brain_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_thread_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_message_mentions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_message_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_message_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_message_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_linked_entities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_notification_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_presence_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_pinned_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_pinned_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_channel_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_ai_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.brain_external_deliveries ENABLE ROW LEVEL SECURITY;

-- 18.B Políticas Base (Ejemplo Genérico de Arquitectura)
-- NOTA: Las implementaciones exactas de Supabase auth.uid() dependen del framework interno.
-- Asumimos que exista una función custom get_current_user_company_id() o similar, 
-- o validación vía auth.uid() contra public.eth_users.

-- Política 1: Solo veo los Threads de mi Compañía, y (si es privado) sólo donde soy miembro.
CREATE POLICY "Users can view threads in their company if public or if they are members" 
ON public.brain_threads 
FOR SELECT 
USING (
    company_id IN (SELECT company_id FROM public.eth_team_members WHERE app_user_id = auth.uid()) 
    AND (
        is_private = false 
        OR 
        EXISTS (SELECT 1 FROM public.brain_thread_members btm WHERE btm.thread_id = id AND btm.user_id = auth.uid() AND is_active = true)
    )
);

-- Política 2: Solo veo mensajes de Threads a los que tengo acceso de vista precalculado.
CREATE POLICY "Users can view messages of threads they have access to" 
ON public.brain_messages
FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM public.brain_threads bt 
        WHERE bt.id = brain_messages.thread_id
        -- Esta anidación implícitamente aplica el RLS del thread
    )
);

-- Política 3: Inserción de Mensajes. Solo si soy miembro activo y tengo can_post = true.
CREATE POLICY "Users can insert messages if they are active members and can_post is true" 
ON public.brain_messages
FOR INSERT 
WITH CHECK (
    sender_user_id = auth.uid() 
    AND 
    EXISTS (
        SELECT 1 FROM public.brain_thread_members btm 
        WHERE btm.thread_id = thread_id AND btm.user_id = auth.uid() AND btm.is_active = true AND btm.can_post = true
    )
);

-- Política 4: Solo puedo editar o borrar MIS propios mensajes (borrado lógico).
CREATE POLICY "Users can update/soft_delete their own messages" 
ON public.brain_messages
FOR UPDATE 
USING (
    sender_user_id = auth.uid()
);

-- Política 5: Membresía (Ver quién más está en mis hilos).
CREATE POLICY "Users can view members of their accessed threads" 
ON public.brain_thread_members
FOR SELECT 
USING (
    EXISTS (
        SELECT 1 FROM public.brain_threads bt 
        WHERE bt.id = brain_thread_members.thread_id
    )
);

-- Política 6: Notificaciones de Eventos dirigidas a Mí.
CREATE POLICY "Users see only their own notification events" 
ON public.brain_notification_events
FOR SELECT 
USING (
    target_user_id = auth.uid()
);

-- Política 7: AI Runs. Los usuarios ven sus AI runs o los de su compañía.
CREATE POLICY "Users can view AI runs for their company" 
ON public.brain_ai_runs
FOR SELECT 
USING (
    company_id IN (SELECT company_id FROM public.eth_team_members WHERE app_user_id = auth.uid())
);

CREATE POLICY "Users can insert their own AI runs" 
ON public.brain_ai_runs
FOR INSERT 
WITH CHECK (
    user_id = auth.uid() 
    AND company_id IN (SELECT company_id FROM public.eth_team_members WHERE app_user_id = auth.uid())
);

-- ==========================================
-- FIN DEL ESQUEMA SQL
-- ==========================================
