import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/rbac";
import { getSetting, setSetting } from "@/lib/settings";
import { writeAuditEvent } from "@/lib/audit";

export const runtime = "nodejs";

const DEFAULT_SETTINGS = {
    general: {
        name: "Mi Empresa",
        legal_name: "Razón Social S.L.",
        tax_id: "",
        address: "",
        billing_email: "",
        billing_phone: "",
        is_active: true
    },
    fiscal: {
        tax_regime: "IVA",
        default_tax_rate: 21,
        invoice_prefix: "INV",
        invoice_start_number: 1,
        fiscal_periodicity: "trimestral"
    },
    calendar: {
        timezone: "Europe/Madrid",
        fiscal_start_month: 1,
        date_format: "DD/MM/YYYY"
    },
    currency: {
        base_currency: "EUR",
        decimals: 2,
        rounding_rule: "nearest",
        symbol_position: "after"
    },
    branding: {
        logo_light: "",
        logo_dark: "",
        primary_color: "#4F46E5",
        report_template: "Modern v1"
    }
};

export async function GET(req: NextRequest) {
    try {
        const user = await requireAuth(req);

        if (!user || !user.company_id) {
            return NextResponse.json({ error: "No active company" }, { status: 400 });
        }

        const companySettings = await getSetting<{ [key: string]: any }>(
            "core_settings",
            { companyId: user.company_id }
        );

        return NextResponse.json({
            settings: companySettings || DEFAULT_SETTINGS
        });
    } catch (error: any) {
        if (error.message === "UNAUTHORIZED") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        console.error("[GET /api/config/company] Error:", error);
        return NextResponse.json({ error: "Internal Error" }, { status: 500 });
    }
}

export async function PATCH(req: NextRequest) {
    try {
        const user = await requireAuth(req);

        if (!user || !user.company_id) {
            return NextResponse.json({ error: "No active company" }, { status: 400 });
        }

        const isSuperAdmin = user.security_level >= 9;

        // Only Manager and above can change company settings
        if (user.security_level < 5 && !isSuperAdmin) {
            return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 });
        }

        const body = await req.json();

        // Fetch old state for audit
        const oldSettings = await getSetting<{ [key: string]: any }>(
            "core_settings",
            { companyId: user.company_id }
        );

        // Save new settings
        await setSetting(
            "core_settings",
            body.settings,
            "COMPANY",
            user.company_id,
            {
                actorId: user.id,
                reason: "Company-level core settings"
            }
        );

        // Audit the change
        await writeAuditEvent({
            event_type: "ACTIVITY",
            severity: "WARNING",
            actor_user_id: user.id,
            company_id: user.company_id,
            action: "UPDATE_SETTINGS",
            module: "settings",
            before_state: oldSettings ?? null,
            after_state: body.settings,
            metadata: { ip: req.headers.get("x-forwarded-for") || "unknown" }
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        if (error.message === "UNAUTHORIZED") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }
        console.error("[PATCH /api/config/company] Error:", error);
        return NextResponse.json({ error: "Internal Error" }, { status: 500 });
    }
}
