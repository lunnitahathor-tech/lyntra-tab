'use client'

import { useEffect, useState } from 'react'
import { lyntraSupabase } from '@/lib/supabase'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { CheckCircle2, Circle, Filter, RefreshCw, ArrowLeft } from "lucide-react"
import Link from 'next/link'
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { BankAccount } from '@/types'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function ReconciliationPage() {
    const { t } = useLanguage()
    const { toast } = useToast()
    const [loading, setLoading] = useState(false)
    const [movements, setMovements] = useState<any[]>([])
    const [accounts, setAccounts] = useState<BankAccount[]>([])

    // Filters
    const [selectedAccount, setSelectedAccount] = useState<string>('')
    const [dateRange, setDateRange] = useState({
        start: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0], // Start of current month
        end: new Date().toISOString().split('T')[0]
    })

    useEffect(() => {
        fetchAccounts()
    }, [])

    useEffect(() => {
        if (selectedAccount) {
            fetchMovements()
        }
    }, [selectedAccount, dateRange])

    async function fetchAccounts() {
        const { data } = await lyntraSupabase.from('eth_bank_accounts').select('*')
        if (data) {
            setAccounts(data as any)
            if (data.length > 0) setSelectedAccount(data[0].id)
        }
    }

    async function fetchMovements() {
        try {
            setLoading(true)
            const { data, error } = await lyntraSupabase
                .from('eth_treasury_movements')
                .select('*')
                .eq('account_id', selectedAccount)
                .gte('date_value', dateRange.start)
                .lte('date_value', dateRange.end)
                .order('date_value', { ascending: false })

            if (error) throw error
            setMovements(data || [])
        } catch (error: any) {
            console.error('Error fetching movements:', error)
            toast(t.common.error, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function toggleReconciliation(movement: any) {
        const newStatus = movement.reconciliation_status === 'RECONCILED' ? 'PENDING' : 'RECONCILED'
        const newDate = newStatus === 'RECONCILED' ? new Date().toISOString().split('T')[0] : null

        try {
            const { error } = await lyntraSupabase
                .from('eth_treasury_movements')
                .update({
                    reconciliation_status: newStatus,
                    reconciliation_date: newDate
                })
                .eq('id', movement.id)

            if (error) throw error

            // Optimistic update
            setMovements(prev => prev.map(m =>
                m.id === movement.id
                    ? { ...m, reconciliation_status: newStatus, reconciliation_date: newDate }
                    : m
            ))

        } catch (error: any) {
            console.error('Error updating reconciliation:', error)
            toast(t.common.error, 'error')
        }
    }

    // Calculations
    const totalIncome = movements.filter(m => m.type === 'INCOME').reduce((acc, m) => acc + Number(m.amount), 0)
    const totalExpense = movements.filter(m => m.type === 'EXPENSE').reduce((acc, m) => acc + Number(m.amount), 0)

    const reconciledIncome = movements
        .filter(m => m.type === 'INCOME' && m.reconciliation_status === 'RECONCILED')
        .reduce((acc, m) => acc + Number(m.amount), 0)

    const reconciledExpense = movements
        .filter(m => m.type === 'EXPENSE' && m.reconciliation_status === 'RECONCILED')
        .reduce((acc, m) => acc + Number(m.amount), 0)

    const pendingCount = movements.filter(m => m.reconciliation_status !== 'RECONCILED').length

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/treasury">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">{t.treasury.reconciliation.title}</h1>
                    <p className="text-muted-foreground">
                        Reconcile your bank movements against your statements.
                    </p>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-4">
                <Card className="col-span-4 md:col-span-1">
                    <CardHeader>
                        <CardTitle className="text-sm font-medium">Filters</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">{t.treasury.bankAccount}</label>
                            <Select value={selectedAccount} onValueChange={setSelectedAccount}>
                                <SelectTrigger>
                                    <SelectValue placeholder={t.treasury.allAccounts} />
                                </SelectTrigger>
                                <SelectContent>
                                    {accounts.map(a => (
                                        <SelectItem key={a.id} value={a.id}>{a.bank_name} - {a.currency}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">{t.treasury.startDate}</label>
                            <Input
                                type="date"
                                value={dateRange.start}
                                onChange={e => setDateRange({ ...dateRange, start: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">{t.treasury.endDate}</label>
                            <Input
                                type="date"
                                value={dateRange.end}
                                onChange={e => setDateRange({ ...dateRange, end: e.target.value })}
                            />
                        </div>
                        <Button className="w-full" onClick={fetchMovements} disabled={loading}>
                            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                            Refresh
                        </Button>
                    </CardContent>
                </Card>

                <div className="col-span-4 md:col-span-3 space-y-4">
                    <div className="grid gap-4 md:grid-cols-3">
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium">Total Period</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">
                                    {(totalIncome - totalExpense).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    +{totalIncome.toLocaleString()} / -{totalExpense.toLocaleString()}
                                </p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium">Reconciled</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-emerald-600">
                                    {(reconciledIncome - reconciledExpense).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    {((movements.length - pendingCount) / (movements.length || 1) * 100).toFixed(0)}% completed
                                </p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-sm font-medium">Pending</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold text-amber-600">
                                    {pendingCount}
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Movements to reconcile
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="rounded-md border bg-card">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[50px]"></TableHead>
                                    <TableHead>{t.treasury.date}</TableHead>
                                    <TableHead>{t.treasury.descriptionLabel}</TableHead>
                                    <TableHead className="text-right">{t.treasury.amount}</TableHead>
                                    <TableHead>{t.treasury.reconciliation.status}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {movements.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                            No movements found for this period
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    movements.map((movement) => (
                                        <TableRow key={movement.id} className={movement.reconciliation_status === 'RECONCILED' ? 'bg-muted/50' : ''}>
                                            <TableCell>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className={`h-8 w-8 ${movement.reconciliation_status === 'RECONCILED' ? 'text-emerald-500' : 'text-slate-300 hover:text-slate-500'}`}
                                                    onClick={() => toggleReconciliation(movement)}
                                                >
                                                    {movement.reconciliation_status === 'RECONCILED' ? (
                                                        <CheckCircle2 className="h-5 w-5" />
                                                    ) : (
                                                        <Circle className="h-5 w-5" />
                                                    )}
                                                </Button>
                                            </TableCell>
                                            <TableCell>{new Date(movement.date_value).toLocaleDateString()}</TableCell>
                                            <TableCell>
                                                <div className="font-medium">{movement.description}</div>
                                                <div className="text-xs text-slate-500">{movement.counterparty}</div>
                                            </TableCell>
                                            <TableCell className={`text-right font-medium ${movement.type === 'INCOME' ? 'text-emerald-600' : 'text-red-600'}`}>
                                                {movement.type === 'EXPENSE' ? '-' : '+'}
                                                {Number(movement.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </TableCell>
                                            <TableCell>
                                                {movement.reconciliation_status === 'RECONCILED' ? (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
                                                        {t.treasury.reconciliation.reconciled}
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                                                        {t.treasury.reconciliation.pending}
                                                    </span>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </div>
        </div>
    )
}
