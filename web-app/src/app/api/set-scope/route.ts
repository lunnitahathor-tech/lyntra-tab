import { NextResponse } from "next/server";

/**
 * SCOPE MODES:
 * - GLOBAL: Consolidated view of all allowed companies.
 * - COMPANY: Focus on one specific company_id.
 * 
 * Legacy support for:
 * - ALL/GROUP: Map to GLOBAL.
 */

export async function POST(req: Request) {
  try {
    const { scope_mode: raw_mode, company_id } = await req.json();

    // Normalization
    let scope_mode = (raw_mode || "").toUpperCase();
    if (["GLOBAL", "ALL", "GROUP"].includes(scope_mode)) {
      scope_mode = "GLOBAL";
    }

    if (!["GLOBAL", "COMPANY"].includes(scope_mode)) {
      return NextResponse.json({ error: "invalid_scope_mode", received: raw_mode }, { status: 400 });
    }

    const res = NextResponse.json({
      ok: true,
      scope: {
        mode: scope_mode,
        company_id: scope_mode === "COMPANY" ? company_id : null
      }
    });

    // 1. Persist scope mode
    res.cookies.set("scope_mode", scope_mode, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    // 2. Persist company_id if in company mode
    if (scope_mode === "COMPANY") {
      if (!company_id) {
        return NextResponse.json({ error: "missing_company_id" }, { status: 400 });
      }
      res.cookies.set("company_id", company_id, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    } else {
      // Clear company_id in global mode to avoid confusion
      res.cookies.set("company_id", "", {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      });
    }

    return res;
  } catch (error) {
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}
