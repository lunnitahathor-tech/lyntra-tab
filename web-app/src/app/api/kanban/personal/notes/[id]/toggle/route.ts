import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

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
                    } catch { }
                },
            },
        }
    );
}

export async function PATCH(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const supabase = await getSupabase();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ success: false }, { status: 401 });

    const resolvedParams = await params;
    try {
        const id = resolvedParams.id;

        // Obtenemos el estado actual para togglear
        const { data: current, error: fetchErr } = await supabase
            .from("eth_user_notes")
            .select("is_done")
            .eq("id", id)
            .eq("user_id", user.id)
            .single();

        if (fetchErr || !current) throw fetchErr ?? new Error("Note not found");

        const { error: updateErr } = await supabase
            .from("eth_user_notes")
            .update({
                is_done: !current.is_done,
                completed_at: !current.is_done ? new Date().toISOString() : null
            })
            .eq("id", id)
            .eq("user_id", user.id);

        if (updateErr) throw updateErr;

        return NextResponse.json({ success: true });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
