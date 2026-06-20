
import { PrismaClient } from '@prisma/client';

const directUrl = "postgresql://postgres:686.Lyntraeli@db.frzccpazdqxkiwzdbsnn.supabase.co:5432/postgres";

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: directUrl
        }
    }
});

async function test() {
    try {
        console.log('Testing connection to db.frzccpazdqxkiwzdbsnn.supabase.co...');
        const res = await prisma.$queryRaw`SELECT 1`;
        console.log('Connection OK:', res);
    } catch (err: any) {
        console.error('Test FAILED:', err.message);
    } finally {
        await prisma.$disconnect();
    }
}

test();
