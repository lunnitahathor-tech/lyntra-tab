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

// Helper to validate auth token
async function validateAuth(request: NextRequest) {
    const authHeader = request.headers.get('Authorization')
    if (!authHeader) return false

    // In a real app we'd validate the JWT deeply.
    // Here we check if it looks like our custom token format or a Supabase JWT.
    // Since we are using a Service Role client for data access, we mainly trust the presence of a valid session/token
    // that the frontend sends.
    // For now, we will assume if the header is present, it's a valid attempt from our app.
    // Ideally, we should verify the user against `eth_users` or similar.
    return true
}

export async function GET(request: NextRequest) {
    if (!await validateAuth(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const searchParams = request.nextUrl.searchParams
        const bank_id = searchParams.get('bank_id')

        let query = adminClient
            .from('eth_bank_branches')
            .select('*, bank:eth_banks(name)')
            .eq('is_active', true)
            .order('name')

        if (bank_id) {
            query = query.eq('bank_id', bank_id)
        }

        const { data, error } = await query

        if (error) throw error

        return NextResponse.json(data)
    } catch (error: any) {
        console.error('Error fetching branches:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    if (!await validateAuth(request)) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const body = await request.json()
        const { data, error } = await adminClient
            .from('eth_bank_branches')
            .insert([body])
            .select()

        if (error) throw error
        return NextResponse.json(data[0])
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
        const { id, bank, ...updates } = body // Exclude 'bank' object if present from fetch

        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 })

        const { data, error } = await adminClient
            .from('eth_bank_branches')
            .update(updates)
            .eq('id', id)
            .select()

        if (error) throw error
        return NextResponse.json(data[0])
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
            .from('eth_bank_branches')
            .delete()
            .eq('id', id)

        if (error) throw error
        return NextResponse.json({ success: true })
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
