import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { requireAuth, rbacForbidden, rbacUnauthorized } from '@/lib/rbac'
import { logSystemError } from '@/lib/logging/zonaFallos'

const superscriptAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    if (user.security_level < 9) {
        return rbacForbidden("Solo administradores de nivel 9 pueden gestionar el equipo.");
    }

    try {
        const { data: users, error } = await superscriptAdmin
            .from('eth_users')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        // Fetch active sessions for these users
        const { data: sessions } = await superscriptAdmin
            .from('eth_active_sessions')
            .select('*');

        const enrichedUsers = users.map(u => ({
            ...u,
            name: u.full_name || u.name || "Usuario",
            sessions: sessions?.filter(s => s.user_id === u.id) || []
        }));

        return NextResponse.json({ success: true, data: enrichedUsers });
    } catch (error: any) {
        await logSystemError({
            severity: 'ERROR',
            source: 'api/settings/team (GET)',
            message: error.message,
            userId: user.id
        });
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    if (user.security_level < 9) {
        return rbacForbidden("Nivel insuficiente para crear usuarios.");
    }

    try {
        const body = await request.json();
        const { email, name, security_level, role } = body;

        if (!email) return NextResponse.json({ error: 'Email is required' }, { status: 400 });

        const { data, error } = await superscriptAdmin
            .from('eth_users')
            .insert([{
                email,
                full_name: name,
                security_level: security_level || 3,
                role: role || 'USER',
                created_at: new Date().toISOString()
            }])
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json({ success: true, data });
    } catch (error: any) {
        await logSystemError({
            severity: 'ERROR',
            source: 'api/settings/team (POST)',
            message: error.message,
            userId: user.id
        });
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function PUT(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    if (user.security_level < 9) {
        return rbacForbidden();
    }

    try {
        const body = await request.json();
        const { id, ...updates } = body;

        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

        const { data, error } = await superscriptAdmin
            .from('eth_users')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return NextResponse.json({ success: true, data });
    } catch (error: any) {
        await logSystemError({
            severity: 'ERROR',
            source: 'api/settings/team (PUT)',
            message: error.message,
            userId: user.id
        });
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
