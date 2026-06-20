
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Database Cleanup & Real Company Setup ---');

  // 1. Fetch all existing users to preserve access
  const users = await prisma.user.findMany();
  console.log(`Found ${users.length} users.`);

  // 2. Delete all existing companies (Cascade will handle memberships, etc.)
  // WARNING: destructive action as requested by user
  await prisma.company.deleteMany({});
  console.log('All legacy companies deleted.');

  const address = 'Calle Antonio María Manrique, 6 - Loc 1 C, Edificio (Las Palmas de Gran Canaria), 35011, Las Palmas.';

  const realCompanies = [
    {
      name: 'SERVIDIS INICIATIVA SOCIAL S.L.',
      tax_id: 'B76362383',
      company_code: 'servidis-iniciativa',
      address
    },
    {
      name: 'CENTRO ESPECIAL DE EMPLEO SERVIDIS',
      tax_id: 'B35838085',
      company_code: 'servidis-cee',
      address
    },
    {
      name: 'SERVIDIS FACILITY SERVICES',
      tax_id: 'B35953231',
      company_code: 'servidis-facility',
      address
    },
    {
      name: 'EIVOR SYSTEMS, SOCIEDAD LIMITADA',
      tax_id: 'B76281666',
      company_code: 'eivor-systems',
      address
    }
  ];

  for (const compData of realCompanies) {
    const company = await prisma.company.create({
      data: compData
    });
    console.log(`Created company: ${company.name}`);

    // Link all users to this company as admin
    for (const user of users) {
      await prisma.membership.create({
        data: {
          user_id: user.id,
          company_id: company.id,
          role: 'admin'
        }
      });
    }
    console.log(`Linked ${users.length} users to ${company.name}`);
  }

  console.log('--- Setup Complete ---');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
