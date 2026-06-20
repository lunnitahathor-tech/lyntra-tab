import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, hasPermission, guardCompanyAccess } from '@/lib/rbac';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { generateCSV, ExportColumn } from '@/lib/export/csv-engine';
import { logAudit } from '@/lib/audit';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET: Export data as CSV
 * Supports modules: treasury, forecast, fiscal, audit, products
 */
export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { searchParams } = new URL(req.url);
        const moduleName = searchParams.get("module");
        const companyId = searchParams.get("company_id");

        if (!moduleName) {
            return NextResponse.json({ error: "module parameter is required" }, { status: 400 });
        }

        // Company access guard
        const companyGuard = guardCompanyAccess(user, companyId);
        if (companyGuard) return companyGuard;

        const targetCompanyIds = (companyId && companyId !== "all")
            ? [companyId]
            : user.allowedCompanyIds;

        let csvContent = '';
        let filename = '';

        switch (moduleName) {
            case 'treasury': {
                const { data } = await supabaseAdmin
                    .from("bank_accounts")
                    .select("name, bank_name, iban, current_balance, currency, is_active")
                    .in("company_id", targetCompanyIds)
                    .order("bank_name");

                const columns: ExportColumn[] = [
                    { key: 'bank_name', label: 'Banco', format: 'text' },
                    { key: 'name', label: 'Cuenta', format: 'text' },
                    { key: 'iban', label: 'IBAN', format: 'text' },
                    { key: 'current_balance', label: 'Saldo', format: 'currency' },
                    { key: 'currency', label: 'Divisa', format: 'text' },
                    { key: 'is_active', label: 'Estado', format: 'text' },
                ];

                csvContent = generateCSV({
                    filename: 'tesoreria',
                    columns,
                    data: (data || []).map(d => ({ ...d, is_active: d.is_active ? 'Activa' : 'Inactiva' })),
                    title: 'Lyntra OS — Extracto de Tesorería',
                    subtitle: `Empresa: ${companyId || 'Todas'}`,
                });
                filename = 'lyntra_tesoreria';
                break;
            }

            case 'products': {
                const { data } = await supabaseAdmin
                    .from("eth_financial_products")
                    .select("name, product_type, amount_limit, current_exposure, currency, maturity_date, is_active")
                    .in("company_id", targetCompanyIds);

                const columns: ExportColumn[] = [
                    { key: 'name', label: 'Producto', format: 'text' },
                    { key: 'product_type', label: 'Tipo', format: 'text' },
                    { key: 'amount_limit', label: 'Límite', format: 'currency' },
                    { key: 'current_exposure', label: 'Exposición', format: 'currency' },
                    { key: 'currency', label: 'Divisa', format: 'text' },
                    { key: 'maturity_date', label: 'Vencimiento', format: 'date' },
                ];

                csvContent = generateCSV({
                    filename: 'productos',
                    columns,
                    data: data || [],
                    title: 'Lyntra OS — Inventario de Productos Financieros',
                });
                filename = 'lyntra_productos';
                break;
            }

            case 'audit': {
                const { data } = await supabaseAdmin
                    .from("eth_activity_log")
                    .select("action, details, entity_type, created_at, user_id")
                    .in("company_id", targetCompanyIds)
                    .order("created_at", { ascending: false })
                    .limit(500);

                const columns: ExportColumn[] = [
                    { key: 'created_at', label: 'Fecha', format: 'date' },
                    { key: 'action', label: 'Acción', format: 'text' },
                    { key: 'details', label: 'Detalle', format: 'text' },
                    { key: 'entity_type', label: 'Entidad', format: 'text' },
                    { key: 'user_id', label: 'Actor', format: 'text' },
                ];

                csvContent = generateCSV({
                    filename: 'auditoria',
                    columns,
                    data: data || [],
                    title: 'Lyntra OS — Log de Auditoría',
                });
                filename = 'lyntra_auditoria';
                break;
            }

            default:
                return NextResponse.json({ error: `Module '${moduleName}' not supported for export` }, { status: 400 });
        }

        // Audit the export itself
        await logAudit({
            userId: user.id!,
            action: 'DATA_EXPORT',
            entityId: moduleName,
            entityType: 'export',
            details: `Exportación CSV del módulo '${moduleName}' ejecutada.`,
            companyId: companyId || undefined
        });

        // Return CSV as file download
        return new NextResponse(csvContent, {
            headers: {
                'Content-Type': 'text/csv; charset=utf-8',
                'Content-Disposition': `attachment; filename="${filename}_${new Date().toISOString().split('T')[0]}.csv"`,
            },
        });

    } catch (error: any) {
        console.error('[EXPORT] ❌', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
