import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { requireAuth, rbacForbidden, rbacUnauthorized } from '@/lib/rbac';

const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// PATCH — Update participation
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();
    if (user.security_level < 9) return rbacForbidden("Nivel insuficiente.");

    try {
        const { id } = await params;
        const body = await request.json();

        const { data, error } = await admin
            .from('eth_company_participations')
            .update({
                parent_company_id: body.parent_company_id,
                child_company_id: body.child_company_id,
                ownership_pct: body.ownership_pct,
                relationship_type: body.relationship_type,
                notes: body.notes || null,
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json({ success: true, data });
    } catch (e: any) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}

// DELETE — Remove participation
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();
    if (user.security_level < 9) return rbacForbidden("Nivel insuficiente.");

    try {
        const { id } = await params;
        const { error } = await admin
            .from('eth_company_participations')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return NextResponse.json({ success: true });
    } catch (e: any) {
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}
