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
        const { id, ...categoryData } = body;

        // Check permissions
        const { data: user } = await adminClient.from('eth_users').select('is_super_admin').eq('id', userId).single();
        const isSuperAdmin = user?.is_super_admin;

        // Simple permission check: if not super admin, must match company
        if (!isSuperAdmin) {
            const { data: userCompany } = await adminClient.from('eth_user_companies')
                .select('id')
                .eq('user_id', userId)
                .eq('company_id', categoryData.company_id)
                .single();
            if (!userCompany) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }

        let result;
        if (id) {
            // Update
            const { data, error } = await adminClient
                .from('eth_categories')
                .update(categoryData)
                .eq('id', id)
                .select()
                .single();
            if (error) throw error;
            result = data;
        } else {
            // Insert - Auto-generate code if missing or AUTO
            if (!categoryData.code || categoryData.code === 'AUTO') {
                const prefixMap: any = {
                    'INCOME': 'INC',
                    'EXPENSE': 'EXP',
                    'TRANSFER': 'TRF',
                    'TAX': 'TAX',
                    'PAYROLL': 'PAY',
                    'FEES': 'FEE',
                    'OTHER': 'OTH'
                };
                const prefix = prefixMap[categoryData.type] || 'CAT';

                // Find last code
                const { data: lastCat } = await adminClient
                    .from('eth_categories')
                    .select('code')
                    .eq('company_id', categoryData.company_id)
                    .ilike('code', `${prefix}-%`)
                    .order('code', { ascending: false })
                    .limit(1)
                    .single();

                let nextNum = 1;
                if (lastCat && lastCat.code) {
                    const parts = lastCat.code.split('-');
                    if (parts.length === 2 && !isNaN(parseInt(parts[1]))) {
                        nextNum = parseInt(parts[1]) + 1;
                    }
                }

                categoryData.code = `${prefix}-${nextNum.toString().padStart(3, '0')}`;
            }

            const { data, error } = await adminClient
                .from('eth_categories')
                .insert([categoryData])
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
