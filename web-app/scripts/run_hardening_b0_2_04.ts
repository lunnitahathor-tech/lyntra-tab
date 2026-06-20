import { getPrismaAdmin } from "../src/lib/db";

async function runHardening() {
    const prisma = getPrismaAdmin();
    console.log("Starting B0.2-04 Hardening...");

    try {
        // 1. Añadir campos de trazabilidad a eth_reconciliations
        await prisma.$executeRawUnsafe(`
      ALTER TABLE public.eth_reconciliations 
      ADD COLUMN IF NOT EXISTS matched_by UUID, -- Reference to eth_users(id), but using direct check
      ADD COLUMN IF NOT EXISTS matched_at TIMESTAMPTZ,
      ADD COLUMN IF NOT EXISTS reverted_by UUID,
      ADD COLUMN IF NOT EXISTS reverted_at TIMESTAMPTZ,
      ADD COLUMN IF NOT EXISTS revert_reason TEXT,
      ADD COLUMN IF NOT EXISTS reviewed_by UUID,
      ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ,
      ADD COLUMN IF NOT EXISTS decision_source TEXT,
      ADD COLUMN IF NOT EXISTS batch_id TEXT;
    `);
        console.log("✅ Columnas de trazabilidad añadidas a eth_reconciliations.");

        // 2. Crear índices únicos parciales para prevenir "Double Match" 
        // PostgreSQL permite partial indexes para forzar que solo haya un match activo 
        await prisma.$executeRawUnsafe(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_eth_reconciliations_active_movement 
      ON public.eth_reconciliations (movement_id) 
      WHERE (status IN ('MATCHED_AUTO', 'MATCHED_MANUAL'));
    `);
        console.log("✅ Partial Unique Index en movement_id aplicado.");

        await prisma.$executeRawUnsafe(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_eth_reconciliations_active_target 
      ON public.eth_reconciliations (target_id) 
      WHERE (status IN ('MATCHED_AUTO', 'MATCHED_MANUAL'));
    `);
        console.log("✅ Partial Unique Index en target_id aplicado.");

        // 3. Crear tabla de Eventos/Auditoría
        await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS public.eth_reconciliation_events (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        reconciliation_id UUID NOT NULL REFERENCES public.eth_reconciliations(id) ON DELETE CASCADE,
        event_type TEXT NOT NULL,
        from_status TEXT,
        to_status TEXT,
        performed_by UUID,
        performed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        payload JSONB
      );
    `);

        await prisma.$executeRawUnsafe(`
      CREATE INDEX IF NOT EXISTS idx_eth_reconciliation_events_reco_id 
      ON public.eth_reconciliation_events (reconciliation_id);
    `);
        console.log("✅ Tabla eth_reconciliation_events creada (o ya existía).");

        console.log("🎉 B0.2-04 DDL Hardening ejecutado con éxito.");

    } catch (error) {
        console.error("❌ Error ejecutando Hardening:", error);
    } finally {
        await prisma.$disconnect();
    }
}

runHardening();
