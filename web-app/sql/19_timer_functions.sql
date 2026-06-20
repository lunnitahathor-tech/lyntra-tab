-- =============================================================================
-- LYNTRA OS — 19.0 "TIMER FUNCTIONS" (SUPABASE / POSTGRES)
-- Fixes for the TaskTimer component RPCs.
-- =============================================================================

BEGIN;

-- 1. Get total time for a task (Sum of closed sessions + current session)
CREATE OR REPLACE FUNCTION public.eth_get_task_total_time(p_task_id uuid)
RETURNS int
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  v_closed_total int;
  v_active_seconds int;
BEGIN
  -- Sum all completed sessions
  SELECT COALESCE(SUM(seconds_total), 0)
  INTO v_closed_total
  FROM public.eth_task_time_sessions
  WHERE task_id = p_task_id;

  -- Add seconds from any active sessions
  SELECT COALESCE(SUM(EXTRACT(EPOCH FROM (now() - started_at))::int), 0)
  INTO v_active_seconds
  FROM public.eth_task_time_sessions
  WHERE task_id = p_task_id AND stopped_at IS NULL;

  RETURN v_closed_total + v_active_seconds;
END;
$$;

-- 2. Atomic toggle function for time tracking
CREATE OR REPLACE FUNCTION public.eth_toggle_task_time(p_task_id uuid, p_company_id uuid)
RETURNS uuid
LANGUAGE plpgsql
AS $$
DECLARE
  v_active_id uuid;
BEGIN
  -- 1. Check if the user has an active session for THIS task
  SELECT id INTO v_active_id
  FROM public.eth_task_time_sessions
  WHERE task_id = p_task_id 
    AND user_id = auth.uid() 
    AND stopped_at IS NULL
  LIMIT 1;

  IF v_active_id IS NULL THEN
    -- 2. Stop ANY other active sessions the user might have (Audit rule: one timer at a time)
    UPDATE public.eth_task_time_sessions
    SET 
        stopped_at = now(),
        seconds_total = EXTRACT(EPOCH FROM (now() - started_at))::int
    WHERE user_id = auth.uid() AND stopped_at IS NULL;

    -- 3. Start new session
    INSERT INTO public.eth_task_time_sessions (company_id, task_id, user_id, started_at)
    VALUES (p_company_id, p_task_id, auth.uid(), now())
    RETURNING id INTO v_active_id;
    
    RETURN v_active_id;
  ELSE
    -- 4. Stop existing session
    UPDATE public.eth_task_time_sessions
    SET 
        stopped_at = now(),
        seconds_total = EXTRACT(EPOCH FROM (now() - started_at))::int
    WHERE id = v_active_id;
    
    RETURN NULL;
  END IF;
END;
$$;

-- Permissions
GRANT EXECUTE ON FUNCTION public.eth_get_task_total_time(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.eth_toggle_task_time(uuid, uuid) TO authenticated;

COMMIT;
