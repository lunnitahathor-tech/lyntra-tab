
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function verify() {
    const testEmail = 'aelizabethquintana@gmail.com';

    const user = await prisma.user.findFirst({
        where: { email: testEmail },
        include: { eth_user_companies: true }
    });

    if (!user) {
        console.log('User not found');
        return;
    }

    const allowedCompanyIds = (user.eth_user_companies || []).map(c => c.company_id);
    console.log('--- EVIDENCIA DE DATOS (User IDs) ---');
    console.log('User:', user.email);
    console.log('Allowed Company IDs:', allowedCompanyIds);

    const accounts = await prisma.bankAccount.findMany({
        where: { is_active: true, company_id: { in: allowedCompanyIds } }
    });

    const total = accounts.reduce((acc, curr) => acc + Number(curr.current_balance || 0), 0);
    console.log('--- RECONCILIACIÓN ---');
    console.log('Total Liquidez (Manual SQL):', total);

    const forecast = await prisma.forecastData.findMany({
        where: { company_id: { in: allowedCompanyIds } }
    });
    console.log('Forecast Items count:', forecast.length);

    // Per-Company Breakdown
    console.log('\n--- DESGLOSE POR COMPAÑÍA ---');
    for (const cid of allowedCompanyIds) {
        const cTotal = accounts
            .filter(a => a.company_id === cid)
            .reduce((acc, curr) => acc + Number(curr.current_balance || 0), 0);
        console.log(`Company ID ${cid}: ${cTotal}`);
    }
}

verify()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
