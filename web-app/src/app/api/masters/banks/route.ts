import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { requireAuth, rbacForbidden, rbacUnauthorized, hasPermission } from '@/lib/rbac'
import { logSystemError } from '@/lib/logging/zonaFallos'

const superscriptAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(request: Request) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    try {
        if (id) {
            const { data, error } = await superscriptAdmin
                .from('eth_banks')
                .select('*')
                .eq('id', id)
                .single()

            if (error) throw error
            return NextResponse.json(data)
        } else {
            const { data, error } = await superscriptAdmin
                .from('eth_banks')
                .select('*')
                .order('name')

            if (error) throw error
            return NextResponse.json(data)
        }
    } catch (e: any) {
        await logSystemError({
            severity: 'ERROR',
            source: 'api/masters/banks (GET)',
            message: e.message,
            userId: user.id
        });
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

export async function POST(request: Request) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    if (!hasPermission(user, 'system', 'system.edit')) {
        return rbacForbidden("Permiso insuficiente para crear bancos.");
    }

    try {
        const body = await request.json()
        const { data, error } = await superscriptAdmin
            .from('eth_banks')
            .insert(body)
            .select()
            .single()

        if (error) throw error
        return NextResponse.json(data)
    } catch (e: any) {
        await logSystemError({
            severity: 'ERROR',
            source: 'api/masters/banks (POST)',
            message: e.message,
            userId: user.id
        });
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

export async function PUT(request: Request) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    if (!hasPermission(user, 'system', 'system.edit')) {
        return rbacForbidden("Permiso insuficiente para editar bancos.");
    }

    try {
        const body = await request.json()
        const { id, ...updates } = body

        if (!id) return NextResponse.json({ error: 'Missing ID' }, { status: 400 })

        const { data, error } = await superscriptAdmin
            .from('eth_banks')
            .update(updates)
            .eq('id', id)
            .select()
            .single()

        if (error) throw error
        return NextResponse.json(data)
    } catch (e: any) {
        await logSystemError({
            severity: 'ERROR',
            source: 'api/masters/banks (PUT)',
            message: e.message,
            userId: user.id
        });
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

export async function DELETE(request: Request) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    if (!hasPermission(user, 'system', 'system.manage')) {
        return rbacForbidden("Permiso insuficiente para eliminar bancos.");
    }

    try {
        const { searchParams } = new URL(request.url)
        const id = searchParams.get('id')

        if (!id) return NextResponse.json({ error: 'Missing ID' }, { status: 400 })

        const { error } = await superscriptAdmin
            .from('eth_banks')
            .delete()
            .eq('id', id)

        if (error) throw error
        return NextResponse.json({ success: true })
    } catch (e: any) {
        await logSystemError({
            severity: 'CRITICAL',
            source: 'api/masters/banks (DELETE)',
            message: e.message,
            userId: user.id
        });
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
