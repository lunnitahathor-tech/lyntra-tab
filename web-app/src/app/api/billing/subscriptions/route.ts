import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireAuth, guardPermission } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (guardPermission(user, 'admin', 'users.manage')) return guardPermission(user, 'admin', 'users.manage');

        const { data, error } = await supabaseAdmin
            .from('eth_subscriptions')
            .select(`
                *,
                tenant:eth_tenants(name, status),
                plan:eth_plans(name, base_price, currency)
            `)
            .order('created_at', { ascending: false });

        if (error) {
             if (error.code === '42P01') return NextResponse.json({ success: true, data: [] });
             throw new Error(error.message);
        }

        return NextResponse.json({ success: true, data: data || [] });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        if (guardPermission(user, 'admin', 'users.manage')) return guardPermission(user, 'admin', 'users.manage');

        const { tenant_id, plan_id, seats_limit } = await req.json();

        // Prevent Duplicate Actives
        await supabaseAdmin.from('eth_subscriptions').update({ status: 'CANCELLED' }).eq('tenant_id', tenant_id);

        // 1. Assign New Subscription
        const { data: sub, error: subErr } = await supabaseAdmin
            .from('eth_subscriptions')
            .insert({
                tenant_id,
                plan_id,
                status: 'ACTIVE',
                seats_limit: seats_limit || 5, // Depending on Plan Rules
                start_date: new Date().toISOString(),
                renewal_date: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString()
            })
            .select()
            .single();

        if (subErr) throw new Error(subErr.message);

        // 2. Track Change Request internally
        await supabaseAdmin.from('eth_billing_events').insert({
            tenant_id,
            actor_id: user.id,
            event_type: 'ACTIVATION',
            new_plan_id: plan_id,
            details: { message: "Tenant onboarded onto Commercial Tier." }
        });

        // 3. Main DB Audit Trail
        await logAudit({
            userId: user.id!,
            action: 'BILLING_SUBSCRIPTION_CREATED',
            company_id: user.company_id, // Root actioning
            result: 'SUCCESS',
            details: { target_tenant: tenant_id, new_plan: plan_id },
        });

        return NextResponse.json({ success: true, data: sub });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
