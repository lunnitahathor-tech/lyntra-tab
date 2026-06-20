-- =============================================================================
-- LYNTRA OS v16.0 — MASTER BLUEPRINT (ENTERPRISE FINTECH CORE)
-- "Because finance is not just numbers, it's precision and architecture."
-- =============================================================================
-- This script reconstructs the core infrastructure for the Kanban Engine, 
-- Personal Workspace, and advanced Intelligence views.
-- =============================================================================

BEGIN;

-- 0. EXTENSIONS & UTILS
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. CORE FOUNDATION (Identity & Tenancy)
-- Note: Assuming eth_users and eth_companies already exist. 
-- We ensure the necessary columns for the Elite V2 Spec.

ALTER TABLE IF EXISTS public.eth_users 
    ADD COLUMN IF NOT EXISTS security_level INTEGER DEFAULT 1,
    ADD COLUMN IF NOT EXISTS avatar_url TEXT,
    ADD COLUMN IF NOT EXISTS preferences JSONB DEFAULT '{"accent_color": "#4F46E5", "theme": "dark"}';

ALTER TABLE IF EXISTS public.eth_companies
    ADD COLUMN IF NOT EXISTS legal_name TEXT,
    ADD COLUMN IF NOT EXISTS tax_id TEXT,
    ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}';

-- 2. KANBAN ENGINE (Enterprise Architecture)

-- 2.1 Boards
CREATE TABLE IF NOT EXISTS public.eth_kanban_boards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES public.eth_companies(id) ON DELETE CASCADE, -- NULL means Personal
    owner_id UUID REFERENCES public.eth_users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    security_level_required INTEGER DEFAULT 1,
    settings JSONB DEFAULT '{"allow_checklists": true, "show_lead_time": true, "default_view": "kanban"}',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2.2 Columns
