import { EntityID, CurrencyCode, MoneyAmount, CompanyScope, AuditMetadata } from '../types';

export type PaymentStatus = 
    | 'draft' 
    | 'pending_approval' 
    | 'approved' 
    | 'rejected' 
    | 'ready_for_export' 
    | 'exported' 
    | 'cancelled'
    | 'blocked'      
    | 'exception'    
    | 'manual_override'; 

export type PaymentValidationResult = 'PASS' | 'FAIL' | 'WARNING' | 'BYPASSED';
export type PaymentApprovalDecision = 'APPROVE' | 'REJECT' | 'REQUEST_MODIFICATION' | 'BLOCK';

export interface PaymentBatch extends CompanyScope, AuditMetadata {
    id: EntityID;
    name?: string;
    description?: string;
    status: PaymentStatus;
    total_amount: MoneyAmount;
    currency: CurrencyCode;
    execution_date: string;
    
    // Authorization tracking
    authorized_by?: EntityID;
    authorized_at?: string;
    
    instruction_count: number;
    priority_level: number; // 1-100
    execution_window_id?: EntityID;
    metadata?: Record<string, any>;
}

export interface PaymentExecutionWindow {
    id: EntityID;
    company_id?: EntityID;
    label: string;
    cutoff_time: string;
    execution_time: string;
    days_of_week: number[];
}

export interface PaymentInstruction extends CompanyScope, AuditMetadata {
    id: EntityID;
    batch_id: EntityID;
    status: PaymentStatus;
    
    recipient_name: string;
    recipient_iban: string;
    recipient_bic?: string;
    
    amount: MoneyAmount;
    currency: CurrencyCode;
    
    reference: string;
    remittance_info?: string;
    
    metadata?: Record<string, any>;
}

export interface PaymentAuthorization {
    id: EntityID;
    batch_id: EntityID;
    user_id: EntityID;
    action: 'APPROVE' | 'REJECT';
    timestamp: string;
    signature_hash?: string;
    comment?: string;
}
