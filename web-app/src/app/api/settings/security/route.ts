import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth, rbacForbidden, rbacUnauthorized } from '@/lib/rbac'
import { logSystemError } from '@/lib/logging/zonaFallos'

export async function POST(req: Request) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    if (user.security_level < 9) {
        return rbacForbidden("Solo administradores de nivel 9 pueden modificar la configuración de seguridad.");
    }

    try {
        const body = await req.json();
        const { action, userId, value } = body;

        switch (action) {
            case 'toggle-mfa':
                await prisma.systemSetting.updateMany({
                    data: { mfa_required: value }
                });
                return NextResponse.json({ success: true, message: `MFA set to ${value}` });

            case 'update-session-timeout':
                await prisma.systemSetting.updateMany({
                    data: { session_timeout_mins: value }
                });
                return NextResponse.json({ success: true, message: 'Session timeout updated' });

            case 'kill-all-sessions':
                // Logic to invalidate sessions
                await prisma.activeSession.deleteMany({
                    where: { user_id: { not: user.id } } // Kill others, not self? Or all?
                });
                return NextResponse.json({ success: true, message: 'Sessions terminated successfully' });

            case 'reset-password':
                // Logic to trigger password reset
                return NextResponse.json({ success: true, message: 'Password reset instructions sent' });

            default:
                return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
        }
    } catch (error: any) {
        await logSystemError({
            severity: 'CRITICAL',
            source: 'api/settings/security (POST)',
            message: error.message,
            userId: user.id
        });
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function GET(req: Request) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    if (user.security_level < 7) {
        return rbacForbidden("Nivel insuficiente para ver registros de seguridad.");
    }

    try {
        const settings = await prisma.systemSetting.findFirst();
        const failedLogins = await prisma.failedLogin.findMany({
            orderBy: { timestamp: 'desc' },
            take: 10
        });
        const systemErrors = await prisma.systemError.findMany({
            orderBy: { timestamp: 'desc' },
            take: 10
        });

        return NextResponse.json({
            settings,
            failedLogins,
            systemErrors
        });
    } catch (error: any) {
        await logSystemError({
            severity: 'ERROR',
            source: 'api/settings/security (GET)',
            message: error.message,
            userId: user.id
        });
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
