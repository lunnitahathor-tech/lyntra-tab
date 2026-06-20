'use client'

import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Search, CreditCard, Calendar } from 'lucide-react'
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { BankCard, CardType } from '@/types'
import { getBankCards, createBankCard, updateBankCard, deleteBankCard, getCardTypes, getBankAccountOptions } from '@/actions/bank-cards'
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
import { Badge } from "@/components/ui/badge"

export default function BankCardsPage() {
    const { t } = useLanguage()
    const { toast } = useToast()
    const [cards, setCards] = useState<BankCard[]>([])
    const [types, setTypes] = useState<CardType[]>([])
    const [accounts, setAccounts] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingCard, setEditingCard] = useState<BankCard | null>(null)
    const [formData, setFormData] = useState({
        account_id: '',
        type_id: '',
        card_number: '',
        holder_name: '',
        credit_limit: '' as string | number,
        expiration_date: '',
        alias: '',
        is_active: true
    })

    useEffect(() => {
        loadData()
    }, [])

    const loadData = async () => {
        try {
            setLoading(true)
            const [cardsData, typesData, accountsData] = await Promise.all([
                getBankCards(),
                getCardTypes(),
                getBankAccountOptions()
            ])
            setCards(cardsData.data || [])
            setTypes(typesData.data || [])
            setAccounts(accountsData.data || [])
        } catch (error) {
            toast(t.common.error, 'error')
        } finally {
            setLoading(false)
        }
    }

    const loadCards = async () => {
        const data = await getBankCards()
        setCards(data.data || [])
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const payload = {
                ...formData,
                credit_limit: formData.credit_limit ? Number(formData.credit_limit) : null,
                expiration_date: formData.expiration_date || null
            }

            if (editingCard) {
                await updateBankCard(editingCard.id, payload)
                toast(t.common.saved, 'success')
            } else {
                await createBankCard(payload)
                toast(t.common.saved, 'success')
            }
            setIsDialogOpen(false)
            loadCards()
            resetForm()
        } catch (error) {
            toast(t.common.error, 'error')
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm(t.common.confirmDelete)) return
        try {
            await deleteBankCard(id)
            toast(t.common.deleted, 'success')
            loadCards()
        } catch (error) {
            toast(t.common.error, 'error')
        }
    }

    const openEdit = (card: BankCard) => {
        setEditingCard(card)
        setFormData({
            account_id: card.account_id,
            type_id: card.type_id,
            card_number: card.card_number,
            holder_name: card.holder_name || '',
            credit_limit: card.credit_limit || '',
            expiration_date: card.expiration_date || '',
            alias: card.alias || '',
            is_active: card.is_active
        })
        setIsDialogOpen(true)
    }

    const resetForm = () => {
        setEditingCard(null)
        setFormData({
            account_id: '',
            type_id: '',
            card_number: '',
            holder_name: '',
            credit_limit: '',
            expiration_date: '',
            alias: '',
            is_active: true
        })
    }

    const filteredCards = cards.filter(c =>
        c.card_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.holder_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.alias?.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const selectedType = types.find(t => t.id === formData.type_id)

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">Tarjetas Bancarias</h2>
                    <p className="text-muted-foreground">
                        Gestiona las tarjetas asociadas a tus cuentas bancarias.
                    </p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={(open) => {
                    setIsDialogOpen(open)
                    if (!open) resetForm()
                }}>
                    <DialogTrigger asChild>
                        <Button className="gap-2">
                            <Plus size={16} />
                            Nueva Tarjeta
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                        <DialogHeader>
                            <DialogTitle>
                                {editingCard ? 'Editar Tarjeta' : 'Nueva Tarjeta'}
                            </DialogTitle>
                            <DialogDescription>
                                {editingCard ? 'Actualiza los datos de la tarjeta.' : 'Registra una nueva tarjeta bancaria.'}
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">

                            <div className="space-y-2 col-span-2">
                                <Label htmlFor="account">Cuenta Bancaria</Label>
                                <Select
                                    value={formData.account_id}
                                    onValueChange={(val) => setFormData({ ...formData, account_id: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecciona cuenta">
                                            {accounts.find(a => a.id === formData.account_id)
                                                ? `${accounts.find(a => a.id === formData.account_id)?.bank_name} - ${accounts.find(a => a.id === formData.account_id)?.iban}`
                                                : "Selecciona cuenta"}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {accounts.map(acc => (
                                            <SelectItem key={acc.id} value={acc.id}>
                                                {acc.bank_name} - {acc.iban}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="type">Tipo de Tarjeta</Label>
                                <Select
                                    value={formData.type_id}
                                    onValueChange={(val) => setFormData({ ...formData, type_id: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecciona tipo">
                                            {types.find(t => t.id === formData.type_id)
                                                ? `${types.find(t => t.id === formData.type_id)?.name} (${types.find(t => t.id === formData.type_id)?.type === 'CREDIT' ? 'Crédito' : 'Débito'})`
                                                : "Selecciona tipo"}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {types.map(t => (
                                            <SelectItem key={t.id} value={t.id}>
                                                {t.name} ({t.type === 'CREDIT' ? 'Crédito' : 'Débito'})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="card_number">Número (Máscara/Parcial)</Label>
                                <Input
                                    id="card_number"
                                    placeholder="**** **** **** 1234"
                                    value={formData.card_number}
                                    onChange={(e) => setFormData({ ...formData, card_number: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="holder">Titular</Label>
                                <Input
                                    id="holder"
                                    placeholder="Nombre Apellido"
                                    value={formData.holder_name}
                                    onChange={(e) => setFormData({ ...formData, holder_name: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="alias">Alias (Opcional)</Label>
                                <Input
                                    id="alias"
                                    placeholder="Tarjeta Oficina"
                                    value={formData.alias}
                                    onChange={(e) => setFormData({ ...formData, alias: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="expiration">Vencimiento</Label>
                                <div className="relative">
                                    <Calendar className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="expiration"
                                        type="date"
                                        className="pl-9"
                                        value={formData.expiration_date}
                                        onChange={(e) => setFormData({ ...formData, expiration_date: e.target.value })}
                                    />
                                </div>
                            </div>

                            {selectedType?.type === 'CREDIT' && (
                                <div className="space-y-2">
                                    <Label htmlFor="limit">Límite de Crédito</Label>
                                    <Input
                                        id="limit"
                                        type="number"
                                        step="0.01"
                                        placeholder="0.00"
                                        value={formData.credit_limit}
                                        onChange={(e) => setFormData({ ...formData, credit_limit: e.target.value })}
                                    />
                                </div>
                            )}

                            <div className="flex items-center space-x-2 col-span-2 pt-2">
                                <Switch
                                    id="active"
                                    checked={formData.is_active}
                                    onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                                />
                                <Label htmlFor="active">{t.common.active}</Label>
                            </div>

                            <DialogFooter className="col-span-2 mt-4">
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
                        <CardTitle>Listado de Tarjetas</CardTitle>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-4 mb-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Buscar por número, titular..."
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
                                    <TableHead>Número</TableHead>
                                    <TableHead>Banco</TableHead>
                                    <TableHead>Tipo</TableHead>
                                    <TableHead>Titular</TableHead>
                                    <TableHead>Vencimiento</TableHead>
                                    <TableHead>{t.common.status}</TableHead>
                                    <TableHead className="text-right">{t.common.actions}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-24 text-center">
                                            {t.common.loading}
                                        </TableCell>
                                    </TableRow>
                                ) : filteredCards.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="h-24 text-center">
                                            {t.common.noResults}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredCards.map((card) => (
                                        <TableRow key={card.id}>
                                            <TableCell className="font-medium">
                                                <div className="flex flex-col">
                                                    <span>{card.card_number}</span>
                                                    {card.alias && <span className="text-xs text-muted-foreground">{card.alias}</span>}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col text-sm">
                                                    <span>{card.account?.bank_name}</span>
                                                    <span className="text-xs text-muted-foreground truncate max-w-[150px]">{card.account?.iban}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={
                                                    card.card_type?.type === 'CREDIT'
                                                        ? 'bg-blue-600 hover:bg-blue-700 text-white border-transparent'
                                                        : 'bg-orange-500 hover:bg-orange-600 text-white border-transparent'
                                                }>
                                                    {card.card_type?.name}
                                                </Badge>
                                                {card.credit_limit && (
                                                    <div className="text-xs text-muted-foreground mt-1">
                                                        Lim: {Number(card.credit_limit).toLocaleString('es-ES', { minimumFractionDigits: 2 })}€
                                                    </div>
                                                )}
                                            </TableCell>
                                            <TableCell>{card.holder_name || '-'}</TableCell>
                                            <TableCell>{card.expiration_date ? new Date(card.expiration_date).toLocaleDateString() : '-'}</TableCell>
                                            <TableCell>
                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${card.is_active
                                                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                    : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                                                    }`}>
                                                    {card.is_active ? t.common.active : t.common.inactive}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => openEdit(card)}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="text-red-500 hover:text-red-600"
                                                        onClick={() => handleDelete(card.id)}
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
