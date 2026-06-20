
import { NextRequest, NextResponse } from 'next/server';
import { requireAuth, rbacUnauthorized } from '@/lib/rbac';
import { getCompanyIds, getBankingOverview } from '@/lib/api-v2';
import { logSystemError } from '@/lib/logging/zonaFallos';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    try {
        const searchParams = request.nextUrl.searchParams;
        const companyIdsParam = searchParams.get('company_ids');

        const companyIds = await getCompanyIds(user.id, companyIdsParam || undefined);

        const data = await getBankingOverview(companyIds);

        if (!data) {
            return NextResponse.json({
                success: true,
                data: {
                    kpis: { totalBalance: 0, accountCount: 0, bankCount: 0, lastSync: new Date() },
                    groupedBanks: []
                }
            });
        }

        return NextResponse.json({ success: true, data });
    } catch (error: any) {
        console.error('API /api/banks/overview Error:', error);
        await logSystemError({
            severity: 'ERROR',
            source: '/api/banks/overview',
            message: error.message,
            userId: user.id
        });
        return NextResponse.json({ success: false, error: 'Internal Server Error' }, { status: 500 });
    }
}
