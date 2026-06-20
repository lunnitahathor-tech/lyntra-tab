
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/rbac';
import { supabaseAdmin } from '@/lib/supabase-admin';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const { searchParams } = new URL(req.url);
        const companyId = searchParams.get("companyId");

        // 1. Count Loans
        let loansQuery = supabaseAdmin
            .from("eth_financial_products")
            .select("id", { count: 'exact', head: true })
            .eq("product_type", "LOAN");
        
        if (companyId && companyId !== "all") {
            loansQuery = loansQuery.eq("company_id", companyId);
        } else {
            loansQuery = loansQuery.in("company_id", user.allowedCompanyIds || []);
        }
        const { count: loanCount } = await loansQuery;

        // 2. AI Confidence (Success rate from brain_ai_runs — efficient count-only queries)
        let aiTotalQuery = supabaseAdmin
            .from("brain_ai_runs")
            .select("id", { count: 'exact', head: true });
        
        let aiSuccessQuery = supabaseAdmin
            .from("brain_ai_runs")
            .select("id", { count: 'exact', head: true })
            .eq("status", "COMPLETED");
        
        if (companyId && companyId !== "all") {
            aiTotalQuery = aiTotalQuery.eq("company_id", companyId);
            aiSuccessQuery = aiSuccessQuery.eq("company_id", companyId);
        } else {
            aiTotalQuery = aiTotalQuery.in("company_id", user.allowedCompanyIds || []);
            aiSuccessQuery = aiSuccessQuery.in("company_id", user.allowedCompanyIds || []);
        }
        
        const [{ count: totalRuns }, { count: successRuns }] = await Promise.all([aiTotalQuery, aiSuccessQuery]);
        const aiConfidence = (totalRuns || 0) > 0 ? ((successRuns || 0) / (totalRuns || 1)) * 100 : 99.9;


        // 3. System Health (Mocked for now but could be based on DB connection activity)
        const systemHealth = "Operativo";

        return NextResponse.json({
            success: true,
            data: {
                loanCount: loanCount || 0,
                aiConfidence: aiConfidence.toFixed(1),
                systemHealth
            }
        });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
