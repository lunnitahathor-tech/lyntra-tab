
'use client'

import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Search, CreditCard } from 'lucide-react'

import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'

import { PaymentMethod } from '@/types'
import { getPaymentMethods, createPaymentMethod, updatePaymentMethod, deletePaymentMethod } from '@/actions/payment-methods'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

export default function PaymentMethodsPage() {
    const { t } = useLanguage()
    const { toast } = useToast()
    const [methods, setMethods] = useState<PaymentMethod[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingMethod, setEditingMethod] = useState<PaymentMethod | null>(null)
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        is_active: true
    })

    useEffect(() => {
        loadMethods()
    }, [])

    const loadMethods = async () => {
        try {
            setLoading(true)
            const data = await getPaymentMethods()
            setMethods(data.data || [])

        } catch (error) {
            toast(t.common.error, 'error')
        } finally {

            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {

            if (editingMethod) {
                await updatePaymentMethod(editingMethod.id, formData)
                toast(t.common.saved, 'success')
            } else {
                await createPaymentMethod(formData)
                toast(t.common.saved, 'success')
            }
            setIsDialogOpen(false)
            loadMethods()
            resetForm()
        } catch (error) {
            toast(t.common.error, 'error')
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm(t.common.confirmDelete)) return

        try {
            await deletePaymentMethod(id)
            toast(t.common.deleted, 'success')
            loadMethods()
        } catch (error) {
            toast(t.common.error, 'error')
        }
    }

    const openEdit = (method: PaymentMethod) => {
        setEditingMethod(method)
        setFormData({
            name: method.name,
            description: method.description || '',
            is_active: method.is_active
        })
        setIsDialogOpen(true)
    }

    const resetForm = () => {
        setEditingMethod(null)
        setFormData({
            name: '',
            description: '',
            is_active: true
        })
    }

    const filteredMethods = methods.filter(m =>
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.description?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">{t.masters.paymentMethodsTitle}</h2>
                    <p className="text-muted-foreground">
                        {t.masters.paymentMethodsDesc}
                    </p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open)
                    if (!open) resetForm()
                }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2">
                            <Plus size={16} />
                            {t.masters.newPaymentMethod}
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>
                                {editingMethod ? t.masters.editPaymentMethod : t.masters.newPaymentMethod}
                            </DialogTitle>
                            <DialogDescription>
                                {editingMethod ? 'Update payment method details.' : 'Add a new payment method.'}
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">{t.common.name}</Label>
                                <Input
                                    id="name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="description">{t.masters.description}</Label>
                                <Input
                                    id="description"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            <div className="flex items-center space-x-2">
                                <Switch
                                    id="active"
                                    checked={formData.is_active}
                                    onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                                />
                                <Label htmlFor="active">{t.common.active}</Label>
                            </div>
                            <DialogFooter>
                                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                    {t.common.cancel}
                                </Button>
                                <Button type="submit">
                                    {t.common.save}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <CreditCard className="h-5 w-5 text-muted-foreground" />
                        <CardTitle>{t.masters.paymentMethodsTitle}</CardTitle>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder={t.common.search}
                                className="pl-8"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>{t.common.name}</TableHead>
                                    <TableHead>{t.masters.description}</TableHead>
                                    <TableHead>{t.common.status}</TableHead>
                                    <TableHead className="text-right">{t.common.actions}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-24 text-center">
                                            {t.common.loading}
                                        </TableCell>
                                    </TableRow>
                                ) : filteredMethods.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-24 text-center">
                                            {t.common.noResults}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredMethods.map((method) => (
                                        <TableRow key={method.id}>
                                            <TableCell className="font-medium">{method.name}</TableCell>
                                            <TableCell>{method.description}</TableCell>
                                            <TableCell>
                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${method.is_active
                                                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                    : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                                                    }`}>
                                                    {method.is_active ? t.common.active : t.common.inactive}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => openEdit(method)}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10"
                                                        onClick={() => handleDelete(method.id)}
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
                </CardContent>
            </Card>
        </div>
    )
}
