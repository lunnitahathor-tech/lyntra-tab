
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { requireAuth, rbacUnauthorized } from '@/lib/rbac';
import { logSystemError } from '@/lib/logging/zonaFallos';

export const dynamic = 'force-dynamic';

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    const searchParams = request.nextUrl.searchParams;
    const companyIdsParam = searchParams.get('company_ids');
    const bankId = searchParams.get('bank_id');
    const productId = searchParams.get('product_id');
    const limit = parseInt(searchParams.get('limit') || '50');
    const offset = parseInt(searchParams.get('offset') || '0');

    // Determine scope
    let companyIds: string[] = [];
    if (companyIdsParam && companyIdsParam !== 'ALL') {
        companyIds = companyIdsParam.split(',');
    } else {
        // Fetch all allowed companies
        const { data: userCompanies } = await supabase
            .from('eth_user_companies')
            .select('company_id')
            .eq('user_id', user.id);

        if (userCompanies) {
            companyIds = userCompanies.map(uc => uc.company_id);
        }
    }

    if (companyIds.length === 0 && user.security_level < 9) {
        return NextResponse.json({
            success: true,
            data: [],
            meta: { total: 0, limit, offset }
        });
    }

    try {
        let query = supabase
            .from('eth_treasury_movements')
            .select(`
                *,
                tags:eth_movement_tags(
                    tag:eth_tags(id, name, color)
                ),
                account:eth_bank_accounts(id, name, bank_name)
            `, { count: 'exact' });

        if (companyIds.length > 0) {
            query = query.in('company_id', companyIds);
        }

        if (bankId) {
            // Need to filter by accounts belonging to bank
            // This is complex in one query if movement doesn't have bank_id directly
            // Assuming movement has account_id and account has bank_id
            // PostgREST supports deep filtering: account.bank_id=eq.X
            // But let's check schema. eth_treasury_movements usually has account_id
            // query = query.filter('account.bank_id', 'eq', bankId) // This syntax might vary
        }

        if (productId) {
            query = query.eq('account_id', productId);
        }

        query = query
            .order('date', { ascending: false })
            .range(offset, offset + limit - 1);

        const { data, error, count } = await query;

        if (error) throw error;

        // Flatten tags for easier frontend consumption
        const enrichedData = (data || []).map((tx: any) => ({
            ...tx,
            tags: tx.tags?.map((t: any) => t.tag).filter(Boolean) || []
        }));

        return NextResponse.json({
            success: true,
            data: enrichedData,
            meta: {
                total: count,
                limit,
                offset
            }
        });

    } catch (error: any) {
        await logSystemError({
            severity: 'ERROR',
            source: 'api/transactions (GET)',
            message: error.message,
            userId: user.id
        });
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
