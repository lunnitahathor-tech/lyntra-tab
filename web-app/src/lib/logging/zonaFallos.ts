/**
 * LYNTRA OS — ZonaFallos (Legacy Error Logging Mock)
 * ------------------------------------------------
 * This module is kept for compatibility with existing imports.
 * Future logs should use the unified Supabase Audit system.
 */

export type SystemErrorLog = {
    severity: "INFO" | "WARNING" | "ERROR" | "CRITICAL";
    source?: string;
    message: string;
    stack?: string;
    userId?: string;
    resourceKey?: string;
};

export type FailedLoginLog = {
    identifier: string;
    ipAddress?: string;
    reason?: string;
    userId?: string;
};

export async function logSystemError(log: SystemErrorLog) {
    console.error("[ZonaFallos Mock] System Error:", log.message);
    return Promise.resolve();
}

export async function logFailedLogin(log: FailedLoginLog) {
    console.warn("[ZonaFallos Mock] Failed Login:", log.identifier);
    return Promise.resolve();
}
