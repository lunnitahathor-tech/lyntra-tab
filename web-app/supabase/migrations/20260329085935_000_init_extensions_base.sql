BEGIN;

SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '120s';
SET LOCAL search_path = public;

DO $$
BEGIN
  BEGIN
    CREATE EXTENSION IF NOT EXISTS "pgcrypto";
  EXCEPTION WHEN insufficient_privilege THEN
  END;

  BEGIN
    CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
  EXCEPTION WHEN insufficient_privilege THEN
  END;

  BEGIN
    CREATE EXTENSION IF NOT EXISTS "pg_trgm";
  EXCEPTION WHEN insufficient_privilege THEN
  END;
END $$;

CREATE OR REPLACE FUNCTION public.eth_uuid()
RETURNS uuid
LANGUAGE plpgsql
VOLATILE
AS $$
BEGIN
  IF to_regprocedure('public.gen_random_uuid()') IS NOT NULL THEN
    RETURN public.gen_random_uuid();
  END IF;

  IF to_regprocedure('public.uuid_generate_v4()') IS NOT NULL THEN
    RETURN public.uuid_generate_v4();
  END IF;

  BEGIN
    CREATE EXTENSION IF NOT EXISTS "pgcrypto";
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;

  IF to_regprocedure('public.gen_random_uuid()') IS NOT NULL THEN
    RETURN public.gen_random_uuid();
  END IF;

  BEGIN
    CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;

  IF to_regprocedure('public.uuid_generate_v4()') IS NOT NULL THEN
    RETURN public.uuid_generate_v4();
  END IF;

  RAISE EXCEPTION 'No UUID generator available (pgcrypto or uuid-ossp).';
END;
$$;

COMMIT;