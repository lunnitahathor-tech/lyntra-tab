/**
 * LYNTRA OS — Database Client
 * ---------------------------
 * Re-exports the singleton Prisma instance.
 * Also exports `prismaAdmin` which uses DIRECT_URL for migrations/admin tasks.
 *
 * ⚠️  This module is SERVER ONLY. Never import in client components.
 * ⚠️  `prismaAdmin` must ONLY be used in Route Handlers with `export const runtime = "nodejs"`
 */

import { PrismaClient } from "@prisma/client";

// Re-export the singleton from prisma.ts
export { prisma } from "./prisma";

let _prismaAdmin: PrismaClient | undefined;

export function getPrismaAdmin(): PrismaClient {
  if (!_prismaAdmin) {
    _prismaAdmin = new PrismaClient({
        datasources: {
            db: {
                url: process.env.DIRECT_URL || process.env.DATABASE_URL
            }
        }
    });
  }
  return _prismaAdmin;
}

// Legacy export alias — prefer getPrismaAdmin() in new code
export const prismaAdmin = getPrismaAdmin();
