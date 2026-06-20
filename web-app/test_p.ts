import { PrismaClient } from '@prisma/client'; const p = new PrismaClient(); p.company.findMany().then(c=>console.log(c));
