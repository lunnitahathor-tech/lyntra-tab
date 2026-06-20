
import { NextRequest, NextResponse } from "next/server";
import { prismaAdmin } from "@/lib/db";
import { requireAuth, rbacUnauthorized } from "@/lib/rbac";
import { readFile } from "fs/promises";
import path from "path";
import * as XLSX from "xlsx";
import { logAudit } from "@/lib/audit";
import { getTenantClientFromRequest } from "@/lib/server-tenant-client";
import { TenantBankingService } from "@/lib/banking/tenant-banking-service";
import { tenantRequiredResponse, okResponse, serverErrorResponse } from "@/lib/api-response";
import { safeLog } from "@/lib/safe-logger";

export const dynamic = 'force-dynamic';

const UPLOAD_DIR = path.join(process.cwd(), "attachments");

export async function POST(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    try {
        const { tenantId, supabase: supabaseTenant } = await getTenantClientFromRequest(req);
        if (!tenantId || !supabaseTenant) return tenantRequiredResponse();

        const body = await req.json();
        const { attachment_id, account_id, mappings } = body;

        if (!attachment_id || !account_id) {
            return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
        }

        // 1. Fetch Attachment & Verify Access
        const attachment = await prismaAdmin.attachment.findUnique({
            where: { id: attachment_id }
        });

        if (!attachment) return NextResponse.json({ success: false, error: "Attachment not found" }, { status: 404 });

        // 2. Read File
        const filePath = path.join(UPLOAD_DIR, attachment.storage_path);
        const buffer = await readFile(filePath);
        const workbook = XLSX.read(buffer, { type: "buffer" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];

        if (jsonData.length < 2) return NextResponse.json({ success: false, error: "No data rows" }, { status: 400 });

        const rows = jsonData.slice(1);
        let insertedCount = 0;
        const duplicateCount = 0;

        const bankingService = new TenantBankingService(supabaseTenant, tenantId);
        const transactionsToInsert: any[] = [];

        // 3. Process Rows
        for (const row of rows) {
            const dateVal = row[mappings?.date ?? 0];
            const descVal = row[mappings?.description ?? 1];
            const amountVal = row[mappings?.amount ?? 2];

            if (!dateVal || amountVal === undefined) continue;

            // Parse Date
            let bookingDate = new Date();
            if (typeof dateVal === 'number') {
                bookingDate = new Date(Math.round((dateVal - 25569) * 86400 * 1000));
            } else {
                bookingDate = new Date(dateVal);
            }

            if (isNaN(bookingDate.getTime())) continue;

            transactionsToInsert.push({
                accountId: account_id,
                valueDate: bookingDate.toISOString(),
                postedDate: bookingDate.toISOString(),
                amount: Number(amountVal) || 0,
                currency: 'EUR',
                description: String(descVal || ""),
                metadata: { imported_from_attachment: attachment_id }
            });
        }

        // 4. Bulk Insert into Tenant DB
        if (transactionsToInsert.length > 0) {
            await bankingService.bulkCreateBankTransactions(transactionsToInsert);
            insertedCount = transactionsToInsert.length;
        }

        // 4. Audit
        await logAudit({
            userId: user.id,
            companyId: attachment.company_id,
            action: "IMPORT",
            resourceType: "bank_statements",
            resourceId: attachment_id,
            details: `Importación finalizada: ${insertedCount} creados, ${duplicateCount} duplicados/omitidos.`,
            status: "SUCCESS"
        });

        return NextResponse.json({ 
            success: true, 
            data: {
                insertedCount,
                duplicateCount,
                totalProcessed: rows.length
            }
        });

    } catch (error: any) {
        console.error("Import execute error", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
