'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { Plus, Pencil, Trash2, ArrowLeft, Mail, Phone, User as UserIcon, Building } from "lucide-react"
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { Bank, Contact, BankAccount, BankBranch } from '@/types'
import { Label } from '@/components/ui/label'
import { Textarea } from "@/components/ui/textarea"
import { useRouter } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function BankDetailsPage({ params }: { params: { id: string } }) {
    const router = useRouter()
    const { t } = useLanguage()
    const { toast } = useToast()
    const [bank, setBank] = useState<Bank | null>(null)
    const [contacts, setContacts] = useState<Contact[]>([])
    const [accounts, setAccounts] = useState<BankAccount[]>([])
    const [branches, setBranches] = useState<BankBranch[]>([])
    const [contactTypes, setContactTypes] = useState<{ id: string, name: string }[]>([])
    const [loading, setLoading] = useState(true)

    // Contact Dialog State
    const [isContactDialogOpen, setIsContactDialogOpen] = useState(false)
    const [currentContact, setCurrentContact] = useState<Partial<import('@/types').Contact>>({})
    const [isEditingContact, setIsEditingContact] = useState(false)

    // Branch Dialog State
    const [isBranchDialogOpen, setIsBranchDialogOpen] = useState(false)
    const [currentBranch, setCurrentBranch] = useState<Partial<BankBranch>>({})
    const [isEditingBranch, setIsEditingBranch] = useState(false)

    useEffect(() => {
        if (params.id) {
            fetchData()
        }
    }, [params.id])

    async function fetchData() {
        try {
            setLoading(true)

            // 1. Fetch Bank Details
            const { data: { session } } = await supabase.auth.getSession()

            // 1. Fetch Bank Details
            const bankRes = await fetch(`/api/masters/banks?id=${params.id}`, {
                headers: { Authorization: `Bearer ${session?.access_token}` }
            })
            const bankData = await bankRes.json()
            if (!bankRes.ok) throw new Error(bankData.error || 'Failed to fetch bank details')

            setBank(bankData)

            // 2. Fetch Contacts
            const contactsRes = await fetch(`/api/masters/bank-contacts?bank_id=${params.id}`, {
                headers: { Authorization: `Bearer ${session?.access_token}` }
            })
            const contactsData = await contactsRes.json()
            if (!contactsRes.ok) throw new Error(contactsData.error || 'Failed to fetch contacts')
            setContacts(contactsData || [])

            // 3. Fetch Linked Accounts
            const accountsRes = await fetch(`/api/masters/bank-accounts?bank_id=${params.id}`, {
                headers: { Authorization: `Bearer ${session?.access_token}` }
            })
            const accountsData = await accountsRes.json()
            if (!accountsRes.ok) throw new Error(accountsData.error || 'Failed to fetch accounts')
            setAccounts(accountsData || [])

            // 4. Fetch Branches
            const branchesRes = await fetch(`/api/masters/branches?bank_id=${params.id}`, {
                headers: { Authorization: `Bearer ${session?.access_token}` }
            })
            const branchesData = await branchesRes.json()
            if (!branchesRes.ok) throw new Error(branchesData.error || 'Failed to fetch branches')
            setBranches(branchesData || [])

            // 5. Fetch Contact Types
            const typesRes = await fetch(`/api/masters/contact-types`, {
                headers: { Authorization: `Bearer ${session?.access_token}` }
            })
            const typesData = await typesRes.json()
            if (!typesRes.ok) throw new Error(typesData.error || 'Failed to fetch contact types')
            setContactTypes(typesData || [])

        } catch (error: any) {
            console.error('Error fetching bank details:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function handleSaveContact() {
        try {
            if (!currentContact.name) {
                toast('Name is required', 'error')
                return
            }
            if (!currentContact.branch_id) {
                toast('Branch is required', 'error')
                return
            }

            const contactData = {
                name: currentContact.name,
                email: currentContact.email,
                phone: currentContact.phone,
                notes: currentContact.notes,
                branch_id: currentContact.branch_id,
                type_id: currentContact.type_id
            }

            const { data: { session } } = await supabase.auth.getSession()
            const headers = {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session?.access_token}`
            }

            let res
            if (isEditingContact && currentContact.id) {
                res = await fetch('/api/masters/bank-contacts', {
                    method: 'PUT',
                    headers,
                    body: JSON.stringify({ id: currentContact.id, ...contactData })
                })
            } else {
                res = await fetch('/api/masters/bank-contacts', {
                    method: 'POST',
                    headers,
                    body: JSON.stringify(contactData)
                })
            }

            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Failed to save contact')

            toast(isEditingContact ? t.common.updated : t.common.saved, 'success')
            setIsContactDialogOpen(false)
            fetchData()
        } catch (error: any) {
            console.error('Error saving contact:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    // ... (delete logic uses API already, no big change needed unless ID is different)

    function openNewContactDialog() {
        // Set default branch if available (e.g. first one)
        const defaultBranchId = branches.length > 0 ? branches[0].id : undefined
        setCurrentContact({ branch_id: defaultBranchId })
        setIsEditingContact(false)
        setIsContactDialogOpen(true)
    }

    function openEditContactDialog(contact: Contact) {
        setCurrentContact(contact)
        setIsEditingContact(true)
        setIsContactDialogOpen(true)
    }

    // ... in return JSX ...



    async function handleDeleteContact(id: string) {
        if (!confirm(t.common.confirmDelete)) return

        try {
            const { data: { session } } = await supabase.auth.getSession()
            const res = await fetch(`/api/masters/bank-contacts?id=${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${session?.access_token}` }
            })
            const data = await res.json()

            if (!res.ok) throw new Error(data.error || 'Failed to delete contact')
            toast(t.common.deleted, 'success')
            fetchData()
        } catch (error: any) {
            console.error('Error deleting contact:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    async function handleSaveBranch() {
        try {
            if (!currentBranch.name) {
                toast('Branch Name is required', 'error')
                return
            }

            const branchData = {
                bank_id: params.id,
                name: currentBranch.name,
                code: currentBranch.code,
                address: currentBranch.address,
                phone: currentBranch.phone,
                manager_name: currentBranch.manager_name,
                email: currentBranch.email
            }

            const { data: { session } } = await supabase.auth.getSession()
            const headers = {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${session?.access_token}`
            }

            let res
            if (isEditingBranch && currentBranch.id) {
                res = await fetch('/api/masters/branches', {
                    method: 'PUT',
                    headers,
                    body: JSON.stringify({ id: currentBranch.id, ...branchData })
                })
            } else {
                res = await fetch('/api/masters/branches', {
                    method: 'POST',
                    headers,
                    body: JSON.stringify(branchData)
                })
            }

            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Failed to save branch')

            toast(isEditingBranch ? t.common.updated : t.common.saved, 'success')
            setIsBranchDialogOpen(false)
            fetchData()
        } catch (error: any) {
            console.error('Error saving branch:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    async function handleDeleteBranch(id: string) {
        if (!confirm(t.common.confirmDelete)) return

        try {
            const { data: { session } } = await supabase.auth.getSession()
            const res = await fetch(`/api/masters/branches?id=${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${session?.access_token}` }
            })
            const data = await res.json()

            if (!res.ok) throw new Error(data.error || 'Failed to delete branch')
            toast(t.common.deleted, 'success')
            fetchData()
        } catch (error: any) {
            console.error('Error deleting branch:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    function openNewBranchDialog() {
        setCurrentBranch({})
        setIsEditingBranch(false)
        setIsBranchDialogOpen(true)
    }

    function openEditBranchDialog(branch: BankBranch) {
        setCurrentBranch(branch)
        setIsEditingBranch(true)
        setIsBranchDialogOpen(true)
    }

    // Duplicates removed

    async function handleUpdateBank(e: React.FormEvent) {
        e.preventDefault()
        if (!bank) return

        try {
            const { data: { session } } = await supabase.auth.getSession()
            const res = await fetch('/api/masters/banks', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.access_token}`
                },
                body: JSON.stringify({
                    id: bank.id,
                    name: bank.name,
                    country: bank.country,
                    swift_bic: bank.swift_bic,
                    address: bank.address,
                    notes: bank.notes
                })
            })

            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Failed to update bank')

            toast(t.common.updated, 'success')
        } catch (error: any) {
            console.error('Error updating bank:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    if (loading) {
        return <div className="p-8 text-center">{t.common.loading}</div>
    }

    if (!bank) {
        return <div className="p-8 text-center">Bank not found</div>
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center space-x-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{bank.name}</h1>
                    <p className="text-muted-foreground">
                        {bank.country} • {bank.swift_bic}
                    </p>
                </div>
            </div>

            <Tabs defaultValue="info" className="space-y-4">
                <TabsList>
                    <TabsTrigger value="info">Información General</TabsTrigger>
                    <TabsTrigger value="branches">Sucursales</TabsTrigger>
                    <TabsTrigger value="contacts">Contactos</TabsTrigger>
                    <TabsTrigger value="accounts">Cuentas Vinculadas</TabsTrigger>
                </TabsList>

                <TabsContent value="info">
                    <Card>
                        <CardHeader>
                            <CardTitle>Detalles del Banco</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleUpdateBank} className="space-y-4 max-w-2xl">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>{t.common.name}</Label>
                                        <Input
                                            value={bank.name}
                                            onChange={e => setBank({ ...bank, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Country</Label>
                                        <Input
                                            value={bank.country || ''}
                                            onChange={e => setBank({ ...bank, country: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>SWIFT/BIC</Label>
                                    <Input
                                        value={bank.swift_bic || ''}
                                        onChange={e => setBank({ ...bank, swift_bic: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Address</Label>
                                    <Input
                                        value={bank.address || ''}
                                        onChange={e => setBank({ ...bank, address: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Notes</Label>
                                    <Textarea
                                        value={bank.notes || ''}
                                        onChange={e => setBank({ ...bank, notes: e.target.value })}
                                    />
                                </div>
                                <div className="flex justify-end">
                                    <Button type="submit">{t.common.save}</Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="contacts">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-medium">Contactos Bancarios</h3>
                        <Button onClick={openNewContactDialog}>
                            <Plus className="mr-2 h-4 w-4" />
                            Añadir Contacto
                        </Button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {contacts.map(contact => (
                            <Card key={contact.id}>
                                <CardHeader className="pb-2">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center space-x-2">
                                            <UserIcon className="h-4 w-4 text-muted-foreground" />
                                            <CardTitle className="text-base">{contact.name}</CardTitle>
                                        </div>
                                        <div className="flex space-x-1">
                                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => openEditContactDialog(contact)}>
                                                <Pencil className="h-3 w-3" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-6 w-6 text-red-500" onClick={() => handleDeleteContact(contact.id)}>
                                                <Trash2 className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>
                                    {contact.contact_type && <p className="text-sm text-muted-foreground">{contact.contact_type.name}</p>}
                                </CardHeader>
                                <CardContent className="text-sm space-y-2">
                                    {contact.branch && <p className="text-xs text-muted-foreground bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded w-fit">{contact.branch.name}</p>}
                                    {contact.email && (
                                        <div className="flex items-center space-x-2">
                                            <Mail className="h-3 w-3 text-muted-foreground" />
                                            <a href={`mailto:${contact.email}`} className="hover:underline">{contact.email}</a>
                                        </div>
                                    )}
                                    {contact.phone && (
                                        <div className="flex items-center space-x-2">
                                            <Phone className="h-3 w-3 text-muted-foreground" />
                                            <span>{contact.phone}</span>
                                        </div>
                                    )}
                                    {contact.notes && (
                                        <p className="text-xs text-muted-foreground mt-2 italic">{contact.notes}</p>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                        {contacts.length === 0 && (
                            <div className="col-span-full text-center py-8 text-muted-foreground border rounded-lg border-dashed">
                                No contacts added yet.
                            </div>
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="branches">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-medium">Sucursales Bancarias</h3>
                        <Button onClick={openNewBranchDialog}>
                            <Plus className="mr-2 h-4 w-4" />
                            Añadir Sucursal
                        </Button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {branches.map(branch => (
                            <Card key={branch.id}>
                                <CardHeader className="pb-2">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center space-x-2">
                                            <Building className="h-4 w-4 text-muted-foreground" />
                                            <CardTitle className="text-base">{branch.name}</CardTitle>
                                        </div>
                                        <div className="flex space-x-1">
                                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => openEditBranchDialog(branch)}>
                                                <Pencil className="h-3 w-3" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-6 w-6 text-red-500" onClick={() => handleDeleteBranch(branch.id)}>
                                                <Trash2 className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>
                                    {branch.code && <p className="text-sm text-muted-foreground">Code: {branch.code}</p>}
                                </CardHeader>
                                <CardContent className="text-sm space-y-2">
                                    {branch.manager_name && (
                                        <div className="flex items-center space-x-2">
                                            <UserIcon className="h-3 w-3 text-muted-foreground" />
                                            <span>{branch.manager_name}</span>
                                        </div>
                                    )}
                                    {branch.email && (
                                        <div className="flex items-center space-x-2">
                                            <Mail className="h-3 w-3 text-muted-foreground" />
                                            <a href={`mailto:${branch.email}`} className="hover:underline">{branch.email}</a>
                                        </div>
                                    )}
                                    {branch.phone && (
                                        <div className="flex items-center space-x-2">
                                            <Phone className="h-3 w-3 text-muted-foreground" />
                                            <span>{branch.phone}</span>
                                        </div>
                                    )}
                                    {branch.address && (
                                        <p className="text-xs text-muted-foreground mt-2">{branch.address}</p>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                        {branches.length === 0 && (
                            <div className="col-span-full text-center py-8 text-muted-foreground border rounded-lg border-dashed">
                                No branches added yet.
                            </div>
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="accounts">
                    <Card>
                        <CardHeader>
                            <CardTitle>Cuentas Bancarias Vinculadas</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>{t.masters.company}</TableHead>
                                        <TableHead>{t.masters.bankName}</TableHead>
                                        <TableHead>{t.masters.iban}</TableHead>
                                        <TableHead>{t.masters.currency}</TableHead>
                                        <TableHead>{t.masters.status}</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {accounts.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                                No accounts linked to this bank.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        accounts.map(acc => (
                                            <TableRow key={acc.id}>
                                                <TableCell>{(acc as any).company?.name}</TableCell>
                                                <TableCell>{acc.bank_name}</TableCell>
                                                <TableCell className="font-mono">{acc.iban}</TableCell>
                                                <TableCell>{acc.currency}</TableCell>
                                                <TableCell>
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                                        ${acc.is_active ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                            'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400'}`}>
                                                        {acc.is_active ? t.common.active : t.common.inactive}
                                                    </span>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Contact Dialog is managed above */}

            {/* Contact Dialog is managed above */}

            <Dialog open={isContactDialogOpen} onOpenChange={setIsContactDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{isEditingContact ? 'Editar Contacto' : 'Nuevo Contacto'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Sucursal *</Label>
                            <Select
                                value={currentContact.branch_id || undefined}
                                onValueChange={(val) => setCurrentContact({ ...currentContact, branch_id: val })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccionar Sucursal" key={currentContact.branch_id}>
                                        {branches.find(b => b.id === currentContact.branch_id)?.name}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    {branches.map(b => (
                                        <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {branches.length === 0 && <p className="text-xs text-red-500">You must add a branch first.</p>}
                        </div>

                        <div className="space-y-2">
                            <Label>Tipo de Contacto</Label>
                            <Select
                                value={currentContact.type_id || undefined}
                                onValueChange={(val) => setCurrentContact({ ...currentContact, type_id: val })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Seleccionar Tipo" key={currentContact.type_id}>
                                        {contactTypes.find(t => t.id === currentContact.type_id)?.name}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    {contactTypes.map(t => (
                                        <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>{t.common.name} *</Label>
                            <Input
                                value={currentContact.name || ''}
                                onChange={(e) => setCurrentContact({ ...currentContact, name: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Email</Label>
                                <Input
                                    type="email"
                                    value={currentContact.email || ''}
                                    onChange={(e) => setCurrentContact({ ...currentContact, email: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Phone</Label>
                                <Input
                                    value={currentContact.phone || ''}
                                    onChange={(e) => setCurrentContact({ ...currentContact, phone: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Notes</Label>
                            <Textarea
                                value={currentContact.notes || ''}
                                onChange={(e) => setCurrentContact({ ...currentContact, notes: e.target.value })}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsContactDialogOpen(false)}>{t.common.cancel}</Button>
                        <Button onClick={handleSaveContact} disabled={branches.length === 0}>{t.common.save}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={isBranchDialogOpen} onOpenChange={setIsBranchDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{isEditingBranch ? 'Editar Sucursal' : 'Nueva Sucursal'}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>{t.common.name} *</Label>
                            <Input
                                value={currentBranch.name || ''}
                                onChange={(e) => setCurrentBranch({ ...currentBranch, name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Código Sucursal</Label>
                            <Input
                                value={currentBranch.code || ''}
                                onChange={(e) => setCurrentBranch({ ...currentBranch, code: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Nombre del Gerente</Label>
                            <Input
                                value={currentBranch.manager_name || ''}
                                onChange={(e) => setCurrentBranch({ ...currentBranch, manager_name: e.target.value })}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Email</Label>
                                <Input
                                    type="email"
                                    value={currentBranch.email || ''}
                                    onChange={(e) => setCurrentBranch({ ...currentBranch, email: e.target.value })}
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
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsBranchDialogOpen(false)}>{t.common.cancel}</Button>
                        <Button onClick={handleSaveBranch}>{t.common.save}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
