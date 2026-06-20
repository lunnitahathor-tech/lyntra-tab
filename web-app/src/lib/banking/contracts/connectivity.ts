import { EntityID, CompanyScope, AuditMetadata } from '../../treasury/types';

export type BankConnectionProvider = 'SUPABASE_DIRECT' | 'NORDIGEN' | 'PLAID' | 'SALT_EDGE' | 'INTERNAL_FILE';
export type BankConnectionStatus = 'ACTIVE' | 'DEGRADED' | 'ERROR' | 'REAUTH_REQUIRED' | 'DISCONNECTED';
export type BankSyncHealth = 'HEALTHY' | 'WARNING' | 'CRITICAL' | 'STALE';

export interface BankConnection extends CompanyScope, AuditMetadata {
    id: EntityID;
    provider: BankConnectionProvider;
    external_connection_id?: string;
    
    friendly_name: string;
    institution_id: string; // BIC or provider-specific ID
    institution_name: string;
    
    status: BankConnectionStatus;
    health: BankSyncHealth;
    
    last_successful_sync?: string;
    last_sync_attempt?: string;
    last_error_code?: string;
    last_error_message?: string;
    
    consecutive_failures: number;
    
    credentials_key?: string; // Reference to sensitive config
    metadata?: Record<string, any>;
}

export interface LinkedBankAccount extends CompanyScope {
    id: EntityID;
    connection_id: EntityID;
    bank_account_id: EntityID; // Link to master 'bank_accounts'
    
    provider_account_id: string;
    is_active: boolean;
    
    last_balance_sync?: string;
    last_transaction_sync?: string;
}

export interface BankSyncRun extends CompanyScope {
    id: EntityID;
    connection_id: EntityID;
    started_at: string;
    completed_at?: string;
    
    status: 'RUNNING' | 'COMPLETED' | 'FAILED' | 'PARTIAL';
    
    movements_ingested: number;
    movements_duplicated: number;
    
    error_log?: string;
}
