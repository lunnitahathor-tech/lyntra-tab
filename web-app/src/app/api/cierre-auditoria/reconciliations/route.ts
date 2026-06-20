
import { NextRequest, NextResponse } from "next/server";
import { getTreasurySession } from "@/lib/treasury/session";
import { closingService } from "@/lib/treasury/services/closing.service";
import { logAudit } from "@/lib/audit";
import { GDate } from "@/lib/globals";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    try {
        const session = await getTreasurySession(req);
        if (!session.email) {
            return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
        }

        const { allowedCompanyIds } = session;
        const { searchParams } = new URL(req.url);
        const companyId = searchParams.get("company_id") || undefined;

        const { data, warnings } = await closingService.getReconciliations(allowedCompanyIds, companyId);

        await logAudit({
            userId: (session as any).userId || 'SYSTEM',
            company_id: companyId || allowedCompanyIds[0] || null,
            action: "VIEW",
            resourceType: "closing_reconciliation",
            resourceId: "current",
            resourceName: "Reconciliación de Cierre",
            details: `Consulta de desviaciones y cruces de tesorería para cierre.`,
            result: "SUCCESS"
        });

        return NextResponse.json({ 
            success: true, 
            data,
            meta: {
                generated_at: (new GDate() as any).toISOString(),
                warnings: warnings.length > 0 ? warnings : undefined
            }
        });
    } catch (error: any) {
        console.error("❌ [API Closing Reconciliation] Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
