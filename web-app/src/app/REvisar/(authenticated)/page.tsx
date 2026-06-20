'use client'

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowUpRight, ArrowDownRight, DollarSign, Activity, PieChart, TrendingUp, CreditCard, FileText, Timer, Flame, Wallet } from "lucide-react"
import { useEffect, useState } from 'react'
import { lyntraSupabase } from '@/lib/supabase'
import { useLanguage } from '@/contexts/LanguageContext'
import { useAuth } from '@/contexts/AuthContext'
import Link from 'next/link'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { ExpensesByCategoryChart, BurnRateEvolutionChart, LiquidityForecastChart, FinancialProductDistributionChart } from "@/components/dashboard/DashboardCharts"
import { DashboardFilterBar } from "@/components/dashboard/DashboardFilterBar"

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js'
import { Line, Doughnut } from 'react-chartjs-2'

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
)

export default function Dashboard() {
    const { t } = useLanguage()
    const { allowedCompanyIds, loading: authLoading } = useAuth()

    const [totalBalance, setTotalBalance] = useState(0)
    const [cashIn, setCashIn] = useState(0)
    const [cashOut, setCashOut] = useState(0)
    const [activeAlerts, setActiveAlerts] = useState(0)
    const [loading, setLoading] = useState(true)
    const [recentMovements, setRecentMovements] = useState<any[]>([])

    // KPI Data State
    const [kpis, setKpis] = useState<any>(null)

    // Chart Data
    const [cashByCompanyData, setCashByCompanyData] = useState<any>(null)
    const [evolutionData, setEvolutionData] = useState<any>(null)

    // New Chart Data
    const [expensesByCategoryData, setExpensesByCategoryData] = useState<any>(null)
    const [burnRateTrendData, setBurnRateTrendData] = useState<any>(null)
    const [liquidityForecastData, setLiquidityForecastData] = useState<any>(null)
    const [financialProductDistData, setFinancialProductDistData] = useState<any>(null)

    // View State
    const [currentView, setCurrentView] = useState<'GLOBAL' | 'OPERATIONAL' | 'PREDICTIVE'>('GLOBAL')

    // 2. Add state for companies, selectedFilterCompanyIds, dateRange
    const [companies, setCompanies] = useState<any[]>([])
    const [selectedFilterCompanyIds, setSelectedFilterCompanyIds] = useState<string[]>([])
    const [dateRange, setDateRange] = useState({
        from: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0], // Start of current month
        to: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString().split('T')[0] // End of current month
    })

    // 3. Modify useEffect for initial fetch
    useEffect(() => {
        if (!authLoading && allowedCompanyIds.length > 0) {
            // Initialize filters
            setSelectedFilterCompanyIds(allowedCompanyIds)
            fetchData(allowedCompanyIds, dateRange)
        }
    }, [authLoading, allowedCompanyIds, t])

    // Re-fetch when filters change (debouncing could be added here if needed)
    useEffect(() => {
        if (selectedFilterCompanyIds.length > 0) {
            fetchData(selectedFilterCompanyIds, dateRange)
        }
    }, [selectedFilterCompanyIds.length, dateRange.from, dateRange.to]) // simplistic dependency

    // 4. Update fetchData to use filterCompanyIds and filterDateRange
    async function fetchData(filterCompanyIds: string[], filterDateRange: { from: string, to: string }) {
        try {
            setLoading(true)

            if (filterCompanyIds.length === 0) return

            // 0. Fetch Companies (for filter selector) - only if empty
            if (companies.length === 0) {
                const { data: comps } = await lyntraSupabase
                    .from('eth_companies')
                    .select('id, name')
                    .in('id', allowedCompanyIds)
                if (comps) setCompanies(comps)
            }

            // 1. Global Position & Cash by Company (Filtered)
            const { data: accounts } = await lyntraSupabase
                .from('eth_bank_accounts')
                .select('id, min_balance, company:eth_companies(name), currency')
                .in('company_id', filterCompanyIds)
                .eq('is_active', true)

            let totalLiquidity = 0
            let alerts = 0
            const companyBalances: Record<string, number> = {}

            if (accounts) {
                for (const acc of accounts) {
                    const { data: balance } = await lyntraSupabase
                        .from('eth_account_balances')
                        .select('ledger_balance')
                        .eq('account_id', acc.id)
                        .order('balance_date', { ascending: false })
                        .limit(1)
                        .single()

                    if (balance) {
                        const amount = balance.ledger_balance
                        totalLiquidity += amount
                        if (acc.min_balance && amount < acc.min_balance) alerts++
                        const companyName = (acc.company as any)?.name || 'Unknown'
                        companyBalances[companyName] = (companyBalances[companyName] || 0) + amount
                    }
                }
            }
            setTotalBalance(totalLiquidity)
            setActiveAlerts(alerts)

            setCashByCompanyData({
                labels: Object.keys(companyBalances),
                datasets: [{
                    label: t.dashboard.cashPosition,
                    data: Object.values(companyBalances),
                    backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'],
                    borderWidth: 1,
                }],
            })

            // 2. Movements (Filtered by Company & Date Range)
            const now = new Date()
            const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1).toISOString()
            const fetchStart = filterDateRange.from < sixMonthsAgo.split('T')[0] ? filterDateRange.from : sixMonthsAgo

            const { data: movements } = await lyntraSupabase
                .from('eth_treasury_movements')
                .select('amount, type, date_value, status, description, company:eth_companies(name), category:eth_categories(name)')
                .in('company_id', filterCompanyIds)
                .gte('date_value', fetchStart)
                .lte('date_value', filterDateRange.to) // Upto end of selection
                .order('date_value', { ascending: false })

            let periodIncome = 0
            let periodExpense = 0
            const monthlyBurn: Record<string, number> = {}

            if (movements) {
                const inRangeMovs = movements.filter(m => m.date_value >= filterDateRange.from && m.date_value <= filterDateRange.to)
                setRecentMovements(inRangeMovs.slice(0, 5))

                inRangeMovs.forEach(m => {
                    if (m.status !== 'PENDING') {
                        if (m.type === 'INCOME') periodIncome += Number(m.amount)
                        if (m.type === 'EXPENSE') periodExpense += Number(m.amount)
                    }
                })
                setCashIn(periodIncome)
                setCashOut(periodExpense)

                const dailyFlow: Record<string, number> = {}
                inRangeMovs.forEach(m => {
                    if (m.status !== 'PENDING') {
                        const val = Number(m.amount)
                        const d = m.date_value.split('T')[0]
                        if (m.type === 'INCOME') dailyFlow[d] = (dailyFlow[d] || 0) + val
                        else dailyFlow[d] = (dailyFlow[d] || 0) - val
                    }
                })
                const evolutionLabels = Object.keys(dailyFlow).sort()
                let cumulative = 0
                setEvolutionData({
                    labels: evolutionLabels.map(d => d.substring(5)), // MM-DD
                    datasets: [{
                        label: t.dashboard.cumulativeNetFlow,
                        data: evolutionLabels.map(d => { cumulative += dailyFlow[d]; return cumulative }),
                        borderColor: '#6366f1',
                        backgroundColor: 'rgba(99, 102, 241, 0.1)',
                        tension: 0.3,
                        fill: true
                    }]
                })

                const categoryExpenses: Record<string, number> = {}
                inRangeMovs.filter(m => m.type === 'EXPENSE').forEach(m => {
                    const catName = (m.category as any)?.name || 'Uncategorized'
                    categoryExpenses[catName] = (categoryExpenses[catName] || 0) + Number(m.amount)
                })
                const sortedCats = Object.entries(categoryExpenses).sort(([, a], [, b]) => b - a).slice(0, 5)
                setExpensesByCategoryData({
                    labels: sortedCats.map(([k]) => k),
                    datasets: [{
                        label: 'Expenses',
                        data: sortedCats.map(([, v]) => v),
                        backgroundColor: '#ef4444',
                        borderRadius: 4
                    }]
                })

                movements.filter(m => m.type === 'EXPENSE' && m.status !== 'PENDING').forEach(m => {
                    const monthKey = m.date_value.substring(0, 7) // YYYY-MM
                    monthlyBurn[monthKey] = (monthlyBurn[monthKey] || 0) + Number(m.amount)
                })
                const sortedMonths = Object.keys(monthlyBurn).sort().slice(-6)
                setBurnRateTrendData({
                    labels: sortedMonths,
                    datasets: [{
                        label: 'Monthly Burn Rate',
                        data: sortedMonths.map(m => monthlyBurn[m]),
                        borderColor: '#f97316',
                        backgroundColor: 'rgba(249, 115, 22, 0.1)',
                        tension: 0.3,
                        fill: true
                    }]
                })
            }

            const { data: products } = await lyntraSupabase
                .from('eth_financial_products')
                .select('product_name, product_type, principal_amount, current_balance, status')
                .in('status', ['ACTIVE'])

            if (products && accounts) {
                const accountIds = new Set(accounts.map(a => a.id))
                const { data: productsWithAccount } = await lyntraSupabase
                    .from('eth_financial_products')
                    .select('product_name, product_type, principal_amount, current_balance, status, bank_account_id')
                    .in('status', ['ACTIVE'])

                if (productsWithAccount) {
                    const relevantProducts = productsWithAccount.filter(p => accountIds.has(p.bank_account_id))
                    const typeDist: Record<string, number> = {}
                    relevantProducts.forEach(p => {
                        const type = p.product_type
                        const val = p.current_balance || p.principal_amount || 0
                        typeDist[type] = (typeDist[type] || 0) + val
                    })
                    setFinancialProductDistData({
                        labels: Object.keys(typeDist),
                        datasets: [{
                            data: Object.values(typeDist),
                            backgroundColor: ['#8b5cf6', '#ec4899', '#6366f1', '#14b8a6'],
                            borderWidth: 0
                        }]
                    })
                }
            }

            const todayStr = new Date().toISOString().split('T')[0]
            const next30Days = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
            const { data: pendingFuture } = await lyntraSupabase
                .from('eth_treasury_movements')
                .select('date_value, type, amount')
                .eq('status', 'PENDING')
                .in('company_id', filterCompanyIds)
                .gte('date_value', todayStr)
                .lte('date_value', next30Days)
                .order('date_value', { ascending: true })

            if (pendingFuture || !pendingFuture) {
                const dailyProj: Record<string, number> = {}
                let runningBalance = totalLiquidity
                for (let i = 0; i < 30; i++) {
                    const d = new Date(Date.now() + i * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
                    dailyProj[d] = 0
                }
                if (pendingFuture) {
                    pendingFuture.forEach(p => {
                        const d = p.date_value
                        const val = Number(p.amount)
                        if (dailyProj[d] !== undefined) {
                            if (p.type === 'INCOME') dailyProj[d] += val
                            else dailyProj[d] -= val
                        }
                    })
                }
                const dates = Object.keys(dailyProj).sort()
                const balanceCurve = dates.map(d => {
                    runningBalance += dailyProj[d]
                    return runningBalance
                })
                setLiquidityForecastData({
                    labels: dates.map(d => d.substring(5)),
                    datasets: [
                        { type: 'line' as const, label: t.dashboard.projectedBalance, data: balanceCurve, borderColor: '#8b5cf6', borderWidth: 2, yAxisID: 'y' }
                    ]
                })
            }

            const pendingIn = pendingFuture?.filter(p => p.type === 'INCOME').reduce((a, b) => a + Number(b.amount), 0) || 0
            const pendingOut = pendingFuture?.filter(p => p.type === 'EXPENSE').reduce((a, b) => a + Number(b.amount), 0) || 0

            setKpis({
                LIQUIDITY_REAL: { value: totalLiquidity, currency: 'EUR' },
                NET_CASH_FLOW: { value: periodIncome - periodExpense, currency: 'EUR' },
                BURN_RATE: { value: (movements && movements.length > 0) ? (Object.values(companyBalances).reduce((a, b) => a + b, 0) / 6) : 0, currency: 'EUR' },
                CASH_IN_PENDING: { value: pendingIn, currency: 'EUR' },
                CASH_OUT_PENDING: { value: pendingOut, currency: 'EUR' },
                LIQUIDITY_FORECAST: { value: totalLiquidity + pendingIn - pendingOut, currency: 'EUR' }
            })

        } catch (error) {
            console.error('Error fetching dashboard data:', error)
        } finally {
            setLoading(false)
        }
    }

    if (authLoading) return <div className="p-8 text-center">{t.common.loading}</div>

    const formatCurrency = (val: number) => `€${val.toLocaleString(undefined, { minimumFractionDigits: 2 })}`
    const formatNumber = (val: number) => val.toLocaleString(undefined, { maximumFractionDigits: 1 })

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">{t.nav.dashboard}</h2>
                <div className="flex items-center space-x-2">
                    <Link href="/tools/import">
                        <Button variant="outline">
                            <FileText className="mr-2 h-4 w-4" />
                            {t.common.import}
                        </Button>
                    </Link>
                    <Link href="/treasury">
                        <Button>
                            <DollarSign className="mr-2 h-4 w-4" />
                            {t.dashboard.newMovement}
                        </Button>
                    </Link>
                </div>
            </div>

            <DashboardFilterBar
                companies={companies}
                selectedCompanyIds={selectedFilterCompanyIds}
                onSelectedCompaniesChange={setSelectedFilterCompanyIds}
                dateRange={dateRange}
                onDateRangeChange={setDateRange}
            />

            <div className="flex space-x-1 rounded-lg bg-muted p-1 w-fit">
                <button onClick={() => setCurrentView('GLOBAL')} className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${currentView === 'GLOBAL' ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:bg-background/50'}`}>{t.dashboard.globalPosition}</button>
                <button onClick={() => setCurrentView('OPERATIONAL')} className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${currentView === 'OPERATIONAL' ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:bg-background/50'}`}>{t.dashboard.operationalEfficiency || 'Operational Efficiency'}</button>
                <button onClick={() => setCurrentView('PREDICTIVE')} className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${currentView === 'PREDICTIVE' ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:bg-background/50'}`}>{t.dashboard.predictiveTreasury || 'Predictive Treasury'}</button>
            </div>

            {currentView === 'GLOBAL' && (
                <div className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">{t.dashboard.globalPosition}</CardTitle>
                                <DollarSign className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{kpis?.LIQUIDITY_REAL ? formatCurrency(kpis.LIQUIDITY_REAL.value) : formatCurrency(totalBalance)}</div>
                                <p className="text-xs text-muted-foreground">{t.dashboard.acrossAllAccounts}</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">{t.dashboard.netCashFlow30d}</CardTitle>
                                <Activity className="h-4 w-4 text-blue-500" />
                            </CardHeader>
                            <CardContent>
                                <div className={`text-2xl font-bold ${kpis?.NET_CASH_FLOW?.value >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                                    {kpis?.NET_CASH_FLOW ? (kpis.NET_CASH_FLOW.value >= 0 ? '+' : '') + formatCurrency(kpis.NET_CASH_FLOW.value) : '-'}
                                </div>
                                <p className="text-xs text-muted-foreground">{t.dashboard.operatingCashFlow}</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">{t.dashboard.creditUsage}</CardTitle>
                                <CreditCard className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{kpis?.CREDIT_LINE_USAGE ? `${formatNumber(kpis.CREDIT_LINE_USAGE.value)}%` : '0%'}</div>
                                <p className="text-xs text-muted-foreground">{t.dashboard.ofTotalLimits}</p>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                        <Card className="col-span-4">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <TrendingUp className="h-5 w-5" />
                                    {t.dashboard.cashFlowEvolution}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pl-2">
                                <div className="h-[300px] w-full">
                                    {evolutionData ? <Line data={evolutionData} options={{ responsive: true, maintainAspectRatio: false, scales: { y: { grid: { color: '#f3f4f6' } }, x: { grid: { display: false } } } }} /> : <div className="flex items-center justify-center h-full text-muted-foreground">{t.common.loading}</div>}
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="col-span-3">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <PieChart className="h-5 w-5" />
                                    {t.dashboard.cashByCompany}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="h-[300px] w-full flex items-center justify-center">
                                    {cashByCompanyData ? <Doughnut data={cashByCompanyData} options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }} /> : <div className="flex items-center justify-center h-full text-muted-foreground">{t.common.loading}</div>}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {financialProductDistData && (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                            <div className="col-span-2">
                                <FinancialProductDistributionChart data={financialProductDistData} title="Financial Product Distribution" />
                            </div>
                            <Card className="col-span-2">
                                <CardHeader>
                                    <CardTitle>{t.dashboard.recentMovements}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>{t.treasury.date}</TableHead>
                                                <TableHead>{t.treasury.descriptionLabel}</TableHead>
                                                <TableHead>{t.masters.company}</TableHead>
                                                <TableHead className="text-right">{t.treasury.amount}</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {recentMovements.length > 0 ? (
                                                recentMovements.map((m, i) => (
                                                    <TableRow key={i}>
                                                        <TableCell>{new Date(m.date_value).toLocaleDateString()}</TableCell>
                                                        <TableCell>{m.description}</TableCell>
                                                        <TableCell>{(m.company as any)?.name}</TableCell>
                                                        <TableCell className={`text-right font-medium ${m.type === 'INCOME' ? 'text-emerald-600' : 'text-red-600'}`}>
                                                            {m.type === 'INCOME' ? '+' : '-'}€{Number(m.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan={4} className="text-center text-muted-foreground">{t.dashboard.noRecentMovements}</TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        </div>
                    )}
                </div>
            )}

            {currentView === 'OPERATIONAL' && (
                <div className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Burn Rate</CardTitle>
                                <Flame className="h-4 w-4 text-orange-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{kpis?.BURN_RATE ? formatCurrency(kpis.BURN_RATE.value) : '-'}</div>
                                <p className="text-xs text-muted-foreground">{t.dashboard.monthlyAvg}</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Runway</CardTitle>
                                <Timer className="h-4 w-4 text-indigo-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{kpis?.RUNWAY ? (kpis.RUNWAY.value > 900 ? '∞' : formatNumber(kpis.RUNWAY.value)) : '-'}</div>
                                <p className="text-xs text-muted-foreground">{t.dashboard.monthsLeft}</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">DSO (Cobro)</CardTitle>
                                <Wallet className="h-4 w-4 text-emerald-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{kpis?.DSO ? formatNumber(kpis.DSO.value) : '-'}</div>
                                <p className="text-xs text-muted-foreground">{t.dashboard.dsoDesc}</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">DPO (Pago)</CardTitle>
                                <Wallet className="h-4 w-4 text-red-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{kpis?.DPO ? formatNumber(kpis.DPO.value) : '-'}</div>
                                <p className="text-xs text-muted-foreground">{t.dashboard.dpoDesc}</p>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <div className="col-span-1">
                            <ExpensesByCategoryChart data={expensesByCategoryData} title={t.dashboard.expensesByCategory || "Gastos por Categoría"} />
                        </div>
                        <div className="col-span-2">
                            <BurnRateEvolutionChart data={burnRateTrendData} title={t.dashboard.burnRateTrend || "Evolución Burn Rate"} />
                        </div>
                    </div>
                </div>
            )}

            {currentView === 'PREDICTIVE' && (
                <div className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">{t.dashboard.projectedBalance}</CardTitle>
                                <TrendingUp className="h-4 w-4 text-purple-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{kpis?.LIQUIDITY_FORECAST ? formatCurrency(kpis.LIQUIDITY_FORECAST.value) : '-'}</div>
                                <p className="text-xs text-muted-foreground">{t.dashboard.realPlusPending}</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Previsión Entradas</CardTitle>
                                <ArrowUpRight className="h-4 w-4 text-emerald-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{kpis?.CASH_IN_PENDING ? formatCurrency(kpis.CASH_IN_PENDING.value) : '-'}</div>
                                <p className="text-xs text-muted-foreground">Pending Invoices</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Previsión Salidas</CardTitle>
                                <ArrowDownRight className="h-4 w-4 text-red-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{kpis?.CASH_OUT_PENDING ? formatCurrency(kpis.CASH_OUT_PENDING.value) : '-'}</div>
                                <p className="text-xs text-muted-foreground">Pending Bills</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Impuestos Pendientes</CardTitle>
                                <FileText className="h-4 w-4 text-orange-500" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{kpis?.TAX_OBLIGATIONS ? formatCurrency(kpis.TAX_OBLIGATIONS.value) : '-'}</div>
                                <p className="text-xs text-muted-foreground">Estimated Tax</p>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="w-full">
                        <LiquidityForecastChart data={liquidityForecastData} title={t.dashboard.liquidityForecast || "Previsión de Liquidez (30 Días)"} />
                    </div>
                </div>
            )}
        </div >
    )
}
