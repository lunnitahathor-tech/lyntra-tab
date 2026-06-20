-- =============================================================================
-- 005_automation_workflows.sql
-- Lyntra OS
-- Automatizaciones + workflows + cola de jobs + aprobaciones + notificaciones
--
-- Consolidado desde:
-- - 05_AUTOMATION_LOGIC.sql
-- - 06_AUTOMATION_WORKFLOW.sql
--
-- Criterio de clasificación:
-- - Este archivo SÍ contiene:
--   * cola de jobs / async engine
--   * workflows de aprobación
--   * notificaciones operativas
--   * helpers de mantenimiento vinculados a automatización
--   * funciones resumen para frontend
--   * RLS tenant-safe del dominio automation/workflow
--
-- - Este archivo NO contiene:
--   * banking estructural base (va en 007_treasury_cashflow.sql)
--   * cashflow core (va en 007)
--   * grants/RBAC global (va en 002)
--   * seeds dev-only (van en 090)
--
-- Requiere antes:
-- - 001_core_identity_tenant.sql
-- - 002_security_rbac_rls.sql
-- - 007_treasury_cashflow.sql NO es estrictamente obligatorio para crear todo,
--   pero ciertas funciones/triggers bancarios sólo se instalan si existen:
--     public.bank_accounts
--     public.bank_transactions
--
-- Diseño:
-- - Idempotente
-- - Defensivo
-- - Tenant-safe
-- - No rompe si banking aún no existe
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 0) PRECHECKS MÍNIMOS
-- -----------------------------------------------------------------------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_proc
    WHERE proname = 'eth_now_utc'
      AND pronamespace = 'public'::regnamespace
  ) THEN
    RAISE EXCEPTION 'Falta public.eth_now_utc() (ejecuta 001_core_identity_tenant.sql antes)';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_proc
    WHERE proname = 'eth_has_company_access'
      AND pronamespace = 'public'::regnamespace
  ) THEN
    RAISE EXCEPTION 'Falta public.eth_has_company_access(uuid) (ejecuta 002_security_rbac_rls.sql antes)';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_proc
    WHERE proname = 'eth_get_my_internal_id'
      AND pronamespace = 'public'::regnamespace
  ) THEN
    RAISE EXCEPTION 'Falta public.eth_get_my_internal_id() (ejecuta 002_security_rbac_rls.sql antes)';
  END IF;

  IF to_regclass('public.eth_companies') IS NULL THEN
    RAISE EXCEPTION 'Falta public.eth_companies (ejecuta 001_core_identity_tenant.sql antes)';
  END IF;

  IF to_regclass('public.eth_users') IS NULL THEN
    RAISE EXCEPTION 'Falta public.eth_users (ejecuta 001_core_identity_tenant.sql antes)';
  END IF;
END
$$;

-- -----------------------------------------------------------------------------
-- 1) HELPERS BASE DE AUTOMATION
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.strip_ws_upper(p_text text)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT upper(regexp_replace(trim(coalesce(p_text, '')), '\s+', ' ', 'g'));
$$;

COMMENT ON FUNCTION public.strip_ws_upper(text) IS
'Normaliza espacios y convierte a upper. Útil para matching defensivo de reglas.';

CREATE OR REPLACE FUNCTION public.eth_job_backoff_interval(
  p_attempts int,
  p_base_sec int,
  p_max_sec  int
)
RETURNS interval
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  secs bigint;
BEGIN
  IF p_attempts IS NULL OR p_attempts <= 0 THEN
    secs := COALESCE(p_base_sec, 600);
  ELSE
    secs := COALESCE(p_base_sec, 600) * (1::bigint << GREATEST(p_attempts - 1, 0));
  END IF;

  secs := LEAST(secs, COALESCE(p_max_sec, 3600));
  RETURN make_interval(secs => secs);
END;
$$;

COMMENT ON FUNCTION public.eth_job_backoff_interval(int, int, int) IS
'Calcula exponential backoff capped para reintentos de jobs.';

