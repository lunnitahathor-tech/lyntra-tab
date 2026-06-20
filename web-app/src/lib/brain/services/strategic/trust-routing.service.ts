import { lyntraSupabase } from '@/lib/supabase';
import { 
    ConfidenceRoutingDecision, 
    AiResponseEnvelope,
    ResponseRoute
} from '../../contracts';

/**
 * Trust Routing Service (V2)
 * Determines the routing path for AI decisions based on confidence, impact, and policy.
 */
export const TrustRoutingService = {
  /**
   * Routes an AI response based on its envelope and criticality.
   */
  async routeResponse(
      companyId: string,
      envelope: AiResponseEnvelope,
      criticalityScore: number
  ): Promise<ConfidenceRoutingDecision> {
    const confidence = envelope.confidence?.score || 0;
    const band = envelope.confidence?.band || 'UNCERTAIN';

    // 1. Blocked Case
    if (envelope.safety_flags.includes('POLICY_BLOCKED')) {
      return {
        route: 'blocked_by_policy',
        reason: 'Restringido por políticas de gobernanza de la organización.',
        criticality_score: criticalityScore,
        requires_approval: false
      };
    }

    // 2. High Criticality + Not High Confidence -> Review required
    if (criticalityScore > 0.8 && band !== 'HIGH') {
      return {
        route: 'requires_human_review',
        reason: 'Impacto crítico detectado sin evidencia de alta confianza.',
        criticality_score: criticalityScore,
        requires_approval: true
      };
    }

    // 3. Uncertain/Low Confidence -> Cautious or Review
    if (band === 'UNCERTAIN' || band === 'LOW') {
        if (criticalityScore > 0.4) {
            return {
                route: 'requires_human_review',
                reason: 'Confianza insuficiente para este nivel de riesgo.',
                criticality_score: criticalityScore,
                requires_approval: true
            };
        }
        return {
            route: 'cautious_answer',
            reason: 'Respuesta generada con evidencia limitada.',
            criticality_score: criticalityScore,
            requires_approval: false
        };
    }

    // 4. Strong Recommendation on Medium/High Criticality -> Suggest Playbook or Review
    if (envelope.type === 'strong_recommendation' && criticalityScore > 0.6) {
        return {
            route: 'suggest_playbook',
            reason: 'Recomendación fuerte en dominio sensible; se sugiere seguir protocolo.',
            criticality_score: criticalityScore,
            requires_approval: true
        };
    }

    // 5. Default: Direct Answer
    return {
      route: 'direct_answer',
      reason: 'Confianza suficiente para entrega directa.',
      criticality_score: criticalityScore,
      requires_approval: false
    };
  }
};
