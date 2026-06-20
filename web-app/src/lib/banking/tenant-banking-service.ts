import { SupabaseClient } from '@supabase/supabase-js';
import { safeLog } from '../safe-logger';
import { assertBusinessTableNotUsingMaster } from '../byod/master-client-guard';

export interface BankAccountParams {
    companyId: string;
    bankName: string;
    accountNumber: string;
    iban?: string;
    currency?: string;
    currentBalance?: number;
}

export interface BankStatementParams {
    accountId: string;
    statementNumber?: string;
    fromDate: string;
    toDate: string;
    openingBalance?: number;
    closingBalance?: number;
    sourceFileId?: string;
}

export interface BankTransactionParams {
    accountId: string;
    statementId?: string;
    valueDate: string;
    postedDate?: string;
    amount: number;
    currency: string;
    description?: string;
    counterparty?: string;
    reference?: string;
    categoryId?: string;
    metadata?: Record<string, any>;
}

/**
 * TenantBankingService
 * Handles financial data persistence exclusively on the Tenant's Supabase project.
 */
export class TenantBankingService {
    constructor(
        private supabase: SupabaseClient,
        private tenantId: string
    ) {
        // Security Guardrails
        assertBusinessTableNotUsingMaster(this.supabase, 'eth_bank_accounts');
        assertBusinessTableNotUsingMaster(this.supabase, 'eth_bank_transactions');
    }

    async listBankAccounts() {
        const { data, error } = await this.supabase
            .from('eth_bank_accounts')
            .select('*')
            .eq('is_active', true);
        
        if (error) throw error;
        return data;
    }

    async getBankAccountById(id: string) {
        const { data, error } = await this.supabase
            .from('eth_bank_accounts')
            .select('*')
            .eq('id', id)
            .single();
        
        if (error) throw error;
        return data;
    }

    async createBankAccount(params: BankAccountParams) {
        const { data, error } = await this.supabase
            .from('eth_bank_accounts')
            .insert({
                company_id: params.companyId,
                bank_name: params.bankName,
                account_number: params.accountNumber,
                iban: params.iban,
                currency: params.currency || 'EUR',
                current_balance: params.currentBalance || 0,
                is_active: true
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    async createBankStatement(params: BankStatementParams) {
        const { data, error } = await this.supabase
            .from('eth_bank_statements')
            .insert({
                account_id: params.accountId,
                statement_number: params.statementNumber,
                from_date: params.fromDate,
                to_date: params.toDate,
                opening_balance: params.openingBalance,
                closing_balance: params.closingBalance,
                source_file_id: params.sourceFileId
            })
            .select()
            .single();

        if (error) throw error;
        return data;
    }

    async bulkCreateBankTransactions(transactions: BankTransactionParams[]) {
        const { data, error } = await this.supabase
            .from('eth_bank_transactions')
            .insert(transactions.map(tx => ({
                account_id: tx.accountId,
                statement_id: tx.statementId,
                value_date: tx.valueDate,
                posted_date: tx.postedDate,
                amount: tx.amount,
                currency: tx.currency,
                description: tx.description,
                counterparty: tx.counterparty,
                reference: tx.reference,
                category_id: tx.categoryId,
                metadata: tx.metadata || {},
                status: 'pending'
            })))
            .select();

        if (error) {
            safeLog.error('[TenantBankingService] Bulk transaction creation failed', error);
            throw error;
        }
        return data;
    }

    async getTransactions(accountId?: string, limit = 100) {
        let query = this.supabase
            .from('eth_bank_transactions')
            .select('*, account:eth_bank_accounts(bank_name, account_number)')
            .order('value_date', { ascending: false })
            .limit(limit);

        if (accountId) {
            query = query.eq('account_id', accountId);
        }

        const { data, error } = await query;
        if (error) throw error;
        return data;
    }

    async updateTransactionStatus(transactionId: string, status: string, metadata?: any) {
        const { data, error } = await this.supabase
            .from('eth_bank_transactions')
            .update({ 
                status, 
                metadata: metadata ? metadata : undefined 
            })
            .eq('id', transactionId)
            .select()
            .single();

        if (error) throw error;
        return data;
    }
}
