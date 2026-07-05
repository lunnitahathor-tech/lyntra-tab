import { SupabaseClient } from "@supabase/supabase-js";

/**
 * Busca el tablero personal del usuario o lo crea si no existe.
 * Fuente única de verdad — reemplaza la lógica duplicada en
 * board/route.ts y personal/notes/[id]/promote/route.ts
 */
export async function getOrCreatePersonalBoard(
    userId: string,
    supabase: SupabaseClient
): Promise<{ board: { id: string; company_id: string }; columnId: string }> {

    // 1. Buscar tablero personal existente
    // As per new rules, a personal board is identified by its settings->board_type and created_by
    const { data: existingBoard, error: findError } = await supabase
        .from("eth_kanban_boards")
        .select("id, company_id")
        .eq("created_by", userId)
        .contains("settings", { board_type: "personal_board" })
        .eq("is_active", true)
        .maybeSingle();

    if (existingBoard) {
        const { data: col, error: colErr } = await supabase
            .from("eth_kanban_columns")
            .select("id")
            .eq("board_id", existingBoard.id)
            .order("position", { ascending: true })
            .limit(1)
            .single();

        if (colErr || !col) throw new Error("Personal board exists but has no columns");
        return { board: existingBoard, columnId: col.id };
    }

    // 2. Buscar empresa del usuario
    let { data: membership } = await supabase
        .from("eth_user_companies")
        .select("company_id")
        .eq("user_id", userId)
        .limit(1)
        .maybeSingle();

    // Fallback: primera empresa activa del sistema
    if (!membership) {
        const { data: globalCompany } = await supabase
            .from("eth_companies")
            .select("id")
            .eq("is_active", true)
            .limit(1)
            .maybeSingle();

        if (globalCompany) {
            membership = { company_id: globalCompany.id };
        }
    }

    if (!membership) {
        throw new Error("No host company found. Cannot create personal board.");
    }

    // 3. Crear tablero personal
    const { data: newBoard, error: boardErr } = await supabase
        .from("eth_kanban_boards")
        .insert({
            created_by: userId,
            company_id: membership.company_id,
            name: "Mi Tablón",
            is_active: true,
            settings: { 
                board_type: "personal_board",
                board_owner_user_id: userId,
                visibility_mode: "private",
                shared_with_users: [],
                can_edit_shared_notes: false,
                show_completed_notes: true,
                default_view: "corkboard",
                sort_mode: "manual",
                group_mode: "none"
            }
        })
        .select("id, company_id")
        .single();

    if (boardErr || !newBoard) {
        throw boardErr ?? new Error("Failed to create personal board");
    }

    // 4. Crear columna INBOX por defecto
    const { data: newCol, error: colErr } = await supabase
        .from("eth_kanban_columns")
        .insert({ board_id: newBoard.id, name: "INBOX", position: 0 })
        .select("id")
        .single();

    if (colErr || !newCol) {
        throw colErr ?? new Error("Failed to create default INBOX column");
    }

    return { board: newBoard, columnId: newCol.id };
}

export async function getOrCreateEnterpriseBoard(
    companyId: string,
    userId: string,
    supabase: SupabaseClient
): Promise<{ id: string; company_id: string }> {

    // 1. Buscar tablero existente para esta empresa
    const { data: existingBoard } = await supabase
        .from("eth_kanban_boards")
        .select("id, company_id")
        .eq("company_id", companyId)
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

    if (existingBoard) return existingBoard;

    // 2. Crear tablero corporativo
    const { data: newBoard, error: boardErr } = await supabase
        .from("eth_kanban_boards")
        .insert({
            created_by: userId,
            company_id: companyId,
            name: "TABLERO OPERATIVO - " + companyId.slice(0, 5).toUpperCase(),
            is_active: true,
            settings: { default_view: "kanban" }
        })
        .select("id, company_id")
        .single();

    if (boardErr || !newBoard) {
        throw boardErr ?? new Error("Failed to create enterprise board");
    }

    // 3. Crear columnas estándar
    const columns = [
        { name: "Compras", position: 0 },
        { name: "Facturación", position: 1 },
        { name: "Cobros/Pagos", position: 2 },
        { name: "Contabilidad", position: 3 },
        { name: "Finalizados", position: 4 }
    ];

    const { error: colErr } = await supabase
        .from("eth_kanban_columns")
        .insert(columns.map(c => ({ ...c, board_id: newBoard.id })));

    if (colErr) {
        console.error("Failed to create default columns for enterprise board", colErr);
    }

    return newBoard;
}
