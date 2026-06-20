import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const resource = searchParams.get('resource');

        const logs = await prisma.auditLog.findMany({
            where: resource ? { entity: resource } : {},
            orderBy: { timestamp: 'desc' },
            take: 50,
            include: {
                user: {
                    select: { name: true, email: true }
                }
            }
        });

        return NextResponse.json(logs);
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
