export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { createClient as createSupabaseSSR } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase-admin";

function jsonOk(data: unknown, status = 200) {
    return NextResponse.json({ success: true, data }, { status });
}

function jsonFail(error: string, status = 400, details?: unknown) {
    return NextResponse.json({ success: false, error, details }, { status });
}

export async function GET(_req: NextRequest) {
    const isDev = process.env.NODE_ENV !== "production";
    const cookieStore = await cookies();
    let email = cookieStore.get("session_email")?.value ?? null;

    // Supabase SSR Auth Fallback
    if (!email) {
        const supabaseSSR = await createSupabaseSSR();
        const { data: { user: authUser } } = await supabaseSSR.auth.getUser();
        if (authUser?.email) {
            email = authUser.email;
        }
    }

    // Dev Fallback
    if (!email && isDev) {
        const { data: devUser } = await supabaseAdmin
            .from("eth_users")
            .select("email")
            .order("security_level", { ascending: false })
            .limit(1)
            .single();
        if (devUser) email = devUser.email;
    }

    if (!email) return jsonFail("Unauthorized", 401);

    try {
        // 1. Obtenemos al usuario por email
        const { data: user, error: userErr } = await supabaseAdmin
            .from("eth_users")
            .select("id, security_level")
            .eq("email", email)
            .maybeSingle();

        if (userErr) throw userErr;
        if (!user) return jsonFail("User not found", 404);

        let finalCompanies = [];

        // Si es SuperAdmin o Admin (nivel >= 7), mostramos TODAS las empresas activas
        if ((user.security_level || 0) >= 7) {
            const { data: allCos, error: coErr } = await supabaseAdmin
                .from("eth_companies")
                .select("id, name, legal_name, is_active")
                .eq("is_active", true);
            
            if (coErr) throw coErr;
            finalCompanies = (allCos || []).map(c => ({ ...c, role: "admin" }));
        } else {
            // 2. Obtenemos las membresías de este usuario de forma explícita
            const { data: memberships, error: memErr } = await supabaseAdmin
                .from("eth_user_companies")
                .select(`
                    company_id,
                    role_in_co,
                    eth_companies (
                        id,
                        name,
                        legal_name,
                        is_active
                    )
                `)
                .eq("user_id", user.id);

            if (memErr) throw memErr;

            finalCompanies = (memberships ?? [])
                .map((m: any) => ({
                    ...(m.eth_companies ?? {}),
                    role: m.role_in_co ?? null,
                }))
                .filter((c: any) => !!c?.id && (c?.is_active ?? true));
        }

        finalCompanies.sort((a: any, b: any) => {
            const an = (a.name || a.legal_name || "").toString().toLowerCase();
            const bn = (b.name || b.legal_name || "").toString().toLowerCase();
            return an.localeCompare(bn);
        });

        return jsonOk(finalCompanies);
    } catch (error: any) {
        console.error("[KANBAN][COMPANIES][GET] ❌", error);
        return jsonFail("Internal Server Error", 500, error?.message || error);
    }
}
