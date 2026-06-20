"use client";

import { useState, useEffect, useCallback } from "react";
import { useTenantSupabase } from "@/hooks/useTenantSupabase";
import { AutomationRule, AutomationExecution } from "@/lib/brain/contracts";

export function useBrainAutomation(companyId: string) {
    const [rules, setRules] = useState<AutomationRule[]>([]);
    const [executions, setExecutions] = useState<AutomationExecution[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { supabase } = useTenantSupabase();

    const refreshRules = useCallback(async () => {
        if (!companyId || !supabase) return;
        const { data, error } = await supabase
            .from("brain_automation_rules")
            .select("*")
            .eq("company_id", companyId)
            .order("created_at", { ascending: false });

        if (error) setError((error as any).message);
        else setRules(data as AutomationRule[]);
    }, [companyId, supabase]);

    const refreshExecutions = useCallback(async () => {
        if (!companyId || !supabase) return;
        const { data, error } = await supabase
            .from("brain_automation_executions")
            .select("*, brain_automation_rules(name)")
            .eq("company_id", companyId)
            .order("created_at", { ascending: false })
            .limit(50);

        if (error) setError((error as any).message);
        else setExecutions(data as any[]);
    }, [companyId, supabase]);

    const toggleRuleStatus = async (ruleId: string, currentStatus: string) => {
        if (!supabase) return;
        const newStatus = currentStatus === 'active' ? 'paused' : 'active';
        const { error } = await supabase
            .from("brain_automation_rules")
            .update({ status: newStatus })
            .eq("id", ruleId);

        if (error) throw (error as any);
        await refreshRules();
    };

    useEffect(() => {
        setLoading(true);
        (globalThis as any).Promise.all([refreshRules(), refreshExecutions()])
            .finally(() => setLoading(false));
    }, [refreshRules, refreshExecutions]);

    return {
        rules,
        executions,
        loading,
        error,
        refreshRules,
        refreshExecutions,
        toggleRuleStatus
    };
}
