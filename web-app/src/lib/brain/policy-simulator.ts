import { SupabaseClient } from '@supabase/supabase-js';

export interface SimulationResult {
    totalRecordsEvaluated: number;
    wouldBlockCount: number;
    wouldWarnCount: number;
    severity: 'low' | 'medium' | 'high';
    examples: Array<{ id: string; reason: string; type: 'block' | 'warn' }>;
}

/**
 * simulatePolicyImpact
 * Runs a proposed policy version against real historical data from the tenant.
 * 
 * @param supabase Tenant-specific Supabase client
 * @param moduleId Module to simulate (e.g., 'ai', 'treasury')
 * @param rules Array of rules from the proposed policy
 */
export async function simulatePolicyImpact(
    supabase: SupabaseClient,
    moduleId: string,
    rules: any[]
): Promise<SimulationResult> {
    const result: SimulationResult = {
        totalRecordsEvaluated: 0,
        wouldBlockCount: 0,
        wouldWarnCount: 0,
        severity: 'low',
        examples: []
    };

    // 1. Fetch sample data based on module
    let sampleData: any[] = [];

    if (moduleId === 'ai') {
        const { data } = await supabase.from('eth_ai_logs').select('*').limit(50).order('created_at', { ascending: false });
        sampleData = data || [];
    } else if (moduleId === 'treasury') {
        const { data } = await supabase.from('eth_bank_transactions').select('*').limit(50).order('created_at', { ascending: false });
        sampleData = data || [];
    }

    result.totalRecordsEvaluated = sampleData.length;

    if (sampleData.length === 0) return result;

    // 2. Run simulation
    for (const record of sampleData) {
        for (const rule of rules) {
            // Check if rule applies to the record's action
            const actionMatch = rule.action === '*' || rule.action === (record.action || 'default');
            
            if (actionMatch) {
                const conditionMet = evaluateCondition(rule.condition, record);
                
                if (conditionMet) {
                    if (rule.effect === 'block') {
                        result.wouldBlockCount++;
                        if (result.examples.length < 5) {
                            result.examples.push({ id: record.id, reason: rule.message, type: 'block' });
                        }
                    } else if (rule.effect === 'warn') {
                        result.wouldWarnCount++;
                        if (result.examples.length < 5) {
                            result.examples.push({ id: record.id, reason: rule.message, type: 'warn' });
                        }
                    }
                }
            }
        }
    }

    // 3. Calculate Severity
    const blockRate = result.wouldBlockCount / result.totalRecordsEvaluated;
    if (blockRate > 0.3) result.severity = 'high';
    else if (blockRate > 0.1 || result.wouldWarnCount > 5) result.severity = 'medium';

    return result;
}

/**
 * Basic condition evaluator for simulation.
 * Reuses logic from policy-gate or could be imported.
 */
function evaluateCondition(condition: any, payload: any): boolean {
    if (!condition) return true;
    
    const { field, op, value } = condition;
    const payloadValue = payload?.[field] || (payload.metadata?.[field]);

    switch (op) {
        case 'gt': return payloadValue > value;
        case 'lt': return payloadValue < value;
        case 'eq': return payloadValue === value;
        case 'contains': return Array.isArray(payloadValue) && payloadValue.includes(value);
        case 'exists': return payloadValue !== undefined && payloadValue !== null;
        default: return false;
    }
}
