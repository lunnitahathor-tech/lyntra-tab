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
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Pencil, Trash2, ArrowLeft, Calendar, DollarSign, AlertCircle } from "lucide-react"
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { BankAccount, AccountBalance, FinancialProduct, FinancialProductType } from '@/types'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function BankAccountDetailsPage() {
    const params = useParams()
    const id = params.id as string
    const { t } = useLanguage()
    const { toast } = useToast()

    const [account, setAccount] = useState<BankAccount | null>(null)
    const [balances, setBalances] = useState<AccountBalance[]>([])
    const [products, setProducts] = useState<FinancialProduct[]>([])
    const [productTypes, setProductTypes] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    // Dialog States
    const [isBalanceDialogOpen, setIsBalanceDialogOpen] = useState(false)
    const [currentBalance, setCurrentBalance] = useState<Partial<AccountBalance>>({})

    const [isProductDialogOpen, setIsProductDialogOpen] = useState(false)
    const [currentProduct, setCurrentProduct] = useState<Partial<FinancialProduct>>({})
    const [isEditingProduct, setIsEditingProduct] = useState(false)

    useEffect(() => {
        if (id) fetchData()
    }, [id])

    async function fetchData() {
        try {
            setLoading(true)
            // Fetch Account Details
            const { data: accountData, error: accountError } = await supabase
                .from('eth_bank_accounts')
                .select('*, company:eth_companies(name), bank:eth_banks(name)')
                .eq('id', id)
                .single()

            if (accountError) throw accountError
            setAccount(accountData)

            // Fetch Balances
            const { data: balancesData, error: balancesError } = await supabase
                .from('eth_account_balances')
                .select('*')
                .eq('account_id', id)
                .order('balance_date', { ascending: false })

            if (balancesError) throw balancesError
            setBalances(balancesData || [])

            // Fetch Products
            const { data: productsData, error: productsError } = await supabase
                .from('eth_financial_products')
                .select('*, product_type:eth_product_types(name)')
                .eq('bank_account_id', id)
                .order('created_at', { ascending: false })

            if (productsError) throw productsError
            setProducts(productsData || [])

            // Fetch Product Types
            const { data: typesData } = await supabase
                .from('eth_product_types')
                .select('*')
                .order('name')

            setProductTypes(typesData || [])

        } catch (error: any) {
            console.error('Error fetching details:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    // --- Balance Handlers ---
    async function handleSaveBalance() {
        try {
            if (!currentBalance.balance_date || currentBalance.balance_amount === undefined) {
                toast('Date and Amount are required', 'error')
                return
            }

            const balanceData = {
                account_id: id,
                balance_date: currentBalance.balance_date,
                balance_amount: currentBalance.balance_amount,
                available_balance: currentBalance.available_balance,
                currency: account?.currency || 'EUR'
            }

            const { error } = await supabase
                .from('eth_account_balances')
                .insert([balanceData])

            if (error) throw error

            toast(t.common.saved, 'success')
            setIsBalanceDialogOpen(false)
            fetchData()
        } catch (error: any) {
            console.error('Error saving balance:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    async function handleDeleteBalance(balanceId: string) {
        if (!confirm(t.common.confirmDelete)) return
        try {
            const { error } = await supabase.from('eth_account_balances').delete().eq('id', balanceId)
            if (error) throw error
            toast(t.common.deleted, 'success')
            fetchData()
        } catch (error: any) {
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    // --- Product Handlers ---
    async function handleSaveProduct() {
        try {
            if (!currentProduct.name || !currentProduct.type_id) {
                toast('Name and Type are required', 'error')
                return
            }

            const productData = {
                bank_account_id: id,
                type_id: currentProduct.type_id,
                name: currentProduct.name,
                amount: currentProduct.amount,
                interest_rate: currentProduct.interest_rate,
                start_date: currentProduct.start_date,
                end_date: currentProduct.end_date,
                notes: (currentProduct as any).notes, // Cast to any if notes is not in type yet, or add to type
                status: currentProduct.status || 'ACTIVE',
                currency: account?.currency || 'EUR'
            }

            let error
            if (isEditingProduct && currentProduct.id) {
                const { error: updateError } = await supabase
                    .from('eth_financial_products')
                    .update(productData)
                    .eq('id', currentProduct.id)
                error = updateError
            } else {
                const { error: insertError } = await supabase
                    .from('eth_financial_products')
                    .insert([productData])
                error = insertError
            }

            if (error) throw error

            toast(isEditingProduct ? t.common.updated : t.common.saved, 'success')
            setIsProductDialogOpen(false)
            fetchData()
        } catch (error: any) {
            console.error('Error saving product:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    async function handleDeleteProduct(productId: string) {
        if (!confirm(t.common.confirmDelete)) return
        try {
            const { error } = await supabase.from('eth_financial_products').delete().eq('id', productId)
            if (error) throw error
            toast(t.common.deleted, 'success')
            fetchData()
        } catch (error: any) {
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    if (loading && !account) return <div className="p-8 text-center">{t.common.loading}</div>

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/masters/bank-accounts">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{account?.bank_name} - {account?.currency}</h1>
                    <p className="text-muted-foreground font-mono">{account?.iban}</p>
                </div>
            </div>

            <Tabs defaultValue="balances" className="w-full">
                <TabsList>
                    <TabsTrigger value="balances">{t.masters.balances}</TabsTrigger>
                    <TabsTrigger value="products">{t.masters.products}</TabsTrigger>
                </TabsList>

                {/* BALANCES TAB */}
                <TabsContent value="balances" className="space-y-4">
                    <div className="flex justify-end">
                        <Button onClick={() => {
                            setCurrentBalance({ balance_date: new Date().toISOString().split('T')[0] })
                            setIsBalanceDialogOpen(true)
                        }}>
                            <Plus className="mr-2 h-4 w-4" />
                            {t.masters.newBalance}
                        </Button>
                    </div>
                    <div className="rounded-md border bg-white dark:bg-slate-950">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>{t.masters.balanceDate}</TableHead>
                                    <TableHead className="text-right">{t.masters.balanceAmount}</TableHead>
                                    <TableHead className="text-right">{t.masters.availableBalance}</TableHead>
                                    <TableHead className="text-right">{t.common.actions}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {balances.map((bal) => (
                                    <TableRow key={bal.id}>
                                        <TableCell>{new Date(bal.balance_date).toLocaleDateString()}</TableCell>
                                        <TableCell className="text-right font-medium">
                                            {Number(bal.balance_amount).toLocaleString('es-ES', { minimumFractionDigits: 2 })} {bal.currency}
                                        </TableCell>
                                        <TableCell className="text-right text-muted-foreground">
                                            {bal.available_balance ? Number(bal.available_balance).toLocaleString('es-ES', { minimumFractionDigits: 2 }) : '-'}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" onClick={() => handleDeleteBalance(bal.id)} className="text-red-500 hover:text-red-600">
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </TabsContent>

                {/* PRODUCTS TAB */}
                <TabsContent value="products" className="space-y-4">
                    <div className="flex justify-end">
                        <Button onClick={() => {
                            setCurrentProduct({ status: 'ACTIVE' })
                            setIsEditingProduct(false)
                            setIsProductDialogOpen(true)
                        }}>
                            <Plus className="mr-2 h-4 w-4" />
                            {t.masters.newProduct}
                        </Button>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {products.map((prod) => (
                            <Card key={prod.id}>
                                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                    <CardTitle className="text-sm font-medium">
                                        {prod.name}
                                    </CardTitle>
                                    <span className="text-xs font-bold px-2 py-1 rounded bg-slate-100 dark:bg-slate-800">
                                        {prod.product_type?.name || 'Unknown'}
                                    </span>
                                </CardHeader>
                                <CardContent>
                                    <div className="text-2xl font-bold">
                                        {prod.amount ? Number(prod.amount).toLocaleString('es-ES', { minimumFractionDigits: 2 }) : '-'} {account?.currency}
                                    </div>
                                    <div className="text-xs text-muted-foreground mt-1 space-y-1">
                                        {prod.interest_rate && <div>Interest: {(prod.interest_rate * 100).toFixed(2)}%</div>}
                                        {prod.end_date && <div>Maturity: {new Date(prod.end_date).toLocaleDateString()}</div>}
                                    </div>
                                    <div className="flex justify-end mt-4 gap-2">
                                        <Button variant="ghost" size="sm" onClick={() => {
                                            setCurrentProduct(prod)
                                            setIsEditingProduct(true)
                                            setIsProductDialogOpen(true)
                                        }}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="sm" onClick={() => handleDeleteProduct(prod.id)} className="text-red-500">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </TabsContent>
            </Tabs>

            {/* BALANCE DIALOG */}
            <Dialog open={isBalanceDialogOpen} onOpenChange={setIsBalanceDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t.masters.newBalance}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>{t.masters.balanceDate}</Label>
                            <Input
                                type="date"
                                value={currentBalance.balance_date || ''}
                                onChange={(e) => setCurrentBalance({ ...currentBalance, balance_date: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>{t.masters.balanceAmount}</Label>
                            <Input
                                type="number"
                                step="0.01"
                                value={currentBalance.balance_amount || ''}
                                onChange={(e) => setCurrentBalance({ ...currentBalance, balance_amount: parseFloat(e.target.value) })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>{t.masters.availableBalance} (Optional)</Label>
                            <Input
                                type="number"
                                step="0.01"
                                value={currentBalance.available_balance || ''}
                                onChange={(e) => setCurrentBalance({ ...currentBalance, available_balance: parseFloat(e.target.value) })}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsBalanceDialogOpen(false)}>{t.common.cancel}</Button>
                        <Button onClick={handleSaveBalance}>{t.common.save}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* PRODUCT DIALOG */}
            <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{isEditingProduct ? t.masters.editProduct : t.masters.newProduct}</DialogTitle>
                    </DialogHeader>
                    <div className="grid grid-cols-2 gap-4 py-4">
                        <div className="col-span-2 space-y-2">
                            <Label>{t.masters.productName}</Label>
                            <Input
                                value={currentProduct.name || ''}
                                onChange={(e) => setCurrentProduct({ ...currentProduct, name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>{t.masters.productType}</Label>
                            <Select
                                value={currentProduct.type_id || ''}
                                onValueChange={(val) => setCurrentProduct({ ...currentProduct, type_id: val })}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder={t.masters.selectType} />
                                </SelectTrigger>
                                <SelectContent>
                                    {productTypes.map(type => (
                                        <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>{t.masters.principalAmount}</Label>
                            <Input
                                type="number"
                                step="0.01"
                                value={currentProduct.amount || ''}
                                onChange={(e) => setCurrentProduct({ ...currentProduct, amount: parseFloat(e.target.value) })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>{t.masters.interestRate} (0.05 = 5%)</Label>
                            <Input
                                type="number"
                                step="0.0001"
                                value={currentProduct.interest_rate || ''}
                                onChange={(e) => setCurrentProduct({ ...currentProduct, interest_rate: parseFloat(e.target.value) })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>{t.masters.maturityDate}</Label>
                            <Input
                                type="date"
                                value={currentProduct.end_date || ''}
                                onChange={(e) => setCurrentProduct({ ...currentProduct, end_date: e.target.value })}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsProductDialogOpen(false)}>{t.common.cancel}</Button>
                        <Button onClick={handleSaveProduct}>{t.common.save}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
