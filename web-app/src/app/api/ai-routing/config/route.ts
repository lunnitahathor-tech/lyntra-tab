
import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
    try {
        const supabaseAdmin = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )

        const [pRes, tRes, fRes] = await Promise.all([
            supabaseAdmin.from('eth_ai_providers').select('id, name, provider_type, is_active').eq('is_active', true).order('name'),
            supabaseAdmin.from('eth_ai_document_types').select('id, code, name, is_active').eq('is_active', true).order('code'),
            supabaseAdmin.from('eth_ai_document_formats').select('id, extension, document_type_id, mime_type, is_active').eq('is_active', true).order('extension')
        ])

        if (pRes.error) throw new Error('Providers load failed: ' + pRes.error.message)
        if (tRes.error) throw new Error('Types load failed: ' + tRes.error.message)
        if (fRes.error) throw new Error('Formats load failed: ' + fRes.error.message)

        return NextResponse.json({
            success: true,
            data: {
                providers: pRes.data || [],
                types: tRes.data || [],
                formats: fRes.data || []
            }
        })

    } catch (error: any) {
        console.error('API Error:', error)
        return NextResponse.json(
            { error: error.message || 'Internal Server Error' },
            { status: 500 }
        )
    }
}
