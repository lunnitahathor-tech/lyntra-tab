
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, rbacUnauthorized } from '@/lib/rbac';
import { prismaAdmin } from '@/lib/db';
import { getCompanyIds } from '@/lib/api-v2';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    try {
        const { searchParams } = new URL(request.url);
        const companyIdsParam = searchParams.get('companyIds');
        const productId = searchParams.get('productId');
        const q = searchParams.get('q');
        const from = searchParams.get('from');
        const to = searchParams.get('to');
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '50');
        const offset = (page - 1) * limit;

        const companyIds = await getCompanyIds(user.id, companyIdsParam || undefined);
        if (companyIds.length === 0) return NextResponse.json({ success: true, data: [] });

        let whereClause = `WHERE t.company_id::text IN (${companyIds.map(id => `'${id}'`).join(',')})`;

        if (productId) whereClause += ` AND t.bank_account_id = '${productId}'`;
        if (q) whereClause += ` AND (t.description ILIKE '%${q}%' OR t.counterparty ILIKE '%${q}%')`;
        if (from) whereClause += ` AND t.posted_at >= '${from}'`;
        if (to) whereClause += ` AND t.posted_at <= '${to}'`;

        const query = `
            SELECT t.*, p.name as product_name, p.bank_name as bank_name
            FROM bank_transactions t
            INNER JOIN bank_accounts p ON t.bank_account_id = p.id
            ${whereClause}
            ORDER BY t.posted_at DESC
            LIMIT ${limit} OFFSET ${offset}
        `;

        const countQuery = `SELECT count(*) FROM bank_transactions t ${whereClause}`;

        const [transactions, totalResult] = await Promise.all([
            prismaAdmin.$queryRawUnsafe(query) as Promise<any[]>,
            prismaAdmin.$queryRawUnsafe(countQuery) as Promise<any[]>
        ]);

        const total = Number(totalResult[0]?.count || 0);

        return NextResponse.json({
            success: true,
            data: transactions,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
