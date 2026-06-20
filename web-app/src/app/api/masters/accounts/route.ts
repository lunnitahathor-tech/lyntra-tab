import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const adminClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
)

export async function GET(request: Request) {
    try {
        const authHeader = request.headers.get('Authorization')
        if (!authHeader?.startsWith('Bearer ')) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        const token = authHeader.replace('Bearer ', '');
        const parts = token.split('_');
        if (parts.length < 3 || parts[0] !== 'session') return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
        const userId = parts[1];

        // Check if user is super admin (Level 9)
        const { data: user } = await adminClient.from('eth_users').select('security_level').eq('id', userId).single();
        const isSuperAdmin = (user?.security_level ?? 0) >= 9;

        let query = adminClient.from('eth_bank_accounts').select('*').order('bank_name');

        if (!isSuperAdmin) {
            // Fetch User Companies
            const { data: userCompanies } = await adminClient.from('eth_user_companies').select('company_id').eq('user_id', userId);
            const companyIds = userCompanies?.map(uc => uc.company_id) || [];

            if (companyIds.length === 0) return NextResponse.json([])

            query = query.in('company_id', companyIds);
        }

        const { data } = await query
        return NextResponse.json(data || [])
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 })
    }
}
