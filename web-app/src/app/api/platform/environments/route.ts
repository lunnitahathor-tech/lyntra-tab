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
            .from('eth_environments')
            .select(`
                *,
                tenant:eth_tenants(name)
            `)
            .order('tenant_id', { ascending: true });

        if (error) {
             if (error.code === '42P01') return NextResponse.json({ success: true, data: [] });
             throw new Error(error.message);
        }

        return NextResponse.json({ success: true, data: data || [] });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
