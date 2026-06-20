import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { writeFile } from "fs/promises";
import path from "path";
import * as XLSX from "xlsx";
import { randomUUID } from "crypto";
import { existsSync, mkdirSync } from "fs";

export const runtime = "nodejs"; // IMPORTANTE: usas fs, no puede ser edge

const UPLOAD_DIR = path.join(process.cwd(), "attachments");
if (!existsSync(UPLOAD_DIR)) mkdirSync(UPLOAD_DIR, { recursive: true });

function getSession(req: NextRequest) {
    const email = req.cookies.get("session_email")?.value;
    const scope_mode = (req.cookies.get("scope_mode")?.value || "GROUP") as
        | "GROUP"
        | "COMPANY";
    const company_id = req.cookies.get("company_id")?.value; // puede ser null
    return { email, scope_mode, company_id };
}

function isUuid(v?: string | null) {
    return !!v && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
}

export async function POST(req: NextRequest) {
    const { email, scope_mode, company_id } = getSession(req);
    if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    try {
        const formData = await req.formData();
        const file = formData.get("file") as File | null;
        const body_company_id = (formData.get("company_id") as string | null) ?? null;
        const account_id = (formData.get("account_id") as string | null) ?? null;

        if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

        // Resolver empresa objetivo
        let target_company_id: string | null = company_id ?? null;
        if (scope_mode === "GROUP") target_company_id = body_company_id;

        if (!isUuid(target_company_id))
            return NextResponse.json({ error: "Company context required" }, { status: 400 });

        if (account_id && !isUuid(account_id))
            return NextResponse.json({ error: "Invalid account_id" }, { status: 400 });

        // Buffer
        const buffer = Buffer.from(await file.arrayBuffer());

        // Nombre seguro (no uses file.name como ruta)
        // Use the file name but sanitize it
        const originalName = file.name || "upload.xlsx";
        const safeOriginal = path.basename(originalName).replace(/\s+/g, "_");
        const ext = path.extname(safeOriginal) || ".xlsx";
        const storageFileName = `${new Date().toISOString().replace(/[:.]/g, "-")}_${randomUUID()}${ext}`;
        const filePath = path.join(UPLOAD_DIR, storageFileName);

        await writeFile(filePath, buffer);

        // Transacción: RLS + validación membership + guardar attachment + (opcional) validar account
        const result = await prisma.$transaction(async (tx: any) => {
            // aplica contexto RLS
            await tx.$executeRaw`SELECT set_config('app.company_id', ${target_company_id}::text, true)`;

            const user = await tx.user.findUnique({ where: { email }, select: { id: true } });
            if (!user) throw new Error("User not found");

            // validar membership
            // In GROUP mode, superadmin might not have explicit membership row if logic relies on role 'admin' in that specific company.
            // But seed created membership. If using prismaAdmin with direct URL we might bypass, but here we use normal prisma with RLS transaction.
            // So membership check is good.
            const membership = await tx.membership.findUnique({
                where: { user_id_company_id: { user_id: user.id, company_id: target_company_id! } },
                select: { role: true },
            });
            if (!membership) throw new Error("Forbidden (no membership)");

            // validar account si viene
            if (account_id) {
                const acc = await tx.bankAccount.findUnique({
                    where: { id: account_id },
                    select: { id: true, company_id: true },
                });
                if (!acc) throw new Error("Account not found");
                if (acc.company_id !== target_company_id) throw new Error("Account not in company scope");
            }

            const attachment = await tx.attachment.create({
                data: {
                    company_id: target_company_id!,
                    file_name: safeOriginal,
                    mime_type: file.type || "application/octet-stream",
                    size: file.size,
                    storage_path: storageFileName,
                    uploaded_by_user_id: user.id,
                },
                select: { id: true },
            });

            return { attachment_id: attachment.id };
        });

        // Parse Excel (preview)
        const workbook = XLSX.read(buffer, { type: "buffer" });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        // Use simpler sheet_to_json
        const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 });

        if (!Array.isArray(jsonData) || jsonData.length === 0)
            return NextResponse.json({ error: "Empty file" }, { status: 400 });

        const headers = (jsonData[0] as any[]).map((h) => String(h ?? "").trim());
        const rows = jsonData.slice(1);

        const preview_rows = rows.slice(0, 20).map((r: any, idx: number) => ({
            row_index: idx + 1,
            data: Array.isArray(r) ? r : [],
        }));

        return NextResponse.json({
            attachment_id: result.attachment_id,
            filename: safeOriginal,
            total_rows: rows.length,
            headers,
            preview_rows,
            account_id,
            target_company_id,
        });
    } catch (error: any) {
        console.error("Import preview error", error);
        const msg = error?.message || "Internal error";
        // Check for specific error types if needed
        let status = 500;
        if (msg.includes("Forbidden")) status = 403;
        else if (msg.includes("Unauthorized")) status = 401;
        else if (msg.includes("not found")) status = 404;
        else if (msg.includes("required") || msg.includes("Invalid")) status = 400;

        return NextResponse.json({ error: msg }, { status });
    }
}
