/**
 * LYNTRA OS — BYOD Master Client Guardrails
 * 
 * Prevents accidental use of the master Supabase client for business data.
 * Master client should only be used for: lyntra_tenants, billing, platform users, etc.
 */

const BUSINESS_TABLE_PREFIXES = [
    'eth_',
    'brain_',
    'bank_',
    'budget_',
    'matching_',
    'document_',
    'treasury_',
    'fiscal_',
    'ai_'
];

/**
 * Checks if a table name belongs to business logic (client data).
 */
export function isBusinessTable(tableName: string): boolean {
    const lowerTable = tableName.toLowerCase();
    return BUSINESS_TABLE_PREFIXES.some(prefix => lowerTable.startsWith(prefix));
}

/**
 * Asserts that the provided client is NOT the master client when accessing a business table.
 * @param tableName Name of the table being accessed
 * @param isMasterClient Boolean indicating if the client being used is the master client
 */
import type { SupabaseClient } from '@supabase/supabase-js';

export function assertBusinessTableNotUsingMaster(
    clientOrTableName: SupabaseClient | string,
    tableNameOrIsMasterClient?: string | boolean
): void {
    let tableName: string;
    let isMasterClient: boolean;

    if (typeof clientOrTableName === 'string') {
        tableName = clientOrTableName;
        isMasterClient = typeof tableNameOrIsMasterClient === 'boolean' ? tableNameOrIsMasterClient : false;
    } else {
        tableName = typeof tableNameOrIsMasterClient === 'string' ? tableNameOrIsMasterClient : '';
        const client: any = clientOrTableName;
        const clientUrl = client?.url || client?.supabaseUrl || '';
        const masterUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
        isMasterClient = typeof clientUrl === 'string' && clientUrl === masterUrl;
    }

    if (isMasterClient && isBusinessTable(tableName)) {
        throw new Error(explainByodViolation(tableName));
    }
}

/**
 * Explains a BYOD isolation violation.
 */
export function explainByodViolation(tableName: string): string {
    return `[BYOD VIOLATION] Attempted to access business table "${tableName}" using the MASTER Supabase client. 
    In Lyntra BYOD architecture, business data must reside in the tenant's own database. 
    Use getTenantClient() or useTenantSupabase() instead.`;
}

/**
 * Asserts that a tenant client is present when performing business operations.
 */
export function assertTenantClientRequired(tenantId?: string): void {
    if (!tenantId) {
        throw new Error('[BYOD ERROR] Operation requires a valid Tenant Context but tenantId was missing.');
    }
}