-- -----------------------------------------------------------------------------
-- 2) NOTIFICACIONES
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.eth_notifications (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id  uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
  user_id     uuid NULL REFERENCES public.eth_users(id) ON DELETE SET NULL,
  title       text NOT NULL,
  message     text NOT NULL,
  type        text NOT NULL DEFAULT 'INFO'
              CHECK (type IN ('INFO','SUCCESS','WARNING','ERROR')),
  is_read     boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT public.eth_now_utc(),
  updated_at  timestamptz NOT NULL DEFAULT public.eth_now_utc()
);

COMMENT ON TABLE public.eth_notifications IS
'Notificaciones operativas del sistema por compañía y opcionalmente por usuario.';

CREATE INDEX IF NOT EXISTS ix_notifications_company_created
  ON public.eth_notifications(company_id, created_at DESC);

CREATE INDEX IF NOT EXISTS ix_notifications_user_created
  ON public.eth_notifications(user_id, created_at DESC);

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_proc
    WHERE pronamespace = 'public'::regnamespace
      AND proname = 'eth_set_updated_at'
  ) THEN
    DROP TRIGGER IF EXISTS trg_eth_notifications_updated_at ON public.eth_notifications;
    CREATE TRIGGER trg_eth_notifications_updated_at
    BEFORE UPDATE ON public.eth_notifications
    FOR EACH ROW
    EXECUTE FUNCTION public.eth_set_updated_at();
  END IF;
END
$$;

-- -----------------------------------------------------------------------------
-- 3) JOB QUEUE (Async Engine)
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.eth_job_queue (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id         uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,

  job_type           text NOT NULL,
  status             text NOT NULL DEFAULT 'PENDING'
                     CHECK (status IN ('PENDING','PROCESSING','COMPLETED','FAILED','RETRY','CANCELLED')),

  payload            jsonb NOT NULL DEFAULT '{}'::jsonb,
  result             jsonb NOT NULL DEFAULT '{}'::jsonb,
  error_details      text,

  attempts           integer NOT NULL DEFAULT 0,
  max_attempts       integer NOT NULL DEFAULT 3,

  priority           integer NOT NULL DEFAULT 100,
  locked_at          timestamptz,
  locked_by          uuid,
  next_retry_at      timestamptz,
  last_error_at      timestamptz,
  backoff_base_sec   integer NOT NULL DEFAULT 600,
  backoff_max_sec    integer NOT NULL DEFAULT 3600,

  run_at             timestamptz NOT NULL DEFAULT public.eth_now_utc(),
  completed_at       timestamptz,

  created_at         timestamptz NOT NULL DEFAULT public.eth_now_utc(),
  updated_at         timestamptz NOT NULL DEFAULT public.eth_now_utc(),
  created_by         uuid NULL REFERENCES public.eth_users(id) ON DELETE SET NULL
);

COMMENT ON TABLE public.eth_job_queue IS
'Cola de trabajos asíncronos con locking, prioridades y reintentos.';

CREATE INDEX IF NOT EXISTS ix_jobs_runner
  ON public.eth_job_queue(company_id, status, priority, run_at);

CREATE INDEX IF NOT EXISTS ix_jobs_retry
  ON public.eth_job_queue(company_id, status, next_retry_at);

CREATE INDEX IF NOT EXISTS ix_jobs_locking
  ON public.eth_job_queue(company_id, status, locked_at);

CREATE INDEX IF NOT EXISTS ix_jobs_created_by
  ON public.eth_job_queue(created_by, created_at DESC);

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_proc
    WHERE pronamespace = 'public'::regnamespace
      AND proname = 'eth_set_updated_at'
  ) THEN
    DROP TRIGGER IF EXISTS trg_eth_job_queue_updated_at ON public.eth_job_queue;
    CREATE TRIGGER trg_eth_job_queue_updated_at
    BEFORE UPDATE ON public.eth_job_queue
    FOR EACH ROW
    EXECUTE FUNCTION public.eth_set_updated_at();
  END IF;
END
$$;

