import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireAuth, guardPermission, guardCompanyAccess } from '@/lib/rbac';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        // RBAC: Requires analytics.view or fallback to users.manage
        if (guardPermission(user, 'admin', 'users.manage')) return guardPermission(user, 'admin', 'users.manage');

        const companyId = new URL(req.url).searchParams.get('company_id') || user.company_id;
        if (guardCompanyAccess(user, companyId)) return guardCompanyAccess(user, companyId);

        // Fetch Canonical Semantic Views
        const [liqRes, costRes] = await Promise.all([
            // Canonical Liquidity
            supabaseAdmin.from('v_canonical_liquidity').select('*').eq('company_id', companyId),
            // Canonical Automation Cost
            supabaseAdmin.from('v_canonical_automation_cost').select('*').eq('company_id', companyId)
        ]);

        const canonicals = {
            liquidity: liqRes.data || [],
            automation_cost: costRes.data || [],
        };

        // Static Catalog definitions metadata
        const catalog = [
            {
                code: 'KPI_LIQ_TOTAL',
                name: 'Liquidez Total',
                domain: 'Treasury',
                formula: 'SUM(v_canonical_liquidity.current_balance)',
                is_real: true,
                owner: 'Treasury Module'
            },
            {
                code: 'KPI_AUTO_COST',
                name: 'Coste Operacional Motor',
                domain: 'Automation / SRE',
                formula: 'SUM(v_canonical_automation_cost.estimated_cost_eur)',
                is_real: false, // Estimated
                owner: 'SRE / System'
            }
        ];

        return NextResponse.json({ success: true, catalog, data: canonicals });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
