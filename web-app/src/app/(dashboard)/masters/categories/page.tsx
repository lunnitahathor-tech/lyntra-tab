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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Pencil, Trash2, Search, Filter } from "lucide-react"
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { Category, Company } from '@/types'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/contexts/AuthContext'

export default function CategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([])
    const [companies, setCompanies] = useState<Company[]>([])
    const [loading, setLoading] = useState(true)
    const [textFilter, setTextFilter] = useState('')
    const [typeFilter, setTypeFilter] = useState<string>('ALL')
    const [statusFilter, setStatusFilter] = useState<string>('ALL')

    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [currentCategory, setCurrentCategory] = useState<Partial<Category>>({})
    const [isEditing, setIsEditing] = useState(false)

    const { t } = useLanguage()
    const { toast } = useToast()
    const { allowedCompanyIds, loading: authLoading } = useAuth()

    useEffect(() => {
        if (!authLoading) {
            fetchCategories()
        }
    }, [authLoading, allowedCompanyIds])

    async function fetchCategories() {
        try {
            setLoading(true)
            const token = localStorage.getItem('eth_auth_token')
            if (!token) return

            const headers = { 'Authorization': `Bearer ${token}` }

            // Fetch Categories via API
            const categoriesRes = await fetch('/api/masters/categories', { headers })
            if (categoriesRes.ok) {
                const data = await categoriesRes.json()
                setCategories(data)
            } else {
                console.error("Failed to fetch categories")
            }

            // Fetch Companies via API (for the dropdown and table display)
            const companiesRes = await fetch('/api/masters/companies', { headers })
            if (companiesRes.ok) {
                const data = await companiesRes.json()
                setCompanies(data)
            } else {
                console.error("Failed to fetch companies")
            }

        } catch (error: any) {
            console.error('Error fetching data:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function handleSave() {
        try {
            if (!currentCategory.name || !currentCategory.type || !currentCategory.company_id) {
                toast(t.validation.required + ': Name, Type, Company', 'error')
                return
            }

            const categoryData = {
                id: currentCategory.id,
                name: currentCategory.name,
                description: currentCategory.description,
                type: currentCategory.type,
                code: currentCategory.code,
                company_id: currentCategory.company_id,
                is_active: currentCategory.is_active !== undefined ? currentCategory.is_active : true
            }

            const token = localStorage.getItem('eth_auth_token')
            if (!token) return

            const response = await fetch('/api/masters/categories/save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(categoryData)
            })

            if (!response.ok) {
                const data = await response.json()
                throw new Error(data.error || 'Failed to save')
            }

            toast(isEditing ? t.common.updated : t.common.saved, 'success')
            setIsDialogOpen(false)
            fetchCategories()
        } catch (error: any) {
            console.error('Error saving category:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    async function handleDelete(id: string) {
        console.log("handleDelete initiated for:", id);

        const confirmMsg = t.common.confirmDelete || 'Are you sure?';
        if (!window.confirm(confirmMsg)) {
            console.log("Delete cancelled by user");
            return;
        }

        try {
            setLoading(true); // Show loading spinner on table if possible, or just lock UI
            const token = localStorage.getItem('eth_auth_token')
            console.log("Token present:", !!token);

            if (!token) {
                toast("No authentication token found", "error")
                return
            }

            const response = await fetch(`/api/masters/categories/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            console.log("Delete response status:", response.status);

            if (!response.ok) {
                const data = await response.json()
                const err = new Error(data.error || 'Failed to delete') as any
                if (data.code) err.code = data.code
                throw err
            }

            toast(t.common.deleted, 'success')
            await fetchCategories() // Reload data
        } catch (error: any) {
            console.error('Error deleting category:', error)

            // Check for the specific FK violation code or message
            if (error.code === 'FOREIGN_KEY_VIOLATION' || error.message?.includes('currently in use')) {
                const msg = t.common.deleteConstraint || "No se puede eliminar: El elemento está en uso.";
                // Use alert to ensure the user sees it immediately/modally
                window.alert(msg);
            } else {
                toast((t.common.error || 'Error') + ': ' + error.message, 'error')
            }
        } finally {
            setLoading(false)
        }
    }



    function openNewDialog() {
        setCurrentCategory({ is_active: true, type: 'EXPENSE' })
        setIsEditing(false)
        setIsDialogOpen(true)
    }

    function openEditDialog(category: Category) {
        setCurrentCategory(category)
        setIsEditing(true)
        setIsDialogOpen(true)
    }

    const filteredCategories = categories.filter(c => {
        const matchesText = c.name.toLowerCase().includes(textFilter.toLowerCase()) ||
            c.code?.toLowerCase().includes(textFilter.toLowerCase()) ||
            c.description?.toLowerCase().includes(textFilter.toLowerCase())

        const matchesType = typeFilter === 'ALL' || c.type === typeFilter
        const matchesStatus = statusFilter === 'ALL' ||
            (statusFilter === 'ACTIVE' && c.is_active) ||
            (statusFilter === 'INACTIVE' && !c.is_active)

        return matchesText && matchesType && matchesStatus
    })

    if (authLoading) return <div className="p-8 text-center">Loading auth...</div>

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{t.masters.categoriesTitle}</h1>
                    <p className="text-muted-foreground">
                        {t.masters.categoriesDesc}
                    </p>
                </div>
                <Button onClick={openNewDialog}>
                    <Plus className="mr-2 h-4 w-4" />
                    {t.masters.newCategory}
                </Button>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder={t.common.search}
                        className="pl-9"
                        value={textFilter}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTextFilter(e.target.value)}
                    />
                </div>
                <div className="w-full sm:w-[200px]">
                    <Select value={typeFilter} onValueChange={setTypeFilter}>
                        <SelectTrigger>
                            <SelectValue placeholder={t.masters.selectType} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">{t.masters.allTypes}</SelectItem>
                            <SelectItem value="INCOME">{t.treasury.income}</SelectItem>
                            <SelectItem value="EXPENSE">{t.treasury.expense}</SelectItem>
                            <SelectItem value="TRANSFER">{t.treasury.transfer}</SelectItem>
                            <SelectItem value="TAX">{t.treasury.tax}</SelectItem>
                            <SelectItem value="PAYROLL">{t.treasury.payroll}</SelectItem>
                            <SelectItem value="FEES">{t.treasury.fees}</SelectItem>
                            <SelectItem value="OTHER">{t.treasury.other}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="w-full sm:w-[150px]">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger>
                            <SelectValue placeholder={t.masters.status} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">{t.common.allStatus}</SelectItem>
                            <SelectItem value="ACTIVE">{t.common.active}</SelectItem>
                            <SelectItem value="INACTIVE">{t.common.inactive}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>{t.masters.name}</TableHead>
                            <TableHead>{t.masters.code}</TableHead>
                            <TableHead>{t.masters.description}</TableHead>
                            <TableHead>{t.treasury.type}</TableHead>
                            <TableHead>{t.masters.company}</TableHead>
                            <TableHead>{t.masters.status}</TableHead>
                            <TableHead className="text-right">{t.common.actions}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center py-8">
                                    {t.common.loading}
                                </TableCell>
                            </TableRow>
                        ) : filteredCategories.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                    No categories found
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredCategories.map((category) => (
                                <TableRow key={category.id}>
                                    <TableCell className="font-medium">{category.name}</TableCell>
                                    <TableCell className="font-mono text-xs">{category.code || '-'}</TableCell>
                                    <TableCell>{category.description || '-'}</TableCell>
                                    <TableCell>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                            ${category.type === 'INCOME' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                category.type === 'EXPENSE' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                                                    'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'}`}>
                                            {category.type}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        {companies.find(c => c.id === category.company_id)?.name || '-'}
                                    </TableCell>
                                    <TableCell>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                            ${category.is_active ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400'}`}>
                                            {category.is_active ? t.common.active : t.common.inactive}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => openEditDialog(category)}>
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                onClick={(e) => {
                                                    console.log("Delete clicked for:", category.id);
                                                    handleDelete(category.id);
                                                }}
                                                className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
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
                        <DialogTitle>{isEditing ? t.masters.editCategory : t.masters.newCategory}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>{t.masters.name} *</Label>
                                <Input
                                    value={currentCategory.name || ''}
                                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCurrentCategory({ ...currentCategory, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>{t.masters.code}</Label>
                                <Input
                                    value={currentCategory.code || ''}
                                    readOnly
                                    disabled
                                    className="bg-muted text-muted-foreground"
                                    placeholder={isEditing ? '' : '(Auto-generated)'}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>{t.masters.company} *</Label>
                            <Select
                                value={currentCategory.company_id || undefined}
                                onValueChange={(val: string) => setCurrentCategory({ ...currentCategory, company_id: val })}
                            >
                                <SelectTrigger>
                                    <span className="block truncate">{
                                        currentCategory.company_id
                                            ? (companies.find(c => c.id === currentCategory.company_id)?.name || currentCategory.company_id)
                                            : "Select Company"
                                    }</span>
                                </SelectTrigger>
                                <SelectContent>
                                    {companies.map(c => (
                                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>{t.masters.description}</Label>
                            <Input
                                value={currentCategory.description || ''}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCurrentCategory({ ...currentCategory, description: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>{t.treasury.type} *</Label>
                            <Select
                                value={currentCategory.type || 'EXPENSE'}
                                onValueChange={(val: string) => setCurrentCategory({ ...currentCategory, type: val as any })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder={t.masters.selectType} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="INCOME">{t.treasury.income}</SelectItem>
                                    <SelectItem value="EXPENSE">{t.treasury.expense}</SelectItem>
                                    <SelectItem value="TRANSFER">{t.treasury.transfer}</SelectItem>
                                    <SelectItem value="TAX">{t.treasury.tax}</SelectItem>
                                    <SelectItem value="PAYROLL">{t.treasury.payroll}</SelectItem>
                                    <SelectItem value="FEES">{t.treasury.fees}</SelectItem>
                                    <SelectItem value="OTHER">{t.treasury.other}</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                id="isActive"
                                className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                checked={currentCategory.is_active !== false}
                                onChange={(e) => setCurrentCategory({ ...currentCategory, is_active: e.target.checked })}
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
