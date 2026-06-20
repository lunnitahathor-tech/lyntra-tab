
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
        const type = (searchParams.get("type") || "CLIENT").toUpperCase() as 'CLIENT' | 'SUPPLIER';
        const filterCompanyId = searchParams.get("company_id");

        const allowedCompanyIds = await getCompanyIds(user.id, filterCompanyId || undefined);

        const { data: counterparties } = await workingCapitalService.getCounterparties(
            allowedCompanyIds, 
            type,
            filterCompanyId || undefined
        );

        await logAudit({
            userId: user.id,
            companyId: filterCompanyId || (allowedCompanyIds.length === 1 ? allowedCompanyIds[0] : null),
            action: "VIEW",
            resourceType: "counterparties",
            resourceId: type,
            resourceName: `Listado de ${type === 'CLIENT' ? 'Clientes' : 'Proveedores'}`,
            details: `Consulta de maestros operativa (${type})`,
            status: "SUCCESS"
        });

        return NextResponse.json({
            success: true,
            data: counterparties
        });

    } catch (error: any) {
        console.error("[Counterparties API] Error:", error);
        return NextResponse.json(
            { success: false, error: "Error al listar contrapartes" },
            { status: 500 }
        );
    }
}
