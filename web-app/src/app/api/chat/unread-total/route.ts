import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/rbac";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth(request);

    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const supabase = await createClient();
    const userId = auth.id;

    const { data, error } = await supabase.rpc("eth_get_total_unread_count", {
      p_user_id: userId,
    });

    if (!error) {
      return NextResponse.json({ unreadCount: Number(data ?? 0) });
    }

    const { data: participants, error: participantsError } = await supabase
      .from("eth_conversation_participants")
      .select("conversation_id")
      .eq("user_id", userId);

    if (participantsError) {
      throw participantsError;
    }

    let total = 0;

    for (const participant of participants ?? []) {
      const { data: count, error: countError } = await supabase.rpc(
        "eth_get_unread_count",
        {
          p_conversation_id: participant.conversation_id,
          p_user_id: userId,
        }
      );

      if (!countError) {
        total += Number(count ?? 0);
      }
    }

    return NextResponse.json({ unreadCount: total });
  } catch (error: any) {
    console.error("Error fetching unread count:", error);
    return NextResponse.json(
      { error: error?.message ?? "Internal server error" },
      { status: 500 }
    );
  }
}
