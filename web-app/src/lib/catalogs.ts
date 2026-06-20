/**
 * LYNTRA OS — Functional Catalog Service
 * ══════════════════════════════════════
 * Service for fetching and managing dynamic functional catalogs.
 */

import { prismaAdmin } from "@/lib/db";
import { FunctionalCatalogEntry } from "@/contracts/config/catalogs";

/**
 * Fetches entries for a specific functional catalog.
 */
export async function getCatalogEntriesByCode(
  catalogCode: string,
  options: { activeOnly?: boolean } = { activeOnly: true }
): Promise<FunctionalCatalogEntry[]> {
  try {
    const entries = await (prismaAdmin as any).config_functional_catalog_entries.findMany({
      where: {
        catalog: { code: catalogCode },
        status: options.activeOnly ? 'ACTIVE' : undefined
      },
      orderBy: { sort_order: 'asc' }
    });

    return entries as FunctionalCatalogEntry[];
  } catch (err) {
    console.error(`[catalogs] Failed to fetch catalog entries for ${catalogCode}:`, err);
    return [];
  }
}

/**
 * Fetches a single entry from a catalog by its code.
 */
export async function getCatalogEntryByCode(
  catalogCode: string,
  entryCode: string
): Promise<FunctionalCatalogEntry | null> {
  try {
    const entry = await (prismaAdmin as any).config_functional_catalog_entries.findFirst({
      where: {
        catalog: { code: catalogCode },
        code: entryCode
      }
    });

    return entry as FunctionalCatalogEntry | null;
  } catch {
    return null;
  }
}
