import { LyntraModule, SeverityLevel } from './contracts';
import { getCopilotByKey, resolveDefaultCopilot } from './copilots';
import { getOperationalContextSummary } from './context-federation';
import { assessOperationalImpact } from './impact-engine';
import { generateRecommendations } from './recommendations';

/**
 * Copilot Orchestrator
 * Handles specialized domain context packs and skill routing.
 */

export interface CopilotContextPack {
    copilotKey: string;
    module: LyntraModule;
    expertData: any;
    promptOverride?: string;
}

/**
 * Builds a deep context pack for a specific copilot domain.
 */
export async function buildCopilotContextPack(
    module: LyntraModule,
    entityType: string,
    entityId: string
): Promise<CopilotContextPack> {
    const copilotKey = await resolveDefaultCopilot(module);
    const copilot = await getCopilotByKey(copilotKey);

    // 1. Get fundamental operational context (Context Federation)
    const operationalSummary = await getOperationalContextSummary(module, entityType, entityId);

    // 2. Aggregate expert data based on domain
    // This is where V3.1B "Expert Context Construction" lives.
    const expertData = {
        summary: operationalSummary,
        copilotDetails: copilot,
        timestamp: new (globalThis as any).Date().toISOString()
    };

    return {
        copilotKey,
        module,
        expertData
    };
}

/**
 * Runs a "What If" simulation.
 * Predicts impact of hypothetical events.
 */
export async function runWhatIfSimulation(
    companyId: string,
    sourceEntity: { type: string, id: string },
    hypotheticalSeverity: SeverityLevel
) {
    // 1. Create a simulated assessment but don't persist it normally (or flag it as simulation)
    const assessment = await assessOperationalImpact({
        companyId,
        entityType: sourceEntity.type,
        entityId: sourceEntity.id,
        eventSeverity: hypotheticalSeverity
    });

    // 2. Generate hypothetical recommendations
    const recommendations = await generateRecommendations(assessment);

    return {
        scenario: `What if ${sourceEntity.type} ${sourceEntity.id} has a ${hypotheticalSeverity} incident?`,
        impact: assessment.impact_score.score,
        affectedRegions: (assessment.propagation_paths as any).length,
        recommendations: (recommendations as any).length,
        details: assessment
    };
}

/**
 * Formats the context pack into a prompt-friendly string.
 */
export function formatContextPackForIA(pack: CopilotContextPack): string {
    return `
[COPILOT_ROLE]: You are acting as the ${pack.expertData.copilotDetails.label}.
[DOMAIN]: ${pack.module}
[OPERATIONAL_CONTEXT]:
${(globalThis as any).JSON.stringify(pack.expertData.summary, null, 2)}
[EXPERT_INSTRUCTIONS]: ${pack.expertData.copilotDetails.description}
`;
}


