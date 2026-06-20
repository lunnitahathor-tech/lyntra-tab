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

// GET: List all tags
export async function GET(request: Request) {
    try {
        const authHeader = request.headers.get('Authorization')
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const token = authHeader.replace('Bearer ', '');
        const parts = token.split('_');
        const userId = parts.length > 1 ? parts[1] : null;

        if (!userId) {
            return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
        }

        // Check if super admin (Level 9)
        const { data: user } = await adminClient.from('eth_users').select('security_level').eq('id', userId).single();
        const isSuperAdmin = (user?.security_level ?? 0) >= 9;

        let query = adminClient.from('eth_tags').select('*').order('name');

        // Apply filtering if not super admin
        // But wait, the previous implementation trusted the client to pass 'allowedCompanyIds'.
        // Here we should probably re-verify company access, but for simplicity let's rely on the client passing a filter 
        // OR simply return all tags for companies the user belongs to.

        if (!isSuperAdmin) {
            const { data: userCompanies } = await adminClient.from('eth_user_companies').select('company_id').eq('user_id', userId);
            const companyIds = userCompanies?.map(uc => uc.company_id) || [];

            console.log(`[Tags API] User ${userId} is not super admin. Allowed companies: ${companyIds.join(', ')}`);

            if (companyIds.length > 0) {
                query = query.in('company_id', companyIds);
            } else {
                console.log(`[Tags API] User ${userId} has no companies. Returning empty list.`);
                return NextResponse.json([]); // No companies, no tags
            }
        } else {
            console.log(`[Tags API] User ${userId} is Super Admin. Fetching all tags.`);
        }

        const { data, error } = await query;
        if (data) {
            console.log(`[Tags API] Returning ${data.length} tags.`);
        }

        if (error) {
            console.error('Database Error:', error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        return NextResponse.json(data);

    } catch (error: any) {
        console.error('API Error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
