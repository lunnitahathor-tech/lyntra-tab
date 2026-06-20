import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireAuth, guardPermission } from '@/lib/rbac';
import { logAudit } from '@/lib/audit';

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);
        // Using admin/users.manage as fallback if platform module is not explicitly granted
        if (guardPermission(user, 'admin', 'users.manage')) return guardPermission(user, 'admin', 'users.manage');

        const { data, error } = await supabaseAdmin
            .from('eth_tenants')
            .select('*')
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

        const { name, slug, tier, region } = await req.json();

        // 1. Create Tenant
        const { data: tenant, error: tErr } = await supabaseAdmin
            .from('eth_tenants')
            .insert({
                name,
                slug,
                tier: tier || 'ENTERPRISE',
                region: region || 'EU',
                status: 'BOOTSTRAPPING'
            })
            .select()
            .single();

        if (tErr) throw new Error(tErr.message);

        // 2. Automate Base Setup (Environments)
        await supabaseAdmin.from('eth_environments').insert([
            { tenant_id: tenant.id, name: 'PROD', status: 'ACTIVE', is_protected: true },
            { tenant_id: tenant.id, name: 'STAGING', status: 'ACTIVE' },
            { tenant_id: tenant.id, name: 'DEV', status: 'ACTIVE' }
        ]);

        // 3. Log Provisioning Process
        await supabaseAdmin.from('eth_provisioning_logs').insert({
            tenant_id: tenant.id,
            actor_id: user.id,
            action_type: 'BOOTSTRAP',
            status: 'SUCCESS',
            details: { step: 'Tenant Initialization', template: 'Standard Financial' },
            completed_at: new Date().toISOString()
        });

        // 4. Update status to Active
        await supabaseAdmin.from('eth_tenants').update({ status: 'ACTIVE' }).eq('id', tenant.id);

        await logAudit({
            userId: user.id!,
            action: 'TENANT_PROVISIONED',
            company_id: user.company_id, // Executed under the umbrella of current operator company
            result: 'SUCCESS',
            details: { new_tenant_id: tenant.id, slug },
        });

        return NextResponse.json({ success: true, data: tenant });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
