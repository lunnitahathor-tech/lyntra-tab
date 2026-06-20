
import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: process.env.DIRECT_URL || process.env.DATABASE_URL
        }
    }
});

async function applySql() {
    try {
        const sqlPath = path.resolve('database_banks_elite_v2.sql');
        const content = fs.readFileSync(sqlPath, 'utf8');
        const statements = content.split(';').map(s => s.trim()).filter(s => s.length > 0);

        for (let i = 0; i < Math.min(statements.length, 5); i++) {
            try {
                console.log(`STMT ${i + 1}: ${statements[i].substring(0, 50)}...`);
                await prisma.$executeRawUnsafe(statements[i]);
                console.log('SUCCESS');
            } catch (err: any) {
                console.log('FAILURE:', err.message);
            }
        }
    } finally {
        await prisma.$disconnect();
    }
}
applySql();
