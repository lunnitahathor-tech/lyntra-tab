import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient({ datasourceUrl: process.env.DIRECT_URL });

async function main() {
  const email = "admin@treasuryos.local";
  const plain = "Admin123!";
  const hashed = await hashPassword(plain);

  await prisma.user.update({
    where: { email },
    data: { password: hashed },
  });

  console.log("Password hashed for:", email);
}

main().finally(async () => prisma.$disconnect());
