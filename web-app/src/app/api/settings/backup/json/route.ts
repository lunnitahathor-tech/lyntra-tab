import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { requireAuth, rbacForbidden, rbacUnauthorized } from '@/lib/rbac'
import { logSystemError } from '@/lib/logging/zonaFallos'

export async function GET(request: Request) {
    const user = await requireAuth(request);
    if (!user) return rbacUnauthorized();

    if (user.security_level < 9) {
        return rbacForbidden("Solo administradores de nivel 9 pueden exportar respaldos completos.");
    }

    try {
        // Fetch major entities
        const [
            users,
            preferences,
            permissions,
            sessions,
            failedLogins,
            systemErrors,
            auditLogs,
            masterCompanies,
            masterBanks,
            masterDepartments,
            masterTaxes
        ] = await Promise.all([
            prisma.user.findMany(),
            prisma.userPreferences.findMany(),
            prisma.permission.findMany(),
            prisma.activeSession.findMany(),
            prisma.failedLogin.findMany(),
            prisma.systemError.findMany(),
            prisma.auditLog.findMany({ take: 1000 }), // Limit to last 1000 for size
            prisma.masterCompany.findMany(),
            prisma.masterBank.findMany(),
            prisma.masterDepartment.findMany(),
            prisma.masterTaxRate.findMany(),
        ]);

        const backupData = {
            export_date: new Date().toISOString(),
            version: 'V2',
            exported_by: user.id,
            data: {
                users,
                preferences,
                permissions,
                sessions,
                failedLogins,
                systemErrors,
                auditLogs,
                masterData: {
                    companies: masterCompanies,
                    banks: masterBanks,
                    departments: masterDepartments,
                    taxes: masterTaxes
                }
            }
        };

        return new NextResponse(JSON.stringify(backupData, null, 2), {
            status: 200,
            headers: {
                'Content-Type': 'application/json',
                'Content-Disposition': `attachment; filename=lyntra_backup_${new Date().toISOString().split('T')[0]}.json`
            }
        });
    } catch (error: any) {
        await logSystemError({
            severity: 'ERROR',
            source: 'api/settings/backup/json (GET)',
            message: error.message,
            userId: user.id
        });
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
