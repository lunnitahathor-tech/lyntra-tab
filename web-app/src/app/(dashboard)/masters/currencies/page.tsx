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
import { Plus, Pencil, Trash2, Search } from "lucide-react"
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"

type Currency = {
    id: string
    code: string
    name: string
    symbol: string
    is_active: boolean
    created_at: string
}

export default function CurrenciesPage() {
    const [currencies, setCurrencies] = useState<Currency[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [currentCurrency, setCurrentCurrency] = useState<Partial<Currency>>({})
    const [isEditing, setIsEditing] = useState(false)

    const { t } = useLanguage()
    const { toast } = useToast()

    function getAuthHeader(): Record<string, string> {
        const cookieToken = document.cookie
            .split('; ')
            .find(row => row.startsWith('eth_auth_token='))
            ?.split('=')[1]

        if (cookieToken) return { 'Authorization': `Bearer ${cookieToken}` }

        const localToken = localStorage.getItem('eth_auth_token')
        if (localToken) return { 'Authorization': `Bearer ${localToken}` }

        return {}
    }

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        try {
            setLoading(true)
            const authHeader = getAuthHeader()
            const res = await fetch('/api/masters/currencies', { headers: authHeader })

            if (!res.ok) throw new Error('Failed to fetch currencies')

            const data = await res.json()
            setCurrencies(data || [])
        } catch (error: any) {
            console.error('Error fetching currencies:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function handleSave() {
        try {
            if (!currentCurrency.code || !currentCurrency.name) {
                toast('Code and Name are required', 'error')
                return
            }

            const currencyData = {
                code: currentCurrency.code.toUpperCase(),
                name: currentCurrency.name,
                symbol: currentCurrency.symbol || '',
                is_active: currentCurrency.is_active !== false
            }

            const authHeader = getAuthHeader()
            const method = isEditing && currentCurrency.id ? 'PUT' : 'POST'
            const body = isEditing && currentCurrency.id ? { id: currentCurrency.id, ...currencyData } : currencyData

            const res = await fetch('/api/masters/currencies', {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    ...authHeader
                },
                body: JSON.stringify(body)
            })

            if (!res.ok) {
                const err = await res.json()
                throw new Error(err.error || 'Failed to save')
            }

            toast(isEditing ? t.common.updated : t.common.saved, 'success')
            setIsDialogOpen(false)
            fetchData()
        } catch (error: any) {
            console.error('Error saving currency:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    async function handleDelete(id: string) {
        if (!confirm(t.common.confirmDelete)) return

        try {
            const authHeader = getAuthHeader()
            const res = await fetch(`/api/masters/currencies?id=${id}`, {
                method: 'DELETE',
                headers: authHeader
            })

            if (!res.ok) throw new Error('Failed to delete')

            toast(t.common.deleted, 'success')
            fetchData()
        } catch (error: any) {
            console.error('Error deleting currency:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    function openNewDialog() {
        setCurrentCurrency({ is_active: true })
        setIsEditing(false)
        setIsDialogOpen(true)
    }

    function openEditDialog(currency: Currency) {
        setCurrentCurrency(currency)
        setIsEditing(true)
        setIsDialogOpen(true)
    }

    const filteredCurrencies = currencies.filter(c =>
        c.code.toLowerCase().includes(filter.toLowerCase()) ||
        c.name.toLowerCase().includes(filter.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Currencies</h1>
                    <p className="text-muted-foreground">
                        Manage currency codes for multi-currency transactions
                    </p>
                </div>
                <Button onClick={openNewDialog}>
                    <Plus className="mr-2 h-4 w-4" />
                    New Currency
                </Button>
            </div>

            <div className="flex items-center gap-2">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder={t.common.search}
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
                            <TableHead>Code</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Symbol</TableHead>
                            <TableHead>{t.common.status}</TableHead>
                            <TableHead className="text-right">{t.common.actions}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8">
                                    {t.common.loading}
                                </TableCell>
                            </TableRow>
                        ) : filteredCurrencies.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                    No currencies found
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredCurrencies.map((currency) => (
                                <TableRow key={currency.id}>
                                    <TableCell className="font-bold font-mono">{currency.code}</TableCell>
                                    <TableCell>{currency.name}</TableCell>
                                    <TableCell className="text-2xl">{currency.symbol || '-'}</TableCell>
                                    <TableCell>
                                        <Badge variant={currency.is_active ? 'default' : 'secondary'}>
                                            {currency.is_active ? t.common.active : t.common.inactive}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(currency)}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(currency.id)} className="text-red-500 hover:text-red-600">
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
                        <DialogTitle>{isEditing ? 'Edit Currency' : 'New Currency'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Code (ISO) *</Label>
                            <Input
                                value={currentCurrency.code || ''}
                                onChange={(e) => setCurrentCurrency({ ...currentCurrency, code: e.target.value.toUpperCase() })}
                                placeholder="USD"
                                maxLength={3}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Name *</Label>
                            <Input
                                value={currentCurrency.name || ''}
                                onChange={(e) => setCurrentCurrency({ ...currentCurrency, name: e.target.value })}
                                placeholder="US Dollar"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Symbol</Label>
                            <Input
                                value={currentCurrency.symbol || ''}
                                onChange={(e) => setCurrentCurrency({ ...currentCurrency, symbol: e.target.value })}
                                placeholder="$"
                            />
                        </div>
                        <div className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                id="isActive"
                                className="h-4 w-4 rounded border-input"
                                checked={currentCurrency.is_active !== false}
                                onChange={(e) => setCurrentCurrency({ ...currentCurrency, is_active: e.target.checked })}
                            />
                            <Label htmlFor="isActive">{t.common.active}</Label>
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
