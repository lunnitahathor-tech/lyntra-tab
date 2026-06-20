/**
 * LYNTRA OS — Config Hooks
 * ------------------------
 * Reactive hooks for settings and catalogs.
 */

import { useState, useEffect } from 'react';
import { EffectiveSettingResolution, ScopeContext } from '@/contracts/config/settings';
import { FunctionalCatalogEntry } from '@/contracts/config/catalogs';

/**
 * Hook to resolve an effective setting value from the UI.
 * (Note: In a real app, this would use a context provider or SWR/React Query)
 */
export function useEffectiveSetting<T = any>(key: string, context: ScopeContext = {}) {
  const [resolution, setResolution] = useState<EffectiveSettingResolution<T> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/config/resolve?key=${key}&companyId=${context.companyId || ''}`);
        const data = await res.json();
        setResolution(data);
      } catch (err) {
        console.error(`Failed to load setting ${key}`, err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [key, context.companyId]);

  return { value: resolution?.value, resolution, loading };
}

/**
 * Hook to fetch a functional catalog.
 */
export function useCatalog(catalogCode: string) {
  const [entries, setEntries] = useState<FunctionalCatalogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/config/catalogs/${catalogCode}`);
        const data = await res.json();
        setEntries(data.entries || []);
      } catch (err) {
        console.error(`Failed to load catalog ${catalogCode}`, err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [catalogCode]);

  return { entries, loading };
}
