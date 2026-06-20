
import { NextRequest, NextResponse } from "next/server";
import { liquidityService } from "@/lib/treasury/services/liquidity.service";
import { getCompanyIds } from "@/lib/api-v2";
import { getTenantClientFromRequest } from "@/lib/server-tenant-client";
import { tenantRequiredResponse } from "@/lib/api-response";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    const { tenantId, supabase: supabaseTenant } = await getTenantClientFromRequest(req);
    if (!tenantId || !supabaseTenant) return tenantRequiredResponse();

    // Use tenantId as companyId for scope if needed, or user from JWT
    const userId = (req as any).user?.id; // Assuming middleware populates it

    try {
        const { searchParams } = new URL(req.url);
        const filterCompanyId = searchParams.get("company_id");

        // Use the new standard helper for company context
        const allowedCompanyIds = userId ? await getCompanyIds(userId, filterCompanyId || undefined) : [tenantId];

        if (allowedCompanyIds.length === 0) {
            return NextResponse.json({
                kpis: { totalBalance: 0, accountCount: 0, lastUpdate: null },
                accounts: []
            });
        }

        const { data: summary } = await liquidityService.getSummary(supabaseTenant, allowedCompanyIds, filterCompanyId || undefined);

        // Map to what the frontend expects
        const kpis = {
            totalBalance: summary?.available_cash || 0,
            accountCount: summary?.accounts?.length || 0,
            lastUpdate: summary?.last_updated || null
        };

        return NextResponse.json({
            kpis,
            accounts: summary?.accounts || [],
            metadata: {
                scope: filterCompanyId ? 'COMPANY' : 'GLOBAL',
                company_ids: allowedCompanyIds
            }
        });

    } catch (error) {
        console.error("[global-position] Error:", error);
        return NextResponse.json(
            { error: "Error interno al calcular posición global" },
            { status: 500 }
        );
    }
}