-- -----------------------------------------------------------------------------
-- 3a) Helpers de ciclo de vida de jobs
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.eth_enqueue_job(
  p_company_id uuid,
  p_job_type text,
  p_payload jsonb DEFAULT '{}'::jsonb,
  p_priority integer DEFAULT 100,
  p_run_at timestamptz DEFAULT NULL,
  p_max_attempts integer DEFAULT 3
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_id uuid;
  v_user_id uuid;
BEGIN
  IF p_company_id IS NULL THEN
    RAISE EXCEPTION 'p_company_id no puede ser NULL';
  END IF;

  IF NOT public.eth_has_company_access(p_company_id) THEN
    RAISE EXCEPTION 'Acceso denegado a company_id=%', p_company_id;
  END IF;

  v_user_id := public.eth_get_my_internal_id();

  INSERT INTO public.eth_job_queue (
    company_id,
    job_type,
    payload,
    priority,
    run_at,
    max_attempts,
    created_by
  )
  VALUES (
    p_company_id,
    trim(p_job_type),
    COALESCE(p_payload, '{}'::jsonb),
    COALESCE(p_priority, 100),
    COALESCE(p_run_at, public.eth_now_utc()),
    COALESCE(p_max_attempts, 3),
    v_user_id
  )
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

COMMENT ON FUNCTION public.eth_enqueue_job(uuid, text, jsonb, integer, timestamptz, integer) IS
'Crea un job nuevo en cola para la compañía actual/autorizada.';

CREATE OR REPLACE FUNCTION public.eth_claim_next_job(
  p_company_id uuid,
  p_worker_id uuid DEFAULT NULL
)
RETURNS public.eth_job_queue
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_row public.eth_job_queue%ROWTYPE;
BEGIN
  IF p_company_id IS NULL THEN
    RAISE EXCEPTION 'p_company_id no puede ser NULL';
  END IF;

  IF NOT public.eth_has_company_access(p_company_id) AND NOT public.eth_is_service_role() THEN
    RAISE EXCEPTION 'Acceso denegado a company_id=%', p_company_id;
  END IF;

  WITH candidate AS (
    SELECT q.id
    FROM public.eth_job_queue q
    WHERE q.company_id = p_company_id
      AND q.status IN ('PENDING','RETRY')
      AND COALESCE(q.run_at, public.eth_now_utc()) <= public.eth_now_utc()
      AND (
        q.status <> 'RETRY'
        OR q.next_retry_at IS NULL
        OR q.next_retry_at <= public.eth_now_utc()
      )
      AND (
        q.locked_at IS NULL
        OR q.locked_at < (public.eth_now_utc() - INTERVAL '15 minutes')
      )
    ORDER BY q.priority ASC, q.run_at ASC, q.created_at ASC
    LIMIT 1
    FOR UPDATE SKIP LOCKED
  )
  UPDATE public.eth_job_queue q
     SET status    = 'PROCESSING',
         locked_at = public.eth_now_utc(),
         locked_by = COALESCE(p_worker_id, public.eth_get_my_internal_id()),
         updated_at = public.eth_now_utc()
  FROM candidate c
  WHERE q.id = c.id
  RETURNING q.* INTO v_row;

  RETURN v_row;
END;
$$;

COMMENT ON FUNCTION public.eth_claim_next_job(uuid, uuid) IS
'Bloquea y devuelve el siguiente job procesable para un worker.';

CREATE OR REPLACE FUNCTION public.eth_complete_job(
  p_job_id uuid,
  p_result jsonb DEFAULT '{}'::jsonb
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_company_id uuid;
BEGIN
  SELECT company_id INTO v_company_id
  FROM public.eth_job_queue
  WHERE id = p_job_id;

  IF v_company_id IS NULL THEN
    RETURN false;
  END IF;

  IF NOT public.eth_has_company_access(v_company_id) AND NOT public.eth_is_service_role() THEN
    RAISE EXCEPTION 'Acceso denegado';
  END IF;

  UPDATE public.eth_job_queue
     SET status       = 'COMPLETED',
         result       = COALESCE(p_result, '{}'::jsonb),
         completed_at = public.eth_now_utc(),
         locked_at    = NULL,
         locked_by    = NULL,
         updated_at   = public.eth_now_utc()
   WHERE id = p_job_id;

  RETURN FOUND;
END;
$$;

COMMENT ON FUNCTION public.eth_complete_job(uuid, jsonb) IS
'Marca un job como completado y libera locking.';

CREATE OR REPLACE FUNCTION public.eth_fail_job(
  p_job_id uuid,
  p_error_details text,
  p_result jsonb DEFAULT '{}'::jsonb
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_row public.eth_job_queue%ROWTYPE;
  v_next_status text;
  v_next_retry timestamptz;
BEGIN
  SELECT *
    INTO v_row
  FROM public.eth_job_queue
  WHERE id = p_job_id;

  IF NOT FOUND THEN
    RETURN false;
  END IF;

  IF NOT public.eth_has_company_access(v_row.company_id) AND NOT public.eth_is_service_role() THEN
    RAISE EXCEPTION 'Acceso denegado';
  END IF;

  IF COALESCE(v_row.attempts, 0) + 1 >= COALESCE(v_row.max_attempts, 3) THEN
    v_next_status := 'FAILED';
    v_next_retry := NULL;
  ELSE
    v_next_status := 'RETRY';
    v_next_retry := public.eth_now_utc()
      + public.eth_job_backoff_interval(
          COALESCE(v_row.attempts, 0) + 1,
          COALESCE(v_row.backoff_base_sec, 600),
          COALESCE(v_row.backoff_max_sec, 3600)
        );
  END IF;

  UPDATE public.eth_job_queue
     SET attempts      = COALESCE(attempts, 0) + 1,
         status        = v_next_status,
         error_details = p_error_details,
         result        = COALESCE(p_result, result, '{}'::jsonb),
         last_error_at = public.eth_now_utc(),
         next_retry_at = v_next_retry,
         locked_at     = NULL,
         locked_by     = NULL,
         updated_at    = public.eth_now_utc()
   WHERE id = p_job_id;

  RETURN true;
END;
$$;

COMMENT ON FUNCTION public.eth_fail_job(uuid, text, jsonb) IS
'Marca un job como retry o failed según max_attempts y calcula backoff.';

CREATE OR REPLACE FUNCTION public.eth_cancel_job(p_job_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_company_id uuid;
BEGIN
  SELECT company_id INTO v_company_id
  FROM public.eth_job_queue
  WHERE id = p_job_id;

  IF v_company_id IS NULL THEN
    RETURN false;
  END IF;

  IF NOT public.eth_can_manage_company(v_company_id) AND NOT public.eth_is_service_role() THEN
    RAISE EXCEPTION 'Acceso denegado';
  END IF;

  UPDATE public.eth_job_queue
     SET status      = 'CANCELLED',
         locked_at   = NULL,
         locked_by   = NULL,
         updated_at  = public.eth_now_utc()
   WHERE id = p_job_id
     AND status IN ('PENDING','PROCESSING','RETRY');

  RETURN FOUND;
END;
$$;

COMMENT ON FUNCTION public.eth_cancel_job(uuid) IS
'Cancela un job pendiente/procesando/retry.';

-- -----------------------------------------------------------------------------
-- 4) APPROVAL WORKFLOWS
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.eth_approval_workflows (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id    uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,

  entity_type   text NOT NULL,
  entity_id     uuid NOT NULL,

  requested_by  uuid NULL REFERENCES public.eth_users(id) ON DELETE SET NULL,
  approver_id   uuid NULL REFERENCES public.eth_users(id) ON DELETE SET NULL,

  status        text NOT NULL DEFAULT 'PENDING'
                CHECK (status IN ('PENDING','APPROVED','REJECTED','EXPIRED')),

  reason        text,
  expires_at    timestamptz NOT NULL DEFAULT (public.eth_now_utc() + INTERVAL '48 hours'),
  resolved_at   timestamptz,
  created_at    timestamptz NOT NULL DEFAULT public.eth_now_utc(),
  updated_at    timestamptz NOT NULL DEFAULT public.eth_now_utc()
);

COMMENT ON TABLE public.eth_approval_workflows IS
'Motor de aprobaciones inmutable tras resolución.';

CREATE UNIQUE INDEX IF NOT EXISTS ux_approval_pending_once
  ON public.eth_approval_workflows(company_id, entity_type, entity_id)
  WHERE status = 'PENDING';

CREATE INDEX IF NOT EXISTS ix_approval_company_status
  ON public.eth_approval_workflows(company_id, status, created_at DESC);

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_proc
    WHERE pronamespace = 'public'::regnamespace
      AND proname = 'eth_set_updated_at'
  ) THEN
    DROP TRIGGER IF EXISTS trg_eth_approval_workflows_updated_at ON public.eth_approval_workflows;
    CREATE TRIGGER trg_eth_approval_workflows_updated_at
    BEFORE UPDATE ON public.eth_approval_workflows
    FOR EACH ROW
    EXECUTE FUNCTION public.eth_set_updated_at();
  END IF;
END
$$;

-- -----------------------------------------------------------------------------
-- 4a) State machine guard
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.trg_approvals_state_guard()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF OLD.status IN ('APPROVED','REJECTED','EXPIRED')
       AND NEW.status IS DISTINCT FROM OLD.status THEN
      RAISE EXCEPTION
        'Approval workflow immutable after resolution (old=% new=%)',
        OLD.status, NEW.status;
    END IF;

    IF OLD.status = 'PENDING'
       AND NEW.status IN ('APPROVED','REJECTED','EXPIRED') THEN
      NEW.resolved_at := COALESCE(NEW.resolved_at, public.eth_now_utc());
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_approvals_state_guard ON public.eth_approval_workflows;
CREATE TRIGGER trg_approvals_state_guard
BEFORE UPDATE ON public.eth_approval_workflows
FOR EACH ROW
EXECUTE FUNCTION public.trg_approvals_state_guard();

-- -----------------------------------------------------------------------------
-- 4b) Resolver aprobaciones
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.eth_resolve_approval(
  p_approval_id uuid,
  p_new_status text,
  p_reason text DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_company_id uuid;
  v_status text;
BEGIN
  v_status := upper(trim(COALESCE(p_new_status, '')));

  IF v_status NOT IN ('APPROVED','REJECTED','EXPIRED') THEN
    RAISE EXCEPTION 'Estado no permitido: %', p_new_status;
  END IF;

  SELECT company_id
    INTO v_company_id
  FROM public.eth_approval_workflows
  WHERE id = p_approval_id;

  IF v_company_id IS NULL THEN
    RETURN false;
  END IF;

  IF NOT public.eth_can_manage_company(v_company_id) AND NOT public.eth_is_service_role() THEN
    RAISE EXCEPTION 'Acceso denegado';
  END IF;

  UPDATE public.eth_approval_workflows
     SET status      = v_status,
         approver_id = COALESCE(approver_id, public.eth_get_my_internal_id()),
         reason      = COALESCE(p_reason, reason),
         updated_at  = public.eth_now_utc()
   WHERE id = p_approval_id;

  RETURN FOUND;
END;
$$;

COMMENT ON FUNCTION public.eth_resolve_approval(uuid, text, text) IS
'Resuelve una aprobación pendiente como APPROVED / REJECTED / EXPIRED.';

-- -----------------------------------------------------------------------------
-- 5) MAINTENANCE / LÓGICA AUTOMATION
-- -----------------------------------------------------------------------------

