import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireAuth, guardCompanyAccess } from '@/lib/rbac';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        
        // This is a dynamic health check. The tenant limits are fetched and compared with actual stats 
        // to restrict user generation, automated loops or large payload exports.
        const companyId = new URL(req.url).searchParams.get('company_id') || user.company_id;
        if (guardCompanyAccess(user, companyId)) return guardCompanyAccess(user, companyId);
        
        // Find Tenant holding the company
        const { data: cData } = await supabaseAdmin.from('eth_companies').select('tenant_id').eq('id', companyId).single();
        if (!cData || !cData.tenant_id) throw new Error("Entity is orphaned without a valid Tenant Provider.");

        const { data: subData, error: subErr } = await supabaseAdmin
            .from('eth_subscriptions')
            .select(`
                seats_limit,
                status,
                plan:eth_plans(name, included_limits, included_modules)
            `)
            .eq('tenant_id', cData.tenant_id)
            .eq('status', 'ACTIVE')
            .single();

        // Count real users mapped
        const { count: currentSeats } = await supabaseAdmin
            .from('eth_users')
            .select('*', { count: 'exact', head: true })
            .eq('company_id', companyId);

        if (subErr || !subData) {
            return NextResponse.json({ 
                success: true, 
                data: {
                    active: false,
                    reason: "No ACTIVE subscription found for this Tenant. Contact Support."
                 } 
            });
        }

        return NextResponse.json({ 
            success: true, 
            data: {
               active: true,
               commercial_status: subData.status,
               plan: subData.plan,
               seats_contracted: subData.seats_limit,
               seats_used: currentSeats || 0,
               is_seats_exceeded: (currentSeats || 0) >= subData.seats_limit
            }
        });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
