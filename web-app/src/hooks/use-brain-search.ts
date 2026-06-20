import { useState, useEffect, useCallback } from "react";
import { searchBrain } from "@/lib/brain/search";
import { BrainSearchFilters, BrainSearchResult, BrainSearchResponse } from "@/lib/brain/contracts";

export function useBrainSearch(companyId: string) {
    const [query, setQuery] = useState("");
    const [filters, setFilters] = useState<BrainSearchFilters>({});
    const [results, setResults] = useState<BrainSearchResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [tookMs, setTookMs] = useState(0);

    const performSearch = useCallback(async (q: string, f: BrainSearchFilters) => {
        if (!companyId) return;

        setLoading(true);
        setError(null);

        try {
            const response: BrainSearchResponse = await searchBrain(companyId, q, f);
            setResults(response.results);
            setTookMs(response.took_ms);
        } catch (err: any) {
            setError(err.message || "Error al realizar la búsqueda");
        } finally {
            setLoading(false);
        }
    }, [companyId]);

    useEffect(() => {
        const timer = (globalThis as any).setTimeout(() => {
            if (query.trim().length >= 2 || (filters.types && filters.types.length > 0)) {
                performSearch(query, filters);
            } else if (!query.trim()) {
                setResults([]);
            }
        }, 350);

        return () => (globalThis as any).clearTimeout(timer);
    }, [query, filters, performSearch]);

    return {
        query,
        setQuery,
        filters,
        setFilters,
        results,
        loading,
        error,
        tookMs,
        refresh: () => performSearch(query, filters)
    };
}
