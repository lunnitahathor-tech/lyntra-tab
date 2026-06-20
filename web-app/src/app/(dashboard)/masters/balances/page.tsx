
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
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { Plus, Trash2, Search, Calendar as CalendarIcon } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { Label } from '@/components/ui/label'


interface Balance {
    id: string
    account_id: string
    balance_date: string
    ledger_balance: number
    currency: string
    account?: {
        account_number: string
        bank?: {
            name: string
        }
    }
}

interface Account {
    id: string
    account_number: string
    bank?: {
        name: string
    }
    company?: {
        name: string
        code?: string
    }
    currency: string
}

export default function BalancesPage() {
    const [balances, setBalances] = useState<Balance[]>([])
    const [accounts, setAccounts] = useState<Account[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [newBalance, setNewBalance] = useState<Partial<Balance>>({
        currency: 'EUR',
        balance_date: new Date().toISOString().split('T')[0]
    })

    const { t } = useLanguage()
    const { toast } = useToast()

    useEffect(() => {
        fetchData()
        fetchAccounts()
    }, [])

    async function fetchData() {
        try {
            setLoading(true)
            const { data: { session } } = await lyntraSupabase.auth.getSession()
            const res = await fetch('/api/masters/balances', {
                headers: { Authorization: `Bearer ${session?.access_token}` }
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Failed to fetch balances')
            setBalances(data || [])
        } catch (error: any) {
            console.error('Error fetching balances:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function fetchAccounts() {
        try {
            const { data: { session } } = await lyntraSupabase.auth.getSession()
            const res = await fetch('/api/masters/bank-accounts', {
                headers: { Authorization: `Bearer ${session?.access_token}` }
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Failed to fetch accounts')
            setAccounts(data || [])
        } catch (error: any) { console.error(error) }
    }

    async function handleSave() {
        try {
            if (!newBalance.account_id || !newBalance.ledger_balance) {
                toast('Please fill in Account and Amount', 'error') // Use simpler string if translation missing
                return
            }

            const { data: { session } } = await lyntraSupabase.auth.getSession()
            const res = await fetch('/api/masters/balances', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${session?.access_token}`
                },
                body: JSON.stringify(newBalance)
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Failed to save balance')

            toast(t.common.saved, 'success')
            setIsDialogOpen(false)
            setNewBalance({ currency: 'EUR', balance_date: new Date().toISOString().split('T')[0] })
            fetchData()
        } catch (error: any) {
            toast(error.message, 'error')
        }
    }

    async function handleDelete(id: string) {
        if (!confirm(t.common.confirmDelete)) return
        try {
            const { data: { session } } = await lyntraSupabase.auth.getSession()
            const res = await fetch(`/api/masters/balances?id=${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${session?.access_token}` }
            })
            if (!res.ok) throw new Error('Failed to delete')
            toast(t.common.deleted, 'success')
            fetchData()
        } catch (error: any) {
            toast(error.message, 'error')
        }
    }

    const filteredBalances = balances.filter(b =>
        b.account?.bank?.name?.toLowerCase().includes(filter.toLowerCase()) ||
        b.account?.account_number.toLowerCase().includes(filter.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{t.masters.balancesTitle || 'Balances'}</h1>
                    <p className="text-muted-foreground">{t.masters.balancesDesc || 'Manage account balances'}</p>
                </div>
                <Button onClick={() => setIsDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    {t.masters.newBalance || 'New Balance'}
                </Button>
            </div>

            <div className="flex items-center gap-2">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder={t.common.search || 'Search...'}
                        className="pl-9"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    />
                </div>
            </div>

            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>{t.treasury.date || 'Date'}</TableHead>
                            <TableHead>{t.masters.bankName || 'Bank'}</TableHead>
                            <TableHead>{t.masters.bankAccount || 'Account'}</TableHead>
                            <TableHead className="text-right">{t.masters.ledgerBalance || 'Balance'}</TableHead>
                            <TableHead className="text-right">{t.common.actions}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={5} className="text-center py-8">{t.common.loading}</TableCell></TableRow>
                        ) : filteredBalances.length === 0 ? (
                            <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">{t.common.noResults}</TableCell></TableRow>
                        ) : (
                            filteredBalances.map((b) => (
                                <TableRow key={b.id}>
                                    <TableCell>
                                        {new Date(b.balance_date).toLocaleDateString('es-ES', {
                                            day: '2-digit',
                                            month: '2-digit',
                                            year: 'numeric'
                                        })}
                                    </TableCell>
                                    <TableCell>{b.account?.bank?.name || '-'}</TableCell>
                                    <TableCell>{b.account?.account_number}</TableCell>
                                    <TableCell className="text-right font-mono">
                                        {new Intl.NumberFormat('es-ES', { style: 'currency', currency: b.currency }).format(b.ledger_balance)}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(b.id)} className="text-red-500 hover:text-red-600">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t.masters.addBalance || 'Add Balance'}</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label>{t.masters.bankAccount || 'Account'}</Label>
                            <Select
                                onValueChange={(val) => {
                                    const acc = accounts.find(a => a.id === val)
                                    setNewBalance({ ...newBalance, account_id: val, currency: acc?.currency || 'EUR' })
                                }}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Account" />
                                </SelectTrigger>
                                <SelectContent>
                                    {accounts.map(a => (
                                        <SelectItem key={a.id} value={a.id}>
                                            {a.bank?.name} - {a.company?.code || a.company?.name} - ***{a.account_number.slice(-5)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>{t.treasury.date || 'Date'}</Label>
                            <Input
                                type="date"
                                value={newBalance.balance_date}
                                onChange={(e) => setNewBalance({ ...newBalance, balance_date: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>{t.masters.ledgerBalance || 'Amount'}</Label>
                            <Input
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                onChange={(e) => setNewBalance({ ...newBalance, ledger_balance: parseFloat(e.target.value) })}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)}>{t.common.cancel}</Button>
                        <Button onClick={handleSave}>{t.common.save}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
