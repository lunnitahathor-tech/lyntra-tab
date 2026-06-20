import { lyntraSupabase } from '@/lib/supabase';
import {
    BrainImpactAssessment,
    BrainImpactScore,
    SeverityLevel,
    CriticalityLevel,
    OperationalRecommendation
} from './contracts';

/**
 * Impact Engine
 * Heuristic engine for calculating operational consequences.
 */

export interface ImpactInput {
    companyId: string;
    entityType: string;
    entityId: string;
    eventSeverity: SeverityLevel;
    workroomId?: string;
}

/**
 * Assesses the operational impact of an event/entity state.
 * Uses a heuristic approach based on relationship weights.
 */
export async function assessOperationalImpact(input: ImpactInput): Promise<BrainImpactAssessment> {
    // 1. Determine Base Criticality of the entity
    const criticality = await getEntityCriticality(input.entityType, input.entityId);

    // 2. Compute Score
    const score = computeImpactScore(input.eventSeverity, criticality);

    // 3. Find Propagation Paths (Simplified V1)
    const paths = await findPropagationPaths(input.entityType, input.entityId);

    // 4. Persistence
    const { data, error } = await lyntraSupabase
        .from('brain_impact_assessments')
        .insert({
            company_id: input.companyId,
            source_entity_type: input.entityType,
            source_entity_id: input.entityId,
            source_workroom_id: input.workroomId,
            impact_type: score.score > 70 ? 'block' : 'risk',
            impact_score: score,
            propagation_payload: paths
        })
        .select()
        .single();

    if (error) {
        console.error('[ImpactEngine] Assessment error:', error);
        throw error;
    }

    return data as BrainImpactAssessment;
}

/**
 * Generates operational recommendations based on an impact assessment.
 */
export async function generateRecommendations(assessment: BrainImpactAssessment): Promise<OperationalRecommendation[]> {
    const recommendations: OperationalRecommendation[] = [];
    const { impact_score, company_id, id: assessmentId } = assessment;

    // 1. Generic High-Impact Recommendation
    if (impact_score.score > 60) {
        recommendations.push({
            id: crypto.randomUUID(),
            company_id: company_id,
            assessment_id: assessmentId,
            domain: 'brain',
            recommendation_type: 'alert',
            priority: 'HIGH',
            title: 'High Impact Alert',
            description: `The assessed impact score of ${impact_score.score} indicates a significant operational risk.`,
            rationale: {
                short_reason: 'Riesgo operacional elevado.',
                extended_explanation: 'Heuristic calculation based on entity criticality and event severity.',
                source_signals: ['impact_score', 'criticality'],
                risk_impact_summary: `Impact score ${impact_score.score}`
            },
            status: 'pending',
            review_required: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        });
    }

    // 2. Critical System Alert
    if (impact_score.criticality === 'business_critical' && impact_score.score > 40) {
        recommendations.push({
            id: crypto.randomUUID(),
            company_id: company_id,
            assessment_id: assessmentId,
            domain: 'brain',
            recommendation_type: 'action',
            priority: 'URGENT',
            title: 'Critical System Alert',
            description: 'An event affecting a business-critical entity requires urgent attention.',
            rationale: {
                short_reason: 'Entidad crítica con impacto relevante.',
                extended_explanation: 'Entity is marked as business critical and has moderate-to-high impact score.',
                source_signals: ['business_critical', 'impact_score'],
                risk_impact_summary: `Criticality ${impact_score.criticality} with score ${impact_score.score}`
            },
            status: 'pending',
            review_required: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        });
    }

    return recommendations;
}

/**
 * Logic to determine criticality based on entity type/meta
 */
async function getEntityCriticality(type: string, id: string): Promise<CriticalityLevel> {
    // Mock logic: specific pools or high-value accounts are business_critical
    if (type === 'bank_pool') return 'business_critical';
    if (type === 'legal_expediente') return 'important';
    return 'minor';
}

/**
 * Heuristic scoring
 */
function computeImpactScore(severity: SeverityLevel, criticality: CriticalityLevel): BrainImpactScore {
    const severityMap: { [key: string]: number } = { low: 20, medium: 40, high: 70, critical: 100 };
    const criticalityMap: { [key: string]: number } = { minor: 10, important: 25, business_critical: 50 };

    const baseScore = severityMap[severity] || 0;
    const multiplier = (criticalityMap[criticality] || 0) / 50;
    const finalScore = Math.min(100, baseScore + (baseScore * multiplier));

    return {
        score: finalScore,
        severity,
        criticality,
        factors: [
            { signal: 'Event Severity', weight: 0.7, description: `Severity is ${severity}` },
            { signal: 'Business Criticality', weight: 0.3, description: `Target is ${criticality}` }
        ]
    };
}

/**
 * Finds paths in the Graph (Direct links V1)
 */
async function findPropagationPaths(type: string, id: string) {
    // Placeholder: In future phases this will query the Brain Knowledge Graph tables.
    return [
        {
            path: [type, 'workroom', 'tasks'],
            description: 'Propagates through linked collaborate space into pending tasks.',
            affected_entities: 3
        }
    ];
}