-- 5a) Recalcular saldos si banking existe
CREATE OR REPLACE FUNCTION public.fn_maintenance_recalculate_company_balances(p_company_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF p_company_id IS NULL THEN
    RAISE EXCEPTION 'p_company_id no puede ser NULL';
  END IF;

  IF to_regclass('public.bank_accounts') IS NULL
     OR to_regclass('public.bank_transactions') IS NULL THEN
    RETURN;
  END IF;

  UPDATE public.bank_accounts ba
     SET current_balance =
         COALESCE((
           SELECT SUM(bt.amount)
           FROM public.bank_transactions bt
           WHERE bt.bank_account_id = ba.id
         ), 0) + COALESCE(ba.opening_balance, 0)
   WHERE ba.company_id = p_company_id;
END;
$$;

COMMENT ON FUNCTION public.fn_maintenance_recalculate_company_balances(uuid) IS
'Recalcula current_balance de cuentas bancarias de una compañía si existe banking.';

-- 5b) Sync saldos atómico trigger si existen tablas bancarias
DO $$
BEGIN
  IF to_regclass('public.bank_transactions') IS NOT NULL
     AND to_regclass('public.bank_accounts') IS NOT NULL THEN

    CREATE OR REPLACE FUNCTION public.fn_sync_bank_account_balance()
    RETURNS trigger
    LANGUAGE plpgsql
    SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $fn$
    DECLARE
      v_account_id uuid;
    BEGIN
      v_account_id := COALESCE(NEW.bank_account_id, OLD.bank_account_id);

      IF v_account_id IS NULL THEN
        RETURN COALESCE(NEW, OLD);
      END IF;

      UPDATE public.bank_accounts ba
         SET current_balance =
             COALESCE((
               SELECT SUM(bt.amount)
               FROM public.bank_transactions bt
               WHERE bt.bank_account_id = ba.id
             ), 0) + COALESCE(ba.opening_balance, 0)
       WHERE ba.id = v_account_id;

      RETURN COALESCE(NEW, OLD);
    END;
    $fn$;

    DROP TRIGGER IF EXISTS trg_sync_bank_account_balance_ins ON public.bank_transactions;
    DROP TRIGGER IF EXISTS trg_sync_bank_account_balance_upd ON public.bank_transactions;
    DROP TRIGGER IF EXISTS trg_sync_bank_account_balance_del ON public.bank_transactions;

    CREATE TRIGGER trg_sync_bank_account_balance_ins
    AFTER INSERT ON public.bank_transactions
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_sync_bank_account_balance();

    CREATE TRIGGER trg_sync_bank_account_balance_upd
    AFTER UPDATE OF amount, bank_account_id ON public.bank_transactions
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_sync_bank_account_balance();

    CREATE TRIGGER trg_sync_bank_account_balance_del
    AFTER DELETE ON public.bank_transactions
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_sync_bank_account_balance();
  END IF;
