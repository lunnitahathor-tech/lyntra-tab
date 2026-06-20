/**
 * LYNTRA OS — Prisma Singleton
 * ----------------------------
 * Single PrismaClient instance for the entire app lifecycle.
 *
 * Architecture:
 *  - DATABASE_URL: Supabase Direct Connection (port 5432, no pooler)
 *    postgresql://postgres.<project_ref>:<pwd>@aws-0-eu-west-1.pooler.supabase.com:5432/postgres
 *  - In production: new instance per cold start (serverless-safe)
 *  - In dev: global singleton to avoid connection storms from HMR
 */

import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
    prisma?: PrismaClient;
};

export const prisma =
    globalForPrisma.prisma ??
    new PrismaClient({
        log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
    });

if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = prisma;
}
