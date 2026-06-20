"use client";

import { useState, useEffect } from "react";
import {
    BrainExecutiveSummary,
    BrainTenantHealthRank,
    BrainRiskSignal
} from "@/lib/brain/contracts";
import {
    getBrainExecutiveSummary,
    getBrainTenantHealthRanks,
    getBrainRiskSignals
} from "@/lib/brain/reporting";

export function useBrainReporting() {
    const [summary, setSummary] = useState<BrainExecutiveSummary | null>(null);
    const [healthRanks, setHealthRanks] = useState<BrainTenantHealthRank[]>([]);
    const [riskSignals, setRiskSignals] = useState<BrainRiskSignal[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    async function loadData() {
        setLoading(true);
        try {
            const [s, h, r] = await (globalThis as any).Promise.all([
                getBrainExecutiveSummary(),
                getBrainTenantHealthRanks(),
                getBrainRiskSignals()
            ]);
            setSummary(s);
            setHealthRanks(h);
            setRiskSignals(r);
        } catch (err) {
            setError((err as any).message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, []);

    return {
        summary,
        healthRanks,
        riskSignals,
        loading,
        error,
        refresh: loadData
    };
}
