-- =============================================================================
-- LYNTRA OS — UNIFIED WORK ITEMS MIGRATION (INBOX + KANBAN)
-- =============================================================================

BEGIN;

-- 1. Create Unified Work Items Table
CREATE TABLE IF NOT EXISTS public.eth_work_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code TEXT UNIQUE,
    title TEXT NOT NULL,
    description TEXT,
    type TEXT NOT NULL DEFAULT 'task', -- alert, task, approval, review, reconciliation, etc.
    domain TEXT NOT NULL DEFAULT 'operations', -- treasury, risk, fiscal, etc.
    source_module TEXT,
    source_record_id UUID,
    company_id UUID REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    assigned_to UUID REFERENCES public.eth_users(id) ON DELETE SET NULL,
    status TEXT NOT NULL DEFAULT 'open', -- open, in_progress, resolved, cancelled, postponed
    priority TEXT NOT NULL DEFAULT 'MEDIUM', -- LOW, MEDIUM, HIGH, CRITICAL
    severity TEXT DEFAULT 'info',
    due_at TIMESTAMPTZ,
    sla_at TIMESTAMPTZ,
    impact_amount NUMERIC(20,2),
    currency TEXT DEFAULT 'EUR',
    notes_thread_id UUID,
    kanban_board_id UUID REFERENCES public.eth_kanban_boards(id) ON DELETE SET NULL,
    kanban_column_id UUID REFERENCES public.eth_kanban_columns(id) ON DELETE SET NULL,
    kanban_position INTEGER DEFAULT 0,
    ai_metadata JSONB DEFAULT '{}',
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    closed_at TIMESTAMPTZ
);

-- 2. Unified Comments
CREATE TABLE IF NOT EXISTS public.eth_work_item_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    work_item_id UUID NOT NULL REFERENCES public.eth_work_items(id) ON DELETE CASCADE,
    author_id UUID REFERENCES public.eth_users(id) ON DELETE SET NULL,
    body TEXT NOT NULL,
    comment_type TEXT DEFAULT 'note', -- note, system, decision
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Unified Events (History)
CREATE TABLE IF NOT EXISTS public.eth_work_item_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    work_item_id UUID NOT NULL REFERENCES public.eth_work_items(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL,
    old_value TEXT,
    new_value TEXT,
    actor_id UUID REFERENCES public.eth_users(id),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Unified Links
CREATE TABLE IF NOT EXISTS public.eth_work_item_links (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    work_item_id UUID NOT NULL REFERENCES public.eth_work_items(id) ON DELETE CASCADE,
    linked_type TEXT NOT NULL,
    linked_id UUID NOT NULL,
    relationship TEXT DEFAULT 'reference',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Migration: Move existing Kanban tasks to Work Items
INSERT INTO public.eth_work_items (
    id, title, description, priority, company_id, 
    kanban_board_id, kanban_column_id, kanban_position,
    due_at, created_at, updated_at, status
)
SELECT 
    t.id, t.title, t.description, t.priority, b.company_id,
    b.id, t.column_id, t.position,
    t.due_date, t.created_at, t.updated_at,
    CASE WHEN t.completed_at IS NOT NULL THEN 'resolved' ELSE 'open' END
FROM public.eth_kanban_tasks t
JOIN public.eth_kanban_columns col ON t.column_id = col.id
JOIN public.eth_kanban_boards b ON col.board_id = b.id;

-- 6. Migration: Move existing Kanban comments
INSERT INTO public.eth_work_item_comments (id, work_item_id, author_id, body, created_at)
SELECT id, task_id, author_id, body, created_at
FROM public.eth_kanban_task_comments;

COMMIT;
