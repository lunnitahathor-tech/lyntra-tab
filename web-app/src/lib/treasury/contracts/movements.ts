import { EntityID, CurrencyCode, MoneyAmount, CompanyScope } from '../types';

export type TreasuryMovementStatus = 'DRAFT' | 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'RECONCILED' | 'IGNORED' | 'CANCELLED';
export type TreasuryMovementDirection = 'INFLOW' | 'OUTFLOW';
export type TreasuryMovementLayer = 'RAW' | 'NORMALIZED' | 'ENRICHED';

export interface TreasuryMovementRecord extends CompanyScope {
    id: EntityID;
    bank_account_id: EntityID;
    import_batch_id?: EntityID; // Link to hardening traceability
    
    booking_date: string;
    value_date: string;
    
    direction: TreasuryMovementDirection;
    amount: MoneyAmount;
    currency: CurrencyCode;
    
    description: string;
    reference?: string;
    
    status: TreasuryMovementStatus;
    layer: TreasuryMovementLayer;
    
    // Reconciliation technicals
    fingerprint: string; 
    reconciled_status: 'PENDING' | 'MATCHED' | 'PARTIAL' | 'EXCLUDED';
    reconciled_at?: string;
    reconciled_by?: EntityID;
    reconciliation_id?: EntityID;
    
    counterparty_name?: string;
    counterparty_iban?: string;
    
    bank_reference?: string;
    internal_reference?: string;
    
    category_id?: string;
    tags?: string[];
    
    metadata?: Record<string, any>;
    
    created_at: string;
    updated_at: string;
}

export interface TreasuryMovementSummary extends CompanyScope {
    total_inflow: MoneyAmount;
    total_outflow: MoneyAmount;
    net_variation: MoneyAmount;
    currency: CurrencyCode;
    count: number;
    period_start: string;
    period_end: string;
}
