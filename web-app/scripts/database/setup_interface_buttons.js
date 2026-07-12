const { Client } = require('pg');

async function main() {
    console.log("🚀 Iniciando configuración de la tabla profesional de botones (Lyntra OS)...");
    
    // Configuración basada en la información del usuario
    const config = {
        host: 'localhost',
        port: 5432,
        user: 'postgres',
        password: 'admin123',
        database: 'postgres', // Intentamos con la DB por defecto primero
    };

    const client = new Client(config);

    try {
        console.log(`📡 Conectando a PostgreSQL en ${config.host}:${config.port}...`);
        await client.connect();
        console.log("✅ Conexión establecida.");

        // SQL Profesional para la tabla de botones
        const sql = `
            -- Habilitar extensión para UUIDs
            CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

            -- Crear tabla de botones de interfaz
            CREATE TABLE IF NOT EXISTS "interface_buttons" (
                "id" UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
                "name" VARCHAR(100) UNIQUE NOT NULL,
                "label" VARCHAR(100) NOT NULL,
                "icon" VARCHAR(100),
                "path" VARCHAR(255) NOT NULL,
                "category" VARCHAR(50) DEFAULT 'navigation',
                "sort_order" INTEGER DEFAULT 0,
                "is_active" BOOLEAN DEFAULT TRUE,
                "permission" VARCHAR(50) DEFAULT 'viewer',
                "color" VARCHAR(100),
                "tooltip" TEXT,
                "metadata" JSONB,
                "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                "updated_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );

            -- Comentarios
            COMMENT ON TABLE "interface_buttons" IS 'Tabla profesional para la gestión dinámica de la interfaz Lyntra OS.';

            -- Índices
            CREATE INDEX IF NOT EXISTS "idx_buttons_category" ON "interface_buttons"("category");
            CREATE INDEX IF NOT EXISTS "idx_buttons_active" ON "interface_buttons"("is_active");

            -- Seed Inicial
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

        `;

        console.log("🛠️ Ejecutando DDL para 'interface_buttons'...");
        await client.query(sql);
        console.log("✅ Tabla 'interface_buttons' creada y poblada exitosamente.");

        // Verificar contenido
        const res = await client.query('SELECT count(*) FROM interface_buttons');
        console.log(`📊 Total de botones registrados: ${res.rows[0].count}`);

    } catch (err) {
        console.error("❌ ERROR al configurar la base de datos:");
        console.error(err.message);
        console.log("\n💡 Tip: Verifica que la base de datos 'postgres' exista y que el usuario tenga permisos.");
    } finally {
        await client.end();
    }
}

main();