END
$$;

-- -----------------------------------------------------------------------------
-- 6) EVENTOS -> NOTIFICACIONES
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.fn_workflow_notify_events()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_TABLE_NAME = 'eth_approval_workflows'
     AND TG_OP = 'INSERT'
     AND NEW.status = 'PENDING' THEN

    INSERT INTO public.eth_notifications (company_id, title, message, type)
    VALUES (
      NEW.company_id,
      'Aprobación requerida',
      'Una transacción o acción requiere revisión.',
      'WARNING'
    );

    RETURN NEW;
  END IF;

  IF TG_TABLE_NAME = 'eth_job_queue'
     AND TG_OP = 'UPDATE'
     AND NEW.status = 'COMPLETED'
     AND COALESCE(OLD.status, '') IS DISTINCT FROM 'COMPLETED' THEN

    INSERT INTO public.eth_notifications (company_id, user_id, title, message, type)
    VALUES (
      NEW.company_id,
      NEW.created_by,
      'Proceso completado',
      'El trabajo ' || NEW.job_type || ' ha finalizado.',
      'SUCCESS'
    );

    RETURN NEW;
  END IF;

  IF TG_TABLE_NAME = 'eth_job_queue'
     AND TG_OP = 'UPDATE'
     AND NEW.status = 'FAILED'
     AND COALESCE(OLD.status, '') IS DISTINCT FROM 'FAILED' THEN

    INSERT INTO public.eth_notifications (company_id, user_id, title, message, type)
    VALUES (
      NEW.company_id,
      NEW.created_by,
      'Proceso fallido',
      'El trabajo ' || NEW.job_type || ' terminó con error.',
      'ERROR'
    );

    RETURN NEW;
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_workflow_notif_jobs ON public.eth_job_queue;
CREATE TRIGGER trg_workflow_notif_jobs
AFTER UPDATE OF status ON public.eth_job_queue
FOR EACH ROW
EXECUTE FUNCTION public.fn_workflow_notify_events();

