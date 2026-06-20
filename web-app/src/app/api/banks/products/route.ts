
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
        const connectionId = searchParams.get('connectionId');
        const companyIdsParam = searchParams.get('companyIds');

        const companyIds = await getCompanyIds(user.id, companyIdsParam || undefined);

        let query = `
            SELECT p.*, b.name as bank_name, b.logo_url as bank_logo
            FROM eth_bank_products p
            LEFT JOIN eth_bank_connections conn ON p.connection_id = conn.id
            LEFT JOIN eth_banks b ON conn.bank_id = b.id
            WHERE p.company_id::text IN (${companyIds.map(id => `'${id}'`).join(',')})
        `;

        if (connectionId) {
            query += ` AND p.connection_id = '${connectionId}'`;
        }

        const products = await prismaAdmin.$queryRawUnsafe(query) as any[];

        return NextResponse.json({ success: true, data: products });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
