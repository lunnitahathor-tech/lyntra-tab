import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAuth, guardPermission } from "@/lib/rbac";
import { logAudit } from "@/lib/audit";

const getSupabaseAdmin = () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("Missing Supabase environment variables");
    return createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
    });
};

/**
 * GOBIERNO DE PERMISOS (Catálogo Real)
 */
export async function GET(req: NextRequest) {
    try {
        const userAuth = await requireAuth(req);
        const guard = guardPermission(userAuth, "admin", "users.manage");
        if (guard) return guard;

        const supabase = getSupabaseAdmin();

        const { data: permissions, error } = await supabase
            .from("eth_permissions")
            .select("*")
            .order("module, action_key");

        if (error) throw error;

        // Agrupamos por módulos para simplificar UI
        const grouped: Record<string, any[]> = {};
        permissions.forEach((p: any) => {
            if (!grouped[p.module]) grouped[p.module] = [];
            grouped[p.module].push(p);
        });

        return NextResponse.json({ success: true, data: permissions, grouped });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

/**
 * ASIGNACIÓN MASIVA DE PERMISOS A ROL (Matriz Real)
 */
export async function POST(req: NextRequest) {
    try {
        const userAuth = await requireAuth(req);
        const { roleId, permissions }: { roleId: string, permissions: string[] } = await req.json();

        if (!roleId || !Array.isArray(permissions)) {
            return NextResponse.json({ success: false, error: "roleId and permissions array are required." }, { status: 400 });
        }

        const supabase = getSupabaseAdmin();

        // 1. Verificar si es un rol de sistema que no permite alteración (Opcional según política)
        const { data: role } = await supabase.from("eth_roles").select("*").eq("id", roleId).single();
        if (role?.code === 'platform_super_admin') {
             return NextResponse.json({ success: false, error: "No se puede alterar el rol de Super Administrador de Plataforma por protección inmutable." }, { status: 403 });
        }

        // 2. Limpiar mapeos previos para reescribir matriz (Atómico)
        await supabase.from("eth_role_permissions").delete().eq("role_id", roleId);

        // 3. Insertar nuevos mapeos si existen
        if (permissions.length > 0) {
            const inserts = permissions.map(id => {
                // Determine if it's a UUID or an action_key
                const isUuid = id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
                return {
                    role_id: roleId,
                    [isUuid ? 'permission_id' : 'permission_action_key']: id
                };
            });
            const { error: insErr } = await supabase.from("eth_role_permissions").insert(inserts);
            if (insErr) throw insErr;
        }

        await logAudit({
            actor_user_id: userAuth.id,
            action: "PERMISSION_UPDATE",
            message: `Matriz de permisos de rol '${role?.name}' reconfigurada.`,
            type: "SECURITY",
            result: "SUCCESS",
            company_id: userAuth.company_id,
            meta: {
                role_id: roleId,
                permissions_count: permissions.length
            }
        });

        return NextResponse.json({ success: true, message: "Permisos actualizados sincronizados con éxito." });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}
