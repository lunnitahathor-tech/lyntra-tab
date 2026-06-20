
import { NextRequest, NextResponse } from "next/server";
import { prismaAdmin } from "@/lib/db";
import { requireAuth, rbacUnauthorized } from "@/lib/rbac";
import { getCompanyIds } from "@/lib/api-v2";
import { logAudit } from "@/lib/audit";

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    try {
        const { searchParams } = new URL(req.url);
        const companyIdsParam = searchParams.get('companyIds');
        const companyIds = await getCompanyIds(user.id, companyIdsParam || undefined);

        if (companyIds.length === 0) return NextResponse.json({ success: true, data: [] });

        const accounts = await prismaAdmin.$queryRawUnsafe(`
            SELECT acc.*, c.name as company_name
            FROM bank_accounts acc
            LEFT JOIN eth_companies c ON acc.company_id = c.id
            WHERE acc.company_id::text IN (${companyIds.map(id => `'${id}'`).join(',')})
              AND acc.deleted_at IS NULL
            ORDER BY acc.created_at DESC
        `);

        return NextResponse.json({ success: true, data: accounts });
    } catch (error: any) {
        console.error("GET accounts error:", error);
        return NextResponse.json({ success: false, error: error.message || "Internal Error" }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    try {
        const body = await req.json();
        const { name, bank_name, iban, currency, type, company_id } = body;

        if (!company_id) return NextResponse.json({ error: "Company ID required" }, { status: 400 });

        // Normalizar IBAN
        const iban_norm = iban?.replace(/\s+/g, '').toUpperCase();

        const account = await (prismaAdmin as any).bank_accounts.create({
            data: {
                company_id,
                name,
                bank_name,
                iban,
                iban_norm,
                currency: currency || "EUR",
                type: type || "CHECKING",
                created_by: user.id,
                updated_by: user.id
            },
        });

        // Audit log
        await logAudit({
            userId: user.id,
            companyId: company_id,
            action: "CREATE",
            resourceType: "bank_accounts",
            resourceId: account.id,
            resourceName: name,
            details: `Cuenta creada: ${name} (${iban})`,
            status: "SUCCESS"
        });

        return NextResponse.json({ success: true, data: account });
    } catch (error: any) {
        console.error("POST account error:", error);
        return NextResponse.json({ success: false, error: error.message || "Internal Server Error" }, { status: 500 });
    }
}
