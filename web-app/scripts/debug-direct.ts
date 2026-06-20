
import { PrismaClient } from '@prisma/client';

// postgres:686.Lyntraeli@db.frzccpazdqxkiwzdbsnn.supabase.co:5432/postgres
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
        console.log('Testing DIRECT connection...');
        const res = await prisma.$queryRaw`SELECT current_user, current_database()`;
        console.log('Connection OK:', res);
    } catch (err: any) {
        console.error('Test FAILED:', err.message);
    } finally {
        await prisma.$disconnect();
    }
}

test();
