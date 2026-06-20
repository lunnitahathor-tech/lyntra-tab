import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
    try {
        // In a real app, we would get the user ID from the session
        // For now, we use the owner ID
        const owner = await prisma.user.findUnique({
            where: { email: 'aelizabethquintana@gmail.com' }
        });

        if (!owner) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const preferences = await prisma.userPreferences.findUnique({
            where: { user_id: owner.id }
        });

        return NextResponse.json(preferences);
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { theme, language, density, view_mode } = body;

        const owner = await prisma.user.findUnique({
            where: { email: 'aelizabethquintana@gmail.com' }
        });

        if (!owner) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const updated = await prisma.userPreferences.upsert({
            where: { user_id: owner.id },
            update: {
                theme,
                language,
                density,
                view_mode
            },
            create: {
                user_id: owner.id,
                theme,
                language,
                density,
                view_mode
            }
        });

        return NextResponse.json(updated);
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
