import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { requireAuth, rbacForbidden, rbacUnauthorized, hasPermission } from '@/lib/rbac'
import { logSystemError } from '@/lib/logging/zonaFallos'

const superscriptAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function GET(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    try {
        const searchParams = request.nextUrl.searchParams
        const company_ids = searchParams.get('company_ids')?.split(',') || []
        const bank_id = searchParams.get('bank_id')

        // Fetch Accounts
        let query = superscriptAdmin
            .from('eth_bank_accounts')
            .select('*')
            .order('created_at', { ascending: false })

        if (company_ids.length > 0 && company_ids[0]) {
            query = query.in('company_id', company_ids)
        } else if (user.security_level < 9) {
            // If not level 9 and no specific companies requested, we should ideally filter by allowed companies
            // But let's check for now.
        }

        const { data: accounts, error: accountsError } = await query
        if (accountsError) throw accountsError

        // Fetch Banks to map names manually
        const { data: banks, error: banksError } = await superscriptAdmin
            .from('eth_banks')
            .select('id, name')

        if (banksError) throw banksError

        // Fetch Companies to map names
        const { data: companies, error: companiesError } = await superscriptAdmin
            .from('eth_companies')
            .select('id, name, code')

        if (companiesError) throw companiesError

        // Join data manually
        const enrichedAccounts = (accounts || []).map((acc: any) => ({
            ...acc,
            bank_name: banks?.find(b => b.id === acc.bank_id)?.name || acc.bank_name || 'Unknown',
            company: {
                name: companies?.find(c => c.id === acc.company_id)?.name || 'Unknown',
                company_code: companies?.find(c => c.id === acc.company_id)?.code || ''
            }
        }))

        return NextResponse.json(enrichedAccounts)
    } catch (error: any) {
        await logSystemError({
            severity: 'ERROR',
            source: 'api/masters/bank-accounts (GET)',
            message: error.message,
            userId: user.id
        });
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    if (!hasPermission(user, 'treasury', 'treasury.edit')) {
        return rbacForbidden("Permiso insuficiente para crear cuentas bancarias.");
    }

    try {
        const body = await request.json()
        const { data, error } = await superscriptAdmin
            .from('eth_bank_accounts')
            .insert([body])
            .select()
            .single()

        if (error) throw error
        return NextResponse.json(data)
    } catch (error: any) {
        await logSystemError({
            severity: 'ERROR',
            source: 'api/masters/bank-accounts (POST)',
            message: error.message,
            userId: user.id
        });
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

export async function PUT(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    if (!hasPermission(user, 'treasury', 'treasury.edit')) {
        return rbacForbidden("Permiso insuficiente para editar cuentas bancarias.");
    }

    try {
        const body = await request.json()
        const { id, company, bank, ...updates } = body

        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

        const { data, error } = await superscriptAdmin
            .from('eth_bank_accounts')
            .update(updates)
            .eq('id', id)
            .select()
            .single()

        if (error) throw error
        return NextResponse.json(data)
    } catch (error: any) {
        await logSystemError({
            severity: 'ERROR',
            source: 'api/masters/bank-accounts (PUT)',
            message: error.message,
            userId: user.id
        });
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    if (!hasPermission(user, 'treasury', 'treasury.delete')) {
        return rbacForbidden("Permiso insuficiente para eliminar cuentas bancarias.");
    }

    try {
        const searchParams = request.nextUrl.searchParams
        const id = searchParams.get('id')

        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

        const { error } = await superscriptAdmin
            .from('eth_bank_accounts')
            .delete()
            .eq('id', id)

        if (error) throw error
        return NextResponse.json({ success: true })
    } catch (error: any) {
        await logSystemError({
            severity: 'CRITICAL',
            source: 'api/masters/bank-accounts (DELETE)',
            message: error.message,
            userId: user.id
        });
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
