'use client'

import { useEffect, useState } from 'react'
import { lyntraSupabase } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { Building2, Wallet, ArrowUpRight, ArrowDownRight, AlertTriangle, Info } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

type PositionData = {
    company_id: string
    company_name: string
    currency: string
    total_balance: number
    accounts: {
        id: string
        bank_name: string
        iban: string
        ledger_balance: number // From eth_account_balances + movements since then
        available_balance: number // ledger_balance + credit_line_limit
        credit_limit?: number
        min_balance?: number
        max_balance?: number
        alerts: string[]
    }[]
}

type LiabilityData = {
    id: string
    product_name: string
    product_type: string
    bank_name: string
    principal_amount: number
    interest_rate?: number
    maturity_date?: string
    currency: string
    company_name: string
}

export default function TreasuryPositionPage() {
    const [positionData, setPositionData] = useState<PositionData[]>([])
    const [liabilitiesData, setLiabilitiesData] = useState<LiabilityData[]>([])
    const [loading, setLoading] = useState(true)
    const [totalsByCurrency, setTotalsByCurrency] = useState<Record<string, number>>({})
    const [reconciliationFilter, setReconciliationFilter] = useState<'ALL' | 'RECONCILED' | 'PENDING'>('ALL')

    const { t } = useLanguage()
    const { toast } = useToast()

    useEffect(() => {
        fetchPositionData()
    }, [reconciliationFilter])

    async function fetchPositionData() {
        try {
            setLoading(true)

            // 1. Fetch all accounts
            const { data: accounts, error: accountsError } = await lyntraSupabase
                .from('eth_bank_accounts')
                .select('*, company:eth_companies(id, name)')

            if (accountsError) throw accountsError

            // 2. Fetch latest balance for each account
            const { data: balances, error: balancesError } = await lyntraSupabase
                .from('eth_account_balances')
                .select('*')
                .order('balance_date', { ascending: false })

            if (balancesError) throw balancesError

            // 3. Fetch Financial Products (Credit Lines) with new schema
            const { data: products, error: productsError } = await lyntraSupabase
                .from('eth_financial_products')
                .select('*, product_type:eth_product_types(code, name)')
                .eq('status', 'ACTIVE')

            if (productsError) throw productsError

            // 4. Fetch movements to adjust from latest balance date
            const { data: movements, error: movementsError } = await lyntraSupabase
                .from('eth_treasury_movements')
                .select('account_id, amount, type, date_value, reconciliation_status')

            if (movementsError) throw movementsError

            // 5. Fetch Intercompany Movements (Settled only)
            const { data: intercompanyMovements, error: intercompanyError } = await lyntraSupabase
                .from('eth_intercompany_movements')
                .select('*')
                .eq('status', 'SETTLED')

            if (intercompanyError) throw intercompanyError

            // --- Calculation Logic ---
            const accountMap: Record<string, any> = {}

            accounts?.forEach((acc: any) => {
                // Find latest balance
                const latestBalance = balances?.find((b: any) => b.account_id === acc.id)
                let currentBalance = latestBalance ? Number(latestBalance.balance_amount) : 0
                const balanceDate = latestBalance ? new Date(latestBalance.balance_date) : new Date(0) // Epoch if no balance

                // Add movements AFTER the balance date
                movements?.forEach((m: any) => {
                    if (m.account_id === acc.id && new Date(m.date_value) > balanceDate) {
                        // Apply Reconciliation Filter
                        const isReconciled = m.reconciliation_status === 'RECONCILED'
                        if (reconciliationFilter === 'RECONCILED' && !isReconciled) return
                        if (reconciliationFilter === 'PENDING' && isReconciled) return

                        const amount = Number(m.amount)
                        const val = m.type === 'INCOME' ? amount : -amount
                        currentBalance += val
                    }
                })

                // Add Intercompany Movements (Virtual)
                intercompanyMovements?.forEach((im: any) => {
                    if (new Date(im.movement_date) > balanceDate) {
                        if (im.origin_company_id === acc.company.id && im.currency === acc.currency) {
                            currentBalance -= Number(im.amount)
                        } else if (im.destination_company_id === acc.company.id && im.currency === acc.currency) {
                            currentBalance += Number(im.amount)
                        }
                    }
                })

                // Find Credit Line (using new schema: bank_account_id, product_type.code)
                const creditLine = products?.find((p: any) => p.bank_account_id === acc.id && p.product_type?.code === 'CREDIT_LINE')
                const creditLimit = creditLine ? Number(creditLine.amount) : 0

                // Find Constraints (assuming these might be stored in future or different way, for now skipping or using defaults if not in schema)
                // New schema doesn't have min_balance/max_balance explicitly, maybe in 'notes' or separate table.
                // For now, we'll skip min/max balance checks from products unless we add columns.
                const minBalance = undefined
                const maxBalance = undefined

                // Alerts
                const alerts = []
                if (creditLimit > 0 && currentBalance < -creditLimit) alerts.push(`Credit Limit Exceeded (${creditLimit})`)
                if (creditLimit > 0 && currentBalance < 0 && currentBalance > -creditLimit && (currentBalance / -creditLimit) > 0.9) alerts.push(`Near Credit Limit`)

                accountMap[acc.id] = {
                    ...acc,
                    ledger_balance: currentBalance,
                    available_balance: currentBalance + creditLimit,
                    credit_limit: creditLimit,
                    min_balance: minBalance,
                    max_balance: maxBalance,
                    alerts
                }
            })

            // Group by Company and Currency
            const grouped: Record<string, PositionData> = {}
            const currencyTotals: Record<string, number> = {}

            Object.values(accountMap).forEach((acc: any) => {
                const key = `${acc.company.id}-${acc.currency}`

                if (!grouped[key]) {
                    grouped[key] = {
                        company_id: acc.company.id,
                        company_name: acc.company.name,
                        currency: acc.currency,
                        total_balance: 0,
                        accounts: []
                    }
                }

                grouped[key].accounts.push({
                    id: acc.id,
                    bank_name: acc.bank_name,
                    iban: acc.iban,
                    ledger_balance: acc.ledger_balance,
                    available_balance: acc.available_balance,
                    credit_limit: acc.credit_limit,
                    min_balance: acc.min_balance,
                    max_balance: acc.max_balance,
                    alerts: acc.alerts
                })
                grouped[key].total_balance += acc.ledger_balance

                currencyTotals[acc.currency] = (currencyTotals[acc.currency] || 0) + acc.ledger_balance
            })

            setPositionData(Object.values(grouped))
            setTotalsByCurrency(currencyTotals)

            // --- Liabilities Logic ---
            // Filter products that are NOT Credit Lines (Loans, Leasings, etc.)
            const liabilities: LiabilityData[] = []
            products?.forEach((p: any) => {
                if (p.product_type?.code !== 'CREDIT_LINE' && p.bank_account_id) {
                    const account = accounts?.find((a: any) => a.id === p.bank_account_id)
                    if (account) {
                        liabilities.push({
                            id: p.id,
                            product_name: p.name,
                            product_type: p.product_type?.name || 'Unknown',
                            bank_name: account.bank_name,
                            principal_amount: Number(p.amount),
                            interest_rate: p.interest_rate,
                            maturity_date: p.end_date, // Mapped end_date to maturity_date
                            currency: p.currency,
                            company_name: account.company.name
                        })
                    }
                }
            })
            setLiabilitiesData(liabilities)

        } catch (error: any) {
            console.error('Error fetching position:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{t.nav.position}</h1>
                    <p className="text-muted-foreground">
                        Global treasury position by company and currency.
                    </p>
                </div>
                <div className="flex items-center gap-2 bg-muted p-1 rounded-lg">
                    <button
                        onClick={() => setReconciliationFilter('ALL')}
                        className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${reconciliationFilter === 'ALL' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        All
                    </button>
                    <button
                        onClick={() => setReconciliationFilter('RECONCILED')}
                        className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${reconciliationFilter === 'RECONCILED' ? 'bg-background shadow-sm text-emerald-600' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        Reconciled Only
                    </button>
                    <button
                        onClick={() => setReconciliationFilter('PENDING')}
                        className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${reconciliationFilter === 'PENDING' ? 'bg-background shadow-sm text-amber-600' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        Pending Only
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid gap-4 md:grid-cols-3">
                {Object.entries(totalsByCurrency).map(([currency, total]) => (
                    <Card key={currency}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                Total {currency}
                            </CardTitle>
                            {total >= 0 ? (
                                <ArrowUpRight className="h-4 w-4 text-emerald-500" />
                            ) : (
                                <ArrowDownRight className="h-4 w-4 text-red-500" />
                            )}
                        </CardHeader>
                        <CardContent>
                            <div className={`text-2xl font-bold ${total < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                                {currency === 'EUR' ? '€' : currency === 'USD' ? '$' : '£'}
                                {total.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Detailed Table */}
            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>{t.masters.company}</TableHead>
                            <TableHead>{t.masters.bankName}</TableHead>
                            <TableHead>{t.masters.iban}</TableHead>
                            <TableHead className="text-right">{t.masters.balanceAmount}</TableHead>
                            <TableHead className="text-right">{t.masters.availableBalance}</TableHead>
                            <TableHead className="w-[50px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8">
                                    {t.common.loading}
                                </TableCell>
                            </TableRow>
                        ) : positionData.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                    No data available
                                </TableCell>
                            </TableRow>
                        ) : (
                            positionData.map((group) => (
                                <>
                                    <TableRow key={`${group.company_id}-${group.currency}`} className="bg-muted/50 font-medium">
                                        <TableCell colSpan={3} className="flex items-center gap-2">
                                            <Building2 className="h-4 w-4 text-slate-500" />
                                            {group.company_name} ({group.currency})
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {group.currency === 'EUR' ? '€' : group.currency === 'USD' ? '$' : '£'}
                                            {group.total_balance.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                                        </TableCell>
                                        <TableCell colSpan={2}></TableCell>
                                    </TableRow>
                                    {group.accounts.map(acc => (
                                        <TableRow key={acc.id}>
                                            <TableCell></TableCell>
                                            <TableCell className="flex items-center gap-2">
                                                <Wallet className="h-4 w-4 text-slate-400" />
                                                {acc.bank_name}
                                                {(acc.credit_limit ?? 0) > 0 && (
                                                    <span className="text-[10px] bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-1.5 py-0.5 rounded">
                                                        Limit: {acc.credit_limit?.toLocaleString()}
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell className="font-mono text-xs text-slate-500">
                                                {acc.iban}
                                            </TableCell>
                                            <TableCell className={`text-right ${acc.ledger_balance < 0 ? 'text-red-600' : ''}`}>
                                                {acc.ledger_balance.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                                            </TableCell>
                                            <TableCell className="text-right font-medium text-slate-700 dark:text-slate-300">
                                                {acc.available_balance.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                                            </TableCell>
                                            <TableCell>
                                                {acc.alerts.length > 0 && (
                                                    <TooltipProvider>
                                                        <Tooltip>
                                                            <TooltipTrigger>
                                                                <AlertTriangle className="h-4 w-4 text-amber-500" />
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                {acc.alerts.map((a: string, i: number) => (
                                                                    <div key={i}>{a}</div>
                                                                ))}
                                                            </TooltipContent>
                                                        </Tooltip>
                                                    </TooltipProvider>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Liabilities Section */}
            {liabilitiesData.length > 0 && (
                <div className="space-y-4">
                    <h2 className="text-xl font-semibold tracking-tight">{t.masters.products} (Liabilities)</h2>
                    <div className="rounded-md border bg-card">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>{t.masters.productName}</TableHead>
                                    <TableHead>{t.masters.productType}</TableHead>
                                    <TableHead>{t.masters.company}</TableHead>
                                    <TableHead>{t.masters.bankName}</TableHead>
                                    <TableHead className="text-right">{t.masters.principalAmount}</TableHead>
                                    <TableHead className="text-right">{t.masters.interestRate}</TableHead>
                                    <TableHead className="text-right">{t.masters.maturityDate}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {liabilitiesData.map((liability) => (
                                    <TableRow key={liability.id}>
                                        <TableCell className="font-medium">{liability.product_name}</TableCell>
                                        <TableCell>
                                            <span className="text-xs font-bold px-2 py-1 rounded bg-muted">
                                                {liability.product_type}
                                            </span>
                                        </TableCell>
                                        <TableCell>{liability.company_name}</TableCell>
                                        <TableCell>{liability.bank_name}</TableCell>
                                        <TableCell className="text-right">
                                            {liability.currency === 'EUR' ? '€' : liability.currency === 'USD' ? '$' : '£'}
                                            {liability.principal_amount.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                                        </TableCell>
                                        <TableCell className="text-right">{liability.interest_rate ? `${(liability.interest_rate * 100).toFixed(2)}%` : '-'}</TableCell>
                                        <TableCell className="text-right">{liability.maturity_date ? new Date(liability.maturity_date).toLocaleDateString() : '-'}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            )}
        </div>
    )
}

