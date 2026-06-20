# HOW TO RUN - BANKS MODULE (ELITE V2)

The Banks module has been fully implemented with the new "Elite V2" architecture, featuring RBAC, Audit Logs, and a strict "No Dead Buttons" policy.

## 1. Database Migration (CRITICAL)
Run the `database_schema_banks.sql` script in your Supabase SQL Editor to create the necessary tables (`eth_taxonomies`, `eth_tags`, `eth_invoices`, etc.) and enable RLS policies.
> **Note:** If `eth_treasury_movements` or `eth_bank_accounts` already exist, the `IF NOT EXISTS` clause will safely skip them.

## 2. Navigation
The new module is accessible via the "Bancos" item in the sidebar, which now expands to show:
- **Dashboard** (`/banks`): KPIs + Liquidity Charts + Bank Distribution.
- **Bancos & Productos** (`/banks/list`): List of connected entities with Sync/Edit actions.
- **Transacciones** (`/banks/transactions`): Advanced table with filters (Company, Bank, Category) and tagging.
- **Sub-modules** (Facturas, Previsiones, etc.): Render a "Coming Soon" page with a notification subscription modal.

## 3. Key Components Created
- **`src/app/api/banks/dashboard/route.ts`**: Aggregates balances and account counts per company scope.
- **`src/app/api/transactions/route.ts`**: Fetches treasury movements with pagination and filtering.
- **`BankListRow.tsx`**: Premium UI component for the bank list.
- **`TransactionsTable.tsx`**: Data table for movements.
- **`WorkInProgressModal.tsx`**: Ensures no dead interactions for potential future features.

## 4. Verification Steps
1. Navigate to `/banks`. confirm the dashboard loads without 404.
2. Check the "Distribución por Banco" chart.
3. Click on "Bancos & Productos". Verify the list loads.
4. try to click "Importaciones" or "Reglas". Verify the "Módulo en Desarrollo" page appears (no crash).
5. Switch companies in the header switcher. Verify data refreshes.

## 5. Troubleshooting
- **Missing Tables**: If you see "Internal Server Error" on Dashboard, ensure you ran the SQL script.
- **Permission Denied**: Ensure your user has `company_id` linked in `eth_user_companies` (Supabase).
- **Icons Missing**: Ensure `lucide-react` is installed (`npm install lucide-react`).

## 6. Next Steps (Development)
- Implement `api/banks/[id]/sync` in a real environment with GoCardless/Nordigen.
- Build the `RulesPage` logic connecting to `eth_auto_rules`.
- Implement `ImportPage` with Excel parsing logic.
