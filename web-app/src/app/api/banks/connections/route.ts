import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { requireAuth, rbacUnauthorized } from '@/lib/rbac';
import { ConnectivityService } from '@/lib/banking/connectivity-service';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    const searchParams = request.nextUrl.searchParams;
    const companyId = searchParams.get('company_id');

    if (!companyId) {
        return NextResponse.json({ error: 'Company ID required' }, { status: 400 });
    }

    try {
        const { data: connections, error } = await supabaseAdmin
            .from('bank_connections')
            .select('*')
            .eq('company_id', companyId)
            .is('deleted_at', null);

        if (error) throw error;

        return NextResponse.json({ success: true, data: connections });
    } catch (error: any) {
        console.error("[API][Connections] GET failed:", error.message);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    try {
        const body = await request.json();
        const { company_id, provider, friendly_name, institution_id, institution_name } = body;

        const { data: connection, error } = await supabaseAdmin
            .from('bank_connections')
            .insert({
                company_id,
                provider,
                friendly_name,
                institution_id,
                institution_name,
                status: 'ACTIVE',
                health: 'HEALTHY',
                created_by: user.id
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ success: true, data: connection });
    } catch (error: any) {
        console.error("[API][Connections] POST failed:", error.message);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
