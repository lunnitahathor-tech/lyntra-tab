
import { NextRequest, NextResponse } from "next/server";
import { prismaAdmin } from "@/lib/db";
import { requireAuth, rbacUnauthorized } from "@/lib/rbac";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { logAudit } from "@/lib/audit";

export const dynamic = 'force-dynamic';

const UPLOAD_DIR = path.join(process.cwd(), "attachments", "bank-statements");

export async function POST(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    try {
        const formData = await req.formData();
        const file = formData.get('file') as File;
        const company_id = formData.get('company_id') as string;
        const bank_account_id = formData.get('bank_account_id') as string;

        if (!file || !company_id || !bank_account_id) {
            return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
        }

        // 1. Save File to disk (Lyntra default storage for now)
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '_')}`;
        const relativePath = `bank-statements/${fileName}`;
        const absolutePath = path.join(process.cwd(), "attachments", relativePath);

        // Ensure dir exists
        await mkdir(path.dirname(absolutePath), { recursive: true });
        await writeFile(absolutePath, buffer);

        // 2. Register in bank_statements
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
                ${file.name}, 
                ${relativePath}, 
                'uploaded',
                ${user.id}::uuid
            ) RETURNING *
        `);

        // 3. Audit
        await logAudit({
            userId: user.id,
            companyId: company_id,
            action: "UPLOAD",
            resourceType: "bank_statements",
            resourceId: statement.id,
            resourceName: file.name,
            details: `Extracto bancario subido: ${file.name}`,
            status: "SUCCESS"
        });

        return NextResponse.json({ 
            success: true, 
            data: statement 
        });

    } catch (error: any) {
        console.error("Statement upload error:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
