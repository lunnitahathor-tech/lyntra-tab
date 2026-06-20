
-- =============================================================================
-- LYNTRA TREASURY OS — DEMO DATA SEEDS (V2 ELITE)
-- Script profesional de generación de datos para holding multi-sociedad.
-- =============================================================================

BEGIN;

-- 0. VARIABLES DE ENTORNO BÁSICAS
-- Administrador: admin@lyntra.com
DO $$
DECLARE
    v_admin_id UUID := '00000000-0000-0000-0000-000000000001';
    v_comp_0 UUID := gen_random_uuid();
    v_comp_1 UUID := gen_random_uuid();
    v_comp_2 UUID := gen_random_uuid();
    v_comp_3 UUID := gen_random_uuid();
    v_comp_4 UUID := gen_random_uuid();
    v_comp_5 UUID := gen_random_uuid();
BEGIN

-- 1. EMPRESAS DEL HOLDING (LYN-000 a LYN-005)
INSERT INTO public.eth_companies (id, code, name, tax_id, address, city, country, is_active)
VALUES 
    (v_comp_0, 'LYN-000', 'LYNTRA Master', 'B00000000', 'Paseo de la Castellana 259, Planta 40', 'Madrid', 'España', true),
    (v_comp_1, 'LYN-001', 'Lyntra Tech HQ', 'B11111111', 'Calle Serrano 45', 'Madrid', 'España', true),
    (v_comp_2, 'LYN-002', 'Lyntra Logística S.A.', 'A22222222', 'Polígono Industrial de Getafe', 'Madrid', 'España', true),
    (v_comp_3, 'LYN-003', 'Lyntra Inversiones', 'B33333333', 'Avinguda Diagonal 600', 'Barcelona', 'España', true),
    (v_comp_4, 'LYN-004', 'Lyntra Tech Solutions', 'B44444444', 'Calle Colón 10', 'Valencia', 'España', true),
    (v_comp_5, 'LYN-005', 'Lyntra Real Estate', 'A55555555', 'Plaza Nueva 5', 'Sevilla', 'España', true)
ON CONFLICT (code) DO UPDATE SET 
    name = EXCLUDED.name,
    tax_id = EXCLUDED.tax_id,
    is_active = true;

-- Aseguramos IDs fijos para los siguientes pasos si ya existían (Opcional, pero para demo es mejor limpiar y reinsertar o mapear)
-- Para este script, asumiremos que usamos los IDs generados.

-- 2. VINCULACIÓN DE USUARIO OWNER (Nivel 9)
INSERT INTO public.eth_user_companies (user_id, company_id, role)
SELECT v_admin_id, id, 'OWNER' FROM public.eth_companies WHERE code LIKE 'LYN-%'
ON CONFLICT DO NOTHING;

-- 3. PRODUCTOS BANCARIOS (BALANCE INICIAL)
-- Santander, BBVA, Revolut Business, CaixaBank
INSERT INTO public.eth_bank_products (company_id, name, bank_name, iban, currency, current_balance, product_type, is_active)
VALUES 
    (v_comp_1, 'Cuenta Operativa Tech', 'Santander', 'ES1012345678901234567890', 'EUR', 250000.00, 'CHECKING', true),
    (v_comp_1, 'Reserva Revolut', 'Revolut Business', 'LT209000000012345678', 'EUR', 45000.00, 'SAVINGS', true),
    (v_comp_2, 'Línea de Crédito Logística', 'BBVA', 'ES8822222222222222222222', 'EUR', 180000.00, 'CHECKING', true),
    (v_comp_3, 'Inversiones Master', 'CaixaBank', 'ES5533333333333333333333', 'EUR', 495000.00, 'CHECKING', true),
    (v_comp_4, 'Operativa Levantina', 'BBVA', 'ES4444444444444444444444', 'EUR', 65000.00, 'CHECKING', true),
    (v_comp_5, 'Promociones Sevilla', 'Santander', 'ES1255555555555555555555', 'EUR', 320000.00, 'CHECKING', true)
ON CONFLICT DO NOTHING;

