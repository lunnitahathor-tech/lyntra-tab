import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({ datasourceUrl: process.env.DIRECT_URL });

async function main() {
  const companies = [
    { company_code: "SFS", name: "Servidis Facility Services" },
    { company_code: "INSO", name: "INSO" },
    { company_code: "CEE", name: "CEE" },
    { company_code: "FUNDACION", name: "Fundación Servidis" },
    { company_code: "EIVOR", name: "Eivor" },
  ];

  for (const c of companies) {
    await prisma.company.upsert({
      where: { company_code: c.company_code },
      update: { name: c.name },
      create: c,
    });
  }

  const admin = await prisma.user.findUnique({
    where: { email: "admin@treasuryos.local" },
    select: { id: true },
  });

  if (!admin) throw new Error("Admin no existe");

  // Admin con acceso a todas
  const all = await prisma.company.findMany({ select: { id: true } });
  for (const co of all) {
    await prisma.membership.upsert({
      where: { user_id_company_id: { user_id: admin.id, company_id: co.id } },
      update: { role: "admin" },
      create: { user_id: admin.id, company_id: co.id, role: "admin" },
    });
  }

  console.log("OK: 5 empresas creadas + admin con acceso total");
}

main().finally(async () => prisma.$disconnect());
