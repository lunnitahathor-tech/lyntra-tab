export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { logFailedLogin } from "@/lib/logging/zonaFallos";

function getClientIp(req: NextRequest) {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    // Puede venir: "ip, proxy1, proxy2"
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

function normalizeEmail(email: unknown) {
  if (typeof email !== "string") return "";
  return email.trim().toLowerCase();
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  let loginEmail = "unknown";

  try {
    const body = await req.json().catch(() => null);
    const email = normalizeEmail(body?.email);
    const password = typeof body?.password === "string" ? body.password : "";

    loginEmail = email || "unknown";

    if (!email || !password) {
      await logFailedLogin({
        identifier: loginEmail,
        ipAddress: ip,
        reason: "MISSING_FIELDS",
      });
      return NextResponse.json({ error: "invalid_credentials" }, { status: 400 });
    }

    // Important: do not reveal whether the account exists (uniform response)
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, password: true },
    });

    if (!user?.password) {
      await logFailedLogin({
        identifier: email,
        ipAddress: ip,
        reason: user ? "NO_PASSWORD_SET" : "INVALID_CREDENTIALS",
        userId: user?.id,
      });
      return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
    }

    const ok = await verifyPassword(password, user.password);
    if (!ok) {
      await logFailedLogin({
        identifier: email,
        ipAddress: ip,
        reason: "INVALID_PASSWORD",
        userId: user.id,
      });
      return NextResponse.json({ error: "invalid_credentials" }, { status: 401 });
    }

    const res = NextResponse.json({ ok: true });

    // Session cookie (minimal viable). In prod: secure=true and HTTPS.
    const isProd = process.env.NODE_ENV === "production";

    res.cookies.set("session_email", email, {
      httpOnly: true,
      sameSite: "lax",
      secure: isProd,
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 d�as
    });

    return res;
  } catch (error: unknown) {
    console.error("[LOGIN] ? Error inesperado:", error);
    // No filtrar detalles
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
