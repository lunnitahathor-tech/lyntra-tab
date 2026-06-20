import { lyntraSupabase } from '@/lib/supabase';
import { 
  GovernanceAuditEntry, 
  GovernanceAuditQuery,
  GovernanceAuditResult 
} from './governance-audit.contracts';

/**
 * Governance Audit Service (Remate 3)
 * ────────────────────────────────────
 * Unified service for superior audit logging in Lyntra OS.
 * Backed by eth_audit_events table.
 */
export class GovernanceAuditService {

  /**
   * Records a high-privilege governance event.
   * Append-only, non-blocking.
   */
  static async recordEvent(entry: GovernanceAuditEntry): Promise<boolean> {
    try {
      const { error } = await lyntraSupabase
        .from('eth_audit_events')
        .insert([{
          event_type: 'GOVERNANCE',
          category: entry.category,
          action: entry.action,
          severity: entry.severity,
          actor_user_id: entry.actor_id,
          company_id: entry.scope_id === 'global' ? null : entry.scope_id,
          entity_type: entry.target_type,
          entity_id: entry.target_id,
          module: 'BRAIN_GOVERNANCE',
          result_status: entry.result,
          reason_code: entry.reason_code,
          correlation_id: entry.correlation_id,
          metadata: {
            ...entry.metadata,
            actor_roles: entry.actor_roles,
            message: entry.message
          },
          occurred_at: new (globalThis as any).Date().toISOString()
        }]);

      if (error) {
        console.error('[GovernanceAudit] Error recording event:', error.message);
        return false;
      }
      return true;
    } catch (err: any) {
      console.error('[GovernanceAudit] Exception recording event:', err.message);
      return false;
    }
  }

  /**
   * Record a blocked action (Security Gating).
   */
  static async recordBlockedAction(params: {
    actor_id: string;
    actor_roles: string[];
    action: any;
    target_type: string;
    target_id: string;
    scope_id: string;
    reason: string;
    reason_code: string;
    metadata?: any;
  }) {
    return this.recordEvent({
      actor_id: params.actor_id,
      actor_roles: params.actor_roles,
      action: params.action,
      category: 'SECURITY',
      target_type: params.target_type,
      target_id: params.target_id,
      scope_id: params.scope_id,
      result: 'BLOCKED',
      reason_code: params.reason_code,
      message: params.reason,
      metadata: params.metadata,
      severity: 'WARNING'
    });
  }

  /**
   * Query governance events for UI/Compliance.
   */
  static async queryEvents(query: GovernanceAuditQuery) {
    let q = lyntraSupabase
      .from('eth_audit_events')
      .select('*')
      .eq('event_type', 'GOVERNANCE')
      .order('occurred_at', { ascending: false });

    if (query.category) q = q.eq('category', query.category);
    if (query.action) q = q.eq('action', query.action);
    if (query.actor_id) q = q.eq('actor_user_id', query.actor_id);
    if (query.scope_id) q = q.eq('company_id', query.scope_id);
    if (query.result) q = q.eq('result_status', query.result);
    if (query.startDate) q = q.gte('occurred_at', query.startDate);
    if (query.endDate) q = q.lte('occurred_at', query.endDate);

    const limit = query.limit || 50;
    const offset = query.offset || 0;
    
    q = q.range(offset, offset + limit - 1);

    const { data, error, count } = await q;
    return { data, error, count };
  }
}



