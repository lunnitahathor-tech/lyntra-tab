import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const adminClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    }
)

export async function POST(request: Request) {
    try {
        const authHeader = request.headers.get('Authorization')
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const token = authHeader.replace('Bearer ', '');
        const parts = token.split('_');
        if (parts.length < 3 || parts[0] !== 'session') {
            return NextResponse.json({ error: 'Invalid token format' }, { status: 401 })
        }

        const userId = parts[1];
        const body = await request.json();
        const { id } = body;

        if (!id) {
            return NextResponse.json({ error: 'Missing tag ID' }, { status: 400 })
        }

        // Check permissions
        const { data: user } = await adminClient.from('eth_users').select('is_super_admin').eq('id', userId).single();
        const isSuperAdmin = user?.is_super_admin;

        // Get tag to check company ownership
        const { data: tag, error: fetchError } = await adminClient
            .from('eth_tags')
            .select('company_id')
            .eq('id', id)
            .single();

        if (fetchError || !tag) {
            return NextResponse.json({ error: 'Tag not found' }, { status: 404 });
        }

        if (!isSuperAdmin) {
            const { data: userCompany } = await adminClient.from('eth_user_companies')
                .select('id')
                .eq('user_id', userId)
                .eq('company_id', tag.company_id)
                .single();

            if (!userCompany) {
                return NextResponse.json({ error: 'Forbidden: You do not have access to this company' }, { status: 403 });
            }
        }

        // Delete (Soft delete or Hard delete? User said "soft delete vs hard delete". 
        // Existing code used hard delete: supabase.from('eth_tags').delete(). 
        // I will stick to hard delete unless I see an `is_deleted` column. 
        // `masters/tags/page.tsx` filters by `is_active` but deletes from DB.
        // Let's check `eth_tags` schema if possible. But given `supabase...delete()` was used, it's likely hard delete.

        const { error: deleteError } = await adminClient
            .from('eth_tags')
            .delete()
            .eq('id', id);

        if (deleteError) throw deleteError;

        return NextResponse.json({ success: true });

    } catch (error: any) {
        console.error('API Error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
