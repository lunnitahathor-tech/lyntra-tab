import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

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

        console.log('[API DELETE Policy] ID:', id)

        // 1. Disassociate assistants
        const { error: updateError, count: updateCount } = await supabaseAdmin
            .from('eth_virtual_assistants')
            .update({ policy_id: null }, { count: 'exact' })
            .eq('policy_id', id)

        if (updateError) {
            console.warn('Error disassociating assistants:', updateError)
        }
        console.log('[API DELETE Policy] Updated assistants count:', updateCount)

        // 2. Delete policy
        const { error: deleteError, count: deleteCount } = await supabaseAdmin
            .from('eth_ai_policies')
            .delete({ count: 'exact' })
            .eq('id', id)

        if (deleteError) {
            throw deleteError
        }
        console.log('[API DELETE Policy] Deleted policy count:', deleteCount)

        if (deleteCount === 0) {
            return NextResponse.json({ success: false, error: 'Policy not found or not deleted', details: { id, updateCount, deleteCount } }, { status: 404 })
        }

        return NextResponse.json({ success: true, details: { id, updateCount, deleteCount } })

    } catch (error: any) {
        console.error('API Error:', error)
        return NextResponse.json(
            { error: error.message || 'Internal Server Error', details: JSON.stringify(error) },
            { status: 500 }
        )
    }
}
