"use client";

import useSWR from "swr";

const fetcher = (url: string) => fetch(url).then(res => res.json());

export interface DocumentalStats {
    totalFiles: number;
    totalSize: number;
    pendingOcr: number;
    capacityUsed: number;
    lastUpdated: string;
}

export function useDocumentalStats() {
    const { data, error, isLoading, mutate } = useSWR<DocumentalStats>(
        "/api/operativa/documental/stats",
        fetcher,
        { refreshInterval: 60_000 }
    );

    return {
        data: data || {
            totalFiles: 0,
            totalSize: 0,
            pendingOcr: 0,
            capacityUsed: 0,
            lastUpdated: new Date().toISOString()
        },
        isLoading,
        error,
        refresh: mutate
    };
}