-- 4. MOVIMIENTOS ESTRATÉGICOS (STRESS DATA)
-- Generamos 100 movimientos de ejemplo distribuidos
INSERT INTO public.eth_bank_transactions (company_id, bank_product_id, booking_date, value_date, description, amount, currency, balance_after, status)
SELECT 
    c.id,
    p.id,
    CURRENT_DATE - (row_number() OVER (ORDER BY c.code) || ' days')::interval,
    CURRENT_DATE - (row_number() OVER (ORDER BY c.code) || ' days')::interval,
    CASE 
        WHEN (row_number() OVER (ORDER BY c.code)) % 4 = 1 THEN 'Factura Cliente ' || c.code || '-' || floor(random()*900+100)::text
        WHEN (row_number() OVER (ORDER BY c.code)) % 4 = 2 THEN 'Pago Nómina ' || to_char(CURRENT_DATE, 'MM/YYYY')
        WHEN (row_number() OVER (ORDER BY c.code)) % 4 = 3 THEN 'Proveedor IT Services'
        ELSE 'Suministros Oficina'
    END,
    CASE 
        WHEN (row_number() OVER (ORDER BY c.code)) % 4 = 1 THEN (random()*5000 + 1000)::DECIMAL(15,2)
        ELSE -(random()*3000 + 500)::DECIMAL(15,2)
    END,
    'EUR',
    0, -- Se calcularía en un trigger real
    'COMPLETED'
FROM public.eth_companies c
JOIN public.eth_bank_products p ON p.company_id = c.id
CROSS JOIN generate_series(1, 20) -- 20 movimientos por empresa
WHERE c.code LIKE 'LYN-%';

-- 5. SEMBRAR ANOMALÍAS (El "Huevo de Pascua" para Elizabeth AI)

-- A) Transferencias Duplicadas
INSERT INTO public.eth_bank_transactions (company_id, bank_product_id, booking_date, value_date, description, amount, currency, status)
VALUES 
    (v_comp_1, (SELECT id FROM public.eth_bank_products WHERE company_id = v_comp_1 LIMIT 1), '2026-02-19', '2026-02-19', 'Pago Duplicado Proveedor X', -1250.00, 'EUR', 'COMPLETED'),
    (v_comp_1, (SELECT id FROM public.eth_bank_products WHERE company_id = v_comp_1 LIMIT 1), '2026-02-19', '2026-02-19', 'Pago Duplicado Proveedor X', -1250.00, 'EUR', 'COMPLETED');

-- B) Gasto Inusualmente Alto en LYN-003 (Inversiones)
INSERT INTO public.eth_bank_transactions (company_id, bank_product_id, booking_date, value_date, description, amount, currency, status)
VALUES 
    (v_comp_3, (SELECT id FROM public.eth_bank_products WHERE company_id = v_comp_3 LIMIT 1), '2026-02-15', '2026-02-15', 'Servicios Consultoría Extraordinaria', -85000.00, 'EUR', 'COMPLETED');

-- C) Concepto Sospechoso
INSERT INTO public.eth_bank_transactions (company_id, bank_product_id, booking_date, value_date, description, amount, currency, status)
VALUES 
    (v_comp_2, (SELECT id FROM public.eth_bank_products WHERE company_id = v_comp_2 LIMIT 1), '2026-02-18', '2026-02-18', 'Traspaso fondos no autorizado', -5000.00, 'EUR', 'PENDING');

-- 6. KANBAN (TAREAS VINCULADAS)
INSERT INTO public.eth_kanban_boards (id, company_id, name, is_active)
SELECT gen_random_uuid(), id, 'Tablero Estratégico ' || code, true FROM public.eth_companies WHERE code LIKE 'LYN-%'
ON CONFLICT DO NOTHING;

-- Crear tareas con estados realistas
INSERT INTO public.eth_kanban_tasks (id, board_id, title, description, status, priority, position)
SELECT 
    gen_random_uuid(),
    b.id,
    'Revisión Conciliación ' || c.code,
    'Verificar discrepancias en el extracto mensual.',
    CASE WHEN random() > 0.5 THEN 'In Progress' ELSE 'Pending' END,
    'High',
    1
FROM public.eth_kanban_boards b
JOIN public.eth_companies c ON b.company_id = c.id;

-- 7. AUDIT LOG (Rastros del sistema)
INSERT INTO public.eth_bank_audit_log (admin_id, action, entity_type, entity_id, change_data)
VALUES (v_admin_id, 'IMPORT_DATA', 'SEED_SCRIPT', v_admin_id, '{"event": "Massive demo data ingestion", "version": "Elite V2"}');

END $$;

COMMIT;

-- Mensaje de éxito para el log de Supabase
SELECT '### LYNTRA OS: DEMO SEEDS APPLIED SUCCESSFULLY ###' as status;
