import { NextRequest, NextResponse } from "next/server";
import { BankEntitySchema } from "@/lib/validations/treasury";
import { requireAuth, guardCompanyAccess, rbacUnauthorized } from "@/lib/rbac";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { writeAuditEvent } from "@/lib/audit";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    const scope_mode = (req.cookies.get("scope_mode")?.value || "GLOBAL").toUpperCase();
    const company_id = req.cookies.get("company_id")?.value || null;
    const supabase = getSupabaseAdmin();

    try {
        if (scope_mode === "COMPANY") {
            const scopeErr = guardCompanyAccess(user, company_id);
            if (scopeErr) return scopeErr;

            const { data: banks, error } = await supabase
                .from("bank_entities")
                .select("*, contacts:bank_contacts(*), accounts:bank_accounts(count)")
                .eq("company_id", company_id)
                .is("deleted_at", null)
                .order("bank_name", { ascending: true });

            if (error) throw error;
            
            // Format nested count to match Prisma response expected by UI
            const formattedBanks = (banks || []).map(b => ({
                ...b,
                _count: { accounts: b.accounts?.[0]?.count || 0 }
            }));
            return NextResponse.json(formattedBanks);
        } else {
            if (user.security_level < 5) {
                return NextResponse.json({ error: "Forbidden" }, { status: 403 });
            }

            const { data: banks, error } = await supabase
                .from("bank_entities")
                .select("*, company:eth_companies(name, company_code), contacts:bank_contacts(*), accounts:bank_accounts(count)")
                .in("company_id", user.allowedCompanyIds)
                .is("deleted_at", null)
                .order("bank_name", { ascending: true });

            if (error) throw error;

            const formattedBanks = (banks || []).map(b => ({
                ...b,
                _count: { accounts: b.accounts?.[0]?.count || 0 }
            }));
            return NextResponse.json(formattedBanks);
        }
    } catch (error: any) {
        console.error("[GET /api/treasury/banks]", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    try {
        const body = await req.json();
        const validatedData = BankEntitySchema.parse(body);
        const scope_mode = (req.cookies.get("scope_mode")?.value || "GLOBAL").toUpperCase();
        const company_id = req.cookies.get("company_id")?.value || null;
        const target_company_id = scope_mode === "COMPANY" ? company_id : body.company_id;

        const scopeErr = guardCompanyAccess(user, target_company_id);
        if (scopeErr) return scopeErr;

        const supabase = getSupabaseAdmin();

        const { data: bank, error } = await supabase
            .from("bank_entities")
            .insert({
                ...validatedData,
                company_id: target_company_id,
                 // Ensuring defaults
                 id: undefined, created_at: undefined, updated_at: undefined
            })
            .select()
            .single();

        if (error) throw error;

        await writeAuditEvent({
            event_type: "ACTIVITY",
            severity: "INFO",
            actor_user_id: user.id,
            company_id: target_company_id,
            action: "CREATE",
            entity_type: "bank_entities",
            entity_id: bank.id,
            module: "banks",
            after_state: bank
        });

        return NextResponse.json(bank);
    } catch (error: any) {
        if (error.name === "ZodError") return NextResponse.json({ error: error.errors }, { status: 400 });
        console.error("[POST /api/treasury/banks]", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
