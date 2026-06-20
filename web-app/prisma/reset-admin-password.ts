import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient({ datasourceUrl: process.env.DIRECT_URL });

async function main() {
  const email = "admin@treasuryos.local";
  const plain = "Admin123!";
  const hashed = await bcrypt.hash(plain, 10);

  const u = await prisma.user.update({
    where: { email },
    data: { password: hashed },
    select: { email: true, id: true },
  });

  console.log("OK reset password:", u.email);
}

main().finally(async () => prisma.$disconnect());
