import { NextResponse } from "next/server";
import { prismaAdmin } from "@/lib/db";

function readCookie(req: Request, name: string) {
  const cookie = req.headers.get("cookie") || "";
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? decodeURIComponent(m[1]) : null;
}

export async function GET(req: Request) {
  const email = readCookie(req, "session_email");
  if (!email) return NextResponse.json({ error: "not_logged_in" }, { status: 401 });

  let scope_mode = readCookie(req, "scope_mode") || "GLOBAL";
  // Normalización
  if (["GLOBAL", "ALL", "GROUP"].includes(scope_mode.toUpperCase())) {
    scope_mode = "GLOBAL";
  }
  const company_id = readCookie(req, "company_id");

  const user = await (prismaAdmin as any).eth_users.findFirst({
    where: { email },
    select: {
      id: true,
      email: true,
      full_name: true,
      eth_user_companies: {
        select: {
          role_in_co: true,
          eth_companies: { select: { id: true, code: true, name: true } },
        },
      },
    },
  });

  if (!user) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const companies = (user.eth_user_companies || []).map((m: any) => ({
    company_id: m.eth_companies.id,
    company_code: m.eth_companies.code,
    name: m.eth_companies.name,
    role: m.role_in_co,
  }));

  const selectedCompany =
    company_id ? companies.find((c: any) => c.company_id === company_id) || null : null;

  return NextResponse.json({
    user: { id: user.id, email: user.email, name: (user as any).full_name },
    scope_mode,
    company_id,
    selectedCompany,
    companies,
  });
}
