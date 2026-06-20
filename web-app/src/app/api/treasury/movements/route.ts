import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { BankMovementSchema } from "@/lib/validations/treasury";
import { requireAuth, guardCompanyAccess, rbacUnauthorized } from "@/lib/rbac";
import { writeAuditEvent } from "@/lib/audit";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    const scope_mode = (req.cookies.get("scope_mode")?.value || "GLOBAL").toUpperCase();
    const company_id = req.cookies.get("company_id")?.value || null;

    const { searchParams } = new URL(req.url);
    const account_id = searchParams.get("account_id");
    const status = searchParams.get("status");
    const start_date = searchParams.get("start_date");
    const end_date = searchParams.get("end_date");
    const query = searchParams.get("query");

    try {
        const supabase = getSupabaseAdmin();
        
        const selectStr = scope_mode === "COMPANY" 
            ? "*, bank_account:eth_bank_products(name, iban, bank_name)"
            : "*, company:eth_companies(name), bank_account:eth_bank_products(name, iban)";

        let q = supabase.from("eth_bank_transactions").select(selectStr);

        if (scope_mode === "COMPANY") {
            const scopeErr = guardCompanyAccess(user, company_id);
            if (scopeErr) return scopeErr;
            q = q.eq("company_id", company_id);
        } else {
            if (user.security_level < 5) {
                return NextResponse.json({ error: "Forbidden" }, { status: 403 });
            }
            q = q.in("company_id", user.allowedCompanyIds);
        }

        if (account_id) q = q.eq("product_id", account_id);
        // reconciled_status is not present in eth_bank_transactions, fallback to ignore or handle differently
        // if (status) q = q.eq("status", status); 
        
        if (start_date) q = q.gte("posted_at", new Date(start_date).toISOString());
        if (end_date) q = q.lte("posted_at", new Date(end_date).toISOString());
        
        if (query) {
            q = q.ilike('description', `%${query}%`);
        }

        const { data: movements, error } = await q.order("posted_at", { ascending: false });

        if (error) throw error;
        
        // Map back to legacy names for UI compatibility if needed
        const mapped = (movements || []).map((m: any) => ({
            ...m,
            booking_date: m.posted_at,
            bank_account_id: m.product_id,
            reconciled_status: 'POSTED' // Default
        }));

        return NextResponse.json(mapped);
    } catch (error: any) {
        console.error("[GET /api/treasury/movements]", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    const user = await requireAuth(req);
    if (!user) return rbacUnauthorized();

    try {
        const body = await req.json();
        const validatedData = BankMovementSchema.parse(body);
        const supabase = getSupabaseAdmin();

        const { data: account, error: accErr } = await supabase
            .from("eth_bank_products")
            .select("id, company_id, current_balance")
            .eq("id", validatedData.account_id)
            .single();

        if (accErr || !account) throw new Error("Account not found");

        // Validate company access
        if (user.security_level < 9 && !user.allowedCompanyIds.includes(account.company_id)) {
            throw new Error("Forbidden");
        }

        // 1. Insert Movement
        const { data: movement, error: movErr } = await supabase
            .from("eth_bank_transactions")
            .insert({
                company_id: account.company_id,
                product_id: validatedData.account_id,
                posted_at: new Date(validatedData.booking_date).toISOString(),
                description: validatedData.description,
                amount: validatedData.amount,
            })
            .select()
            .single();

        if (movErr) throw movErr;

        // 2. Update Account Balance
        const newBalance = Number(account.current_balance || 0) + Number(validatedData.amount);
        const { error: updErr } = await supabase
            .from("eth_bank_products")
            .update({ current_balance: newBalance })
            .eq("id", account.id);

        if (updErr) console.error("Failed to update balance:", updErr);

        // 3. Audit Log
        await writeAuditEvent({
            event_type: "ACTIVITY",
            severity: "INFO",
            actor_user_id: user.id,
            company_id: account.company_id,
            action: "CREATE",
            entity_type: "eth_bank_transactions",
            entity_id: movement.id,
            module: "treasury",
            after_state: movement
        });

        // 4. Forecast if recurring
        if (validatedData.is_recurring) {
            const { error: fErr } = await supabase
                .from("treasury_forecast_data")
                .insert({
                    company_id: account.company_id,
                    source: "BANK_RECURRENCE",
                    name: validatedData.description,
                    amount: validatedData.amount,
                    currency: validatedData.currency,
                    frequency: validatedData.recurrence_rule,
                    start_date: new Date(validatedData.booking_date).toISOString(),
                    linked_account_id: account.id,
                    linked_transaction_id: movement.id,
                });
            if (fErr) console.error("Failed to insert forecast:", fErr);
        }

        return NextResponse.json(movement);
    } catch (error: any) {
        if (error.name === "ZodError") return NextResponse.json({ error: error.errors }, { status: 400 });
        console.error("[POST /api/treasury/movements]", error);
        return NextResponse.json({ error: error.message }, { status: error.message === "Forbidden" ? 403 : 500 });
    }
}
