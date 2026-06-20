
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/rbac';
import { ConsolidationEngine } from '@/lib/treasury-engine/consolidation-engine';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const consolidation = new ConsolidationEngine();
        
        // As an admin/consolidator, we might want to see all companies or just the allowed ones
        const groupData = await consolidation.aggregateGroupData(user.allowedCompanyIds || []);

        return NextResponse.json({
            success: true,
            data: groupData
        });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
