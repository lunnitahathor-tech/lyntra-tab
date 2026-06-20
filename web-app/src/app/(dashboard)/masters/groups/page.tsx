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
    DialogTrigger,
    DialogFooter,
} from "@/components/ui/dialog"
import { Plus, Pencil, Trash2, Search } from "lucide-react"
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { BusinessGroup } from '@/types'
import { Label } from '@/components/ui/label'

export default function GroupsPage() {
    const [groups, setGroups] = useState<BusinessGroup[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [currentGroup, setCurrentGroup] = useState<Partial<BusinessGroup>>({})
    const [isEditing, setIsEditing] = useState(false)

    const { t } = useLanguage()
    const { toast } = useToast()

    useEffect(() => {
        fetchGroups()
    }, [])

    async function fetchGroups() {
        try {
            setLoading(true)
            const { data, error } = await lyntraSupabase
                .from('eth_business_groups')
                .select('*')
                .order('name')

            if (error) throw error
            setGroups(data || [])
        } catch (error: any) {
            console.error('Error fetching groups:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function handleSave() {
        try {
            if (!currentGroup.name) {
                toast('Name is required', 'error')
                return
            }

            const groupData = {
                name: currentGroup.name,
                description: currentGroup.description,
                base_currency: currentGroup.base_currency || 'EUR',
                is_intercompany_enabled: currentGroup.is_intercompany_enabled || false
            }

            let error
            if (isEditing && currentGroup.id) {
                const { error: updateError } = await lyntraSupabase
                    .from('eth_business_groups')
                    .update(groupData)
                    .eq('id', currentGroup.id)
                error = updateError
            } else {
                const { error: insertError } = await lyntraSupabase
                    .from('eth_business_groups')
                    .insert([groupData])
                error = insertError
            }

            if (error) throw error

            toast(isEditing ? t.common.updated : t.common.saved, 'success')
            setIsDialogOpen(false)
            fetchGroups()
        } catch (error: any) {
            console.error('Error saving group:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    async function handleDelete(id: string) {
        if (!confirm(t.common.confirmDelete)) return

        try {
            const { error } = await lyntraSupabase
                .from('eth_business_groups')
                .delete()
                .eq('id', id)

            if (error) throw error
            toast(t.common.deleted, 'success')
            fetchGroups()
        } catch (error: any) {
            console.error('Error deleting group:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    function openNewDialog() {
        setCurrentGroup({ base_currency: 'EUR', is_intercompany_enabled: false })
        setIsEditing(false)
        setIsDialogOpen(true)
    }

    function openEditDialog(group: BusinessGroup) {
        setCurrentGroup(group)
        setIsEditing(true)
        setIsDialogOpen(true)
    }

    const filteredGroups = groups.filter(g =>
        g.name.toLowerCase().includes(filter.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{t.masters.groupsTitle}</h1>
                    <p className="text-muted-foreground">
                        {t.masters.groupsDesc}
                    </p>
                </div>
                <Button onClick={openNewDialog}>
                    <Plus className="mr-2 h-4 w-4" />
                    {t.masters.newGroup}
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
                            <TableHead>{t.masters.description}</TableHead>
                            <TableHead>{t.masters.baseCurrency}</TableHead>
                            <TableHead>{t.masters.intercompanyEnabled}</TableHead>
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
                        ) : filteredGroups.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                    No groups found
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredGroups.map((group) => (
                                <TableRow key={group.id}>
                                    <TableCell className="font-medium">{group.name}</TableCell>
                                    <TableCell>{group.description}</TableCell>
                                    <TableCell>{group.base_currency}</TableCell>
                                    <TableCell>
                                        {group.is_intercompany_enabled ? t.common.yes : t.common.no}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(group)}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(group.id)} className="text-red-500 hover:text-red-600">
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
                        <DialogTitle>{isEditing ? t.masters.editGroup : t.masters.newGroup}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label required>{t.masters.name}</Label>
                            <Input
                                value={currentGroup.name || ''}
                                onChange={(e) => setCurrentGroup({ ...currentGroup, name: e.target.value })}
                                placeholder={t.placeholders.groupName}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>{t.masters.description}</Label>
                            <Input
                                value={currentGroup.description || ''}
                                onChange={(e) => setCurrentGroup({ ...currentGroup, description: e.target.value })}
                                placeholder={t.placeholders.description}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label required>{t.masters.baseCurrency}</Label>
                            <Input
                                value={currentGroup.base_currency || 'EUR'}
                                onChange={(e) => setCurrentGroup({ ...currentGroup, base_currency: e.target.value })}
                                placeholder="EUR"
                            />
                        </div>
                        <div className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                id="intercompany"
                                className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                checked={currentGroup.is_intercompany_enabled || false}
                                onChange={(e) => setCurrentGroup({ ...currentGroup, is_intercompany_enabled: e.target.checked })}
                            />
                            <Label htmlFor="intercompany">{t.masters.intercompanyEnabled}</Label>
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
