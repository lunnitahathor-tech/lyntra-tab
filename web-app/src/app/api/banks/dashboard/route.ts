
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

    // Determine scope
    let companyIds: string[] = [];
    if (companyIdsParam && companyIdsParam !== 'ALL') {
        companyIds = companyIdsParam.split(',');
    } else {
        // Fetch all allowed companies for user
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
            data: {
                kpis: {
                    totalBalance: 0,
                    accountCount: 0,
                    bankCount: 0,
                    lastSync: new Date().toISOString()
                },
                groupedBanks: []
            }
        });
    }

    try {
        // Fetch Accounts
        let accountsQuery = supabase
            .from('eth_bank_accounts')
            .select(`
                id, 
                name, 
                currency, 
                current_balance, 
                updated_at, 
                bank_id, 
                company_id,
                account_type,
                account_number
            `);

        if (companyIds.length > 0) {
            accountsQuery = accountsQuery.in('company_id', companyIds);
        }

        const { data: accounts, error: accError } = await accountsQuery;
        if (accError) throw accError;

        // Fetch Banks (for names/logos)
        const bankIds = Array.from(new Set(accounts?.map(a => a.bank_id).filter(Boolean)));
        const { data: banks, error: bankError } = await supabase
            .from('eth_banks')
            .select('id, name')
            .in('id', bankIds);

        if (bankError) throw bankError;

        // Fetch Companies (for names)
        const compIds = Array.from(new Set(accounts?.map(a => a.company_id).filter(Boolean)));
        const { data: companies, error: compError } = await supabase
            .from('eth_companies')
            .select('id, name')
            .in('id', compIds);

        if (compError) throw compError;

        // Aggregate Data
        const kpis = {
            totalBalance: accounts?.reduce((sum, acc) => sum + (Number(acc.current_balance) || 0), 0) || 0,
            accountCount: accounts?.length || 0,
            bankCount: banks?.length || 0,
            lastSync: accounts?.reduce((max, acc) => (acc.updated_at > max ? acc.updated_at : max), accounts?.[0]?.updated_at || new Date().toISOString())
        };

        // Group by Bank
        const banksMap = new Map();
        banks?.forEach(b => {
            banksMap.set(b.id, {
                ...b,
                details: [],
                totalBalance: 0,
                companies: new Set()
            });
        });

        accounts?.forEach(acc => {
            const bank = banksMap.get(acc.bank_id);
            if (bank) {
                bank.details.push({
                    ...acc,
                    company_name: companies?.find(c => c.id === acc.company_id)?.name || 'Unknown'
                });
                bank.totalBalance += (Number(acc.current_balance) || 0);
                bank.companies.add(acc.company_id);
            }
        });

        // Convert Map to Array and format
        const groupedBanks = Array.from(banksMap.values()).map(b => ({
            ...b,
            company_count: b.companies.size,
            companies: undefined // remove Set
        }));

        return NextResponse.json({
            success: true,
            data: {
                kpis,
                groupedBanks
            }
        });

    } catch (error: any) {
        await logSystemError({
            severity: 'ERROR',
            source: 'api/banks/dashboard (GET)',
            message: error.message,
            userId: user.id
        });
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
