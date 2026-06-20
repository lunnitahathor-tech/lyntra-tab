
import { PrismaClient } from '@prisma/client';

const url = "postgresql://postgres.frzccpazdqxkiwzdbsnn:686.Lyntraeli@aws-0-eu-central-1.pooler.supabase.com:5432/postgres";

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: url
        }
    }
});

async function test() {
    try {
        console.log('Testing POOLER with fixed username...');
        const res = await prisma.$queryRaw`SELECT current_user, current_database()`;
        console.log('Connection OK:', res);
    } catch (err: any) {
        console.error('Test FAILED:', err.message);
    } finally {
        await prisma.$disconnect();
    }
}

test();
