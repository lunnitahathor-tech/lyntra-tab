import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  await prisma.$executeRawUnsafe(`ALTER TABLE "bank_entities" ADD COLUMN IF NOT EXISTS "bank_logo_url" TEXT;`);
  console.log("Added bank_logo_url to bank_entities");
}

main().catch(console.error).finally(()=>prisma.$disconnect());