CREATE TABLE IF NOT EXISTS public.eth_kanban_columns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    board_id UUID NOT NULL REFERENCES public.eth_kanban_boards(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    color TEXT,
    position INTEGER DEFAULT 0,
    wip_limit INTEGER DEFAULT 0, -- 0 means no limit
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 2.3 Tasks (Cards)
CREATE TABLE IF NOT EXISTS public.eth_kanban_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    column_id UUID NOT NULL REFERENCES public.eth_kanban_columns(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT DEFAULT 'MEDIUM', -- LOW, MEDIUM, HIGH, URGENT
    position INTEGER DEFAULT 0,
    start_date DATE,
    due_date DATE,
    source_note_id UUID, -- Link to eth_user_notes
    ai_metadata JSONB DEFAULT '{"complexity": "low", "sentiment": "neutral"}',
    calendar_meta JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    completed_at TIMESTAMPTZ
);

-- 2.4 Checklists (Micro-Tasks)
CREATE TABLE IF NOT EXISTS public.eth_kanban_checklists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES public.eth_kanban_tasks(id) ON DELETE CASCADE,
    item TEXT NOT NULL,
    is_completed BOOLEAN DEFAULT false,
    position INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 2.5 Assignees (Multi-user support)
CREATE TABLE IF NOT EXISTS public.eth_kanban_assignees (
    task_id UUID NOT NULL REFERENCES public.eth_kanban_tasks(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.eth_users(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY (task_id, user_id)
);

-- 3. PERSONAL WORKSPACE (Mode 01B Hybrid)

CREATE TABLE IF NOT EXISTS public.eth_user_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.eth_users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT,
    category TEXT DEFAULT 'daily',
    is_archived BOOLEAN DEFAULT false,
    ai_summary TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. VIEWS (Visual & Intelligence Layer 03D)

-- 4.1 view_kanban_full_payload (The UI Driver)
CREATE OR REPLACE VIEW public.view_kanban_full_payload AS
SELECT 
    b.id as board_id,
    b.name as board_name,
    b.company_id,
    c.name as company_name,
    (
        SELECT jsonb_agg(col_data)
        FROM (
            SELECT 
                col.id, col.name, col.position as col_position, col.color,
                (
                    SELECT jsonb_agg(task_data)
                    FROM (
                        SELECT 
                            t.id, t.title, t.description, t.priority, t.position as task_position,
                            t.start_date, t.due_date, t.ai_metadata,
                            (SELECT jsonb_agg(u.email) FROM public.eth_kanban_assignees a JOIN public.eth_users u ON a.user_id = u.id WHERE a.task_id = t.id) as assignees,
                            (SELECT count(*) FROM public.eth_kanban_checklists ch WHERE ch.task_id = t.id) as total_checkpoints,
                            (SELECT count(*) FROM public.eth_kanban_checklists ch WHERE ch.task_id = t.id AND ch.is_completed = true) as completed_checkpoints
                        FROM public.eth_kanban_tasks t
                        WHERE t.column_id = col.id
                        ORDER BY t.position ASC
                    ) task_data
                ) as tasks
            FROM public.eth_kanban_columns col
            WHERE col.board_id = b.id
            ORDER BY col.position ASC
        ) col_data
    ) as columns_payload
FROM public.eth_kanban_boards b
LEFT JOIN public.eth_companies c ON b.company_id = c.id;

-- 4.2 view_kanban_board_summary (KPIs)
CREATE OR REPLACE VIEW public.view_kanban_board_summary AS
SELECT 
    b.id as board_id,
    count(t.id) as total_tasks,
    count(t.id) FILTER (WHERE t.priority = 'URGENT') as urgent_tasks,
    count(t.id) FILTER (WHERE t.completed_at IS NOT NULL) as completed_tasks,
    avg(EXTRACT(EPOCH FROM (t.completed_at - t.created_at))/3600)::numeric(10,2) as avg_lead_time_hours
FROM public.eth_kanban_boards b
LEFT JOIN public.eth_kanban_columns col ON col.board_id = b.id
LEFT JOIN public.eth_kanban_tasks t ON t.column_id = col.id
GROUP BY b.id;

-- 4.3 view_user_notes_active
CREATE OR REPLACE VIEW public.view_user_notes_active AS
SELECT * 
FROM public.eth_user_notes 
WHERE is_archived = false
ORDER BY updated_at DESC;

-- 4.4 view_kanban_efficiency_report
CREATE OR REPLACE VIEW public.view_kanban_efficiency_report AS
SELECT 
    date_trunc('day', completed_at) as release_date,
    count(*) as throughput,
    avg(EXTRACT(EPOCH FROM (completed_at - created_at))/86400)::numeric(10,2) as cycle_time_days
FROM public.eth_kanban_tasks
WHERE completed_at IS NOT NULL
GROUP BY 1
ORDER BY 1 DESC;

-- 5. INTELLIGENCE & TRIGGERS (03C)

-- 5.1 Auto-Positioning on Drag & Drop
CREATE OR REPLACE FUNCTION public.fn_sync_kanban_positions()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        NEW.position := (SELECT COALESCE(max(position), 0) + 1 FROM public.eth_kanban_tasks WHERE column_id = NEW.column_id);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_kanban_pos_sync
BEFORE INSERT ON public.eth_kanban_tasks
FOR EACH ROW EXECUTE FUNCTION public.fn_sync_kanban_positions();

-- 5.2 Activity Notification (Bell Integration)
CREATE TABLE IF NOT EXISTS public.eth_activity_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.eth_users(id),
    company_id UUID REFERENCES public.eth_companies(id),
    event_type TEXT,
    payload JSONB,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE OR REPLACE FUNCTION public.fn_log_kanban_activity()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.eth_activity_log (user_id, event_type, payload)
    VALUES (
        auth.uid(),
        'TASK_UPDATE',
        jsonb_build_object('task_id', NEW.id, 'title', NEW.title, 'priority', NEW.priority)
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_log_task_updates
AFTER UPDATE ON public.eth_kanban_tasks
FOR EACH ROW EXECUTE FUNCTION public.fn_log_kanban_activity();

-- 6. RLS (Hybrid Security 01B)

ALTER TABLE public.eth_kanban_boards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_kanban_columns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_kanban_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_user_notes ENABLE ROW LEVEL SECURITY;

-- 6.1 Boards: User is owner OR User belongs to company and has enough lvl
CREATE POLICY "Board Access Policy" ON public.eth_kanban_boards
FOR ALL USING (
    owner_id = auth.uid() OR
    (
        company_id IN (SELECT company_id FROM public.eth_user_companies WHERE user_id = auth.uid()) 
        AND 
        security_level_required <= (SELECT security_level FROM public.eth_users WHERE id = auth.uid())
    )
);

-- 6.2 Columns & Tasks: Inherit from Board
CREATE POLICY "Tasks Access Policy" ON public.eth_kanban_tasks
FOR ALL USING (
    column_id IN (
        SELECT c.id FROM public.eth_kanban_columns c
        JOIN public.eth_kanban_boards b ON c.board_id = b.id
        WHERE b.owner_id = auth.uid() OR b.company_id IN (SELECT company_id FROM public.eth_user_companies WHERE user_id = auth.uid())
    )
);

-- 6.3 Notes: Strictly Private
CREATE POLICY "Notes Privacy" ON public.eth_user_notes
FOR ALL USING (user_id = auth.uid());

COMMIT;
