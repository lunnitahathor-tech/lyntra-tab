
import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const adminClient = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
})

// Helper to validate auth
async function validateAuth(request: Request) {
    const authHeader = request.headers.get('Authorization')
    if (!authHeader) return false
    return true
}

// GET: List recent balances
export async function GET(request: Request) {
    if (!await validateAuth(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    try {
        // FIXME: eth_account_balances table does not exist (PGRST205).
        // Returning empty array to prevent crash. Current balances should be fetched from eth_bank_products.
        return NextResponse.json([]);
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 })
    }
}

// POST: Create a new balance entry
export async function POST(request: Request) {
    if (!await validateAuth(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    try {
        return NextResponse.json({ error: 'Balance history recording not available (Table missing)' }, { status: 501 });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 })
    }
}

// DELETE: Remove a balance entry
export async function DELETE(request: Request) {
    if (!await validateAuth(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    return NextResponse.json({ error: 'Not implemented' }, { status: 501 });
}
