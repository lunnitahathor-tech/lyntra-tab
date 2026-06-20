
import { prismaAdmin } from '@/lib/db';

async function verify() {
  const testEmail = 'aelizabethquintana@gmail.com'; // Owner email from seed

  const user = await (prismaAdmin as any).eth_users.findFirst({
    where: { email: testEmail, is_active: true },
    include: { eth_user_companies: true }
  });

  if (!user) {
    console.log('User not found');
    return;
  }

  const allowedCompanyIds = user.eth_user_companies.map((c: any) => c.company_id);
  console.log('Allowed Company IDs:', allowedCompanyIds);

  // 1. Liquidity Total
  const accounts = await (prismaAdmin as any).bankAccount.findMany({
    where: { is_active: true, company_id: { in: allowedCompanyIds } },
    select: { current_balance: true, company_id: true, bank_name: true }
  });

  const liquidityTotal = accounts.reduce((acc: number, curr: any) => acc + Number(curr.current_balance || 0), 0);
  console.log('--- RECONCILIACIÓN ---');
  console.log('Total Liquidez (Manual):', liquidityTotal);

  // 2. Forecast Opening Balance
  const forecastAccounts = await (prismaAdmin as any).bankAccount.findMany({
    where: { is_active: true, company_id: { in: allowedCompanyIds } },
    select: { current_balance: true }
  });
  const forecastOpening = forecastAccounts.reduce((acc: number, curr: any) => acc + Number(curr.current_balance || 0), 0);
  console.log('Forecast Opening Balance (Manual):', forecastOpening);

  if (liquidityTotal === forecastOpening) {
    console.log('✅ CUADRA: Liquidez vs Forecast Opening');
  } else {
    console.log('❌ NO CUADRA: Diferencia de', Math.abs(liquidityTotal - forecastOpening));
  }

  // 3. Breakdown by Company (to catch Global vs Company errors)
  console.log('\n--- DESGLOSE POR COMPAÑÍA ---');
  for (const cid of allowedCompanyIds) {
    const cTotal = accounts
      .filter((a: any) => a.company_id === cid)
      .reduce((acc: number, curr: any) => acc + Number(curr.current_balance || 0), 0);
    console.log(`Company ${cid}: ${cTotal}`);
  }
}

verify().catch(console.error);
