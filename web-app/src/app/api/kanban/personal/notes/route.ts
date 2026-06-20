import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

function jsonOk(data: any) {
    return NextResponse.json({ success: true, data });
}

function jsonFail(error: string, status = 400) {
    return NextResponse.json({ success: false, error }, { status });
}

async function getSupabase() {
    const cookieStore = await cookies();
    return createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() { return cookieStore.getAll(); },
                setAll(cookiesToSet) {
                    try {
                        cookiesToSet.forEach(({ name, value, options }) =>
                            cookieStore.set(name, value, options)
                        );
                    } catch {
                        // The `setAll` method was called from a Server Component.
                        // This can be ignored if you have middleware refreshing
                        // user sessions.
                    }
                },
            },
        }
    );
}

export async function GET(req: NextRequest) {
    const supabase = await getSupabase();

    // Obtenemos el usuario autenticado
    let { data: { user }, error: authError } = await supabase.auth.getUser();

    // Fallback para DEV
    const isDev = process.env.KANBAN_DEV_BYPASS === "true";
    if (!user && isDev) {
        const { data: devUsers } = await supabase
            .from("eth_users")
            .select("id, email")
            .order("security_level", { ascending: false })
            .limit(1);
        if (devUsers?.[0]) {
            user = devUsers[0] as any;
        }
    }

    if (!user) return jsonFail("Unauthorized", 401);

    try {
        // Consumimos directamente la vista maestra 03D
        let query = supabase
            .from("view_user_notes_active")
            .select("*")
            .eq("user_id", user.id);

        // Añadir filtro de empresa si está disponible
        const companyId = req.cookies.get("company_id")?.value;
        if (companyId) {
            query = query.eq("company_id", companyId);
        }

        const { data: notes, error } = await query;

        if (error) throw error;
        return jsonOk(notes);
    } catch (err: any) {
        console.error("[PERSONAL_NOTES][GET] ❌", err);
        return jsonFail(err.message, 500);
    }
}

export async function POST(req: NextRequest) {
    const supabase = await getSupabase();
    // Obtenemos el usuario autenticado
    let { data: { user }, error: authError } = await supabase.auth.getUser();

    // Fallback para DEV
    const isDev = process.env.NODE_ENV !== "production";
    if (!user && isDev) {
        const { data: devUsers } = await supabase
            .from("eth_users")
            .select("id, email")
            .order("security_level", { ascending: false })
            .limit(1);
        if (devUsers?.[0]) {
            user = devUsers[0] as any;
        }
    }

    if (!user) return jsonFail("Unauthorized", 401);

    try {
        const { title } = await req.json();
        const companyId = req.cookies.get("company_id")?.value;
        if (!title) return jsonFail("Title is required", 400);

        const { data: note, error } = await supabase
            .from("eth_user_notes")
            .insert({
                user_id: user.id,
                title,
                category: 'daily',
                ...(companyId && { company_id: companyId })
            })
            .select()
            .single();

        if (error) throw error;
        return jsonOk(note);
    } catch (err: any) {
        console.error("[PERSONAL_NOTES][POST] ❌", err);
        return jsonFail(err.message, 500);
    }
}
