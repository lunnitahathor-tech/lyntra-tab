import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getOrCreatePersonalBoard } from "@/lib/kanban-board-helpers";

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

export async function POST(
    _req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const supabase = await getSupabase();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ success: false }, { status: 401 });

    const resolvedParams = await params;
    try {
        const id = resolvedParams.id;

        // 1. Obtener la nota
        const { data: note, error: noteErr } = await supabase
            .from("eth_user_notes")
            .select("*")
            .eq("id", id)
            .eq("user_id", user.id)
            .single();

        if (noteErr || !note) throw new Error("Note not found");

        // 2. Buscar o crear el Tablero Personal del usuario
        const { board, columnId: targetColumnId } = await getOrCreatePersonalBoard(user.id, supabase);

        // 3. Transformar nota en Tarea
        const { error: taskErr } = await supabase
            .from("eth_kanban_tasks")
            .insert({
                board_id: board.id,
                column_id: targetColumnId,
                company_id: board.company_id,
                title: note.title,
                description: note.body || "",
                ai_metadata: { source_note_id: note.id },
                priority: 'MEDIUM'
            });

        if (taskErr) throw taskErr;

        // 5. Archivar nota original
        await supabase
            .from("eth_user_notes")
            .update({ is_archived: true })
            .eq("id", id);

        return NextResponse.json({ success: true });
    } catch (err: any) {
        console.error("[PROMOTE] ❌", err);
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
