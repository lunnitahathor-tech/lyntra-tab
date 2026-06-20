-- =============================================================================
-- LYNTRA OS — BUDGET CONTROL SETTINGS
-- =============================================================================
-- Registra la definición de la política de control presupuestario en el Parameter Engine.
-- Permite configurar umbrales de aviso y bloqueos (Hard Stops).
-- =============================================================================

BEGIN;

-- 1. Registro de la Definición en el Registry de Configuración
INSERT INTO config.setting_definitions (
    key, 
    namespace, 
    module_code, 
    description, 
    value_type, 
    default_value, 
    allowed_scopes,
    edit_policy
)
VALUES (
    'budget_control_policy', 
    'treasury', 
    'budgets', 
    'Configuración de control preventivo: umbrales de alerta y bloqueo por exceso presupuestario.', 
    'json', 
    '{
        "warning_threshold": 0.80,
        "critical_threshold": 0.95,
        "hard_stop_enabled": true,
        "allow_over_budget_requests": true
    }'::jsonb, 
    '{GLOBAL, COMPANY}',
    'ADMIN_ONLY'
)
ON CONFLICT (namespace, key) DO UPDATE SET
    default_value = EXCLUDED.default_value,
    description = EXCLUDED.description,
    allowed_scopes = EXCLUDED.allowed_scopes;

-- 2. (Opcional) Ejemplo de asignación global inicial (Ya cubierta por default_value, pero asegura persistencia de la instancia)
-- Se deja comentado para que el sistema use el default_value a menos que se necesite override específico.

COMMIT;
