import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireAuth, guardPermission, guardCompanyAccess } from '@/lib/rbac';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (guardPermission(user, 'admin', 'users.manage')) return guardPermission(user, 'admin', 'users.manage');

        const companyId = new URL(req.url).searchParams.get('company_id') || user.company_id;
        if (guardCompanyAccess(user, companyId)) return guardCompanyAccess(user, companyId);

        // Fetch DQ Rules
        const { data: rules, error: rulesErr } = await supabaseAdmin.from('eth_dq_rules').select('*');
        
        // Fetch specific Incidents for company
        const { data: incidents, error: incErr } = await supabaseAdmin
            .from('eth_dq_incidents')
            .select(`
                *,
                rule:eth_dq_rules(description, severity, domain)
            `)
            .eq('company_id', companyId)
            .eq('status', 'OPEN');

        // Fallback if table doesn't exist yet
        if ((rulesErr && rulesErr.code === '42P01') || (incErr && incErr.code === '42P01')) {
             return NextResponse.json({ success: true, data: { rules: [], incidents: [], score: 100 }});
        }

        const openIncidents = incidents || [];
        const totalRules = rules?.length || 1;
        
        // Compute basic Score: starts at 100, drops by severity.
        let penalty = 0;
        openIncidents.forEach((i: any) => {
            const sev = i.rule?.severity;
            if (sev === 'CRITICAL') penalty += 15;
            else if (sev === 'WARNING') penalty += 5;
            else penalty += 2;
        });

        let score = 100 - penalty;
        if (score < 0) score = 0;

        return NextResponse.json({ 
            success: true, 
            data: { 
                rules: rules || [],
                incidents: openIncidents,
                score
            }
        });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
