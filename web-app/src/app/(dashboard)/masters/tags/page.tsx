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
import { Plus, Pencil, Trash2, Search } from "lucide-react"
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { Tag, Company } from '@/types'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/contexts/AuthContext'

export default function TagsPage() {
    const [tags, setTags] = useState<Tag[]>([])
    const [companies, setCompanies] = useState<Company[]>([])
    const [loading, setLoading] = useState(true)
    const [textFilter, setTextFilter] = useState('')
    const [statusFilter, setStatusFilter] = useState<string>('ALL')

    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [currentTag, setCurrentTag] = useState<Partial<Tag>>({})
    const [isEditing, setIsEditing] = useState(false)

    const { t } = useLanguage()
    const { toast } = useToast()
    const { allowedCompanyIds, loading: authLoading } = useAuth()

    useEffect(() => {
        if (!authLoading) {
            fetchTags()
        }
    }, [authLoading, allowedCompanyIds])

    async function fetchTags() {
        try {
            setLoading(true)

            const token = localStorage.getItem('eth_auth_token')
            if (!token) return

            // Load tags via API to bypass RLS
            const response = await fetch('/api/masters/tags', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (!response.ok) {
                const data = await response.json()
                throw new Error(data.error || 'Failed to fetch tags')
            }

            const data = await response.json()
            setTags(data || [])

            // Fetch allowed companies for dropdown (this can stay via lyntraSupabase client if RLS allows, or we can move it too)
            // Assuming companies are readable
            if (allowedCompanyIds.length > 0) {
                const { data: companiesData } = await lyntraSupabase
                    .from('eth_companies')
                    .select('*')
                    .in('id', allowedCompanyIds)
                    .order('name')
                setCompanies(companiesData || [])
            } else {
                // Try to fetch all if super admin or just rely on what we have? 
                // Let's stick to allowedCompanyIds from context
                // If it fails, we might need an API for companies too.
                const { data: companiesData } = await lyntraSupabase
                    .from('eth_companies')
                    .select('*')
                    .order('name')
                setCompanies(companiesData || [])
            }

        } catch (error: any) {
            console.error('Error fetching tags:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function handleSave() {
        try {
            if (!currentTag.name || !currentTag.company_id) {
                toast('Name and Company are required', 'error')
                return
            }

            const tagData = {
                id: currentTag.id,
                name: currentTag.name,
                description: currentTag.description,
                color: currentTag.color || 'blue',
                company_id: currentTag.company_id,
                is_active: currentTag.is_active !== undefined ? currentTag.is_active : true
            }

            const token = localStorage.getItem('eth_auth_token')
            if (!token) return

            const response = await fetch('/api/masters/tags/save', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(tagData)
            })

            if (!response.ok) {
                const data = await response.json()
                throw new Error(data.error || 'Failed to save')
            }

            toast(isEditing ? t.common.updated : t.common.saved, 'success')
            setIsDialogOpen(false)
            fetchTags()
        } catch (error: any) {
            console.error('Error saving tag:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    async function handleDelete(id: string) {
        if (!confirm(t.common.confirmDelete)) return

        try {
            const token = localStorage.getItem('eth_auth_token')
            if (!token) return

            const response = await fetch('/api/masters/tags/delete', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ id })
            })

            if (!response.ok) {
                const data = await response.json()
                throw new Error(data.error || 'Failed to delete tag')
            }

            toast(t.common.deleted, 'success')
            fetchTags()
        } catch (error: any) {
            console.error('Error deleting tag:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    function openNewDialog() {
        setCurrentTag({ is_active: true, color: 'blue' })
        setIsEditing(false)
        setIsDialogOpen(true)
    }

    function openEditDialog(tag: Tag) {
        setCurrentTag(tag)
        setIsEditing(true)
        setIsDialogOpen(true)
    }

    const filteredTags = tags.filter(t => {
        const matchesText = t.name.toLowerCase().includes(textFilter.toLowerCase()) ||
            t.description?.toLowerCase().includes(textFilter.toLowerCase())

        const matchesStatus = statusFilter === 'ALL' ||
            (statusFilter === 'ACTIVE' && t.is_active) ||
            (statusFilter === 'INACTIVE' && !t.is_active)

        return matchesText && matchesStatus
    })

    if (authLoading) return <div className="p-8 text-center">Loading auth...</div>

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{t.masters.tagsTitle}</h1>
                    <p className="text-muted-foreground">
                        {t.masters.tagsDesc}
                    </p>
                </div>
                <Button onClick={openNewDialog}>
                    <Plus className="mr-2 h-4 w-4" />
                    {t.masters.newTag}
                </Button>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder={t.common.search}
                        className="pl-9"
                        value={textFilter}
                        onChange={(e) => setTextFilter(e.target.value)}
                    />
                </div>
                <div className="w-full sm:w-[150px]">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger>
                            <SelectValue placeholder={t.masters.status} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">{t.masters.allStatus}</SelectItem>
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
                            <TableHead>{t.masters.description}</TableHead>
                            <TableHead>{t.masters.color}</TableHead>
                            <TableHead>{t.masters.company}</TableHead>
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
                        ) : filteredTags.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                    No tags found
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredTags.map((tag) => (
                                <TableRow key={tag.id}>
                                    <TableCell className="font-medium">
                                        {tag.name}
                                    </TableCell>
                                    <TableCell>{tag.description || '-'}</TableCell>
                                    <TableCell>
                                        <div className={`w-4 h-4 rounded-full 
                                            ${tag.color === 'blue' ? 'bg-blue-500' : ''}
                                            ${tag.color === 'green' ? 'bg-green-500' : ''}
                                            ${tag.color === 'red' ? 'bg-red-500' : ''}
                                            ${tag.color === 'yellow' ? 'bg-yellow-500' : ''}
                                            ${tag.color === 'purple' ? 'bg-purple-500' : ''}
                                            ${tag.color === 'gray' ? 'bg-gray-500' : ''}
                                        `} />
                                    </TableCell>
                                    <TableCell>
                                        {companies.find(c => c.id === tag.company_id)?.name || '-'}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={tag.is_active ? 'default' : 'secondary'}>
                                            {tag.is_active ? t.common.active : t.common.inactive}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(tag)}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(tag.id)} className="text-red-500 hover:text-red-600">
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
                        <DialogTitle>{isEditing ? t.masters.editTag : t.masters.newTag}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>{t.masters.name} *</Label>
                            <Input
                                value={currentTag.name || ''}
                                onChange={(e) => setCurrentTag({ ...currentTag, name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>{t.masters.company} *</Label>
                            <Select
                                value={currentTag.company_id || undefined}
                                onValueChange={(val) => setCurrentTag({ ...currentTag, company_id: val })}
                            >
                                <SelectTrigger>
                                    <span className="block truncate">{
                                        currentTag.company_id
                                            ? (companies.find(c => c.id === currentTag.company_id)?.name || currentTag.company_id)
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
                                value={currentTag.description || ''}
                                onChange={(e) => setCurrentTag({ ...currentTag, description: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>{t.masters.color}</Label>
                            <div className="flex gap-2">
                                {['blue', 'green', 'red', 'yellow', 'purple', 'gray'].map(color => (
                                    <button
                                        key={color}
                                        className={`w-6 h-6 rounded-full bg-${color}-500 ring-offset-2 ${currentTag.color === color ? 'ring-2 ring-slate-900' : ''}`}
                                        type="button"
                                        onClick={() => setCurrentTag({ ...currentTag, color })}
                                    />
                                ))}
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                id="isActive"
                                className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                checked={currentTag.is_active !== false}
                                onChange={(e) => setCurrentTag({ ...currentTag, is_active: e.target.checked })}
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
