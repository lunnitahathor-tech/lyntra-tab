
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: process.env.DIRECT_URL || process.env.DATABASE_URL
        }
    }
});

async function test() {
    try {
        console.log('Testing connection...');
        const res = await prisma.$queryRaw`SELECT current_user, current_database()`;
        console.log('Connection OK:', res);

        console.log('Testing table creation...');
        await prisma.$executeRawUnsafe('CREATE TABLE IF NOT EXISTS _test_table (id uuid primary key default gen_random_uuid())');
        console.log('Table creation OK');

        await prisma.$executeRawUnsafe('DROP TABLE _test_table');
        console.log('Table drop OK');

    } catch (err: any) {
        console.error('Test FAILED:', err.message);
        if (err.code) console.error('Error Code:', err.code);
        if (err.meta) console.error('Error Meta:', err.meta);
    } finally {
        await prisma.$disconnect();
    }
}

test();