DROP TRIGGER IF EXISTS trg_workflow_notif_approvals ON public.eth_approval_workflows;
CREATE TRIGGER trg_workflow_notif_approvals
AFTER INSERT ON public.eth_approval_workflows
FOR EACH ROW
EXECUTE FUNCTION public.fn_workflow_notify_events();

-- -----------------------------------------------------------------------------
-- 6a) Summary realtime para frontend
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.eth_get_active_jobs_summary(p_company_id uuid)
RETURNS jsonb
LANGUAGE sql
STABLE
AS $$
  SELECT jsonb_build_object(
    'company_id', p_company_id,
    'counts', (
      SELECT COALESCE(jsonb_object_agg(status, cnt), '{}'::jsonb)
      FROM (
        SELECT status, count(*) cnt
        FROM public.eth_job_queue
        WHERE company_id = p_company_id
        GROUP BY status
      ) s
    ),
    'active', (
      SELECT COALESCE(jsonb_agg(x), '[]'::jsonb)
      FROM (
        SELECT jsonb_build_object(
          'id', id,
          'job_type', job_type,
          'status', status,
          'priority', priority,
          'run_at', run_at,
          'attempts', attempts,
          'max_attempts', max_attempts,
          'next_retry_at', next_retry_at,
          'locked_at', locked_at
        ) x
        FROM public.eth_job_queue
        WHERE company_id = p_company_id
          AND status IN ('PENDING','PROCESSING','RETRY')
        ORDER BY priority ASC, run_at ASC
        LIMIT 5
      ) t
    )
  );
