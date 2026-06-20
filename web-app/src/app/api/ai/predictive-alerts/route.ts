
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/rbac';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { logAudit } from '@/lib/audit';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET: Analizar y devolver alertas predictivas reales
 */
export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { searchParams } = new URL(req.url);
        const companyId = searchParams.get("companyId");

        if (!companyId) return NextResponse.json({ error: "Company ID is required" }, { status: 400 });

        // 1. Fetch real balances
        const { data: accounts } = await supabaseAdmin
            .from("bank_accounts")
            .select("current_balance, name, currency")
            .eq("company_id", companyId)
            .eq("is_active", true);

        const totalBalance = (accounts || []).reduce((sum, a) => sum + (Number(a.current_balance) || 0), 0);

        // 2. Fetch critical tasks (future payments)
        const { data: tasks } = await supabaseAdmin
            .from("eth_kanban_tasks")
            .select("*")
            .eq("company_id", companyId)
            .eq("status", "TODO")
            .ilike("title", "%pago%");

        const alerts = [];

        // Logic: If total balance < 50,000, trigger alert
        if (totalBalance < 50000) {
            alerts.push({
                id: 'AL-001',
                type: 'CRITICAL',
                title: 'Tensión de Liquidez Extrema',
                description: `Saldos consolidados por debajo del umbral de seguridad (Actual: ${totalBalance.toLocaleString()} EUR).`,
                category: 'Caja'
            });
        }

        // Logic: If there are many pending payments
        if ((tasks || []).length > 3) {
            alerts.push({
                id: 'AL-002',
                type: 'WARNING',
                title: 'Acumulación de Pagos Pendientes',
                description: `Se detectan ${(tasks || []).length} tareas de pago en el Kanban sin ejecutar. Riesgo de recargos.`,
                category: 'Operativa'
            });
        }

        // 3. Fiscal deadlines check — upcoming obligations from forecast
        const { data: upcomingForecast } = await supabaseAdmin
            .from("cf_forecast_lines")
            .select("amount, due_date, driver_type")
            .eq("company_id", companyId)
            .gte("due_date", new Date().toISOString().split('T')[0])
            .lte("due_date", new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0])
            .order("due_date", { ascending: true })
            .limit(5);

        if ((upcomingForecast || []).length > 0) {
            const totalDue = (upcomingForecast || []).reduce((s, f) => s + Math.abs(Number(f.amount) || 0), 0);
            alerts.push({
                id: 'AL-003',
                type: totalDue > totalBalance * 0.5 ? 'WARNING' : 'INFO',
                title: `${(upcomingForecast || []).length} Compromisos en 7 Días`,
                description: `Total comprometido: ${totalDue.toLocaleString()} EUR. Asegure cobertura de caja antes de vencimiento.`,
                category: 'Forecast'
            });
        }

        // 4. Unreconciled transactions check
        const { count: unreconciledCount } = await supabaseAdmin
            .from("bank_transactions")
            .select("id", { count: 'exact', head: true })
            .eq("company_id", companyId)
            .eq("is_reconciled", false);

        if ((unreconciledCount || 0) > 10) {
            alerts.push({
                id: 'AL-004',
                type: 'INFO',
                title: 'Movimientos Sin Conciliar',
                description: `Se detectan ${unreconciledCount} transacciones bancarias pendientes de conciliación. Riesgo de descuadre en cierre.`,
                category: 'Conciliación'
            });
        }

        await logAudit({
            userId: user.id!,
            action: 'AI_ALERTS_SCAN',
            entityId: companyId,
            entityType: 'ai_predictive',
            details: `Escaneo neuronal de riesgos completado. ${alerts.length} alertas detectadas.`,
            companyId
        });

        return NextResponse.json({ success: true, data: alerts });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
