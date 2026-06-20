import { assessOperationalImpact } from './impact-engine';
import { generateRecommendations } from './recommendations';

/**
 * Prescriptive Orchestrator
 * Integrates impact analysis with prescriptive advice.
 */

export async function runPrescriptiveAnalysis(
    companyId: string,
    entityType: string,
    entityId: string,
    severity: any
) {
    // 1. Assess Impact
    const assessment = await assessOperationalImpact({
        companyId,
        entityType,
        entityId,
        eventSeverity: severity
    });

    // 2. Generate Recommendations
    const recommendations = await generateRecommendations(assessment);

    return {
        assessment,
        recommendations
    };
}


