import { prismaAdmin } from './db';

/**
 * Common Banking DB Logic (Elite V2)
 */

export async function getCompanyIds(userId: string, requestedIds?: string) {
    if (requestedIds && requestedIds !== 'ALL' && requestedIds !== 'all') {
        return requestedIds.split(',');
    }

    // -------------------------------------------------------------
    // DEV BYPASS FAST PATH: Avoid Prisma crash in offline sandbox
    // -------------------------------------------------------------
    if (process.env.NODE_ENV === "development" || process.env.KANBAN_DEV_BYPASS === "true") {
        console.warn("⚠️ [API V2] INJECTING DEV BYPASS FOR getCompanyIds ⚠️");
        return ["dev-company-1", "dev-company-2"];
    }

    // Fetch all companies the user is a member of from eth_user_companies
    const memberships = await prismaAdmin.$queryRaw<any[]>`
        SELECT company_id FROM eth_user_companies WHERE user_id = ${userId}::uuid
    `;
    return memberships.map(m => m.company_id);
}

export async function getBankingOverview(companyIds: string[]) {
    if (companyIds.length === 0) return null;

    // -------------------------------------------------------------
    // DEV BYPASS FAST PATH: Avoid Prisma crash in offline sandbox
    // -------------------------------------------------------------
    if (process.env.NODE_ENV === "development" || process.env.KANBAN_DEV_BYPASS === "true") {
        console.warn("⚠️ [API V2] INJECTING DEV BYPASS FOR getBankingOverview ⚠️");
        return {
            kpis: {
                totalBalance: 1250000,
                accountCount: 3,
                bankCount: 2,
                lastSync: new Date().toISOString()
            },
            groupedBanks: [
                {
                    id: 'bank-1',
                    name: 'Santander',
                    logo: '',
                    totalBalance: 750000,
                    company_count: 1,
                    products: [
                        { id: 'acc-1', name: 'Cuenta Principal', type: 'account', iban: 'ES910049...', balance: 750000, currency: 'EUR' }
                    ]
                },
                {
                    id: 'bank-2',
                    name: 'BBVA',
                    logo: '',
                    totalBalance: 500000,
                    company_count: 1,
                    products: [
                        { id: 'acc-2', name: 'Cuenta Operativa', type: 'account', iban: 'ES120182...', balance: 500000, currency: 'EUR' }
                    ]
                }
            ]
        };
    }

    // 1. Fetch Products/Accounts from eth_bank_accounts
    // We use a safe join for the IN clause
    const products = await prismaAdmin.$queryRaw<any[]>`
        SELECT 
            acc.*, 
            acc.bank_name as bank_name, 
            acc.bank_logo_url as bank_logo,
            c.name as company_name
        FROM bank_accounts acc
        LEFT JOIN eth_companies c ON acc.company_id = c.id
        WHERE acc.company_id::text IN (${companyIds.join(',')})
          AND acc.deleted_at IS NULL
    `;

    if (!products || products.length === 0) return null;

    // 2. Aggregate KPIs
    const kpis = {
        totalBalance: products.reduce((sum, p) => sum + Number(p.current_balance || 0), 0),
        accountCount: products.length,
        bankCount: new Set(products.filter(p => !!p.bank_name).map(p => p.bank_name)).size,
        lastSync: products.reduce((max, p) => {
            const up = p.updated_at ? new Date(p.updated_at).toISOString() : new Date().toISOString();
            return up > max ? up : max;
        }, products[0]?.updated_at ? new Date(products[0].updated_at).toISOString() : new Date().toISOString())
    };

    // 3. Group by Bank
    const banksMap = new Map();
    products.forEach(p => {
        const bankName = p.bank_name || 'Manual / Otros';
        if (!banksMap.has(bankName)) {
            banksMap.set(bankName, {
                id: p.bank_id || 'manual',
                name: bankName,
                logo: p.bank_logo,
                totalBalance: 0,
                products: [],
                company_count: new Set()
            });
        }
        const b = banksMap.get(bankName);
        b.totalBalance += Number(p.current_balance || 0);
        b.products.push({
            id: p.id,
            name: p.alias || p.account_number || 'Cuenta Nueva',
            type: p.status === 'debt' ? 'loan' : 'account',
            iban: p.iban,
            balance: Number(p.current_balance || 0),
            currency: p.currency || 'EUR'
        });
        b.company_count.add(p.company_id);
    });

    const groupedBanks = Array.from(banksMap.values()).map(b => ({
        ...b,
        company_count: b.company_count.size
    }));

    return { kpis, groupedBanks };
}
