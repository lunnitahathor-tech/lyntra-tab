/**
 * LYNTRA OS — API: Cash Flow Configuration
 * Unified CRUD for all cashflow config entities
 *
 * GET:   ?entity=groups|categories|rules|calendar|policies|scenarios|consolidation|audit
 * POST:  Create entity
 * PATCH: Update entity
 * DELETE: Delete entity (with protection checks)
 */
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

const TABLE_MAP: Record<string, string> = {
    groups: "cashflow_groups",
    categories: "cashflow_categories",
    rules: "cashflow_rules",
    calendar: "cashflow_calendar_events",
    policies: "cashflow_liquidity_policies",
    scenarios: "cashflow_scenarios",
    consolidation: "cashflow_consolidation_settings",
    audit: "cashflow_config_audit",
};

function getTable(entity: string | null): string | null {
    if (!entity) return null;
    return TABLE_MAP[entity] || null;
}

// ─── GET ──────────────────────────────────────────────────────────────────
export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const entity = searchParams.get("entity");
    const companyId = searchParams.get("companyId");

    const table = getTable(entity);
    if (!table) {
        return NextResponse.json({ error: "Invalid entity" }, { status: 400 });
    }
    if (!companyId) {
        return NextResponse.json({ error: "companyId required" }, { status: 400 });
    }

    try {
        let query = supabaseAdmin
            .from(table)
            .select("*")
            .order("created_at", { ascending: false });

        // Some tables have nullable company_id (GLOBAL scope)
        if (["cashflow_rules", "cashflow_liquidity_policies", "cashflow_scenarios", "cashflow_consolidation_settings", "cashflow_config_audit"].includes(table)) {
            query = query.or(`company_id.eq.${companyId},company_id.is.null`);
        } else {
            query = query.eq("company_id", companyId);
        }

        // Special ordering for certain entities
        if (table === "cashflow_groups" || table === "cashflow_categories") {
            query = query.order("position", { ascending: true });
        }
        if (table === "cashflow_rules") {
            query = query.order("priority", { ascending: true });
        }
        if (table === "cashflow_config_audit") {
            query = query.order("created_at", { ascending: false }).limit(100);
        }

        const { data, error } = await query;
        if (error) throw error;

        return NextResponse.json({ data: data || [] });
    } catch (err: any) {
        console.error(`[/api/cashflow-config] GET ${entity}:`, err.message);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

// ─── POST ─────────────────────────────────────────────────────────────────
export async function POST(req: Request) {
    const { searchParams } = new URL(req.url);
    const entity = searchParams.get("entity");
    const table = getTable(entity);

    if (!table || table === "cashflow_config_audit") {
        return NextResponse.json({ error: "Invalid entity or read-only" }, { status: 400 });
    }

    try {
        const body = await req.json();
        const { data, error } = await supabaseAdmin
            .from(table)
            .insert(body)
            .select()
            .single();

        if (error) throw error;

        // Log audit
        if (body.company_id) {
            await supabaseAdmin.from("cashflow_config_audit").insert({
                company_id: body.company_id,
                user_id: body._user_id || null,
                user_name: body._user_name || null,
                action: "CREATE",
                section: (entity || "").toUpperCase(),
                after_value: JSON.stringify(data),
                entity_id: data.id,
            });
        }

        return NextResponse.json({ success: true, data });
    } catch (err: any) {
        console.error(`[/api/cashflow-config] POST ${entity}:`, err.message);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

// ─── PATCH ────────────────────────────────────────────────────────────────
export async function PATCH(req: Request) {
    const { searchParams } = new URL(req.url);
    const entity = searchParams.get("entity");
    const table = getTable(entity);

    if (!table || table === "cashflow_config_audit") {
        return NextResponse.json({ error: "Invalid entity or read-only" }, { status: 400 });
    }

    try {
        const body = await req.json();
        const { id, ...updates } = body;

        if (!id) {
            return NextResponse.json({ error: "id required" }, { status: 400 });
        }

        // Get before state for audit
        const { data: before } = await supabaseAdmin
            .from(table)
            .select("*")
            .eq("id", id)
            .single();

        // Increment version
        if (before?.version_number != null) {
            updates.version_number = (before.version_number || 0) + 1;
        }

        const { data, error } = await supabaseAdmin
            .from(table)
            .update(updates)
            .eq("id", id)
            .select()
            .single();

        if (error) throw error;

        // Log audit
        const companyId = data?.company_id || before?.company_id;
        if (companyId) {
            await supabaseAdmin.from("cashflow_config_audit").insert({
                company_id: companyId,
                user_id: body._user_id || null,
                user_name: body._user_name || null,
                action: "UPDATE",
                section: (entity || "").toUpperCase(),
                before_value: JSON.stringify(before),
                after_value: JSON.stringify(data),
                entity_id: id,
            });
        }

        return NextResponse.json({ success: true, data });
    } catch (err: any) {
        console.error(`[/api/cashflow-config] PATCH ${entity}:`, err.message);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}

// ─── DELETE ───────────────────────────────────────────────────────────────
export async function DELETE(req: Request) {
    const { searchParams } = new URL(req.url);
    const entity = searchParams.get("entity");
    const id = searchParams.get("id");
    const table = getTable(entity);

    if (!table || table === "cashflow_config_audit") {
        return NextResponse.json({ error: "Invalid entity or read-only" }, { status: 400 });
    }
    if (!id) {
        return NextResponse.json({ error: "id required" }, { status: 400 });
    }

    try {
        // Get before state for audit
        const { data: before } = await supabaseAdmin
            .from(table)
            .select("*")
            .eq("id", id)
            .single();

        if (!before) {
            return NextResponse.json({ error: "Not found" }, { status: 404 });
        }

        // DB-level triggers handle protection (default scenarios, used categories)
        const { error } = await supabaseAdmin
            .from(table)
            .delete()
            .eq("id", id);

        if (error) {
            // Format trigger errors nicely
            if (error.message.includes("Cannot delete")) {
                return NextResponse.json({ error: error.message }, { status: 409 });
            }
            throw error;
        }

        // Log audit
        const companyId = before?.company_id;
        if (companyId) {
            await supabaseAdmin.from("cashflow_config_audit").insert({
                company_id: companyId,
                action: "DELETE",
                section: (entity || "").toUpperCase(),
                before_value: JSON.stringify(before),
                entity_id: id,
            });
        }

        return NextResponse.json({ success: true });
    } catch (err: any) {
        console.error(`[/api/cashflow-config] DELETE ${entity}:`, err.message);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
