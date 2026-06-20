import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const adminClient = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
})

async function validateAuth(request: NextRequest) {
    const authHeader = request.headers.get('Authorization')
    if (!authHeader) return false
    return true
}

export async function GET(request: NextRequest) {
    if (!await validateAuth(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        // Fetch Products
        const { data: products, error: productsError } = await adminClient
            .from('eth_financial_products')
            .select('*')
            .order('created_at', { ascending: false })

        if (productsError) throw productsError

        // Fetch Product Types for mapping
        const { data: types, error: typesError } = await adminClient
            .from('eth_product_types')
            .select('id, name')

        // Fetch Bank Accounts for mapping
        // We need bank name too, so we might need to join or fetch banks. 
        // eth_bank_accounts has bank_id. We manually join accounts+banks.
        const { data: accounts, error: accountsError } = await adminClient
            .from('eth_bank_accounts')
            .select('id, bank_id, iban, bank_name')
        // Note: bank_name might be null via API if I didn't backfill it? 
        // But I fixed the create. What about existing? 
        // Better to fetch eth_banks separately and join to be safe.

        const { data: banks, error: banksError } = await adminClient
            .from('eth_banks')
            .select('id, name')

        // Manual Join
        const enrichedProducts = products.map((prod: any) => {
            const type = types?.find(t => t.id === prod.type_id)
            const account = accounts?.find(a => a.id === prod.bank_account_id)
            const bank = account ? banks?.find(b => b.id === account.bank_id) : null

            // Prefer stored bank_name in account if available, else lookup from bank
            const effectiveBankName = account?.bank_name || bank?.name || 'Unknown Bank'

            return {
                ...prod,
                product_type: type ? { name: type.name } : null,
                bank_account: account ? {
                    iban: account.iban,
                    bank_name: effectiveBankName,
                    bank: { name: effectiveBankName } // Legacy structure support
                } : null
            }
        })

        return NextResponse.json(enrichedProducts)
    } catch (error: any) {
        console.error('Error fetching products:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    if (!await validateAuth(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    try {
        const body = await request.json()
        const { data, error } = await adminClient
            .from('eth_financial_products')
            .insert([body])
            .select()
            .single()

        if (error) throw error
        return NextResponse.json(data)
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function PUT(request: NextRequest) {
    if (!await validateAuth(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    try {
        const body = await request.json()
        const { id, product_type, bank_account, ...updates } = body

        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

        const { data, error } = await adminClient
            .from('eth_financial_products')
            .update(updates)
            .eq('id', id)
            .select()
            .single()

        if (error) throw error
        return NextResponse.json(data)
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest) {
    if (!await validateAuth(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    try {
        const searchParams = request.nextUrl.searchParams
        const id = searchParams.get('id')

        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

        const { error } = await adminClient
            .from('eth_financial_products')
            .delete()
            .eq('id', id)

        if (error) throw error
        return NextResponse.json({ success: true })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
