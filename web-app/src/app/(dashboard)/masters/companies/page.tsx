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
    DialogDescription,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Pencil, Trash2, Search } from "lucide-react"
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { Company, BusinessGroup } from '@/types'
import { Label } from '@/components/ui/label'

export default function CompaniesPage() {
    const [companies, setCompanies] = useState<Company[]>([])
    const [groups, setGroups] = useState<BusinessGroup[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [currentCompany, setCurrentCompany] = useState<Partial<Company>>({})
    const [isEditing, setIsEditing] = useState(false)
    const [deleteId, setDeleteId] = useState<string | null>(null)

    const { t } = useLanguage()
    const { toast, warning: showWarning } = useToast()

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        try {
            setLoading(true)
            const { data: companiesData, error: companiesError } = await lyntraSupabase
                .from('eth_companies')
                .select('*, group:eth_business_groups(name)')
                .order('name')

            const { data: groupsData } = await lyntraSupabase
                .from('eth_business_groups')
                .select('*')
                .order('name')

            if (companiesError) throw companiesError
            setCompanies(companiesData || [])
            setGroups(groupsData || [])
        } catch (error: any) {
            console.error('Error fetching data:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function handleSave() {
        try {
            if (!currentCompany.name) {
                toast(t.common.error + ': ' + t.validation.nameRequired, 'error')
                return
            }
            if (!currentCompany.tax_id) {
                toast(t.common.error + ': ' + t.validation.taxIdRequired, 'error')
                return
            }
            if (!currentCompany.group_id) {
                toast(t.common.error + ': ' + t.validation.groupRequired, 'error')
                return
            }

            const companyData = {
                name: currentCompany.name,
                code: currentCompany.code,
                tax_id: currentCompany.tax_id,
                group_id: currentCompany.group_id,
                status: currentCompany.status || 'ACTIVE'
            }

            let error
            if (isEditing && currentCompany.id) {
                const { error: updateError } = await lyntraSupabase
                    .from('eth_companies')
                    .update(companyData)
                    .eq('id', currentCompany.id)
                error = updateError
            } else {
                const { error: insertError } = await lyntraSupabase
                    .from('eth_companies')
                    .insert([companyData])
                error = insertError
            }

            if (error) throw error

            toast(isEditing ? t.common.updated : t.common.saved, 'success')
            setIsDialogOpen(false)
            fetchData()
        } catch (error: any) {
            console.error('Error saving company:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    async function handleDelete(id: string) {
        // Confirmation is handled by the UI Dialog now
        try {
            console.log('Attempting to delete company:', id);

            // Check for linked treasury movements before deleting (Client-side pre-check)
            // Even if this fails (e.g. RLS), the backend will catch it.
            const { count, error: countError } = await lyntraSupabase
                .from('eth_treasury_movements')
                .select('*', { count: 'exact', head: true })
                .eq('company_id', id)

            if (countError) {
                console.error('Error checking treasury movements:', countError);
            } else if (count !== null && count > 0) {
                console.warn('Deletion blocked: Company has linked movements.');
                const msg = t.common.deleteCompanyWithMovements || 'The company cannot be deleted because it is linked to treasury movements.'
                showWarning(msg, 5000)
                setDeleteId(null)
                return;
            }

            // Perform delete via API
            // Use custom auth token from localStorage (matching AuthContext logic)
            const token = typeof window !== 'undefined' ? localStorage.getItem('eth_auth_token') : null
            if (!token) throw new Error('No authenticated session')

            const response = await fetch(`/api/masters/companies/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (!response.ok) {
                let errorData;
                try {
                    errorData = await response.json();
                } catch (e) {
                    console.warn('Response was not JSON', e);
                    errorData = { error: 'UNKNOWN', message: 'An error occurred' };
                }

                // Prioritize 'message' for display, but fallback to 'error' if message is missing
                const displayMessage = errorData.message || errorData.error || 'Failed to delete';

                const err: any = new Error(displayMessage)
                err.serverCode = errorData.error
                err.status = response.status
                throw err
            }

            toast(t.common.deleted, 'success')
            fetchData()
            setDeleteId(null)
        } catch (error: any) {
            console.error('Error in handleDelete:', error)
            setDeleteId(null) // Close dialog immediately

            // Check for Backend specific errors
            if (error?.serverCode === 'COMPANY_HAS_TREASURY_MOVEMENTS') {
                console.log('Detected linked treasury movements error. Showing warning.');
                const msg = t.common.deleteCompanyWithMovements || 'The company cannot be deleted because it is linked to treasury movements.'
                showWarning(msg, 5000)
            } else if (error?.serverCode === 'COMPANY_HAS_DEPENDENCIES' || error?.code === '23503') {
                console.log('Detected generic dependency error. Showing warning.');
                const msg = t.common.deleteConstraint || 'Cannot delete: The item is in use.'
                showWarning(msg + ' (' + error.message + ')', 5000)
            } else {
                const errMsg = error?.message || 'Unknown error occurred'
                toast(t.common.error + ': ' + errMsg, 'error')
            }
        }
    }

    function openNewDialog() {
        setCurrentCompany({ status: 'ACTIVE' })
        setIsEditing(false)
        setIsDialogOpen(true)
    }

    function openEditDialog(company: Company) {
        setCurrentCompany(company)
        setIsEditing(true)
        setIsDialogOpen(true)
    }

    const filteredCompanies = companies.filter(c =>
        c.name.toLowerCase().includes(filter.toLowerCase()) ||
        (c.tax_id && c.tax_id.toLowerCase().includes(filter.toLowerCase()))
    )

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{t.masters.companiesTitle}</h1>
                    <p className="text-muted-foreground">
                        {t.masters.companiesDesc}
                    </p>
                </div>
                <Button onClick={openNewDialog}>
                    <Plus className="mr-2 h-4 w-4" />
                    {t.masters.newCompany}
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
                            <TableHead>{t.masters.code}</TableHead>
                            <TableHead>{t.masters.taxId}</TableHead>
                            <TableHead>{t.masters.group}</TableHead>
                            <TableHead>{t.masters.status}</TableHead>
                            <TableHead className="text-right">{t.common.actions}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8">
                                    {t.common.loading}
                                </TableCell>
                            </TableRow>
                        ) : filteredCompanies.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                    No companies found
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredCompanies.map((company: any) => (
                                <TableRow key={company.id}>
                                    <TableCell className="font-medium">{company.name}</TableCell>
                                    <TableCell>{company.code || '-'}</TableCell>
                                    <TableCell>{company.tax_id || '-'}</TableCell>
                                    <TableCell>{company.group?.name || '-'}</TableCell>
                                    <TableCell>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                            ${company.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400'}`}>
                                            {company.status}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(company)}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => setDeleteId(company.id)} className="text-red-500 hover:text-red-600">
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
                        <DialogTitle>{isEditing ? t.masters.editCompany : t.masters.newCompany}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label required>{t.masters.name}</Label>
                            <Input
                                value={currentCompany.name || ''}
                                onChange={(e) => setCurrentCompany({ ...currentCompany, name: e.target.value })}
                                placeholder={t.placeholders.companyName}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>{t.masters.code || 'Code'}</Label>
                            <Input
                                value={currentCompany.code || ''}
                                onChange={(e) => setCurrentCompany({ ...currentCompany, code: e.target.value })}
                                placeholder="Code (optional)"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label required>{t.masters.taxId}</Label>
                            <Input
                                value={currentCompany.tax_id || ''}
                                onChange={(e) => setCurrentCompany({ ...currentCompany, tax_id: e.target.value })}
                                placeholder={t.placeholders.taxId}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label required>{t.masters.group}</Label>
                            <Select
                                value={currentCompany.group_id || undefined}
                                onValueChange={(val) => setCurrentCompany({ ...currentCompany, group_id: val })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Group">
                                        {groups.find(g => g.id === currentCompany.group_id)?.name ||
                                            (currentCompany as any).group?.name ||
                                            'Select Group'}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    {groups.map(g => (
                                        <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>{t.masters.status}</Label>
                            <Select
                                value={currentCompany.status || 'ACTIVE'}
                                onValueChange={(val) => setCurrentCompany({ ...currentCompany, status: val as 'ACTIVE' | 'INACTIVE' })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ACTIVE">{t.common.active}</SelectItem>
                                    <SelectItem value="INACTIVE">{t.common.inactive}</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)}>{t.common.cancel}</Button>
                        <Button onClick={handleSave}>{t.common.save}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t.common.delete}</DialogTitle>
                        <DialogDescription>
                            {t.common.confirmDelete}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteId(null)}>{t.common.cancel}</Button>
                        <Button onClick={() => deleteId && handleDelete(deleteId)} variant="destructive">
                            {t.common.delete}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div >
    )
}
