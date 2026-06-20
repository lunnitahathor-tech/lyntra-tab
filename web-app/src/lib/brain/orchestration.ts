import { lyntraSupabase } from '@/lib/supabase';
import {
    BrainOrchestrationCase,
    BrainOrchestrationStep,
    OrchestrationStatus,
    OperationalRiskSeverity,
    LyntraModule
} from './contracts';

/**
 * Enterprise Orchestration Service (V4.0B)
 * Coordinates cross-module resolution flows.
 */

export async function createOrchestrationCase(params: {
    companyId: string;
    caseKey: string;
    title: string;
    description: string;
    severity: OperationalRiskSeverity;
    modules: LyntraModule[];
    entities: { type: string, id: string }[];
    priority?: number;
}): Promise<BrainOrchestrationCase | null> {
    const { data, error } = await lyntraSupabase
        .from('brain_orchestration_cases')
        .insert([{
            company_id: params.companyId,
            case_key: params.caseKey,
            title: params.title,
            description: params.description,
            severity: params.severity,
            modules_involved: params.modules,
            entities_involved: params.entities,
            priority: params.priority || 50,
            status: 'open'
        }])
        .select()
        .single();

    if (error) {
        (globalThis as any).console.error('Error creating orchestration case:', error);
        return null;
    }

    return data as BrainOrchestrationCase;
}

export async function addOrchestrationStep(params: {
    caseId: string;
    targetModule: LyntraModule;
    title: string;
    actionPayload: any;
    dependencies?: string[];
}): Promise<BrainOrchestrationStep | null> {
    const { data, error } = await lyntraSupabase
        .from('brain_orchestration_steps')
        .insert([{
            orchestration_case_id: params.caseId,
            target_module: params.targetModule,
            title: params.title,
            action_payload: params.actionPayload,
            dependencies: params.dependencies || [],
            status: 'pending'
        }])
        .select()
        .single();

    if (error) {
        (globalThis as any).console.error('Error adding orchestration step:', error);
        return null;
    }

    return data as BrainOrchestrationStep;
}

export async function getActiveOrchestrations(companyId: string): Promise<BrainOrchestrationCase[]> {
    const { data, error } = await lyntraSupabase
        .from('brain_orchestration_cases')
        .select('*')
        .eq('company_id', companyId)
        .not('status', 'eq', 'closed')
        .order('priority', { ascending: false });

    if (error || !data) return [];
    return data as BrainOrchestrationCase[];
}

export async function updateStepStatus(
    stepId: string,
    status: 'in_progress' | 'completed' | 'blocked' | 'failed',
    resultPayload?: any
): Promise<boolean> {
    const updateData: any = { status, updated_at: new (globalThis as any).Date().toISOString() };
    if (status === 'completed') {
        updateData.completed_at = new (globalThis as any).Date().toISOString();
    }
    if (resultPayload) {
        updateData.result_payload = resultPayload;
    }

    const { error } = await lyntraSupabase
        .from('brain_orchestration_steps')
        .update(updateData)
        .eq('id', stepId);

    return !error;
}



