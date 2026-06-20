import { createClient } from "@/lib/supabase/client";
import {
    BrainAiCommand,
    BrainAiPolicy,
    AiPolicyEvaluationResult,
    BrainAiPromptVersion
} from "./contracts";

/**
 * AI Governance Service
 * Evaluates execution requests against tenant policies and command registries.
 */

export async function getAiCommandRegistry(): Promise<BrainAiCommand[]> {
    const lyntraSupabase = createClient();
    const { data, error } = await lyntraSupabase
        .from("brain_ai_command_registry")
        .select("*")
        .eq("status", 'ACTIVE')
        .order("label");

    if (error) {
        (globalThis as any).console.error("Failed to fetch AI command registry", (error as any).message);
        return [];
    }
    return data as BrainAiCommand[];
}

export async function evaluateAiPolicy(input: {
    companyId: string;
    userId: string;
    commandKey: string;
    securityLevel: number;
    context?: any;
}): Promise<AiPolicyEvaluationResult> {
    const lyntraSupabase = createClient();
    const { companyId, userId, commandKey, securityLevel } = input;

    // 1. Fetch Command Metadata
    const { data: command, error: cmdError } = await lyntraSupabase
        .from("brain_ai_command_registry")
        .select("*")
        .eq("command_key", commandKey)
        .single();

    if (cmdError || !command) {
        return { allowed: false, blocked_reason: "Comando no registrado en el catálogo oficial.", risk_flags: ["COMMAND_NOT_FOUND"] };
    }

    // 2. Security Level Check
    if (securityLevel < (command as BrainAiCommand).required_security_level) {
        return {
            allowed: false,
            blocked_reason: `Nivel de seguridad insuficiente. Requiere nivel ${(command as BrainAiCommand).required_security_level}.`,
            risk_flags: ["INSUFFICIENT_SECURITY_LEVEL"]
        };
    }

    // 3. Fetch Company Policy
    const { data: policy, error: polError } = await lyntraSupabase
        .from("brain_ai_policies")
        .select("*")
        .eq("company_id", companyId)
        .eq("is_active", true)
        .single();

    if (polError || !policy) {
        // Fallback or record audit if no policy exists? For now, we allow basic commands if no policy is set.
    } else {
        const p = policy as BrainAiPolicy;

        // Blocked Commands list
        if (p.blocked_commands.includes(commandKey)) {
            return { allowed: false, blocked_reason: "Comando restringido por la política de la organización.", risk_flags: ["POLICY_BLOCKED"] };
        }

        // Allowed Commands list (if explicitly set)
        if (p.allowed_commands.length > 0 && !p.allowed_commands.includes(commandKey)) {
            return { allowed: false, blocked_reason: "Este comando no está habilitado para su organización.", risk_flags: ["POLICY_NOT_ALLOWED"] };
        }

        // 4. Quota Check (Daily User Limit)
        const today = new (globalThis as any).Date().toISOString().split('T')[0];
        const { count: userRuns } = await lyntraSupabase
            .from("brain_ai_runs")
            .select("id", { count: 'exact', head: true })
            .eq("user_id", userId)
            .gte("created_at", `${today}T00:00:00Z`);

        if (userRuns !== null && userRuns >= p.max_runs_per_user_day) {
            return { allowed: false, blocked_reason: "Límite diario de ejecuciones IA alcanzado para su usuario.", risk_flags: ["USER_QUOTA_EXCEEDED"] };
        }
    }

    // 5. Resolve Prompt Version
    const { data: promptVersion } = await lyntraSupabase
        .from("brain_ai_prompt_versions")
        .select("id, prompt_template")
        .eq("command_key", commandKey)
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

    return {
        allowed: true,
        applied_policy_id: (policy as any)?.id,
        resolved_prompt_version_id: (promptVersion as any)?.id || (command as any).default_prompt_version,
        resolved_model: (command as any).default_model,
        risk_flags: (command as any).risk_level !== 'LOW' ? [(command as any).risk_level] : []
    };
}

export async function recordAiBlockedAttempt(input: {
    companyId: string;
    userId: string;
    commandKey: string;
    reason: string;
    details?: any;
}) {
    const lyntraSupabase = createClient();
    await lyntraSupabase
        .from("brain_ai_governance_audit")
        .insert({
            company_id: input.companyId,
            user_id: input.userId,
            action: 'POLICY_VIOLATION',
            command_key: input.commandKey,
            details: {
                reason: input.reason,
                ...input.details
            }
        });

    // Also track in analytics if needed
    (globalThis as any).console.warn(`AI Blocked: ${input.reason} for user ${input.userId}`);
}

/**
 * Estimates the cost of an AI run based on model and tokens.
 * Minimalist version for governance dashboards.
 */
export function estimateAiRunCost(model: string, inputTokens: number, outputTokens: number): number {
    const rates: { [key: string]: { in: number; out: number } } = {
        'gpt-4': { in: 0.03, out: 0.06 },
        'gpt-3.5-turbo': { in: 0.0015, out: 0.002 },
        'claude-3-opus': { in: 0.015, out: 0.075 },
        'claude-3-sonnet': { in: 0.003, out: 0.015 }
    };

    const rate = rates[model] || rates['gpt-4'];
    return (inputTokens / 1000) * rate.in + (outputTokens / 1000) * rate.out;
}