$$;

COMMENT ON FUNCTION public.eth_get_active_jobs_summary(uuid) IS
'Resumen JSON para frontend con jobs activos y contadores por estado.';

-- -----------------------------------------------------------------------------
-- 6b) Limpieza TTL de notificaciones leídas
-- -----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.eth_cleanup_notifications(
  p_company_id uuid,
  p_older_than interval
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_deleted integer;
BEGIN
  DELETE FROM public.eth_notifications n
   WHERE n.company_id = p_company_id
     AND n.is_read = true
     AND n.created_at < (public.eth_now_utc() - p_older_than);

  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN v_deleted;
END;
$$;

COMMENT ON FUNCTION public.eth_cleanup_notifications(uuid, interval) IS
'Elimina notificaciones leídas más antiguas que el intervalo indicado.';

-- -----------------------------------------------------------------------------
-- 7) RIESGO EN BANK_TRANSACTIONS (solo si banking existe)
-- -----------------------------------------------------------------------------

DO $$
BEGIN
  IF to_regclass('public.bank_transactions') IS NOT NULL THEN
    CREATE OR REPLACE FUNCTION public.fn_workflow_risk_check()
    RETURNS trigger
    LANGUAGE plpgsql
    SECURITY DEFINER
    SET search_path = public, pg_temp
    AS $fn$
    BEGIN
      IF ABS(COALESCE(NEW.amount, 0)) >= 5000 THEN
        INSERT INTO public.eth_approval_workflows (
          company_id,
          entity_type,
          entity_id,
          requested_by
        )
        VALUES (
          NEW.company_id,
          'BANK_TRANSACTION',
          NEW.id,
          public.eth_get_my_internal_id()
        )
        ON CONFLICT DO NOTHING;
      END IF;

      RETURN NEW;
    END;
    $fn$;

    DROP TRIGGER IF EXISTS trg_risk_check ON public.bank_transactions;
    CREATE TRIGGER trg_risk_check
    BEFORE INSERT ON public.bank_transactions
    FOR EACH ROW
    EXECUTE FUNCTION public.fn_workflow_risk_check();
  END IF;
END
$$;

-- -----------------------------------------------------------------------------
-- 8) GRANTS DEL DOMINIO AUTOMATION
-- -----------------------------------------------------------------------------

