-- =============================================================================
-- 050_SEED_REAL_ENTERPRISE_PERMISSIONS.sql
-- =============================================================================

BEGIN;

-- Insertar permisos reales que faltan para cubrir toda la plataforma
INSERT INTO public.eth_permissions (module, action_key, description, min_sec_level, is_critical)
VALUES 
    ('governance', 'governance.view', 'Acceso al módulo de Gobierno', 7, false),
    ('governance', 'governance.manage', 'Gestión de roles y configuración global', 8, true),
    ('companies', 'companies.view', 'Ver catálogo de empresas', 1, false),
    ('companies', 'companies.manage', 'Crear y editar empresas', 8, true),
    ('treasury', 'treasury.manage', 'Configuración de bancos y límites', 7, true),
    ('payments', 'payments.view', 'Ver listado de pagos', 1, false),
    ('payments', 'payments.approve', 'Aprobación de lotes de pago', 6, true),
    ('receivables', 'receivables.view', 'Ver cuentas por cobrar', 1, false),
    ('tax', 'tax.view', 'Ver modelos y calendario fiscal', 1, false),
    ('tax', 'tax.validate', 'Validar y presentar modelos', 7, true),
    ('audit', 'audit.view', 'Ver logs de auditoría general', 5, false)
ON CONFLICT (module, action_key) DO NOTHING;

-- Asignar estos permisos al rol de 'SuperAdmin' (si existe el mapping)
DO $$
DECLARE
    v_sa_role_id uuid;
BEGIN
    SELECT id INTO v_sa_role_id FROM public.eth_roles WHERE code = 'super_admin' OR name = 'SuperAdmin' LIMIT 1;
    
    IF v_sa_role_id IS NOT NULL THEN
        -- Link all permissions to SuperAdmin as full access
        INSERT INTO public.eth_role_permissions (role_id, permission_id)
        SELECT v_sa_role_id, id FROM public.eth_permissions
        ON CONFLICT DO NOTHING;
    END IF;
END $$;

COMMIT;
