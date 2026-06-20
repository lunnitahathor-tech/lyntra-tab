'use client'

import { useState, useEffect } from 'react'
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { useToast } from '@/contexts/ToastContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { Plus, Pencil, Trash2, Search, Loader2 } from "lucide-react"
import { Bank, BankBranch } from '@/types'
import { usePermissions } from '@/hooks/usePermissions'
import { PERMISSIONS } from '@/lib/permissions'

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

export default function BranchesPage() {
    const { t } = useLanguage()
    const { toast } = useToast()
    const { hasPermission } = usePermissions()
    const [branches, setBranches] = useState<BankBranch[]>([])
    const [banks, setBanks] = useState<Bank[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [currentBranch, setCurrentBranch] = useState<Partial<BankBranch>>({})
    const [isEditing, setIsEditing] = useState(false)
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        try {
            setLoading(true)
            const authHeader = getAuthHeader()

            // Fetch Branches
            const branchesRes = await fetch('/api/masters/branches', { headers: authHeader })
            if (branchesRes.ok) {
                const data = await branchesRes.json()
                setBranches(data)
            }

            // Fetch Banks for dropdown
            const banksRes = await fetch('/api/masters/banks', { headers: authHeader })
            if (banksRes.ok) {
                const data = await banksRes.json()
                setBanks(data)
            }
        } catch (error) {
            console.error('Error fetching data:', error)
            toast('Error loading data', 'error')
        } finally {
            setLoading(false)
        }
    }

    async function handleSave() {
        if (!currentBranch.name || !currentBranch.bank_id) {
            toast('Name and Bank are required', 'error')
            return
        }

        try {
            setSaving(true)
            const authHeader = getAuthHeader()
            const method = isEditing ? 'PUT' : 'POST'

            const res = await fetch('/api/masters/branches', {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    ...authHeader
                },
                body: JSON.stringify(currentBranch)
            })

            if (!res.ok) {
                const error = await res.json()
                throw new Error(error.error || 'Failed to save')
            }

            toast(isEditing ? t.common.updated : t.common.saved, 'success')
            setIsDialogOpen(false)
            fetchData() // Refresh list
        } catch (error: any) {
            console.error('Error saving branch:', error)
            toast('Error saving branch: ' + error.message, 'error')
        } finally {
            setSaving(false)
        }
    }

    async function handleDelete(id: string) {
        if (!confirm(t.common.confirmDelete)) return

        try {
            const authHeader = getAuthHeader()
            const res = await fetch(`/api/masters/branches?id=${id}`, {
                method: 'DELETE',
                headers: authHeader
            })

            if (!res.ok) throw new Error('Failed to delete')

            toast(t.common.deleted, 'success')
            fetchData()
        } catch (error: any) {
            console.error('Error deleting branch:', error)
            toast('Error deleting branch', 'error')
        }
    }

    function openNewDialog() {
        setCurrentBranch({})
        setIsEditing(false)
        setIsDialogOpen(true)
    }

    function openEditDialog(branch: BankBranch) {
        setCurrentBranch(branch)
        setIsEditing(true)
        setIsDialogOpen(true)
    }

    const filteredBranches = branches.filter(b =>
        b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.bank?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Bank Branches</h1>
                    <p className="text-muted-foreground">Manage branches across all banks.</p>
                </div>
                {hasPermission(PERMISSIONS.MANAGE_BANKS) && (
                    <Button onClick={openNewDialog}>
                        <Plus className="mr-2 h-4 w-4" />
                        New Branch
                    </Button>
                )}
            </div>

            <div className="flex items-center space-x-2">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search branches..."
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
                            <TableHead>Branch Name</TableHead>
                            <TableHead>Bank</TableHead>
                            <TableHead>Code</TableHead>
                            <TableHead>Manager</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8">
                                    <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                                </TableCell>
                            </TableRow>
                        ) : filteredBranches.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                    No branches found
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredBranches.map((branch) => (
                                <TableRow key={branch.id}>
                                    <TableCell className="font-medium">{branch.name}</TableCell>
                                    <TableCell>{branch.bank?.name || '-'}</TableCell>
                                    <TableCell>{branch.code || '-'}</TableCell>
                                    <TableCell>{branch.manager_name || '-'}</TableCell>
                                    <TableCell className="text-right">
                                        {hasPermission(PERMISSIONS.MANAGE_BANKS) && (
                                            <div className="flex justify-end gap-2">
                                                <Button variant="ghost" size="icon" onClick={() => openEditDialog(branch)}>
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" onClick={() => handleDelete(branch.id)} className="text-red-500 hover:text-red-600">
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        )}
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
                        <DialogTitle>{isEditing ? 'Edit Branch' : 'New Branch'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Bank *</Label>
                            <Select
                                value={currentBranch.bank_id}
                                onValueChange={(val) => setCurrentBranch({ ...currentBranch, bank_id: val })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Select Bank">
                                        {banks.find(b => b.id === currentBranch.bank_id)?.name}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    {banks.map(bank => (
                                        <SelectItem key={bank.id} value={bank.id}>{bank.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Name *</Label>
                            <Input
                                value={currentBranch.name || ''}
                                onChange={(e) => setCurrentBranch({ ...currentBranch, name: e.target.value })}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Code</Label>
                                <Input
                                    value={currentBranch.code || ''}
                                    onChange={(e) => setCurrentBranch({ ...currentBranch, code: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Phone</Label>
                                <Input
                                    value={currentBranch.phone || ''}
                                    onChange={(e) => setCurrentBranch({ ...currentBranch, phone: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Address</Label>
                            <Input
                                value={currentBranch.address || ''}
                                onChange={(e) => setCurrentBranch({ ...currentBranch, address: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Manager Name</Label>
                            <Input
                                value={currentBranch.manager_name || ''}
                                onChange={(e) => setCurrentBranch({ ...currentBranch, manager_name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Email</Label>
                            <Input
                                type="email"
                                value={currentBranch.email || ''}
                                onChange={(e) => setCurrentBranch({ ...currentBranch, email: e.target.value })}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)}>{t.common.cancel}</Button>
                        <Button onClick={handleSave} disabled={saving}>
                            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {t.common.save}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
