/**
 * LYNTRA OS — Config: Catalog Service
 * -----------------------------------
 */

import { supabaseAdmin } from "@/lib/supabase-admin";
import { FunctionalCatalogEntry, CatalogWithEntries } from "@/contracts/config/catalogs";

/**
 * Fetches entries for a specific functional catalog code.
 */
export async function getCatalogEntries(
    catalogCode: string, 
    activeOnly: boolean = true
): Promise<FunctionalCatalogEntry[]> {
    try {
        const { data: entries, error } = await supabaseAdmin
            .schema('config')
            .from('functional_catalog_entries')
            .select('*, catalog:functional_catalogs!inner(code)')
            .eq('catalog.code', catalogCode)
            .eq('status', activeOnly ? 'ACTIVE' : 'any_status_filter_removed'); // Simplified filter

        if (error) throw error;
        return entries as any[] as FunctionalCatalogEntry[];
    } catch (err) {
        console.error(`[config] Failed to fetch catalog entries for ${catalogCode}`, err);
        return [];
    }
}

/**
 * Fetches the full context of a catalog including metadata.
 */
export async function getCatalogContext(catalogCode: string): Promise<CatalogWithEntries | null> {
    try {
        const { data, error } = await supabaseAdmin
            .schema('config')
            .from('functional_catalogs')
            .select('*, entries:functional_catalog_entries(*)')
            .eq('code', catalogCode)
            .eq('entries.status', 'ACTIVE')
            .single();

        if (error) return null;
        return data as any as CatalogWithEntries;
    } catch {
        return null;
    }
}
