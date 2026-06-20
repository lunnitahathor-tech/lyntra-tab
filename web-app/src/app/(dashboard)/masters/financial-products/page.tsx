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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { useToast } from '@/contexts/ToastContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { useAuth } from '@/contexts/AuthContext'
import { Plus, Pencil, Trash2, Search, Loader2 } from "lucide-react"
import { FinancialProduct, BankAccount } from '@/types'
import { usePermissions } from '@/hooks/usePermissions'
import { PERMISSIONS } from '@/lib/permissions'

export default function FinancialProductsPage() {
    const { t } = useLanguage()
    const { toast } = useToast()
    const { hasPermission } = usePermissions()
    const [products, setProducts] = useState<FinancialProduct[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingProduct, setEditingProduct] = useState<FinancialProduct | null>(null)
    const [saving, setSaving] = useState(false)

    // Dropdown data
    const [bankAccounts, setBankAccounts] = useState<any[]>([])
    const [productTypes, setProductTypes] = useState<any[]>([])

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        type_id: '',
        bank_account_id: '',
        currency: 'EUR',
        amount: '',
        start_date: '',
        end_date: '',
        interest_rate: '',
        status: 'ACTIVE'
    })

    const { allowedCompanyIds, loading: authLoading } = useAuth() // Assuming useAuth exists and exposes allowedCompanyIds if relevant, or just getAuthHeader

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

    useEffect(() => {
        fetchProducts()
        fetchDropdowns()
    }, [])

    async function fetchDropdowns() {
        try {
            const authHeader = getAuthHeader()

            // Fetch Bank Accounts via API
            const accRes = await fetch('/api/masters/bank-accounts', { headers: authHeader })
            if (accRes.ok) {
                const accountsData = await accRes.json()
                setBankAccounts(accountsData)
            } else {
                console.error("Failed to fetch bank accounts")
            }

            // Fetch Product Types via API
            const typesRes = await fetch('/api/masters/product-types', { headers: authHeader })
            if (typesRes.ok) {
                const typesData = await typesRes.json()
                // Filter for active types if the API returns all
                const activeTypes = Array.isArray(typesData) ? typesData.filter((t: any) => t.is_active) : []
                setProductTypes(activeTypes)
            } else {
                console.error("Failed to fetch product types")
            }
        } catch (e) {
            console.error("Error fetching dropdowns", e)
        }
    }

    async function fetchProducts() {
        try {
            setLoading(true)
            const authHeader = getAuthHeader()
            const res = await fetch('/api/masters/products', { headers: authHeader })

            if (!res.ok) throw new Error('Failed to fetch products')

            const data = await res.json()
            setProducts(data || [])
        } catch (error: any) {
            console.error('Error fetching products:', error)
            toast('Error loading products', 'error')
        } finally {
            setLoading(false)
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!formData.name || !formData.type_id || !formData.currency) {
            toast('Name, Type and Currency are required', 'error')
            return
        }

        try {
            setSaving(true)
            const authHeader = getAuthHeader()

            const dataToSave = {
                name: formData.name,
                type_id: formData.type_id,
                bank_account_id: formData.bank_account_id || null,
                currency: formData.currency,
                amount: formData.amount ? parseFloat(formData.amount) : null,
                start_date: formData.start_date || null,
                end_date: formData.end_date || null,
                interest_rate: formData.interest_rate ? parseFloat(formData.interest_rate) : null,
                status: formData.status
            }

            const method = editingProduct ? 'PUT' : 'POST'
            const body = editingProduct ? { id: editingProduct.id, ...dataToSave } : dataToSave

            const res = await fetch('/api/masters/products', {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    ...authHeader
                },
                body: JSON.stringify(body)
            })

            if (!res.ok) {
                const err = await res.json()
                throw new Error(err.error || 'Failed to save')
            }

            toast(t.common.saved, 'success')
            setIsDialogOpen(false)
            fetchProducts()
            resetForm()
        } catch (error: any) {
            console.error('Error saving product:', error)
            toast('Error saving product: ' + error.message, 'error')
        } finally {
            setSaving(false)
        }
    }

    async function handleDelete(id: string) {
        if (!confirm(t.common.confirmDelete)) return

        try {
            const authHeader = getAuthHeader()
            const res = await fetch(`/api/masters/products?id=${id}`, {
                method: 'DELETE',
                headers: authHeader
            })

            if (!res.ok) throw new Error('Failed to delete')

            toast(t.common.deleted, 'success')
            fetchProducts()
        } catch (error: any) {
            console.error('Error deleting product:', error)
            toast('Error deleting product', 'error')
        }
    }

    function resetForm() {
        setEditingProduct(null)
        setFormData({
            name: '',
            type_id: '',
            bank_account_id: '',
            currency: 'EUR',
            amount: '',
            start_date: '',
            end_date: '',
            interest_rate: '',
            status: 'ACTIVE'
        })
    }

    function handleEdit(product: FinancialProduct) {
        setEditingProduct(product)
        setFormData({
            name: product.name,
            type_id: product.type_id || '',
            bank_account_id: product.bank_account_id || '',
            currency: product.currency,
            amount: product.amount?.toString() || '',
            start_date: product.start_date || '',
            end_date: product.end_date || '',
            interest_rate: product.interest_rate?.toString() || '',
            status: product.status || 'ACTIVE'
        })
        setIsDialogOpen(true)
    }

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Financial Products</h1>
                    <p className="text-muted-foreground">Manage loans, credit lines, and leasing.</p>
                </div>
                {hasPermission(PERMISSIONS.MANAGE_PRODUCTS) && (
                    <Dialog open={isDialogOpen} onOpenChange={(open) => {
                        setIsDialogOpen(open)
                        if (!open) resetForm()
                    }}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                New Product
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                            <DialogHeader>
                                <DialogTitle>{editingProduct ? 'Edit Product' : 'New Product'}</DialogTitle>
                                <DialogDescription>
                                    Fill in the financial product details below.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">Name *</Label>
                                        <Input
                                            id="name"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="type">Type *</Label>
                                        <Select
                                            value={formData.type_id}
                                            onValueChange={(value) => setFormData({ ...formData, type_id: value })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select type">
                                                    {productTypes.find(t => t.id === formData.type_id)?.name}
                                                </SelectValue>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {productTypes.map((type) => (
                                                    <SelectItem key={type.id} value={type.id}>
                                                        {type.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="account">Bank Account</Label>
                                        <Select
                                            value={formData.bank_account_id}
                                            onValueChange={(value) => setFormData({ ...formData, bank_account_id: value })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select account">
                                                    {bankAccounts.find(a => a.id === formData.bank_account_id)
                                                        ? `${bankAccounts.find(a => a.id === formData.bank_account_id)?.bank_name || 'Bank'} - ${bankAccounts.find(a => a.id === formData.bank_account_id)?.iban}`
                                                        : null}
                                                </SelectValue>
                                            </SelectTrigger>
                                            <SelectContent>
                                                {bankAccounts.map((acc) => (
                                                    <SelectItem key={acc.id} value={acc.id}>
                                                        {acc.bank_name || acc.bank?.name} - {acc.iban}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="currency">Currency *</Label>
                                        <Select
                                            value={formData.currency}
                                            onValueChange={(value) => setFormData({ ...formData, currency: value })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select currency">
                                                    {formData.currency}
                                                </SelectValue>
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="EUR">EUR</SelectItem>
                                                <SelectItem value="USD">USD</SelectItem>
                                                <SelectItem value="GBP">GBP</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="amount">Amount</Label>
                                        <Input
                                            id="amount"
                                            type="number"
                                            step="0.01"
                                            value={formData.amount}
                                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="interest">Interest Rate (%)</Label>
                                        <Input
                                            id="interest"
                                            type="number"
                                            step="0.0001"
                                            value={formData.interest_rate}
                                            onChange={(e) => setFormData({ ...formData, interest_rate: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="status">Status</Label>
                                        <Select
                                            value={formData.status}
                                            onValueChange={(value) => setFormData({ ...formData, status: value })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select status">
                                                    {formData.status}
                                                </SelectValue>
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="ACTIVE">Active</SelectItem>
                                                <SelectItem value="MATURED">Matured</SelectItem>
                                                <SelectItem value="CLOSED">Closed</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="start_date">Start Date</Label>
                                        <Input
                                            id="start_date"
                                            type="date"
                                            value={formData.start_date}
                                            onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="end_date">End Date</Label>
                                        <Input
                                            id="end_date"
                                            type="date"
                                            value={formData.end_date}
                                            onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                                        />
                                    </div>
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
                )}
            </div>

            <div className="flex items-center space-x-2">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search products..."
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
                            <TableHead>Name</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Bank Account</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8">
                                    <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                                </TableCell>
                            </TableRow>
                        ) : filteredProducts.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                    No products found
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredProducts.map((product) => (
                                <TableRow key={product.id}>
                                    <TableCell className="font-medium">{product.name}</TableCell>
                                    <TableCell>{product.product_type?.name}</TableCell>
                                    <TableCell>
                                        {product.bank_account ? (
                                            <div className="flex flex-col text-sm">
                                                <span>{product.bank_account.bank_name || product.bank_account.bank?.name}</span>
                                                <span className="text-muted-foreground text-xs">{product.bank_account.iban}</span>
                                            </div>
                                        ) : '-'}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {product.amount ? new Intl.NumberFormat('es-ES', { style: 'currency', currency: product.currency }).format(product.amount) : '-'}
                                    </TableCell>
                                    <TableCell>
                                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${product.status === 'ACTIVE' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
                                            product.status === 'CLOSED' ? 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300' :
                                                'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300'
                                            }`}>
                                            {product.status}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {hasPermission(PERMISSIONS.MANAGE_PRODUCTS) && (
                                            <div className="flex justify-end gap-2">
                                                <Button variant="ghost" size="icon" onClick={() => handleEdit(product)}>
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" onClick={() => handleDelete(product.id)} className="text-red-500 hover:text-red-600">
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
        </div>
    )
}
