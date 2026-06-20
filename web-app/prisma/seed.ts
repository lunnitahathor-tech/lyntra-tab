import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  const companies = [
    { code: 'CORP001', name: 'Global Tech Solutions S.L.', tax: 'B12345678', addr: 'Calle Innovación 12, Madrid', tel: '+34 910 001' },
    { code: 'CORP002', name: 'Logística Avanzada S.A.', tax: 'A87654321', addr: 'Polígono Norte, Barcelona', tel: '+34 930 002' },
    { code: 'CORP003', name: 'Energías Verdes Group', tax: 'B45678912', addr: 'Av. Sostenibilidad 5, Valencia', tel: '+34 960 003' },
    { code: 'CORP004', name: 'Constructora del Sur', tax: 'A22334455', addr: 'Plaza Mayor 1, Sevilla', tel: '+34 950 004' },
    { code: 'CORP005', name: 'Retail & Fashion Hub', tax: 'B99887766', addr: 'Gran Vía 40, Madrid', tel: '+34 910 005' },
  ]

  console.log('🌱 Iniciando carga de empresas...');

  for (const c of companies) {
    await prisma.company.upsert({
      where: { company_code: c.code },
      update: {},
      create: {
        company_code: c.code,
        name: c.name,
        tax_id: c.tax,
        address: c.addr,
        phone: c.tel
      },
    })
  }
  console.log('✅ 5 Empresas cargadas con éxito');
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })