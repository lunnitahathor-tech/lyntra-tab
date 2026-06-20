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
        const { id, ...tagData } = body;

        // Check permissions (Level 9 = Super Admin)
        const { data: user } = await adminClient.from('eth_users').select('security_level').eq('id', userId).single();
        const isSuperAdmin = (user?.security_level ?? 0) >= 9;

        if (!isSuperAdmin) {
            const { data: userCompany } = await adminClient.from('eth_user_companies')
                .select('id')
                .eq('user_id', userId)
                .eq('company_id', tagData.company_id)
                .single();
            if (!userCompany) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        let result;
        if (id) {
            // Update
            const { data, error } = await adminClient
                .from('eth_tags')
                .update(tagData)
                .eq('id', id)
                .select()
                .single();
            if (error) throw error;
            result = data;
        } else {
            // Insert
            const { data, error } = await adminClient
                .from('eth_tags')
                .insert([tagData])
                .select()
                .single();
            if (error) throw error;
            result = data;
        }

        return NextResponse.json(result);

    } catch (error: any) {
        console.error('API Error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
