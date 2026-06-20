
import { NextRequest, NextResponse } from "next/server";
import { requireAuth, rbacUnauthorized } from "@/lib/rbac";
import { workingCapitalService } from "@/lib/treasury/services/working-capital.service";
import { getCompanyIds } from "@/lib/api-v2";
import { logAudit } from "@/lib/audit";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    try {
        const { searchParams } = new URL(req.url);
        const filterCompanyId = searchParams.get("company_id");

        const allowedCompanyIds = await getCompanyIds(user.id, filterCompanyId || undefined);

        const { data: stats } = await workingCapitalService.getStats(allowedCompanyIds, filterCompanyId || undefined);

        await logAudit({
            userId: user.id,
            companyId: filterCompanyId || (allowedCompanyIds.length === 1 ? allowedCompanyIds[0] : null),
            action: "VIEW",
            resourceType: "working_capital",
            resourceId: "dashboard",
            resourceName: "Dashboard de Capital Circulante",
            details: `Consulta de KPIs y Aging (${filterCompanyId ? 'Empresa' : 'Consolidado'})`,
            status: "SUCCESS"
        });

        return NextResponse.json({
            success: true,
            data: stats
        });

    } catch (error: any) {
        console.error("[WorkingCapital API] Error:", error);
        return NextResponse.json(
            { success: false, error: "Error interno al procesar capital circulante" },
            { status: 500 }
        );
    }
}
