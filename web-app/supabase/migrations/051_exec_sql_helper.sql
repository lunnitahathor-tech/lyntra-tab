-- =============================================================================
-- EXEC_SQL HELPER (ONLY FOR MIGRATIONS / SUPERADMIN BYPASS)
-- =============================================================================

CREATE OR REPLACE FUNCTION public.exec_sql(sql_query text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    EXECUTE sql_query;
END;
$$;
