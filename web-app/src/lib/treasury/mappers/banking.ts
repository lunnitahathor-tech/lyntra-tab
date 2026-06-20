import { BankTransaction, BankTransactionListItem } from '../contracts/banking';

export function toBankTransactionDomain(row: any): BankTransaction {
  return {
    id: row.id,
    company_id: row.company_id,
    product_id: row.product_id || row.account_id,
    amount: Number(row.amount),
    currency: row.currency || 'EUR',
    description: row.description || '',
    reference: row.reference,
    value_date: row.value_date || row.date || row.posted_at,
    posted_date: row.posted_date || row.posted_at || row.date,
    balance_after: row.balance_after ? Number(row.balance_after) : undefined,
    is_reconciled: Boolean(row.is_reconciled || row.status === 'MATCHED_AUTO' || row.status === 'MATCHED_MANUAL'),
    metadata: row.metadata,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

export function toBankTransactionListItem(domain: BankTransaction): BankTransactionListItem {
  return {
    id: domain.id,
    date: domain.posted_date,
    description: domain.description,
    amount: domain.amount,
    currency: domain.currency,
    is_reconciled: domain.is_reconciled
  };
}
