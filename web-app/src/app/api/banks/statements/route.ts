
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

        const statements = await prismaAdmin.$queryRawUnsafe(`
            SELECT s.*, a.name as account_name, a.bank_name
            FROM bank_statements s
            JOIN bank_accounts a ON s.bank_account_id = a.id
            WHERE s.company_id::text IN (${companyIds.map(id => `'${id}'`).join(',')})
            ORDER BY s.created_at DESC
        `);

        return NextResponse.json({ success: true, data: statements });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    try {
        const body = await req.json();
        const { company_id, bank_account_id, file_name, file_path, file_size } = body;

        if (!company_id || !bank_account_id || !file_path) {
            return NextResponse.json({ success: false, error: "Missing fields" }, { status: 400 });
        }

        // Insert into canonical bank_statements
        const [statement]: any = await prismaAdmin.$queryRawUnsafe(`
            INSERT INTO bank_statements (
                company_id, 
                bank_account_id, 
                file_name, 
                file_path, 
                status,
                created_by
            ) VALUES (
                ${company_id}::uuid, 
                ${bank_account_id}::uuid, 
                ${file_name}, 
                ${file_path}, 
                'uploaded',
                ${user.id}::uuid
            ) RETURNING *
        `);

        await logAudit({
            userId: user.id,
            companyId: company_id,
            action: "UPLOAD",
            resourceType: "bank_statements",
            resourceId: statement.id,
            resourceName: file_name,
            details: `Extracto bancario registrado para la cuenta ${bank_account_id}`,
            status: "SUCCESS"
        });

        return NextResponse.json({ success: true, data: statement });
    } catch (error: any) {
        console.error("POST statement error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
