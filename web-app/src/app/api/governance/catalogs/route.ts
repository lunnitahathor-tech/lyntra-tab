import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { requireAuth, guardPermission } from "@/lib/rbac";

const getSupabaseAdmin = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Missing Supabase environment variables");
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
};

export async function GET(req: NextRequest) {
  try {
    const userAuth = await requireAuth(req); // Security check
    const guard = guardPermission(userAuth, "users", "users.view");
    if (guard) return guard;

    const supabase = getSupabaseAdmin();

    const [rolesRes, deptsRes, companiesRes] = await Promise.all([
      supabase.from("eth_roles").select("id, code, name, scope, security_level").order("name"),
      supabase.from("eth_departments").select("id, name, code").order("name"),
      supabase.from("eth_companies").select("id, name, code, legal_name, is_active").order("name")
    ]);

    // Unique departments by name to avoid duplicates if they exist per company
    const uniqueDepts = deptsRes.data 
        ? Array.from(new Set(deptsRes.data.map(d => d.name)))
               .map(name => deptsRes.data!.find(d => d.name === name))
        : [];

    return NextResponse.json({
      success: true,
      data: {
        roles: rolesRes.data || [],
        departments: uniqueDepts || [],
        companies: companiesRes.data || []
      }
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
