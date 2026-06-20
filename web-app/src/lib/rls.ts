import { prisma } from "@/lib/db";
import { Prisma } from "@prisma/client";

/* ─────────────────────────────────────────────────────────────────────
 * UUID v4 validation — rejects anything that isn't a proper UUID
 * before it touches a raw SQL statement.
 * ──────────────────────────────────────────────────────────────────── */
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function assertUuid(value: string, label: string): void {
  if (!UUID_RE.test(value)) {
    throw new Error(`[RLS] Invalid UUID for ${label}: "${value}"`);
  }
}

/**
 * Sets Postgres session variables for RLS.
 *
 * Uses Prisma's tagged-template `$executeRaw` which automatically
 * parameterises values — eliminating any SQL-injection risk.
 *
 * Must be called at the beginning of any request that touches
 * company-scoped tables protected by Postgres RLS policies.
 */
export async function setRlsContext(companyId: string, userId: string) {
  assertUuid(companyId, "companyId");
  assertUuid(userId, "userId");

  // Prisma tagged-template: values are sent as bind-parameters, NOT interpolated.
  await prisma.$executeRaw`SELECT set_config('app.company_id', ${companyId}, true)`;
  await prisma.$executeRaw`SELECT set_config('app.user_id',    ${userId},    true)`;
}
