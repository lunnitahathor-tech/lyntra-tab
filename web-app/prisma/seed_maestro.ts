import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const bankLogos: Record<string, { bank_name: string; bank_website: string; bank_logo_url: string }> = {
  CAJAMAR: {
    bank_name: 'Cajamar',
    bank_website: 'https://www.cajamar.es',
    bank_logo_url: 'https://logo.clearbit.com/cajamar.es'
  },
  CAJASIETE: {
    bank_name: 'Cajasiete',
    bank_website: 'https://www.cajasiete.com',
    bank_logo_url: 'https://logo.clearbit.com/cajasiete.com'
  },
  SANTANDER: {
    bank_name: 'Santander',
    bank_website: 'https://www.bancosantander.es',
    bank_logo_url: 'https://logo.clearbit.com/bancosantander.es'
  },
  CAIXABANK: {
    bank_name: 'CaixaBank',
    bank_website: 'https://www.caixabank.es',
    bank_logo_url: 'https://logo.clearbit.com/caixabank.es'
  },
  SABADELL: {
    bank_name: 'Sabadell',
    bank_website: 'https://www.bancsabadell.com',
    bank_logo_url: 'https://logo.clearbit.com/bancsabadell.com'
  }
};

const getLogoUrl = (bankName: string) => {
  const normalized = bankName.toUpperCase();
  return bankLogos[normalized]?.bank_logo_url || null;
};

// Generar slug
const generateSlug = (name: string) => {
  return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
};

const address = 'Calle Antonio María Manrique, 6 - Loc 1 C, Edificio (Las Palmas de Gran Canaria), 35011, Las Palmas.';

const structuredData = [
  {
    name: 'SERVIDIS INICIATIVA SOCIAL S.L.',
    tax_id: 'B76362383',
    company_code: 'servidis-iniciativa',
    address,
    accounts: []
  },
  {
    name: 'CENTRO ESPECIAL DE EMPLEO SERVIDIS',
    tax_id: 'B35838085',
    company_code: 'servidis-cee',
    address,
    accounts: [
      { bank: 'Cajamar', type: 'Póliza', iban: 'ES17 3058 6120 3010 2100 2180' },
      { bank: 'Cajamar', type: 'C/C', iban: 'ES09 3058 6120 3827 2000 9991' },
      { bank: 'Cajasiete', type: 'Póliza', iban: 'ES06 3076 0810 1221 9208 7423' },
      { bank: 'Santander', type: 'C/C', iban: 'ES60 0049 2081 7321 1402 3161' },
      { bank: 'Santander', type: 'Póliza', iban: 'ES30 0049 2081 7926 1402 3196' },
      { bank: 'Caixabank', type: 'C/C', iban: 'ES58 2100 4531 8213 0054 0614' }
    ]
  },
  {
    name: 'SERVIDIS FACILITY SERVICES',
    tax_id: 'B35953231',
    company_code: 'servidis-facility',
    address,
    accounts: [
      { bank: 'Santander', type: 'C/C', iban: 'ES21 0049 2081 7422 1406 5972' },
      { bank: 'Sabadell', type: 'C/C', iban: 'ES03 0081 5005 5200 0147 6876' },
      { bank: 'Cajamar', type: 'Póliza', iban: 'ES46 3058 6120 3110 2100 2365' },
      { bank: 'Sabadell', type: 'Póliza', iban: 'ES04 0081 5005 5700 0153 7325' }
    ]
  },
  {
    name: 'EIVOR SYSTEMS, SOCIEDAD LIMITADA',
    tax_id: 'B76281666',
    company_code: 'eivor-systems',
    address,
    accounts: []
  }
];

async function main() {
  console.log('--- Database Setup: Empresas + Entidades Bancarias + Cuentas ---');

  for (const compData of structuredData) {
    const { accounts, ...companyInfo } = compData;
    const slug = generateSlug(companyInfo.name);

    // 1. Check if company exists by CIF to avoid duplicates
    let company = await prisma.company.findFirst({
      where: { tax_id: companyInfo.tax_id }
    });

    if (!company) {
      company = await prisma.company.create({
        data: {
          ...companyInfo,
          company_code: companyInfo.company_code || slug
        }
      });
      console.log(`[+] Creada empresa: ${company.name} (CIF: ${company.tax_id})`);
    } else {
      console.log(`[*] Empresa existente: ${company.name} (CIF: ${company.tax_id})`);
    }

    // 2. Agrupar cuentas por banco para crear entidades bancarias
    const bankGroups = new Map<string, { hasPolicy: boolean }>();
    for (const acc of accounts) {
      const isPolicy = acc.type === 'Póliza';
      const current = bankGroups.get(acc.bank) || { hasPolicy: false };
      if (isPolicy) current.hasPolicy = true;
      bankGroups.set(acc.bank, current);
    }

    // Crear/buscar BankEntities
    const bankEntityCache = new Map<string, string>(); // map bankName -> bankEntity_id
    for (const [bankName, config] of Array.from(bankGroups.entries())) {
      let bEntity = await prisma.bankEntity.findFirst({
        where: { company_id: company.id, bank_name: bankName }
      });
      if (!bEntity) {
        bEntity = await prisma.bankEntity.create({
          data: {
            company_id: company.id,
            bank_name: bankName,
            bank_logo_url: getLogoUrl(bankName),
            credit_limit: config.hasPolicy ? 50000 : null // Credit limit solo si existe poliza
          }
        });
      }
      bankEntityCache.set(bankName, bEntity.id);
    }

    // 3. Crear cuentas bancarias relacionando empresa y entidad
    for (const acc of accounts) {
      const typeStr = acc.type === 'Póliza' ? 'credit_policy' : 'checking';
      
      const existingAcc = await prisma.bankAccount.findFirst({
        where: { iban: acc.iban }
      });

      if (!existingAcc) {
        await prisma.bankAccount.create({
          data: {
            company_id: company.id,
            bank_entity_id: bankEntityCache.get(acc.bank) || null,
            name: `${acc.bank} ${acc.type}`,
            bank_name: acc.bank,
            iban: acc.iban,
            type: typeStr,
            currency: 'EUR',
            is_active: true
          }
        });
        console.log(`   [+] Creada cuenta: ${acc.iban} (${acc.bank} - ${typeStr})`);
      } else {
        console.log(`   [*] Cuenta existente omitida: ${acc.iban}`);
      }
    }
  }

  console.log('--- Setup Completado ---');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
