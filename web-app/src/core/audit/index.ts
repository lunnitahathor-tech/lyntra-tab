/**
 * Lyntra OS - Audit Core Module
 * 
 * Responsibility: Register every critical event in the system for enterprise compliance.
 */

export enum AuditEventType {
    EXPORT = "EXPORT",
    ROLE_CHANGE = "ROLE_CHANGE",
    CONFIG_CHANGE = "CONFIG_CHANGE",
    PAYMENT_APPROVAL = "PAYMENT_APPROVAL",
    FORECAST_EXECUTION = "FORECAST_EXECUTION",
    SECURITY_ALERT = "SECURITY_ALERT"
}

export interface AuditLogEntry {
    type: AuditEventType;
    userId: string;
    companyId: string;
    description: string;
    metadata?: Record<string, any>;
    ip?: string;
    timestamp: Date;
}

export const Audit = {
    /**
     * Records an event in the audit trail.
     * Currently a stub – eventually will persist to eth_activity_log or dedicated audit table.
     */
    log: async (entry: Omit<AuditLogEntry, 'timestamp'>) => {
        const fullEntry = {
            ...entry,
            timestamp: new Date()
        };

        console.log(`[AUDIT] [${fullEntry.timestamp.toISOString()}] [${fullEntry.type}] User:${fullEntry.userId} Co:${fullEntry.companyId} - ${fullEntry.description}`);

        // TODO: Persist to DB using prismaAdmin.eth_activity_log
        return true;
    }
};
