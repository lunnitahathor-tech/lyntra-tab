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
import { Plus, Pencil, Trash2, Search } from "lucide-react"
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { Country } from '@/types'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'

export default function CountriesPage() {
    const [countries, setCountries] = useState<Country[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [currentCountry, setCurrentCountry] = useState<Partial<Country>>({})
    const [isEditing, setIsEditing] = useState(false)

    const { t } = useLanguage()
    const { toast } = useToast()

    useEffect(() => {
        fetchCountries()
    }, [])

    async function fetchCountries() {
        try {
            setLoading(true)
            const { data: { session } } = await lyntraSupabase.auth.getSession()
            const res = await fetch('/api/masters/countries', {
                headers: { Authorization: `Bearer ${session?.access_token}` }
            })
            const data = await res.json()

            if (!res.ok) throw new Error(data.error || 'Failed to fetch countries')
            setCountries(data || [])
        } catch (error: any) {
            console.error('Error fetching countries:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function handleSave() {
        try {
            if (!currentCountry.name || !currentCountry.iso_code) {
                toast('Name and ISO Code are required', 'error')
                return
            }

            const countryData = {
                name: currentCountry.name,
                iso_code: currentCountry.iso_code.toUpperCase(),
                is_active: currentCountry.is_active !== undefined ? currentCountry.is_active : true
            }

            const { data: { session } } = await lyntraSupabase.auth.getSession()
            const headers = {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session?.access_token}`
            }

            let res
            if (isEditing && currentCountry.id) {
                res = await fetch('/api/masters/countries', {
                    method: 'PUT',
                    headers,
                    body: JSON.stringify({ id: currentCountry.id, ...countryData })
                })
            } else {
                res = await fetch('/api/masters/countries', {
                    method: 'POST',
                    headers,
                    body: JSON.stringify(countryData)
                })
            }

            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Failed to save country')

            toast(isEditing ? t.common.updated : t.common.saved, 'success')
            setIsDialogOpen(false)
            fetchCountries()
        } catch (error: any) {
            console.error('Error saving country:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    async function handleDelete(id: string) {
        if (!confirm(t.common.confirmDelete)) return

        try {
            const { data: { session } } = await lyntraSupabase.auth.getSession()
            const res = await fetch(`/api/masters/countries?id=${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${session?.access_token}` }
            })
            const data = await res.json()

            if (!res.ok) throw new Error(data.error || 'Failed to delete country')

            toast(t.common.deleted, 'success')
            fetchCountries()
        } catch (error: any) {
            console.error('Error deleting country:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    function openNewDialog() {
        setCurrentCountry({ is_active: true })
        setIsEditing(false)
        setIsDialogOpen(true)
    }

    function openEditDialog(country: Country) {
        setCurrentCountry(country)
        setIsEditing(true)
        setIsDialogOpen(true)
    }

    const filteredCountries = countries.filter(c =>
        c.name.toLowerCase().includes(filter.toLowerCase()) ||
        c.iso_code.toLowerCase().includes(filter.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{t.masters.countriesTitle}</h1>
                    <p className="text-muted-foreground">
                        {t.masters.countriesDesc}
                    </p>
                </div>
                <Button onClick={openNewDialog}>
                    <Plus className="mr-2 h-4 w-4" />
                    {t.masters.newCountry}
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
                            <TableHead>{t.masters.isoCode}</TableHead>
                            <TableHead>{t.masters.status}</TableHead>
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
                        ) : filteredCountries.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                                    No countries found
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredCountries.map((country) => (
                                <TableRow key={country.id}>
                                    <TableCell className="font-medium">{country.name}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{country.iso_code}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                             ${country.is_active ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400'}`}>
                                            {country.is_active ? t.common.active : t.common.inactive}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(country)}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(country.id)} className="text-red-500 hover:text-red-600">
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
                        <DialogTitle>{isEditing ? t.masters.editCountry : t.masters.newCountry}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label required>{t.masters.name}</Label>
                            <Input
                                value={currentCountry.name || ''}
                                onChange={(e) => setCurrentCountry({ ...currentCountry, name: e.target.value })}
                                placeholder="e.g. Spain"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label required>{t.masters.isoCode}</Label>
                            <Input
                                value={currentCountry.iso_code || ''}
                                onChange={(e) => setCurrentCountry({ ...currentCountry, iso_code: e.target.value })}
                                placeholder="e.g. ES"
                                maxLength={2}
                            />
                        </div>
                        <div className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                id="isActive"
                                className="h-4 w-4 rounded border-input"
                                checked={currentCountry.is_active !== false}
                                onChange={(e) => setCurrentCountry({ ...currentCountry, is_active: e.target.checked })}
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
