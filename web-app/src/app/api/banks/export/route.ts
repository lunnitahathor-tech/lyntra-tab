import { NextRequest, NextResponse } from "next/server";
import { prisma, prismaAdmin } from "@/lib/db";
import * as XLSX from "xlsx";

function getSession(req: NextRequest) {
    const email = req.cookies.get("session_email")?.value;
    const scope_mode = req.cookies.get("scope_mode")?.value || "GROUP";
    const company_id = req.cookies.get("company_id")?.value;
    return { email, scope_mode, company_id };
}

export async function GET(req: NextRequest) {
    const { email, scope_mode, company_id } = getSession(req);
    if (!email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const account_id = searchParams.get("account_id");
    // Filters... same as GET movements
    const start_date = searchParams.get("start_date");
    const end_date = searchParams.get("end_date");
    const search = searchParams.get("search");

    try {
        const where: Record<string, unknown> = {};
        if (account_id) where.bank_account_id = account_id;
        if (start_date) where.booking_date = { gte: new Date(start_date) };
        if (end_date) where.booking_date = { ...where.booking_date as any, lte: new Date(end_date) };
        if (search) {
            where.OR = [
                { description: { contains: search, mode: "insensitive" } },
                { counterparty_name: { contains: search, mode: "insensitive" } },
            ];
        }

        let movements;
        if (scope_mode === "COMPANY") {
            if (!company_id) return NextResponse.json({ error: "Context missing" }, { status: 400 });
            // Using transaction to set config is safest for RLS, but for read-only export a raw query might be enough if pool supports it?
            // Let's stick to transaction pattern for RLS.
            movements = await prisma.$transaction(async (tx: any) => {
                await tx.$executeRaw`SELECT set_config('app.company_id', ${company_id}, true)`;
                return await tx.bankMovement.findMany({
                    where,
                    orderBy: { booking_date: "desc" },
                    include: { bank_account: true }
                });
            });
        } else {
            // Check admin
            const user = await prismaAdmin.user.findUnique({ where: { email }, include: { memberships: true } });
            if (!user?.memberships.some(m => m.role === "admin" || m.role === "propietario")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

            movements = await prismaAdmin.bankMovement.findMany({
                where, // Global filter if no company specified
                orderBy: { booking_date: "desc" },
                include: { bank_account: true, company: { select: { company_code: true, name: true } } }
            });
        }

        // Generate Excel
        const data = movements.map(m => ({
            ID: m.id,
            Date: m.booking_date,
            Company: (m as any).company?.name || "My Company", // simplified
            Account: m.bank_account.name,
            Description: m.description,
            Amount: m.amount.toNumber(),
            Currency: m.currency,
            Contabilizado: m.status_check_contabilizado ? "YES" : "NO",
            Pagado: m.status_check_inforcee_pagado ? "YES" : "NO",
        }));

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Movements");

        const buf = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

        return new NextResponse(buf, {
            status: 200,
            headers: {
                "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                "Content-Disposition": `attachment; filename="movements_export_${Date.now()}.xlsx"`,
            }
        });

    } catch (error: any) {
        console.error("Export error", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
