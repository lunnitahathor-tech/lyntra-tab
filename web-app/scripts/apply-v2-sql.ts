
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

        const statements = content
            .split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0);

        console.log(`Applying ${statements.length} SQL statements...`);

        for (const [index, stmt] of statements.entries()) {
            try {
                process.stdout.write(`[${index + 1}/${statements.length}] Running... `);
                await prisma.$executeRawUnsafe(stmt);
                process.stdout.write('✅\n');
            } catch (err: any) {
                process.stdout.write('❌\n');
                console.error(`ERROR in statement ${index + 1}:`, err.message);
                // console.log('Statement was:', stmt);
            }
        }

        console.log('✅ Done.');
    } catch (error) {
        console.error('❌ Fatal error:', error);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}

applySql();
