/**
 * LYNTRA OS — Environment Validation
 * ------------------------------------
 * Validates all required environment variables at startup.
 * Fails fast with a clear error message if anything is missing or misconfigured.
 *
 * Import this at the top of any server-side entry point or Route Handler
 * that needs DB access, OR let Next.js instrument it via instrumentation.ts.
 *
 * usage: import '@/lib/env';
 */

import { z } from "zod";

// ─── Schema ──────────────────────────────────────────────────────────────────

const envSchema = z.object({
    // Supabase public keys (safe to expose)
    NEXT_PUBLIC_SUPABASE_URL: z
        .string()
        .url()
        .refine((v) => v.includes("supabase.co"), {
            message: "NEXT_PUBLIC_SUPABASE_URL must be a Supabase URL",
        }),

    NEXT_PUBLIC_SUPABASE_ANON_KEY: z
        .string()
        .min(20, "NEXT_PUBLIC_SUPABASE_ANON_KEY is too short"),

    // Service Role — server only
    SUPABASE_SERVICE_ROLE_KEY: z
        .string()
        .min(20, "SUPABASE_SERVICE_ROLE_KEY is too short"),

    // Database — must be direct connection (port 5432, no pooler)
    DATABASE_URL: z
        .string()
        .refine(
            (v) => !v.includes("pgbouncer=true"),
            "DATABASE_URL must NOT use pgbouncer. Use direct port 5432."
        )
        .refine(
            (v) => !v.includes(":6543"),
            "DATABASE_URL must NOT use port 6543 (pooler). Use port 5432 (direct)."
        )
        .refine(
            (v) => v.includes("postgres."),
            "DATABASE_URL user must include Tenant ID prefix (postgres.<project_ref>)"
        ),

    DIRECT_URL: z
        .string()
        .refine(
            (v) => !v.includes(":6543"),
            "DIRECT_URL must NOT use port 6543. Use port 5432."
        )
        .refine(
            (v) => v.includes("postgres."),
            "DIRECT_URL user must include Tenant ID prefix (postgres.<project_ref>)"
        ),

    // App
    NEXTAUTH_SECRET: z.string().min(16, "NEXTAUTH_SECRET is too short"),
    NEXTAUTH_URL: z.string().url(),
});

// ─── Validation ──────────────────────────────────────────────────────────────

const _parsed = envSchema.safeParse(process.env);

if (!_parsed.success) {
    const issues = _parsed.error.issues
        .map((i) => `  ❌ [${i.path.join(".")}]: ${i.message}`)
        .join("\n");

    // In production crash hard. In dev show all issues.
    throw new Error(
        `\n🛑 LYNTRA OS — Environment Validation Failed:\n${issues}\n\nFix your .env file before starting the server.\n`
    );
}

export const env = _parsed.data;
