const { Client } = require('pg');

async function main() {
    console.log("Starting pg client for RLS...");
    const client = new Client({
        connectionString: "postgresql://postgres.frzccpazdqxkiwzdbsnn:Pescadogatuno@aws-1-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require"
    });

    try {
        await client.connect();

        console.log("1. Creando funciones helpers de contexto...");
        await client.query(`
            CREATE OR REPLACE FUNCTION public.current_app_user_id() RETURNS UUID AS $$
            DECLARE
                v_uid UUID;
            BEGIN
                -- Intenta primero auth.uid() de Supabase
                v_uid := auth.uid();
                IF v_uid IS NOT NULL THEN
                    RETURN v_uid;
                END IF;

                -- Intenta leer el set_config (usado por backend)
                BEGIN
                    v_uid := NULLIF(current_setting('app.user_id', true), '')::UUID;
                EXCEPTION WHEN OTHERS THEN
                    v_uid := NULL;
                END;

                RETURN v_uid;
            END;
            $$ LANGUAGE plpgsql STABLE SECURITY DEFINER;
        `);

        await client.query(`
            CREATE OR REPLACE FUNCTION public.user_has_company_access(target_company_id UUID) RETURNS BOOLEAN AS $$
            BEGIN
                RETURN EXISTS (
                    SELECT 1 FROM public.eth_user_companies
                    WHERE user_id = public.current_app_user_id()
                      AND company_id = target_company_id
                );
            END;
            $$ LANGUAGE plpgsql STABLE SECURITY DEFINER;
        `);

        await client.query(`
            CREATE OR REPLACE FUNCTION public.user_has_company_write_access(target_company_id UUID) RETURNS BOOLEAN AS $$
            BEGIN
                RETURN EXISTS (
                    SELECT 1 FROM public.eth_user_companies
                    WHERE user_id = public.current_app_user_id()
                      AND company_id = target_company_id
                      -- Asume que roles que no son 'viewer'/'read_only' tienen config operativa
                      AND role_in_co NOT IN ('viewer', 'read_only', 'guest')
                );
            END;
            $$ LANGUAGE plpgsql STABLE SECURITY DEFINER;
        `);

        console.log("2. Habilitando RLS...");
        const tables = [
            'eth_user_companies',
            'eth_companies',
            'eth_bank_transactions',
            'eth_reconciliations',
            'cf_forecast_lines'
        ];

        for (const t of tables) {
            await client.query(`ALTER TABLE public.${t} ENABLE ROW LEVEL SECURITY;`);
        }

        console.log("3. Creando Políticas...");

        // eth_user_companies
        await client.query(`DROP POLICY IF EXISTS "Select own memberships" ON public.eth_user_companies`);
        await client.query(`
            CREATE POLICY "Select own memberships" ON public.eth_user_companies
            FOR SELECT USING (user_id = public.current_app_user_id())
        `);

        // eth_companies
        await client.query(`DROP POLICY IF EXISTS "Select allowed companies" ON public.eth_companies`);
        await client.query(`
            CREATE POLICY "Select allowed companies" ON public.eth_companies
            FOR SELECT USING (public.user_has_company_access(id))
        `);
        // Evitamos mutación de update: no pueden cambiar company_id o group_id, que es la misma ID
        // RLS no previene updates de columnas en Postgres 14+ fácilmente sin checks, pero la policy general aplica.

        // eth_bank_transactions
        await client.query(`DROP POLICY IF EXISTS "Select bank tx allowed" ON public.eth_bank_transactions`);
        await client.query(`
            CREATE POLICY "Select bank tx allowed" ON public.eth_bank_transactions
            FOR SELECT USING (public.user_has_company_access(company_id))
        `);
        await client.query(`DROP POLICY IF EXISTS "Insert bank tx allowed" ON public.eth_bank_transactions`);
        await client.query(`
            CREATE POLICY "Insert bank tx allowed" ON public.eth_bank_transactions
            FOR INSERT WITH CHECK (public.user_has_company_access(company_id))
        `);
        await client.query(`DROP POLICY IF EXISTS "Update bank tx allowed" ON public.eth_bank_transactions`);
        await client.query(`
            CREATE POLICY "Update bank tx allowed" ON public.eth_bank_transactions
            FOR UPDATE USING (public.user_has_company_access(company_id)) 
            WITH CHECK (public.user_has_company_access(company_id))
        `);

        // eth_reconciliations
        await client.query(`DROP POLICY IF EXISTS "Select recos allowed" ON public.eth_reconciliations`);
        await client.query(`
            CREATE POLICY "Select recos allowed" ON public.eth_reconciliations
            FOR SELECT USING (public.user_has_company_access(company_id))
        `);
        await client.query(`DROP POLICY IF EXISTS "Insert recos allowed" ON public.eth_reconciliations`);
        await client.query(`
            CREATE POLICY "Insert recos allowed" ON public.eth_reconciliations
            FOR INSERT WITH CHECK (public.user_has_company_write_access(company_id))
        `);
        await client.query(`DROP POLICY IF EXISTS "Update recos allowed" ON public.eth_reconciliations`);
        await client.query(`
            CREATE POLICY "Update recos allowed" ON public.eth_reconciliations
            FOR UPDATE USING (public.user_has_company_write_access(company_id)) 
            WITH CHECK (public.user_has_company_write_access(company_id))
        `);
        // NO DELETE POLICY -> defaults to denied

        // cf_forecast_lines
        await client.query(`DROP POLICY IF EXISTS "Select forecast allowed" ON public.cf_forecast_lines`);
        await client.query(`
            CREATE POLICY "Select forecast allowed" ON public.cf_forecast_lines
            FOR SELECT USING (public.user_has_company_access(company_id))
        `);
        await client.query(`DROP POLICY IF EXISTS "Insert forecast allowed" ON public.cf_forecast_lines`);
        await client.query(`
            CREATE POLICY "Insert forecast allowed" ON public.cf_forecast_lines
            FOR INSERT WITH CHECK (public.user_has_company_write_access(company_id))
        `);
        await client.query(`DROP POLICY IF EXISTS "Update forecast allowed" ON public.cf_forecast_lines`);
        await client.query(`
            CREATE POLICY "Update forecast allowed" ON public.cf_forecast_lines
            FOR UPDATE USING (public.user_has_company_write_access(company_id)) 
            WITH CHECK (public.user_has_company_write_access(company_id))
        `);
        // NO DELETE POLICY -> defaults to denied (salvo superadmin o rol de backend)

        console.log("✅ RLS endurecido para Producción.");

    } catch (e) {
        console.error("ERROR aplicando RLS:", e);
    } finally {
        await client.end();
    }
}

main();
