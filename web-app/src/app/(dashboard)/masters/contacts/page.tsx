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
import { Contact, Bank, BankBranch } from '@/types'
import { usePermissions } from '@/hooks/usePermissions'
import { PERMISSIONS } from '@/lib/permissions'

function getAuthHeader(): Record<string, string> {
    // Try cookie first
    const cookieToken = document.cookie
        .split('; ')
        .find(row => row.startsWith('eth_auth_token='))
        ?.split('=')[1]

    if (cookieToken) return { 'Authorization': `Bearer ${cookieToken}` }

    // Try localStorage
    const localToken = localStorage.getItem('eth_auth_token')
    if (localToken) return { 'Authorization': `Bearer ${localToken}` }

    return {}
}

export default function ContactsPage() {
    const { t } = useLanguage()
    const { toast } = useToast()
    const { hasPermission } = usePermissions()
    const [contacts, setContacts] = useState<Contact[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingContact, setEditingContact] = useState<Contact | null>(null)
    const [saving, setSaving] = useState(false)

    // Dropdown data
    const [banks, setBanks] = useState<Bank[]>([])
    const [branches, setBranches] = useState<BankBranch[]>([])
    const [contactTypes, setContactTypes] = useState<any[]>([])

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        type_id: '',
        bank_id: '', // Helper for UI
        branch_id: '', // Actual relation
        notes: '',
        is_active: true
    })

    useEffect(() => {
        fetchContacts()
        fetchDropdowns()
    }, [])

    // Load branches when bank changes
    useEffect(() => {
        if (formData.bank_id) {
            fetchBranches(formData.bank_id)
        } else {
            setBranches([])
        }
    }, [formData.bank_id])

    async function fetchDropdowns() {
        try {
            const authHeader = getAuthHeader()

            // Fetch Banks
            const banksRes = await fetch('/api/masters/banks', { headers: authHeader })
            if (banksRes.ok) {
                const banksData = await banksRes.json()
                setBanks(banksData)
            }

            // Fetch Types
            const typesRes = await fetch('/api/masters/contact-types', { headers: authHeader })
            if (typesRes.ok) {
                const typesData = await typesRes.json()
                setContactTypes(typesData)
            }
        } catch (error) {
            console.error('Error fetching dropdowns:', error)
        }
    }

    async function fetchBranches(bankId: string) {
        try {
            const authHeader = getAuthHeader()
            const res = await fetch(`/api/masters/branches?bank_id=${bankId}`, { headers: authHeader })
            if (res.ok) {
                const data = await res.json()
                setBranches(data)
            } else {
                setBranches([])
            }
        } catch (error) {
            console.error('Error fetching branches:', error)
            setBranches([])
        }
    }

    async function fetchContacts() {
        try {
            setLoading(true)
            const authHeader = getAuthHeader()
            const res = await fetch('/api/masters/contacts', { headers: authHeader })

            if (!res.ok) {
                const errorData = await res.json()
                throw new Error(errorData.error || 'Failed to fetch contacts')
            }

            const data = await res.json()
            setContacts(data || [])
        } catch (error: any) {
            console.error('Error fetching contacts:', error)
            toast('Error loading contacts: ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!formData.name || !formData.type_id || !formData.branch_id) {
            toast('Name, Type, and Branch are required', 'error')
            return
        }

        try {
            setSaving(true)
            const authHeader = getAuthHeader()
            const dataToSave = {
                id: editingContact ? editingContact.id : undefined,
                name: formData.name,
                email: formData.email || null,
                phone: formData.phone || null,
                type_id: formData.type_id,
                branch_id: formData.branch_id,
                company_id: null, // Ensure company_id is null
                notes: formData.notes || null,
                is_active: formData.is_active
            }

            const method = editingContact ? 'PUT' : 'POST'
            const res = await fetch('/api/masters/contacts', {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    ...authHeader
                },
                body: JSON.stringify(dataToSave)
            })

            if (!res.ok) {
                const errorData = await res.json()
                throw new Error(errorData.error || 'Failed to save contact')
            }

            toast(t.common.saved, 'success')
            setIsDialogOpen(false)
            fetchContacts()
            resetForm()
        } catch (error: any) {
            console.error('Error saving contact:', error)
            toast('Error saving contact: ' + (error.message || ''), 'error')
        } finally {
            setSaving(false)
        }
    }

    async function handleDelete(id: string) {
        if (!confirm(t.common.confirmDelete)) return

        try {
            const authHeader = getAuthHeader()
            const res = await fetch(`/api/masters/contacts?id=${id}`, {
                method: 'DELETE',
                headers: authHeader
            })

            if (!res.ok) {
                const errorData = await res.json()
                throw new Error(errorData.error || 'Failed to delete contact')
            }

            toast(t.common.deleted, 'success')
            fetchContacts()
        } catch (error: any) {
            console.error('Error deleting contact:', error)
            toast('Error deleting contact: ' + error.message, 'error')
        }
    }

    function resetForm() {
        setEditingContact(null)
        setFormData({
            name: '',
            email: '',
            phone: '',
            type_id: '',
            bank_id: '',
            branch_id: '',
            notes: '',
            is_active: true
        })
    }

    function handleEdit(contact: Contact) {
        setEditingContact(contact)
        // If contact has a branch, we need to find the bank_id from the branch relation
        // But types might not carry it unless we fetched it.
        // We updated fetch query to get bank_id in branch.
        const branch: any = contact.branch

        setFormData({
            name: contact.name,
            email: contact.email || '',
            phone: contact.phone || '',
            type_id: contact.type_id || '',
            branch_id: contact.branch_id || '',
            bank_id: branch?.bank_id || '',
            notes: contact.notes || '',
            is_active: contact.is_active
        })
        setIsDialogOpen(true)
    }

    function openNewContactDialog() {
        resetForm()
        setIsDialogOpen(true)
    }

    const filteredContacts = contacts.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Contactos</h1>
                    <p className="text-muted-foreground">Gestionar contactos externos vinculados a Sucursales Bancarias.</p>
                </div>
                {hasPermission(PERMISSIONS.MANAGE_CONTACTS) && (
                    <Button onClick={openNewContactDialog}>
                        <Plus className="mr-2 h-4 w-4" />
                        Nuevo Contacto
                    </Button>
                )}
            </div>

            <div className="flex items-center space-x-2">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Buscar contactos..."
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
                            <TableHead>Nombre</TableHead>
                            <TableHead>Tipo</TableHead>
                            <TableHead>Banco / Sucursal</TableHead>
                            <TableHead>Info Contacto</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8">
                                    <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                                </TableCell>
                            </TableRow>
                        ) : filteredContacts.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                    No se encontraron contactos
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredContacts.map((contact: any) => (
                                <TableRow key={contact.id}>
                                    <TableCell className="font-medium">{contact.name}</TableCell>
                                    <TableCell>{contact.contact_type?.name}</TableCell>
                                    <TableCell>
                                        {contact.branch ? (
                                            <div className="flex flex-col">
                                                <span className="font-semibold">{contact.branch.bank?.name}</span>
                                                <span className="text-xs text-muted-foreground">{contact.branch.name}</span>
                                            </div>
                                        ) : (
                                            <span className="text-muted-foreground italic">Sin Sucursal Vinculada</span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col text-sm">
                                            {contact.email && <span>{contact.email}</span>}
                                            {contact.phone && <span className="text-muted-foreground">{contact.phone}</span>}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {hasPermission(PERMISSIONS.MANAGE_CONTACTS) && (
                                            <div className="flex justify-end gap-2">
                                                <Button variant="ghost" size="icon" onClick={() => handleEdit(contact)}>
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" onClick={() => handleDelete(contact.id)} className="text-red-500 hover:text-red-600">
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


            <Dialog open={isDialogOpen} onOpenChange={(open) => {
                setIsDialogOpen(open)
                if (!open) resetForm()
            }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingContact ? 'Editar Contacto' : 'Nuevo Contacto'}</DialogTitle>
                        <DialogDescription>
                            Rellene los detalles del contacto a continuación.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Nombre *</Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="type">Tipo *</Label>
                                <Select
                                    value={formData.type_id}
                                    onValueChange={(value) => setFormData({ ...formData, type_id: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Seleccionar tipo">
                                            {contactTypes.find(t => t.id === formData.type_id)?.name}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {contactTypes.map((type) => (
                                            <SelectItem key={type.id} value={type.id}>
                                                {type.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="bank">Banco *</Label>
                                <Select
                                    value={formData.bank_id}
                                    onValueChange={(value) => {
                                        setFormData({ ...formData, bank_id: value, branch_id: '' })
                                    }}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Seleccionar banco">
                                            {banks.find(b => b.id === formData.bank_id)?.name}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {banks.map((bank) => (
                                            <SelectItem key={bank.id} value={bank.id}>
                                                {bank.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="branch">Sucursal *</Label>
                            <Select
                                value={formData.branch_id}
                                onValueChange={(value) => setFormData({ ...formData, branch_id: value })}
                                disabled={!formData.bank_id}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder={!formData.bank_id ? "Seleccione un banco primero" : "Seleccionar sucursal"}>
                                        {branches.find(b => b.id === formData.branch_id)?.name}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    {branches.map((branch) => (
                                        <SelectItem key={branch.id} value={branch.id}>
                                            {branch.name}
                                        </SelectItem>
                                    ))}
                                    {branches.length === 0 && formData.bank_id && (
                                        <div className="p-2 text-sm text-muted-foreground text-center">No se encontraron sucursales</div>
                                    )}
                                </SelectContent>
                            </Select>
                            {formData.bank_id && branches.length === 0 && (
                                <p className="text-xs text-yellow-600">
                                    Este banco no tiene sucursales. Verifique en Maestro de Bancos.
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Teléfono</Label>
                                <Input
                                    id="phone"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="notes">Notas</Label>
                            <Input
                                id="notes"
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            />
                        </div>

                        <DialogFooter>
                            <Button type="submit" disabled={saving}>
                                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Guardar
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div >
    )
}
