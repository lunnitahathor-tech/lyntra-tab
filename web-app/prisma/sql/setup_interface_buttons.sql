-- Lyntra OS - Master Table for Interface Buttons
-- Author: Antigravity AI
-- Professional Schema for UI Management

-- Habilitar extensión para UUIDs si no está activa
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Crear tabla de botones de interfaz
CREATE TABLE IF NOT EXISTS "interface_buttons" (
    "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    "name" VARCHAR(100) UNIQUE NOT NULL, -- Identificador interno (ej. 'nav_dashboard')
    "label" VARCHAR(100) NOT NULL,       -- Texto visible (ej. 'Dashboard')
    "icon" VARCHAR(100),                 -- Nombre del icono (Lucide/Heroicons)
    "path" VARCHAR(255) NOT NULL,        -- Ruta de navegación
    "category" VARCHAR(50) DEFAULT 'navigation', -- navigation, action, settings
    "sort_order" INTEGER DEFAULT 0,
    "is_active" BOOLEAN DEFAULT TRUE,
    "permission" VARCHAR(50) DEFAULT 'viewer',
    "color" VARCHAR(100),                -- Clase CSS o código de color
    "tooltip" TEXT,                      -- Texto informativo
    "metadata" JSONB,                    -- Datos adicionales flexibles
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Comentarios profesionales para documentación
COMMENT ON TABLE "interface_buttons" IS 'Tabla profesional para la gestión dinámica de elementos de la interfaz de Lyntra OS.';
COMMENT ON COLUMN "interface_buttons"."name" IS 'Identificador único interno para referencias en el código.';
COMMENT ON COLUMN "interface_buttons"."label" IS 'Nombre del botón que verá el usuario final.';
COMMENT ON COLUMN "interface_buttons"."path" IS 'Ruta de Next.js o URL externa donde redirige el botón.';

-- Índices para optimización de búsqueda
CREATE INDEX IF NOT EXISTS "idx_buttons_category" ON "interface_buttons"("category");
CREATE INDEX IF NOT EXISTS "idx_buttons_active" ON "interface_buttons"("is_active") WHERE "is_active" = TRUE;

-- Trigger para auto-update del campo updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS trg_interface_buttons_updated_at ON "interface_buttons";
CREATE TRIGGER trg_interface_buttons_updated_at
BEFORE UPDATE ON "interface_buttons"
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Seed inicial de botones profesionales (Ejemplos)
INSERT INTO "interface_buttons" ("name", "label", "icon", "path", "category", "sort_order", "color", "tooltip")
VALUES 
('btn_home', 'Dashboard Central', 'LayoutDashboard', '/dashboard', 'navigation', 1, 'text-blue-600', 'Vista general del sistema'),
('btn_treasury', 'Tesorería Élite', 'Wallet', '/treasury', 'navigation', 2, 'text-emerald-600', 'Gestión de flujos de caja y bancos'),
('btn_projects', 'Proyectos & KPIs', 'Briefcase', '/projects', 'navigation', 3, 'text-amber-600', 'Control de costes y rentabilidad'),
('btn_kanban', 'Kanban Maestro', 'Columns', '/kanban', 'navigation', 4, 'text-purple-600', 'Gestión de tareas y equipos'),
('btn_banks', 'Bancos & Conciliación', 'Building2', '/banks', 'navigation', 5, 'text-rose-600', 'Control de cuentas bancarias y extractos'),
('btn_forecast', 'Previsiones / CashFlow', 'TrendingUp', '/forecast', 'navigation', 6, 'text-indigo-600', 'Proyecciones de liquidez a corto y largo plazo'),
('btn_audit', 'Auditoría de Sistema', 'ShieldCheck', '/audit', 'settings', 10, 'text-slate-700', 'Historial de registros y seguridad'),
('btn_settings', 'Configuración de Sistema', 'Settings', '/settings', 'settings', 100, 'text-slate-600', 'Ajustes globales y perfiles')
ON CONFLICT ("name") DO NOTHING;

