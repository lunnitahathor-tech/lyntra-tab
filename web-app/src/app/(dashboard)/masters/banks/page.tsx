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
import { Plus, Pencil, Trash2, Search, Users, ExternalLink } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { Bank, Country } from '@/types'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { Textarea } from "@/components/ui/textarea"

export default function BanksPage() {
    const [banks, setBanks] = useState<Bank[]>([])
    const [countries, setCountries] = useState<Country[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [currentBank, setCurrentBank] = useState<Partial<Bank>>({})
    const [isEditing, setIsEditing] = useState(false)

    const { t } = useLanguage()
    const { toast } = useToast()

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        try {
            setLoading(true)
            const { data: { session } } = await lyntraSupabase.auth.getSession()

            // Fetch Banks
            const banksRes = await fetch('/api/masters/banks', {
                headers: { Authorization: `Bearer ${session?.access_token}` }
            })
            const data = await banksRes.json()
            if (!banksRes.ok) throw new Error(data.error || 'Failed to fetch banks')

            // Fetch Countries
            const countriesRes = await fetch('/api/masters/countries', {
                headers: { Authorization: `Bearer ${session?.access_token}` }
            })
            const countriesData = await countriesRes.json()

            // if (error) throw error // No longer needed as we check res.ok
            setBanks(data || [])
            setCountries(countriesData || [])
        } catch (error: any) {
            console.error('Error fetching banks:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function handleSave() {
        try {
            if (!currentBank.name) {
                toast(t.validation.nameRequired, 'error')
                return
            }

            const bankData = {
                name: currentBank.name,
                country: currentBank.country,
                swift_bic: currentBank.swift_bic,
                address: currentBank.address,
                notes: currentBank.notes
            }

            const { data: { session } } = await lyntraSupabase.auth.getSession()
            const headers = {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session?.access_token}`
            }

            let res
            if (isEditing && currentBank.id) {
                res = await fetch('/api/masters/banks', {
                    method: 'PUT',
                    headers,
                    body: JSON.stringify({ id: currentBank.id, ...bankData })
                })
            } else {
                res = await fetch('/api/masters/banks', {
                    method: 'POST',
                    headers,
                    body: JSON.stringify(bankData)
                })
            }

            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Failed to save bank')

            toast(isEditing ? t.common.updated : t.common.saved, 'success')
            setIsDialogOpen(false)
            fetchData()
        } catch (error: any) {
            console.error('Error saving bank:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    async function handleDelete(id: string) {
        if (!confirm(t.common.confirmDelete)) return

        try {
            const { data: { session } } = await lyntraSupabase.auth.getSession()
            const res = await fetch(`/api/masters/banks?id=${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${session?.access_token}` }
            })
            const data = await res.json()

            if (!res.ok) throw new Error(data.error || 'Failed to delete bank')
            toast(t.common.deleted, 'success')
            fetchData()
        } catch (error: any) {
            console.error('Error deleting bank:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    function openNewDialog() {
        setCurrentBank({})
        setIsEditing(false)
        setIsDialogOpen(true)
    }

    function openEditDialog(bank: Bank) {
        setCurrentBank(bank)
        setIsEditing(true)
        setIsDialogOpen(true)
    }

    const filteredBanks = banks.filter(b =>
        b.name.toLowerCase().includes(filter.toLowerCase()) ||
        b.swift_bic?.toLowerCase().includes(filter.toLowerCase()) ||
        b.country?.toLowerCase().includes(filter.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{t.masters.banksTitle}</h1>
                    <p className="text-muted-foreground">
                        {t.masters.banksDesc}
                    </p>
                </div>
                <Button onClick={openNewDialog}>
                    <Plus className="mr-2 h-4 w-4" />
                    {t.masters.newBank || 'New Bank'}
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
                            <TableHead>{t.masters.name}</TableHead>
                            <TableHead>Country</TableHead>
                            <TableHead>SWIFT/BIC</TableHead>
                            <TableHead className="text-right">{t.common.actions}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center py-8">
                                    {t.common.loading}
                                </TableCell>
                            </TableRow>
                        ) : filteredBanks.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                                    No banks found
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredBanks.map((bank) => (
                                <TableRow key={bank.id}>
                                    <TableCell className="font-medium">
                                        <div className="flex flex-col">
                                            <span>{bank.name}</span>
                                            {bank.notes && <span className="text-xs text-muted-foreground truncate max-w-[200px]">{bank.notes}</span>}
                                        </div>
                                    </TableCell>
                                    <TableCell>{bank.country || '-'}</TableCell>
                                    <TableCell>{bank.swift_bic || '-'}</TableCell>
                                    <TableCell className="text-right">
                                        <Link href={`/masters/banks/${bank.id}`}>
                                            <Button variant="ghost" size="sm" className="mr-2">
                                                <Users className="h-4 w-4 mr-2" />
                                                {t.masters.viewContacts}
                                            </Button>
                                        </Link>
                                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(bank)}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(bank.id)} className="text-red-500 hover:text-red-600">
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
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>{isEditing ? t.masters.editBank : t.masters.newBank}</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>{t.masters.name} *</Label>
                                <Input
                                    value={currentBank.name || ''}
                                    onChange={(e) => setCurrentBank({ ...currentBank, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Country</Label>
                                <Select
                                    value={currentBank.country || undefined}
                                    onValueChange={(val) => setCurrentBank({ ...currentBank, country: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Country" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {countries.map(c => (
                                            <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>SWIFT/BIC</Label>
                            <Input
                                value={currentBank.swift_bic || ''}
                                onChange={(e) => setCurrentBank({ ...currentBank, swift_bic: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Address</Label>
                            <Input
                                value={currentBank.address || ''}
                                onChange={(e) => setCurrentBank({ ...currentBank, address: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Notes</Label>
                            <Textarea
                                value={currentBank.notes || ''}
                                onChange={(e) => setCurrentBank({ ...currentBank, notes: e.target.value })}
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
