-- ==========================================
-- BRAIN IA - MOCK SEED DATA FOR UI TESTING
-- ==========================================
-- Este script inserta datos de prueba robustos para validar el Frontend
-- y los distintos estados de la UI (vacío, mensajes AI, threads largos, etc.)

-- 1. Asegurar limpieza (opcional, pero útil si se corre múltiple veces)
TRUNCATE TABLE public.brain_threads CASCADE;
TRUNCATE TABLE public.brain_messages CASCADE;
-- Nota: eth_companies y eth_users no se truncan porque son base del sistema

-- 2. Variables de entorno / Datos base (Asumimos que el MOCK del ERP tiene al menos estas entradas)
DO $$
DECLARE
    v_company_id UUID;
    v_user_cfo UUID;
    v_user_tesorero UUID;
    
    v_thread_general UUID;
    v_thread_alerts UUID;
    v_thread_empty UUID;
    v_thread_ai UUID;
    v_thread_direct UUID;
    
    v_msg_1 UUID;
    v_msg_2 UUID;
BEGIN
    -- Obtener o crear compañía
    SELECT id INTO v_company_id FROM public.eth_companies LIMIT 1;
    IF v_company_id IS NULL THEN
        INSERT INTO public.eth_companies (name) VALUES ('Acme Corp') RETURNING id INTO v_company_id;
    END IF;

    -- Obtener o crear usuarios
    SELECT id INTO v_user_cfo FROM public.eth_users WHERE email = 'cfo@acme.com';
    IF v_user_cfo IS NULL THEN
        INSERT INTO public.eth_users (email, full_name) VALUES ('cfo@acme.com', 'Carlos Fernández (CFO)') RETURNING id INTO v_user_cfo;
    END IF;
    
    SELECT id INTO v_user_tesorero FROM public.eth_users WHERE email = 'tesorero@acme.com';
    IF v_user_tesorero IS NULL THEN
        INSERT INTO public.eth_users (email, full_name) VALUES ('tesorero@acme.com', 'Teresa Silva (Tesorera)') RETURNING id INTO v_user_tesorero;
    END IF;

    -- 3. Crear Threads de diferentes tipos
    
    -- A) Canal general (Con varios mensajes y respuestas)
    INSERT INTO public.brain_threads (company_id, thread_type, title, is_private, created_by, last_message_at)
    VALUES (v_company_id, 'CHANNEL', 'general-tesoreria', false, v_user_cfo, now() - interval '1 hour')
    RETURNING id INTO v_thread_general;
    
    -- B) Canal de Alertas / Entity Room (Un solo mensaje de sistema)
    INSERT INTO public.brain_threads (company_id, thread_type, title, is_private, created_by, last_message_at, linked_entity_type, linked_entity_id)
    VALUES (v_company_id, 'ENTITY_ROOM', 'Risk Alerts', true, v_user_cfo, now() - interval '2 days', 'alert', gen_random_uuid())
    RETURNING id INTO v_thread_alerts;

    -- C) Canal Vacío (Para probar empty states)
    INSERT INTO public.brain_threads (company_id, thread_type, title, is_private, created_by)
    VALUES (v_company_id, 'CHANNEL', 'canal-nuevo-vacio', false, v_user_tesorero)
    RETURNING id INTO v_thread_empty;

    -- D) Sesión de IA (Mensajes de Copilot)
    INSERT INTO public.brain_threads (company_id, thread_type, title, is_private, created_by, last_message_at)
    VALUES (v_company_id, 'AI_SESSION', 'Eliza (AI Copilot)', true, v_user_cfo, now())
    RETURNING id INTO v_thread_ai;

    -- E) Mensaje Directo (Largo historial)
    INSERT INTO public.brain_threads (company_id, thread_type, title, is_private, created_by, last_message_at)
    VALUES (v_company_id, 'DIRECT', 'Charla CFO - Tesorera', true, v_user_tesorero, now() - interval '5 minutes')
    RETURNING id INTO v_thread_direct;

    -- 4. Añadir miembros
    INSERT INTO public.brain_thread_members (thread_id, user_id, member_role) VALUES
    (v_thread_general, v_user_cfo, 'OWNER'),
    (v_thread_general, v_user_tesorero, 'MEMBER'),
    
    (v_thread_alerts, v_user_cfo, 'OWNER'),
    
    (v_thread_empty, v_user_tesorero, 'OWNER'),
    
    (v_thread_ai, v_user_cfo, 'OWNER'),
    
    (v_thread_direct, v_user_cfo, 'MEMBER'),
    (v_thread_direct, v_user_tesorero, 'OWNER');

    -- 5. Insertar Mensajes
    
    -- Thread General: Múltiples mensajes
    INSERT INTO public.brain_messages (thread_id, sender_user_id, message_type, body_plain, created_at)
    VALUES (v_thread_general, v_user_cfo, 'TEXT', 'Buenos días. ¿Cómo vamos con la posición EUR de hoy?', now() - interval '3 hours')
    RETURNING id INTO v_msg_1;
    
    INSERT INTO public.brain_messages (thread_id, sender_user_id, message_type, body_plain, parent_message_id, created_at)
    VALUES (v_thread_general, v_user_tesorero, 'TEXT', 'Todo cubierto, acabo de enviar las transferencias internas.', v_msg_1, now() - interval '2 hours');
    
    INSERT INTO public.brain_messages (thread_id, sender_user_id, message_type, body_plain, created_at)
    VALUES (v_thread_general, null, 'SYSTEM', 'Se ha unido un nuevo miembro al canal.', now() - interval '1 hour');

    -- Thread Alertas: Mensaje de AI tipo alerta con metadata
    INSERT INTO public.brain_messages (thread_id, sender_user_id, message_type, body_plain, metadata, created_at)
    VALUES (v_thread_alerts, null, 'ALERT', 'ALERTA DE LIQUIDEZ: Brecha detectada en subsidiaria ES', '{"severity": "HIGH", "target_gap": 4500000}', now() - interval '2 days');

    -- Thread IA: AI Conversation
    INSERT INTO public.brain_messages (thread_id, sender_user_id, message_type, body_plain, created_at)
    VALUES (v_thread_ai, v_user_cfo, 'TEXT', '/forecast Mostrarme gaps proyectados a 7 días', now() - interval '10 minutes');
    
    INSERT INTO public.brain_messages (thread_id, sender_user_id, message_type, body, body_plain, metadata, created_at)
    VALUES (v_thread_ai, null, 'AI', '<h3>Análisis de Gaps Completado</h3><ul><li>Bankinter EUR: Buen saldo.</li><li>Santander USD: Gap esperado de $500k.</li></ul>', 'He analizado los flujos y detectado un futuro gap.', '{"ai_run_id": "mock-run-uuid"}', now() - interval '9 minutes');

    -- Thread Directo: Larga charla
    INSERT INTO public.brain_messages (thread_id, sender_user_id, message_type, body_plain, created_at)
    VALUES (v_thread_direct, v_user_tesorero, 'TEXT', '¿Viste el informe de saldos de ayer?', now() - interval '6 minutes');
    
    INSERT INTO public.brain_messages (thread_id, sender_user_id, message_type, body_plain, created_at)
    VALUES (v_thread_direct, v_user_cfo, 'TEXT', 'Sí. Me preocupa la concentración en Barclays.', now() - interval '5 minutes');

    -- 6. Insertar algo de Contexto (Linked entities en thread empty y alerts)
    INSERT INTO public.brain_linked_entities (company_id, thread_id, entity_type, entity_id, relation_type)
    VALUES (v_company_id, v_thread_alerts, 'alert', gen_random_uuid(), 'SOURCE');

END $$;
