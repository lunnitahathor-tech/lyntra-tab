import { 
    BrainImpactAssessment, 
    OperationalRecommendation,
    RecommendationType,
    LyntraModule
} from '../contracts';
import { ScoringService } from './scoring.service';

/**
 * Decision Service
 * Derives prescriptive actions (Recommendations) from assessments.
 */

// Helper to build recommendation (internal to this file)
function buildRecommendation(params: {
    company_id: string,
    domain: LyntraModule,
    type: RecommendationType,
    priority: any,
    title: string,
    short: string,
    explanation: string,
    review_required: boolean,
    payload: any
}): Partial<OperationalRecommendation> {
    return {
        company_id: params.company_id,
        domain: params.domain,
        recommendation_type: params.type,
        priority: params.priority.band,
        priority_score: params.priority,
        title: params.title,
        description: params.short,
        rationale: {
            short_reason: params.short,
            extended_explanation: params.explanation,
            source_signals: params.priority.factors.map((f: any) => f.factor),
            risk_impact_summary: `Severe impact detected in ${params.domain}`
        },
        action_payload: params.payload,
        status: 'pending',
        review_required: params.review_required,
        created_at: new Date().toISOString()
    };
}

export const DecisionService = {
    /**
     * Recommends a set of actions based on an impact assessment.
     */
    async recommendActions(assessment: BrainImpactAssessment): Promise<Partial<OperationalRecommendation>[]> {
        const { impact_score, company_id, source_entity_type } = assessment;
        const recommendations: Partial<OperationalRecommendation>[] = [];

        // 1. Core Priority calculation
        const priority = ScoringService.calculatePriority(impact_score, [
            { key: 'propagation', value: assessment.propagation_paths?.length * 20 || 30, desc: 'Impact depth' }
        ]);

        // 2. Rule-based Prescriptions
        
        // CASE A: Critical Treasury Risk
        if (source_entity_type === 'bank_pool' && impact_score.score > 70) {
            recommendations.push(buildRecommendation({
                company_id,
                domain: 'treasury',
                type: 'action',
                priority,
                title: 'Ajuste Inmediato de Liquidez',
                short: 'Se detecta riesgo de descubierto crítico.',
                explanation: 'La severidad del evento bancario puede comprometer la operatividad del pool en < 24h.',
                review_required: true,
                payload: { action_key: 'TREASURY_TRANSFER', suggestion: 'Centralizar saldos en cuenta principal' }
            }));
        }

        // CASE B: Unresolved Evidence for high criticality
        if (impact_score.criticality === 'business_critical' && impact_score.score > 40) {
            recommendations.push(buildRecommendation({
                company_id,
                domain: 'document_management',
                type: 'evidence_request',
                priority,
                title: 'Requerimiento de Evidencia Crítica',
                short: 'Falta documentación de soporte para validar impacto.',
                explanation: 'Sin evidencia documental, la confianza del sistema en el análisis es limitada.',
                review_required: false,
                payload: { request_type: 'MISSING_DOC', target: source_entity_type }
            }));
        }

        // CASE C: General High Priority Alert (Fallback)
        if (priority.band === 'URGENT' && recommendations.length === 0) {
            recommendations.push(buildRecommendation({
                company_id,
                domain: 'brain',
                type: 'escalation',
                priority,
                title: 'Escalado Preventivo de Operaciones',
                short: 'Impacto transversal no clasificado.',
                explanation: 'La puntuación de prioridad exige atención manual inmediata de un responsable.',
                review_required: true,
                payload: { escalation_target: 'OPS_LEAD' }
            }));
        }

        return recommendations;
    }
};
