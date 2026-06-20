'use client'

import { useState, useEffect } from 'react'
import { lyntraSupabase } from '@/lib/supabase'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { useToast } from '@/contexts/ToastContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { Plus, Pencil, Trash2, Search, Loader2 } from "lucide-react"

type ContactType = {
    id: string
    code: string
    name: string
    description: string | null
    is_active: boolean
}

export default function ContactTypesPage() {
    const { t } = useLanguage()
    const { toast } = useToast()
    const [types, setTypes] = useState<ContactType[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingType, setEditingType] = useState<ContactType | null>(null)
    const [saving, setSaving] = useState(false)

    const [formData, setFormData] = useState({
        code: '',
        name: '',
        description: '',
        is_active: true
    })

    useEffect(() => {
        fetchTypes()
    }, [])

    async function getAuthHeader() {
        // This app uses a custom auth flow with 'eth_auth_token'
        let token = localStorage.getItem('eth_auth_token')

        // Fallback to cookie if not in localStorage (though AuthContext syncs them)
        if (!token) {
            const match = document.cookie.match(new RegExp('(^| )eth_auth_token=([^;]+)'))
            if (match) token = match[2]
        }

        console.log('[ContactTypes] getAuthHeader token:', token ? token.substring(0, 10) + '...' : 'NULL')

        return {
            'Authorization': `Bearer ${token || ''}`,
            'Content-Type': 'application/json'
        }
    }

    async function fetchTypes() {
        try {
            setLoading(true)
            const headers = await getAuthHeader()
            const response = await fetch('/api/masters/contact-types', { headers })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || 'Failed to fetch types')
            }

            const data = await response.json()
            setTypes(data || [])
        } catch (error: any) {
            console.error('Error fetching types:', error)
            toast(`Error loading types: ${error.message}`, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!formData.code || !formData.name) {
            toast('Code and Name are required', 'error')
            return
        }

        try {
            setSaving(true)
            const dataToSave = {
                code: formData.code.toUpperCase(),
                name: formData.name,
                description: formData.description || null,
                is_active: formData.is_active
            }

            const headers = await getAuthHeader()
            let response

            if (editingType) {
                response = await fetch('/api/masters/contact-types', {
                    method: 'PUT',
                    headers,
                    body: JSON.stringify({ id: editingType.id, ...dataToSave })
                })
            } else {
                response = await fetch('/api/masters/contact-types', {
                    method: 'POST',
                    headers,
                    body: JSON.stringify(dataToSave)
                })
            }

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || 'Failed to save type')
            }

            toast(t.common.saved, 'success')
            setIsDialogOpen(false)
            fetchTypes()
            resetForm()
        } catch (error: any) {
            console.error('Error saving type:', error)
            toast('Error saving type', 'error')
        } finally {
            setSaving(false)
        }
    }

    async function handleDelete(id: string) {
        if (!confirm(t.common.confirmDelete)) return

        try {
            const headers = await getAuthHeader()
            const response = await fetch(`/api/masters/contact-types?id=${id}`, {
                method: 'DELETE',
                headers
            })

            if (!response.ok) {
                const errorData = await response.json()
                throw new Error(errorData.error || 'Failed to delete type')
            }

            toast(t.common.deleted, 'success')
            fetchTypes()
        } catch (error: any) {
            console.error('Error deleting type:', error)
            toast('Error deleting type', 'error')
        }
    }

    function resetForm() {
        setEditingType(null)
        setFormData({
            code: '',
            name: '',
            description: '',
            is_active: true
        })
    }

    function handleEdit(type: ContactType) {
        setEditingType(type)
        setFormData({
            code: type.code,
            name: type.name,
            description: type.description || '',
            is_active: type.is_active
        })
        setIsDialogOpen(true)
    }

    const filteredTypes = types.filter(t =>
        t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.code.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Contact Types</h1>
                    <p className="text-muted-foreground">Manage types of contacts (Client, Supplier, etc).</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open)
                    if (!open) resetForm()
                }}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            New Type
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingType ? 'Edit Type' : 'New Type'}</DialogTitle>
                            <DialogDescription>
                                Define a new contact classification.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="code">Code *</Label>
                                <Input
                                    id="code"
                                    value={formData.code}
                                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                    placeholder="CLIENT"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="name">Name *</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="Client"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Input
                                    id="description"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            <DialogFooter>
                                <Button type="submit" disabled={saving}>
                                    {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Save
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="flex items-center space-x-2">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search types..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-8"
                    />
                </div>
            </div>

            <div className="border rounded-md">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Code</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center py-8">
                                    <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                                </TableCell>
                            </TableRow>
                        ) : filteredTypes.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                                    No types found
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredTypes.map((type) => (
                                <TableRow key={type.id}>
                                    <TableCell className="font-medium">{type.code}</TableCell>
                                    <TableCell>{type.name}</TableCell>
                                    <TableCell>{type.description}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(type)}>
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(type.id)} className="text-red-500 hover:text-red-600">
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
        </div>
    )
}
