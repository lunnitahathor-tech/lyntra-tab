-- ==========================================
-- KANBAN & CALENDAR FUNCTIONAL FIXES
-- ==========================================

-- 1. MASTER CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.eth_master_categories (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid REFERENCES public.eth_companies(id) ON DELETE CASCADE, -- NULL = GLOBAL
    code text UNIQUE,
    name text NOT NULL,
    description text,
    color text DEFAULT '#6366F1',
    icon text,
    is_active boolean DEFAULT true,
    sort_order integer DEFAULT 0,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 2. CALENDAR EVENTS TABLE
CREATE TABLE IF NOT EXISTS public.eth_calendar_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id uuid NOT NULL REFERENCES public.eth_companies(id) ON DELETE CASCADE,
    title text NOT NULL,
    description text,
    event_type text NOT NULL DEFAULT 'meeting', -- meeting, reminder, deadline, task, finance, compliance, custom
    status text NOT NULL DEFAULT 'scheduled', -- pending, scheduled, done, cancelled, overdue
    priority text DEFAULT 'medium', -- low, medium, high, critical
    start_date timestamptz NOT NULL,
    end_date timestamptz,
    all_day boolean DEFAULT false,
    color text,
    assigned_user_id uuid REFERENCES public.eth_users(id) ON DELETE SET NULL,
    created_by uuid REFERENCES public.eth_users(id) ON DELETE SET NULL,
    category_id uuid REFERENCES public.eth_master_categories(id) ON DELETE SET NULL,
    metadata jsonb DEFAULT '{}',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 3. KANBAN ENHANCEMENTS
DO $$ BEGIN
    ALTER TABLE public.eth_kanban_tasks ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES public.eth_master_categories(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_column THEN null; END $$;

-- 4. RLS POLICIES
ALTER TABLE public.eth_master_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.eth_calendar_events ENABLE ROW LEVEL SECURITY;

-- Categories RLS
CREATE POLICY "Tenant Isolation" ON public.eth_master_categories 
FOR ALL USING (company_id IS NULL OR company_id IN (SELECT company_id FROM public.eth_team_members WHERE app_user_id = auth.uid()));

-- Calendar RLS
CREATE POLICY "Tenant Isolation" ON public.eth_calendar_events 
FOR ALL USING (company_id IN (SELECT company_id FROM public.eth_team_members WHERE app_user_id = auth.uid()));

-- 5. SEED DEFAULT CATEGORIES
INSERT INTO public.eth_master_categories (code, name, color, icon, sort_order) VALUES 
('OPERATIVA', 'Operativa', '#BC13FE', 'Zap', 1),
('FINANZAS', 'Finanzas', '#10B981', 'DollarSign', 2),
('LEGAL', 'Legal', '#6366F1', 'Shield', 3),
('RRHH', 'RRHH', '#F59E0B', 'Users', 4),
('ESTRATEGIA', 'Estrategia', '#EF4444', 'Target', 5)
ON CONFLICT (code) DO UPDATE SET 
    name = EXCLUDED.name,
    color = EXCLUDED.color,
    icon = EXCLUDED.icon,
    sort_order = EXCLUDED.sort_order;

-- 6. TRIGGERS
CREATE TRIGGER set_eth_master_categories_updated_at BEFORE UPDATE ON public.eth_master_categories FOR EACH ROW EXECUTE FUNCTION public.brain_set_updated_at();
CREATE TRIGGER set_eth_calendar_events_updated_at BEFORE UPDATE ON public.eth_calendar_events FOR EACH ROW EXECUTE FUNCTION public.brain_set_updated_at();
