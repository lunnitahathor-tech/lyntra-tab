import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { requireAuth, rbacForbidden, rbacUnauthorized } from '@/lib/rbac';

const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// GET — List all participations with company names/logos
export async function GET(request: Request) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    try {
        const { data, error } = await admin
            .from('eth_company_participations')
            .select(`
                id,
                parent_company_id,
                child_company_id,
                ownership_pct,
                relationship_type,
                notes,
                created_at,
                parent:eth_companies!parent_company_id ( id, name, logo_url, cif, is_active ),
                child:eth_companies!child_company_id ( id, name, logo_url, cif, is_active )
            `)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return NextResponse.json({ success: true, data: data || [] });
    } catch (e: any) {
        console.error('GET participations error:', e);
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}

// POST — Create a new participation
export async function POST(request: Request) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();
    if (user.security_level < 9) return rbacForbidden("Nivel insuficiente.");

    try {
        const body = await request.json();

        if (!body.parent_company_id || !body.child_company_id) {
            return NextResponse.json({ success: false, error: 'Matriz y filial son obligatorias.' }, { status: 400 });
        }
        if (body.parent_company_id === body.child_company_id) {
            return NextResponse.json({ success: false, error: 'La matriz y la filial no pueden ser la misma entidad.' }, { status: 400 });
        }

        const { data, error } = await admin
            .from('eth_company_participations')
            .insert({
                parent_company_id: body.parent_company_id,
                child_company_id: body.child_company_id,
                ownership_pct: body.ownership_pct || 100,
                relationship_type: body.relationship_type || 'subsidiary',
                notes: body.notes || null,
            })
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json({ success: true, data });
    } catch (e: any) {
        console.error('POST participation error:', e);
        return NextResponse.json({ success: false, error: e.message }, { status: 500 });
    }
}
