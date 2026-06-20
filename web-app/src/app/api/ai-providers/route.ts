import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function GET() {
    try {
        const supabaseAdmin = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        const { data, error } = await supabaseAdmin
            .from('eth_ai_providers')
            .select('*')
            .order('name')

        if (error) throw error

        return NextResponse.json({ success: true, data })

    } catch (error: any) {
        console.error('API Error:', error)
        return NextResponse.json(
            { error: error.message || 'Internal Server Error' },
            { status: 500 }
        )
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json()
        const { id, name, provider_type, base_url, api_key, is_active } = body

        // Initialize Supabase with Service Role Key for admin access
        const supabaseAdmin = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        const providerData: any = {
            name,
            provider_type,
            base_url,
            is_active
        }

        if (api_key) {
            providerData.api_key = api_key
        }

        let result
        if (id) {
            // Update
            result = await supabaseAdmin
                .from('eth_ai_providers')
                .update(providerData)
                .eq('id', id)
                .select()
        } else {
            // Insert
            result = await supabaseAdmin
                .from('eth_ai_providers')
                .insert([providerData])
                .select()
        }

        if (result.error) {
            throw result.error
        }

        return NextResponse.json({ success: true, data: result.data })

    } catch (error: any) {
        console.error('API Error:', error)
        return NextResponse.json(
            { error: error.message || 'Internal Server Error' },
            { status: 500 }
        )
    }
}

export async function DELETE(req: Request) {
    try {
        const { searchParams } = new URL(req.url)
        const id = searchParams.get('id')

        if (!id) {
            return NextResponse.json({ error: 'ID is required' }, { status: 400 })
        }

        const supabaseAdmin = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        const { error } = await supabaseAdmin
            .from('eth_ai_providers')
            .delete()
            .eq('id', id)

        if (error) throw error

        return NextResponse.json({ success: true })

    } catch (error: any) {
        console.error('API Error:', error)
        return NextResponse.json(
            { error: error.message || 'Internal Server Error' },
            { status: 500 }
        )
    }
}
