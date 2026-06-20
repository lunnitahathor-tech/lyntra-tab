-- ==========================================
-- BRAIN IA - UPDATE READ STATE RPC
-- ==========================================
-- Objetivo: Actualizar de forma atómica el estado de lectura de un miembro en un hilo.

CREATE OR REPLACE FUNCTION public.brain_mark_thread_read(p_thread_id uuid, p_user_id uuid, p_message_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    -- Validar que el usuario pertenece al hilo
    IF NOT EXISTS (
        SELECT 1 FROM public.brain_thread_members 
        WHERE thread_id = p_thread_id AND user_id = p_user_id
    ) THEN
        RAISE EXCEPTION 'Usuario no pertenece al hilo';
    END IF;

    -- Actualizar el último mensaje leído y la fecha
    UPDATE public.brain_thread_members
    SET 
        last_read_message_id = p_message_id,
        last_read_at = now(),
        updated_at = now()
    WHERE 
        thread_id = p_thread_id 
        AND user_id = p_user_id;

    -- Registrar la lectura auditable
    INSERT INTO public.brain_message_reads (thread_id, message_id, user_id)
    VALUES (p_thread_id, p_message_id, p_user_id)
    ON CONFLICT (message_id, user_id) DO NOTHING;

END;
$$;

GRANT EXECUTE ON FUNCTION public.brain_mark_thread_read(uuid, uuid, uuid) TO authenticated;
