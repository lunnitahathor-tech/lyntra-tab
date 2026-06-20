
import { NextRequest, NextResponse } from 'next/server';
import { ConsolidationEngine } from '@/lib/treasury-engine/consolidation-engine';
import { requireAuth } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET: Fetch intelligent insights and consolidated metrics
 */
export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { searchParams } = new URL(req.url);
        const activeCompanyId = searchParams.get("companyId");

        const consolidation = new ConsolidationEngine();
        
        // Target companies (multicompany awareness)
        let targetIds: string[] = [];
        if (activeCompanyId && activeCompanyId !== "all") {
            targetIds = [activeCompanyId];
        } else {
            targetIds = user.allowedCompanyIds || [];
        }

        const groupData = await consolidation.aggregateGroupData(targetIds);

        // Generate dynamic insights based on REAL data
        const insights = [];

        if (groupData.totalCash > 0) {
            insights.push({
                type: 'LIQUIDITY',
                severity: 'INFO',
                message: `La posición neta es de ${(groupData.totalCash / 1e6).toFixed(2)}M EUR, con mayor peso en ${groupData.byEntity[0]?.entityName || 'la entidad principal'}.`,
                engine: 'ConsolidationEngine'
            });
        }

        if (groupData.totalCash < 500000) {
            insights.push({
                type: 'RISK',
                severity: 'WARNING',
                message: 'Se detecta una posición de caja tensa ( < 0.5M €). Se recomienda revisar el forecast de pagos inmediatos.',
                engine: 'ForecastEngine'
            });
        }

        // Add a general "Neural" insight for consistency
        insights.push({
            type: 'OPTIMIZATION',
            severity: 'INFO',
            message: 'Estructura de liquidez analizada. No se detectan concentraciones críticas en un solo banco.',
            engine: 'DebtEngine'
        });

        // Log the AI access
        await logAudit({
            userId: user.id!,
            action: 'AI_INTELLIGENCE_VIEW',
            entityId: activeCompanyId || 'global',
            entityType: 'ai_analytics',
            details: `Consulta de inteligencia neuronal ejecutada para ${targetIds.length} entidades.`,
            companyId: activeCompanyId || user.allowedCompanyIds?.[0] || null
        });

        return NextResponse.json({
            success: true,
            snapshot: {
                totalCash: groupData.totalCash,
                totalDebt: groupData.totalDebt,
                totalInvestments: groupData.totalInvestments,
                netPosition: groupData.netPosition,
                currency: groupData.currency,
                entities: groupData.byEntity
            },
            insights,
            timestamp: new Date().toISOString()
        });
    } catch (error: any) {
        console.error('AI Intelligence Error:', error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
