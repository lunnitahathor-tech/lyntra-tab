import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAuth, guardPermission } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";
import { getTenantClientFromRequest } from "@/lib/server-tenant-client";
import { tenantRequiredResponse } from "@/lib/api-response";

const getSupabaseAdmin = () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("Missing Supabase environment variables");
    return createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
    });
};

/**
 * POST: Trigger Auth actions (Password Reset, Invite)
 */
export async function POST(req: NextRequest) {
    try {
        const userAuth = await requireAuth(req);
        
        const guard = guardPermission(userAuth, "admin", "users.manage");
        if (guard) return guard;

        const { userId, action } = await req.json();

        if (!userId || !action) {
            return NextResponse.json({ success: false, error: "Missing data" }, { status: 400 });
        }

        const adminClient = getSupabaseAdmin();
        const { tenantId, supabase: tenantClient } = await getTenantClientFromRequest(req);
        if (!tenantId || !tenantClient) return tenantRequiredResponse();

        // Get user email from Tenant
        const { data: userProfile, error: profileError } = await tenantClient
            .from("eth_users")
            .select("email")
            .eq("id", userId)
            .single();

        if (profileError || !userProfile) {
            throw new Error("User profile not found");
        }

        // Hardening: Verify security levels (in Tenant)
        const { data: targetProfile } = await tenantClient.from("eth_users").select("security_level").eq("id", userId).single();
        if (targetProfile && targetProfile.security_level > userAuth.security_level) {
             return NextResponse.json({ success: false, error: "Privilegios insuficientes" }, { status: 403 });
        }

        if (action === "reset_password") {
            const { error } = await adminClient.auth.admin.generateLink({
                type: 'recovery',
                email: userProfile.email,
                options: { redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/reset-password` }
            });
            if (error) throw error;

            await logAudit({
                actor_user_id: userAuth.id,
                target_user_id: userId,
                action: "AUTH_RESET_PASSWORD",
                message: `Reseteo de contraseña disparado para ${userProfile.email}`,
                type: "SECURITY",
                result: "SUCCESS"
            });

            return NextResponse.json({ success: true, message: "Email de recuperación generado y enviado." });
        }

        if (action === "send_invite") {
            const { error } = await adminClient.auth.admin.inviteUserByEmail(userProfile.email, {
                redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`
            });
            if (error) throw error;

            await logAudit({
                actor_user_id: userAuth.id,
                target_user_id: userId,
                action: "AUTH_INVITE",
                message: `Invitación de acceso enviada a ${userProfile.email}`,
                type: "ADMIN",
                result: "SUCCESS"
            });

            return NextResponse.json({ success: true, message: "Invitación enviada." });
        }

        return NextResponse.json({ success: false, error: "Acción no reconocida." }, { status: 400 });

    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
