"use client";

import { useState, useEffect, useCallback } from "react";
import { useTenantSupabase } from "@/hooks/useTenantSupabase";
import {
    BrainAiCommand,
    BrainAiPolicy,
    BrainAiRun
} from "@/lib/brain/contracts";

export function useBrainAiGovernance(companyId: string) {
    const [commands, setCommands] = useState<BrainAiCommand[]>([]);
    const [policy, setPolicy] = useState<BrainAiPolicy | null>(null);
    const [stats, setStats] = useState({
        userRunsToday: 0,
        companyRunsToday: 0,
        estimatedCostMonth: 0,
        blockedAttempts: 0
    });
    const [loading, setLoading] = useState(true);

    const { supabase } = useTenantSupabase();

    const refreshGovernance = useCallback(async () => {
        if (!companyId || !supabase) return;

        // 1. Fetch Commands
        const { data: cmdData } = await supabase
            .from("brain_ai_command_registry")
            .select("*")
            .order("label");

        // 2. Fetch Policy
        const { data: polData } = await supabase
            .from("brain_ai_policies")
            .select("*")
            .eq("company_id", companyId)
            .eq("is_active", true)
            .single();

        // 3. Fetch Stats (Simple aggregates for Demo)
        const today = new (globalThis as any).Date().toISOString().split('T')[0];

        const { count: companyRuns } = await supabase
            .from("brain_ai_runs")
            .select("id", { count: 'exact', head: true })
            .eq("company_id", companyId)
            .gte("created_at", `${today}T00:00:00Z`);

        const { count: blocked } = await supabase
            .from("brain_ai_governance_audit")
            .select("id", { count: 'exact', head: true })
            .eq("company_id", companyId)
            .eq("action", 'POLICY_VIOLATION');

        setCommands(cmdData as BrainAiCommand[] || []);
        setPolicy(polData as BrainAiPolicy || null);
        setStats({
            userRunsToday: 0, // Mocked for now
            companyRunsToday: companyRuns || 0,
            estimatedCostMonth: 12.45, // Mocked
            blockedAttempts: blocked || 0
        });
        setLoading(false);
    }, [companyId, supabase]);

    useEffect(() => {
        refreshGovernance();
    }, [refreshGovernance]);

    const updatePolicy = async (updates: Partial<BrainAiPolicy>) => {
        if (!policy || !supabase) return;

        const { error } = await supabase
            .from("brain_ai_policies")
            .update(updates)
            .eq("id", policy.id);

        if (error) throw error;
        await refreshGovernance();
    };

    return {
        commands,
        policy,
        stats,
        loading,
        updatePolicy,
        refreshGovernance
    };
}
