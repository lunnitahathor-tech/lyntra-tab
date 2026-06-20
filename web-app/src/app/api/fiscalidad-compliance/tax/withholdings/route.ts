
import { NextRequest, NextResponse } from "next/server";
import { getTreasurySession } from "@/lib/treasury/session";
import { fiscalService } from "@/lib/treasury/services/fiscal.service";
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

        const { data, warnings } = await fiscalService.getWithholdingsStats(allowedCompanyIds, companyId);

        await logAudit({
            userId: (session as any).userId || 'SYSTEM',
            companyId: companyId || allowedCompanyIds[0] || null,
            action: "VIEW",
            resourceType: "fiscal_withholdings",
            resourceId: "summary",
            resourceName: "Retenciones Reales",
            details: `Consulta de retenciones reales acumuladas por periodo.`,
            status: "SUCCESS"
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
        console.error("❌ [API Withholdings Stats] Error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
