"use client";

import { useState, useEffect, useCallback } from "react";
import { getBrainUsageMetrics, getBrainHealthSignals, getBrainTenantHealthRanks } from "@/lib/brain/analytics";
import { BrainUsageMetrics, BrainHealthSignals, BrainTenantHealthRank } from "@/lib/brain/contracts";

export function useBrainAnalytics(companyId: string) {
    const [usage, setUsage] = useState<BrainUsageMetrics | null>(null);
    const [health, setHealth] = useState<BrainHealthSignals | null>(null);
    const [tenants, setTenants] = useState<BrainTenantHealthRank[] | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async () => {
        if (!companyId) return;
        setLoading(true);
        try {
            const [u, h, t] = await (globalThis as any).Promise.all([
                getBrainUsageMetrics(companyId),
                getBrainHealthSignals(companyId),
                getBrainTenantHealthRanks(companyId)
            ]);
            setUsage(u);
            setHealth(h);
            setTenants(t);
        } catch (err: any) {
            setError(err.message || "Error al cargar analíticos");
        } finally {
            setLoading(false);
        }
    }, [companyId]);

    useEffect(() => {
        refresh();
    }, [refresh]);

    return {
        usage,
        health,
        tenants,
        loading,
        error,
        refresh
    };
}
