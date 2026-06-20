-- =============================================================================
-- 99_SEED_CLEAN_AND_FILL_COMPANIES.sql
-- 1. LIMPIEZA: Elimina empresas con CIFs conflictivos para evitar error 23505.
-- 2. SEED: Inserta Empresas (Minimalista: sin tax_regime).
-- 3. LINK: Vincula al usuario.
-- =============================================================================

BEGIN;

SELECT pg_advisory_xact_lock(hashtext('lyntra:seed:clean_fill'));

DO $BODY$
DECLARE
    target_table text;
    
    -- Detección de columnas
    has_code boolean; has_company_code boolean; 
    has_legal_name boolean; has_is_active boolean; has_cif boolean;

    -- Construcción dinámica
    cols text; vals text; conflict_field text; sql_exec text;
    
    -- Variables para vinculación
    v_user_id uuid;
    v_co1_id uuid; v_co2_id uuid;
    sql_get_id text;
BEGIN
    RAISE NOTICE '--- FASE 1: LIMPIEZA DE CONFLICTOS ---';

    -- 1. DETECTAR TABLA
    IF to_regclass('public.eth_companies') IS NOT NULL THEN target_table := 'public.eth_companies';
    ELSIF to_regclass('public.companies') IS NOT NULL THEN target_table := 'public.companies';
    ELSE RAISE EXCEPTION 'No se encontró tabla de empresas.'; END IF;

    -- 2. DETECTAR COLUMNAS
    SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name=split_part(target_table,'.',2) AND column_name='code') INTO has_code;
    SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name=split_part(target_table,'.',2) AND column_name='company_code') INTO has_company_code;
    SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name=split_part(target_table,'.',2) AND column_name='legal_name') INTO has_legal_name;
    SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name=split_part(target_table,'.',2) AND column_name='is_active') INTO has_is_active;
    SELECT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name=split_part(target_table,'.',2) AND column_name='cif') INTO has_cif;

    -- 3. BORRAR DATOS ANTIGUOS CONFLICTIVOS (Crucial para error 23505)
    -- Primero borramos los vínculos en user_companies para no romper FKs
    IF to_regclass('public.eth_user_companies') IS NOT NULL THEN
        IF has_cif THEN
            EXECUTE format('DELETE FROM public.eth_user_companies WHERE company_id IN (SELECT id FROM %s WHERE cif IN (''B12345678'', ''A87654321''))', target_table);
        END IF;
    END IF;

    -- Ahora borramos las empresas conflictivas
    IF has_cif THEN
        EXECUTE format('DELETE FROM %s WHERE cif IN (''B12345678'', ''A87654321'')', target_table);
        RAISE NOTICE 'Empresas antiguas con mismo CIF eliminadas.';
    END IF;


    RAISE NOTICE '--- FASE 2: INSERCIÓN LIMPIA ---';

    -- 4. DETERMINAR CAMPO IDENTIFICADOR
    IF has_code THEN conflict_field := 'code';
    ELSIF has_company_code THEN conflict_field := 'company_code';
    ELSE conflict_field := 'name'; END IF;

    -- --- EMPRESA 1 ---
    cols := 'name'; vals := '''Lyntra Demo Retail''';

    IF has_code THEN cols := cols || ', code'; vals := vals || ', ''LYN-RET-01''';
    ELSIF has_company_code THEN cols := cols || ', company_code'; vals := vals || ', ''LYN-RET-01'''; END IF;

    IF has_legal_name THEN cols := cols || ', legal_name'; vals := vals || ', ''Lyntra Retail S.L.'''; END IF;
    IF has_cif        THEN cols := cols || ', cif';        vals := vals || ', ''B12345678'''; END IF;
    IF has_is_active  THEN cols := cols || ', is_active';  vals := vals || ', true'; END IF;
    -- Nota: NO enviamos tax_regime para evitar error 23514

    sql_exec := format('INSERT INTO %s (%s) VALUES (%s) ON CONFLICT (%I) DO NOTHING', target_table, cols, vals, conflict_field);
    EXECUTE sql_exec;

    -- --- EMPRESA 2 ---
    cols := 'name'; vals := '''Lyntra Demo Logistics''';

    IF has_code THEN cols := cols || ', code'; vals := vals || ', ''LYN-LOG-02''';
    ELSIF has_company_code THEN cols := cols || ', company_code'; vals := vals || ', ''LYN-LOG-02'''; END IF;

    IF has_legal_name THEN cols := cols || ', legal_name'; vals := vals || ', ''Global Logistics S.A.'''; END IF;
    IF has_cif        THEN cols := cols || ', cif';        vals := vals || ', ''A87654321'''; END IF;
    IF has_is_active  THEN cols := cols || ', is_active';  vals := vals || ', true'; END IF;

    sql_exec := format('INSERT INTO %s (%s) VALUES (%s) ON CONFLICT (%I) DO NOTHING', target_table, cols, vals, conflict_field);
    EXECUTE sql_exec;


    RAISE NOTICE '--- FASE 3: VINCULACIÓN ---';

    -- 5. RECUPERAR IDS
    IF has_code THEN sql_get_id := format('SELECT id FROM %s WHERE code = $1 LIMIT 1', target_table);
    ELSIF has_company_code THEN sql_get_id := format('SELECT id FROM %s WHERE company_code = $1 LIMIT 1', target_table);
    ELSE sql_get_id := format('SELECT id FROM %s WHERE name = $1 LIMIT 1', target_table); END IF;

    IF has_code OR has_company_code THEN
        EXECUTE sql_get_id USING 'LYN-RET-01' INTO v_co1_id;
        EXECUTE sql_get_id USING 'LYN-LOG-02' INTO v_co2_id;
    ELSE
        EXECUTE sql_get_id USING 'Lyntra Demo Retail' INTO v_co1_id;
        EXECUTE sql_get_id USING 'Lyntra Demo Logistics' INTO v_co2_id;
    END IF;

    -- Obtener usuario
    SELECT id INTO v_user_id FROM public.eth_users LIMIT 1;
    IF v_user_id IS NULL THEN v_user_id := auth.uid(); END IF;

    -- Insertar vínculo
    IF to_regclass('public.eth_user_companies') IS NOT NULL AND v_co1_id IS NOT NULL THEN
        INSERT INTO public.eth_user_companies (user_id, company_id, role_in_co, status)
        VALUES 
            (v_user_id, v_co1_id, 'OWNER', 'ACTIVE'),
            (v_user_id, v_co2_id, 'ADMIN', 'ACTIVE')
        ON CONFLICT DO NOTHING;
        
        RAISE NOTICE '¡FIN! Empresas creadas y usuario % vinculado.', v_user_id;
    END IF;

END $BODY$;

COMMIT;