REVOKE ALL ON TABLE public.eth_notifications FROM PUBLIC;
REVOKE ALL ON TABLE public.eth_job_queue FROM PUBLIC;
REVOKE ALL ON TABLE public.eth_approval_workflows FROM PUBLIC;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_notifications TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_job_queue TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.eth_approval_workflows TO authenticated;

GRANT ALL ON public.eth_notifications TO service_role;
GRANT ALL ON public.eth_job_queue TO service_role;
GRANT ALL ON public.eth_approval_workflows TO service_role;

GRANT EXECUTE ON FUNCTION public.strip_ws_upper(text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_job_backoff_interval(int, int, int) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_enqueue_job(uuid, text, jsonb, integer, timestamptz, integer) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_claim_next_job(uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_complete_job(uuid, jsonb) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_fail_job(uuid, text, jsonb) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_cancel_job(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_resolve_approval(uuid, text, text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.fn_maintenance_recalculate_company_balances(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_get_active_jobs_summary(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.eth_cleanup_notifications(uuid, interval) TO authenticated, service_role;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_proc
    WHERE pronamespace = 'public'::regnamespace
      AND proname = 'fn_sync_bank_account_balance'
  ) THEN
    GRANT EXECUTE ON FUNCTION public.fn_sync_bank_account_balance() TO authenticated, service_role;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_proc
    WHERE pronamespace = 'public'::regnamespace
      AND proname = 'fn_workflow_risk_check'
  ) THEN
    GRANT EXECUTE ON FUNCTION public.fn_workflow_risk_check() TO authenticated, service_role;
  END IF;
END
$$;

-- -----------------------------------------------------------------------------
-- 9) RLS tenant-safe
-- -----------------------------------------------------------------------------

ALTER TABLE public.eth_job_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_approval_workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_notifications ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.eth_job_queue FORCE ROW LEVEL SECURITY;
ALTER TABLE public.eth_approval_workflows FORCE ROW LEVEL SECURITY;
ALTER TABLE public.eth_notifications FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS p_jobs_isolation ON public.eth_job_queue;
CREATE POLICY p_jobs_isolation
ON public.eth_job_queue
FOR ALL
TO authenticated
USING (
  public.eth_is_service_role()
  OR public.eth_has_company_access(company_id)
)
WITH CHECK (
  public.eth_is_service_role()
  OR public.eth_has_company_access(company_id)
);

DROP POLICY IF EXISTS p_approvals_isolation ON public.eth_approval_workflows;
CREATE POLICY p_approvals_isolation
ON public.eth_approval_workflows
FOR ALL
TO authenticated
USING (
  public.eth_is_service_role()
  OR public.eth_has_company_access(company_id)
)
WITH CHECK (
  public.eth_is_service_role()
  OR public.eth_has_company_access(company_id)
);

DROP POLICY IF EXISTS p_notifications_isolation ON public.eth_notifications;
CREATE POLICY p_notifications_isolation
ON public.eth_notifications
FOR ALL
TO authenticated
USING (
  public.eth_is_service_role()
  OR public.eth_has_company_access(company_id)
)
WITH CHECK (
  public.eth_is_service_role()
  OR public.eth_has_company_access(company_id)
);

-- -----------------------------------------------------------------------------
-- 10) Recarga schema PostgREST
-- -----------------------------------------------------------------------------
NOTIFY pgrst, 'reload schema';

COMMIT;

-- =============================================================================
-- NOTAS DE CONSOLIDACIÓN
--
-- 1) Este 005 ya absorbe correctamente el bloque 06_AUTOMATION_WORKFLOW.sql.
--
-- 2) Las partes que dependen de banking se instalan sólo si existen:
--    - fn_maintenance_recalculate_company_balances
--    - fn_sync_bank_account_balance + triggers
--    - fn_workflow_risk_check + trg_risk_check
--
-- 3) Esto evita romper el orden de migraciones aunque 005 corra antes que 007.
--
-- 4) Si después quieres endurecer permisos por capability en lugar de sólo
--    eth_has_company_access(company_id), podemos conectar estas políticas con:
--    public.eth_check_permission('automation.manage', company_id)
--    public.eth_check_permission('treasury.write', company_id)
-- =============================================================================