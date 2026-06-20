'use client'

import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Search, CreditCard } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { CardType } from '@/types'
import { getCardTypes, createCardType, updateCardType, deleteCardType } from '@/actions/bank-cards'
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function CardTypesPage() {
    const { t } = useLanguage()
    const { toast } = useToast()
    const [types, setTypes] = useState<CardType[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingType, setEditingType] = useState<CardType | null>(null)
    const [formData, setFormData] = useState({
        name: '',
        type: 'DEBIT' as 'CREDIT' | 'DEBIT',
        description: '',
        is_active: true
    })

    useEffect(() => {
        loadTypes()
    }, [])

    const loadTypes = async () => {
        try {
            setLoading(true)
            const data = await getCardTypes()
            setTypes(data.data || [])
        } catch (error) {
            toast(t.common.error, 'error')
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            if (editingType) {
                await updateCardType(editingType.id, formData)
                toast(t.common.saved, 'success')
            } else {
                await createCardType(formData)
                toast(t.common.saved, 'success')
            }
            setIsDialogOpen(false)
            loadTypes()
            resetForm()
        } catch (error) {
            toast(t.common.error, 'error')
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm(t.common.confirmDelete)) return
        try {
            await deleteCardType(id)
            toast(t.common.deleted, 'success')
            loadTypes()
        } catch (error) {
            toast(t.common.error, 'error')
        }
    }

    const openEdit = (type: CardType) => {
        setEditingType(type)
        setFormData({
            name: type.name,
            type: type.type,
            description: type.description || '',
            is_active: type.is_active
        })
        setIsDialogOpen(true)
    }

    const resetForm = () => {
        setEditingType(null)
        setFormData({
            name: '',
            type: 'DEBIT',
            description: '',
            is_active: true
        })
    }

    const filteredTypes = types.filter(m =>
        m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.description?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Tipos de Tarjeta</h2>
                    <p className="text-muted-foreground">
                        Gestiona los tipos de tarjeta (Débito, Crédito) disponibles.
                    </p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open)
                    if (!open) resetForm()
                }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2">
                            <Plus size={16} />
                            Nuevo Tipo
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>
                                {editingType ? 'Editar Tipo' : 'Nuevo Tipo'}
                            </DialogTitle>
                            <DialogDescription>
                                {editingType ? 'Actualiza los datos del tipo.' : 'Añade un nuevo tipo de tarjeta.'}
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
                                <Label htmlFor="type">Naturaleza</Label>
                                <Select
                                    value={formData.type}
                                    onValueChange={(val) => setFormData({ ...formData, type: val as 'CREDIT' | 'DEBIT' })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecciona tipo" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="DEBIT">DÉBITO</SelectItem>
                                        <SelectItem value="CREDIT">CRÉDITO</SelectItem>
                                    </SelectContent>
                                </Select>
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
                        <CardTitle>Listado de Tipos</CardTitle>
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
                                    <TableHead>Naturaleza</TableHead>
                                    <TableHead>{t.masters.description}</TableHead>
                                    <TableHead>{t.common.status}</TableHead>
                                    <TableHead className="text-right">{t.common.actions}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-24 text-center">
                                            {t.common.loading}
                                        </TableCell>
                                    </TableRow>
                                ) : filteredTypes.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-24 text-center">
                                            {t.common.noResults}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredTypes.map((type) => (
                                        <TableRow key={type.id}>
                                            <TableCell className="font-medium">{type.name}</TableCell>
                                            <TableCell>
                                                <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-bold ${type.type === 'CREDIT'
                                                    ? 'bg-blue-100 text-blue-700'
                                                    : 'bg-orange-100 text-orange-700'
                                                    }`}>
                                                    {type.type}
                                                </span>
                                            </TableCell>
                                            <TableCell>{type.description}</TableCell>
                                            <TableCell>
                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${type.is_active
                                                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                    : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                                                    }`}>
                                                    {type.is_active ? t.common.active : t.common.inactive}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => openEdit(type)}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="text-red-500 hover:text-red-600"
                                                        onClick={() => handleDelete(type.id)}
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
