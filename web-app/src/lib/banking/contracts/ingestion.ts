import { EntityID, CompanyScope, MoneyAmount, CurrencyCode } from "../../treasury/types";

export type ImportBatchStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED' | 'PARTIAL';
export type ImportSourceType = 'FILE_UPLOAD' | 'API_SYNC' | 'MANUAL';

export interface BankImportBatch extends CompanyScope {
    id: EntityID;
    connection_id?: EntityID;
    source_type: ImportSourceType;
    filename?: string;
    file_size?: number;
    status: ImportBatchStatus;
    record_count: number;
    created_at: string;
    created_by?: EntityID;
    metadata?: Record<string, any>;
}

export interface BankRawRecord extends CompanyScope {
    id: EntityID;
    import_batch_id: EntityID;
    external_id?: string;
    raw_payload: any;
    fingerprint?: string;
    created_at: string;
}

export interface BankBalanceSnapshot extends CompanyScope {
    id: EntityID;
    bank_account_id: EntityID;
    sync_run_id?: EntityID;
    balance_date: string;
    amount: MoneyAmount;
    currency: CurrencyCode;
    balance_type: 'BOOKING' | 'AVAILABLE' | 'INTERIM';
    created_at: string;
}
