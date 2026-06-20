import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient({
  datasourceUrl: process.env.DIRECT_URL,
});

async function main() {
  const email = "admin@treasuryos.local";
  const password = "Admin123!";

  // Hash the password with bcrypt
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const company = await prisma.company.upsert({
    where: { company_code: "GRUPO" },
    update: {},
    create: { company_code: "GRUPO", name: "Grupo (Demo)" },
  });

  const user = await prisma.user.upsert({
    where: { email },
    update: { password: hashedPassword },
    create: { email, name: "Superadmin", password: hashedPassword },
  });

  await prisma.membership.upsert({
    where: { user_id_company_id: { user_id: user.id, company_id: company.id } },
    update: { role: "admin" },
    create: { user_id: user.id, company_id: company.id, role: "admin" },
  });

  console.log("Seed OK");
  console.log("Login:", email, password);
  console.log("Company:", company.company_code);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
