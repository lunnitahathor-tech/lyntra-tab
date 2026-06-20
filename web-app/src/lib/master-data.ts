/**
 * LYNTRA OS — Master Data Contracts
 * ════════════════════════════════════
 * Canonical location for core master data entities.
 */

export interface AuditMetadata {
    created_at?: Date | string;
    updated_at?: Date | string;
    created_by?: string | null;
    updated_by?: string | null;
}

export interface CompanyScope {
    company_id: string;
}

export interface GroupScope {
    group_id: string;
}

export interface EthCurrency extends AuditMetadata {
    code: string; // ISO-4217
    name: string;
    symbol: string;
    precision: number;
    is_active: boolean;
}

export interface EthCountry extends AuditMetadata {
    code: string; // ISO-3166
    name: string;
    region: string | null;
    is_active: boolean;
}

export type CounterpartyType = 'VENDOR' | 'CLIENT' | 'BOTH' | 'INTERCOMPANY' | 'OTHER';
export type CounterpartyStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';

export interface EthCounterparty extends CompanyScope, AuditMetadata {
    id: string;
    tax_id: string;
    name: string;
    legal_name: string | null;
    counterparty_type: CounterpartyType;
    status: CounterpartyStatus;
    bank_details: any[]; // JSONB
    contact_info: Record<string, any>;
    metadata: Record<string, any>;
}

export interface EthBusinessCalendar extends AuditMetadata {
    id: string;
    company_id: string | null;
    group_id: string | null;
    name: string;
    is_default: boolean;
}

export interface EthHoliday extends AuditMetadata {
    id: string;
    calendar_id: string;
    holiday_date: string; // ISO Date
    description: string | null;
}
