
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
prisma.$queryRaw`SELECT 1 as test`.then(r => {
    console.log('SUCCESS:', r);
    process.exit(0);
}).catch(err => {
    console.error('FAILURE:', err.message);
    process.exit(1);
});
