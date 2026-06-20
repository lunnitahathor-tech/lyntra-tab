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
        const searchParams = request.nextUrl.searchParams
        const bank_id = searchParams.get('bank_id')

        if (!bank_id) {
            return NextResponse.json({ error: 'bank_id is required' }, { status: 400 })
        }

        // Fetch contacts linked to branches of this bank
        const { data, error } = await adminClient
            .from('eth_contacts')
            .select(`
                *,
                branch:eth_bank_branches!inner(id, name, bank_id)
            `)
            .eq('branch.bank_id', bank_id)
            .order('name')

        if (error) throw error

        return NextResponse.json(data)
    } catch (error: any) {
        console.error('Error fetching bank contacts:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    if (!await validateAuth(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const body = await request.json()

        // Ensure we are inserting into eth_contacts
        // Expected body: { name, email, phone, notes, branch_id, ... }

        const { data, error } = await adminClient
            .from('eth_contacts')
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
    if (!await validateAuth(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const body = await request.json()
        const { id, branch, ...updates } = body // Exclude 'branch' relation object if present

        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

        const { data, error } = await adminClient
            .from('eth_contacts')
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
    if (!await validateAuth(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const searchParams = request.nextUrl.searchParams
        const id = searchParams.get('id')

        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

        const { error } = await adminClient
            .from('eth_contacts')
            .delete()
            .eq('id', id)

        if (error) throw error
        return NextResponse.json({ success: true })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
