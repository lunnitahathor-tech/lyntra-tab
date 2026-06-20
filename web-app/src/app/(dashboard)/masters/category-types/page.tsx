'use client'

import { useEffect, useState } from 'react'
import { lyntraSupabase } from '@/lib/supabase'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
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

type CategoryType = {
    id: string
    code: string
    name: string
    description: string | null
    is_active: boolean
    created_at: string
}

export default function CategoryTypesPage() {
    const [categoryTypes, setCategoryTypes] = useState<CategoryType[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [currentType, setCurrentType] = useState<Partial<CategoryType>>({})
    const [isEditing, setIsEditing] = useState(false)

    const { t } = useLanguage()
    const { toast } = useToast()

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        try {
            setLoading(true)
            const token = localStorage.getItem('eth_auth_token')
            if (!token) return

            const response = await fetch('/api/masters/category-types', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (!response.ok) {
                const data = await response.json()
                throw new Error(data.error || 'Failed to fetch')
            }

            const data = await response.json()
            setCategoryTypes(data || [])
        } catch (error: any) {
            console.error('Error fetching category types:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function handleSave() {
        try {
            if (!currentType.code || !currentType.name) {
                toast('Code and Name are required', 'error')
                return
            }

            const typeData = {
                id: currentType.id,
                code: currentType.code.toUpperCase(),
                name: currentType.name,
                description: currentType.description || null,
                is_active: currentType.is_active !== false
            }

            const token = localStorage.getItem('eth_auth_token')
            if (!token) return

            const response = await fetch('/api/masters/category-types/save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(typeData)
            })

            if (!response.ok) {
                const data = await response.json()
                throw new Error(data.error || 'Failed to save')
            }

            toast(isEditing ? t.common.updated : t.common.saved, 'success')
            setIsDialogOpen(false)
            fetchData()
        } catch (error: any) {
            console.error('Error saving category type:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    async function handleDelete(id: string) {
        if (!confirm(t.common.confirmDelete)) return

        try {
            const { error } = await lyntraSupabase
                .from('eth_category_types')
                .delete()
                .eq('id', id)

            if (error) throw error
            toast(t.common.deleted, 'success')
            fetchData()
        } catch (error: any) {
            console.error('Error deleting category type:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    function openNewDialog() {
        setCurrentType({ is_active: true })
        setIsEditing(false)
        setIsDialogOpen(true)
    }

    function openEditDialog(type: CategoryType) {
        setCurrentType(type)
        setIsEditing(true)
        setIsDialogOpen(true)
    }

    const filtered = categoryTypes.filter(t =>
        t.code.toLowerCase().includes(filter.toLowerCase()) ||
        t.name.toLowerCase().includes(filter.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Category Types</h1>
                    <p className="text-muted-foreground">
                        Manage category type classifications (Income, Expense, etc.)
                    </p>
                </div>
                <Button onClick={openNewDialog}>
                    <Plus className="mr-2 h-4 w-4" />
                    New Category Type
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
                            <TableHead>Description</TableHead>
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
                        ) : filtered.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                    No category types found
                                </TableCell>
                            </TableRow>
                        ) : (
                            filtered.map((type) => (
                                <TableRow key={type.id}>
                                    <TableCell className="font-bold font-mono">{type.code}</TableCell>
                                    <TableCell className="font-medium">{type.name}</TableCell>
                                    <TableCell className="text-sm text-muted-foreground">{type.description || '-'}</TableCell>
                                    <TableCell>
                                        <Badge variant={type.is_active ? 'default' : 'secondary'}>
                                            {type.is_active ? t.common.active : t.common.inactive}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(type)}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(type.id)} className="text-red-500 hover:text-red-600">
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
                        <DialogTitle>{isEditing ? 'Edit Category Type' : 'New Category Type'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Code *</Label>
                            <Input
                                value={currentType.code || ''}
                                onChange={(e) => setCurrentType({ ...currentType, code: e.target.value.toUpperCase().replace(/\s/g, '_') })}
                                placeholder="INCOME"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Name *</Label>
                            <Input
                                value={currentType.name || ''}
                                onChange={(e) => setCurrentType({ ...currentType, name: e.target.value })}
                                placeholder="Income"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Description</Label>
                            <Textarea
                                value={currentType.description || ''}
                                onChange={(e) => setCurrentType({ ...currentType, description: e.target.value })}
                                placeholder="Short description"
                            />
                        </div>
                        <div className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                id="isActive"
                                className="h-4 w-4 rounded border-input"
                                checked={currentType.is_active !== false}
                                onChange={(e) => setCurrentType({ ...currentType, is_active: e.target.checked })}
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
