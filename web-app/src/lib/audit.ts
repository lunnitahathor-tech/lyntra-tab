import { createClient } from "@supabase/supabase-js";

/**
 * Audit Log Levels
 */
export type AuditLevel = "INFO" | "WARNING" | "CRITICAL" | "SECURITY" | "ADMIN";

/**
 * Audit Log Entry Contract (Unified)
 */
export interface AuditEntry {
  userId?: string;          // Alias for actor_user_id
  user_id?: string;
  actor_user_id?: string;
  target_user_id?: string;
  action: string;
  message?: string;
  company_id?: string;
  type?: AuditLevel;
  meta?: any;
  result?: "SUCCESS" | "DENIED" | "ERROR" | "FAILURE";
  
  // High-level context for Enterprise Audit
  resourceType?: string;
  resourceId?: string;
  resourceName?: string;
  details?: any;

  // Legacy-compatible aliases used across the current API surface
  actorId?: string;
  companyId?: string;
  status?: "SUCCESS" | "DENIED" | "ERROR" | "FAILURE";
  module?: string;
  resource?: string;
  entityId?: string;
  entityType?: string;
  entity?: string;
  entity_type?: string;
  entity_id?: string;
  before_state?: any;
  after_state?: any;
  metadata?: any;
}

/**
 * Persistence layer for Audit Logs using eth_activity_log.
 */
export async function logAudit(entry: AuditEntry) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    console.warn("[AUDIT] Missing Supabase keys. Logging to console only.");
    console.log("[AUDIT]", entry);
    return;
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const finalUserId = entry.userId || entry.user_id || entry.actor_user_id || entry.actorId;
  const finalType = entry.type || "ADMIN";
  const rawResult = entry.result || entry.status || "SUCCESS";
  const finalResult = rawResult === "FAILURE" ? "ERROR" : rawResult;
  const resourceType = entry.resourceType || entry.entityType || entry.resource || entry.entity || entry.entity_type || entry.module;
  const resourceId = entry.resourceId || entry.entityId || entry.entity_id;
  const finalMessage = entry.message || `${entry.action} ${resourceType || ''} ${entry.resourceName || ''}`.trim();

  try {
    const { error } = await supabase.from("eth_activity_log").insert({
      user_id: finalUserId,
      title: `${entry.action}${resourceType ? ` [${resourceType}]` : ''} - ${finalResult}`,
      message: finalMessage,
      type: finalType,
      company_id: entry.company_id || entry.companyId,
      meta: {
        ...entry.meta,
        ...entry.metadata,
        ...entry.details,
        before_state: entry.before_state,
        after_state: entry.after_state,
        module: entry.module,
        resource_id: resourceId,
        resource_type: resourceType,
        resource_name: entry.resourceName,
        target_user_id: entry.target_user_id,
        audit_result: finalResult,
        timestamp: new Date().toISOString()
      },
      is_read: false
    });

    if (error) {
      console.error("[AUDIT] Persistence failure:", error.message);
    }
  } catch (err: any) {
    console.error("[AUDIT] Critical failure:", err.message);
  }
}

type WriteAuditEventInput = {
  event_type?: string;
  severity?: AuditLevel;
  actor_user_id?: string;
  target_user_id?: string;
  company_id?: string | null;
  action: string;
  module?: string;
  entity_type?: string;
  entity_id?: string;
  resourceName?: string;
  before_state?: any;
  after_state?: any;
  metadata?: any;
  message?: string;
};

export async function writeAuditEvent(entry: WriteAuditEventInput) {
  return logAudit({
    actor_user_id: entry.actor_user_id,
    target_user_id: entry.target_user_id,
    action: entry.action,
    company_id: entry.company_id ?? undefined,
    type: entry.severity || "ADMIN",
    result: "SUCCESS",
    message: entry.message,
    module: entry.module,
    entity_type: entry.entity_type,
    entity_id: entry.entity_id,
    resourceType: entry.entity_type || entry.module || entry.event_type,
    resourceId: entry.entity_id,
    resourceName: entry.resourceName,
    before_state: entry.before_state,
    after_state: entry.after_state,
    metadata: entry.metadata,
  });
}

type LogActivityInput = {
  actorId: string;
  companyId?: string;
  module?: string;
  resource?: string;
  resourceId?: string;
  action: string;
  status?: "SUCCESS" | "DENIED" | "ERROR" | "FAILURE";
  metadata?: any;
  message?: string;
};

export async function logActivity(entry: LogActivityInput) {
  return logAudit({
    actorId: entry.actorId,
    companyId: entry.companyId,
    action: entry.action,
    result: entry.status || "SUCCESS",
    status: entry.status || "SUCCESS",
    module: entry.module,
    resource: entry.resource,
    resourceId: entry.resourceId,
    metadata: entry.metadata,
    message: entry.message,
  });
}
