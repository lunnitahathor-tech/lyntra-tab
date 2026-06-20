'use client'

import { useEffect, useState } from 'react'
import { lyntraSupabase } from '@/lib/supabase'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowLeft, Save, Tag as TagIcon } from "lucide-react"
import Link from 'next/link'
import { useRouter, useParams } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { useAuth } from '@/contexts/AuthContext'

import { Company, BankAccount, Category, Tag, PaymentMethod } from '@/types'
import { getPaymentMethods } from '@/actions/payment-methods'

import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { AttachmentManager } from '@/components/AttachmentManager'

export default function TreasuryFormPage() {
    const router = useRouter()
    const params = useParams()
    const { t } = useLanguage()
    const { toast } = useToast()
    const { user: authUser } = useAuth()

    const [loading, setLoading] = useState(false)
    const [dataLoaded, setDataLoaded] = useState(false)
    const [companies, setCompanies] = useState<Company[]>([])
    const [accounts, setAccounts] = useState<BankAccount[]>([])

    const [categories, setCategories] = useState<Category[]>([])
    const [tags, setTags] = useState<Tag[]>([])
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])


    // Form State
    const [formData, setFormData] = useState({
        date_value: new Date().toISOString().split('T')[0],
        company_id: '',
        account_id: '',
        category_id: '',
        type: 'EXPENSE',
        amount: '',
        currency: 'EUR',
        description: '',

        counterparty: '',
        status: 'COMPLETED',
        payment_method: ''
    })



    const [selectedTags, setSelectedTags] = useState<string[]>([])

    const movementId = Array.isArray(params.id) ? params.id[0] : params.id
    const isEditing = !!movementId

    useEffect(() => {
        async function loadData() {
            await fetchMasterData()
            if (isEditing && movementId) {
                await fetchMovement(movementId)
            }
            setDataLoaded(true)
        }
        loadData()
    }, [movementId])

    async function fetchMasterData() {
        const token = localStorage.getItem('eth_auth_token')
        if (!token) return
        const headers = { 'Authorization': `Bearer ${token}` }

        try {
            const [companiesRes, accountsRes, categoriesRes, tagsRes] = await Promise.all([
                fetch('/api/masters/companies', { headers }),
                fetch('/api/masters/accounts', { headers }),

                fetch('/api/masters/categories', { headers }),
                fetch('/api/masters/tags', { headers })
            ])

            const paymentMethodsData = await getPaymentMethods()


            if (companiesRes.ok) {
                const data = await companiesRes.json()
                console.log("Companies loaded:", data.length, data)
                setCompanies(data)
            }
            if (accountsRes.ok) {
                const data = await accountsRes.json()
                console.log("Accounts loaded:", data.length)
                setAccounts(data)
            }
            if (categoriesRes.ok) {
                const data = await categoriesRes.json()
                console.log("Categories loaded:", data.length, data)
                setCategories(data)
            }
            if (tagsRes.ok) {
                const data = await tagsRes.json()
                console.log("Tags loaded:", data.length)

                setTags(data)
            }
            if (paymentMethodsData?.success && paymentMethodsData.data) {
                setPaymentMethods(paymentMethodsData.data)
            }

        } catch (error) {
            console.error("Error fetching master data:", error)
        }
    }

    async function fetchMovement(id: string) {
        setLoading(true)
        try {
            const token = localStorage.getItem('eth_auth_token')
            if (!token) throw new Error("No session")

            const response = await fetch(`/api/treasury/movement/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })

            if (!response.ok) throw new Error("Failed to fetch movement")

            const data = await response.json()
            console.log("Movement data:", data)

            if (data) {
                setFormData({
                    date_value: data.date_value,
                    company_id: data.company_id || '',
                    account_id: data.account_id || '',
                    category_id: data.category_id || '',
                    type: data.type,
                    amount: data.amount.toString(),
                    currency: data.currency,

                    description: data.description || '',
                    counterparty: data.counterparty || '',
                    status: data.status,
                    payment_method: data.payment_method || ''


                })

                if (data.eth_movement_tags) {
                    setSelectedTags(data.eth_movement_tags.map((t: any) => t.tag_id))
                }

                // Inject company/category if they came with the movement
                if (data.eth_companies && Array.isArray(data.eth_companies) && data.eth_companies.length > 0) {
                    const companyData = data.eth_companies[0]
                    setCompanies(prev => {
                        if (!prev.find(c => c.id === companyData.id)) {
                            console.log("Injecting company:", companyData)
                            return [...prev, companyData]
                        }
                        return prev
                    })
                }
                if (data.eth_categories && Array.isArray(data.eth_categories) && data.eth_categories.length > 0) {
                    const categoryData = data.eth_categories[0]
                    setCategories(prev => {
                        if (!prev.find(c => c.id === categoryData.id)) {
                            console.log("Injecting category:", categoryData)
                            return [...prev, categoryData]
                        }
                        return prev
                    })
                }
            }
        } catch (error) {
            console.error(error)
            toast(t.common.error, 'error')
            router.push('/treasury')
        } finally {
            setLoading(false)
        }
    }

    const toggleTag = (tagId: string) => {
        setSelectedTags(prev =>
            prev.includes(tagId)
                ? prev.filter(id => id !== tagId)
                : [...prev, tagId]
        )
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)

        try {
            const payload = {
                ...formData,

                amount: parseFloat(formData.amount),
                company_id: formData.company_id || null,
                account_id: formData.account_id || null,
                category_id: formData.category_id || null,
                payment_method: formData.payment_method || null

            }

            // Secure Save via RPC 
            if (!authUser?.id) throw new Error('Authentication required')

            const { data: savedId, error: rpcError } = await lyntraSupabase.rpc('admin_save_treasury_movement', {
                p_admin_id: authUser.id,
                p_movement_id: isEditing ? movementId : null,
                p_payload: payload,
                p_tag_ids: selectedTags
            })
            if (rpcError) throw rpcError

            toast(isEditing ? t.common.updated : t.common.saved, 'success')
            router.push('/treasury')
        } catch (error: any) {
            console.error('Error saving:', error)

            let errorMessage = error.message
            // Check for RLS policy violation code 42501 or message text
            if (errorMessage.includes('row-level security policy') || error.code === '42501') {
                errorMessage = t.common.permissionDeniedMovement
            }

            toast(t.common.error + ': ' + errorMessage, 'error')
        } finally {
            setLoading(false)
        }
    }

    // Get display value for company
    const getCompanyDisplay = () => {
        if (!formData.company_id) return t.treasury.allCompanies
        const company = companies.find(c => c.id === formData.company_id)
        return company ? company.name : formData.company_id
    }

    // Get display value for category
    const getCategoryDisplay = () => {
        if (!formData.category_id) return t.masters.selectCategory
        const category = categories.find(c => c.id === formData.category_id)
        return category ? category.name : formData.category_id
    }

    // Get display value for account
    const getAccountDisplay = () => {
        if (!formData.account_id) return t.treasury.allAccounts
        const account = accounts.find(a => a.id === formData.account_id)
        if (!account) return formData.account_id

        const last4 = account.iban ? account.iban.slice(-4) : (account.account_number ? account.account_number.slice(-4) : '????')
        return `${account.bank_name} **** ${last4}`
    }


    // Get display value for payment method
    const getPaymentMethodDisplay = () => {
        if (!formData.payment_method) return t.masters.selectType
        const method = paymentMethods.find(pm => pm.id === formData.payment_method)
        return method ? method.name : formData.payment_method
    }

    return (

        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/treasury">
                    <Button variant="ghost" size="icon">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-2xl font-bold">{isEditing ? t.treasury.editMovement : t.treasury.newMovement}</h1>
                    <p className="text-muted-foreground">{t.treasury.description}</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 bg-card p-6 rounded-lg border border-border">
                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label required>{t.treasury.date}</Label>
                        <Input
                            type="date"
                            required
                            value={formData.date_value}
                            onChange={e => setFormData({ ...formData, date_value: e.target.value })}
                            placeholder={t.placeholders.date}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label required>{t.treasury.type}</Label>
                        <Select
                            value={formData.type}
                            onValueChange={val => setFormData({ ...formData, type: val })}
                        >
                            <SelectTrigger>
                                <SelectValue>
                                    {formData.type === 'INCOME' ? t.treasury.income : t.treasury.expense}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="INCOME">{t.treasury.income}</SelectItem>
                                <SelectItem value="EXPENSE">{t.treasury.expense}</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label required>{t.treasury.amount}</Label>
                        <Input
                            type="number"
                            step="0.01"
                            required
                            value={formData.amount}
                            onChange={e => setFormData({ ...formData, amount: e.target.value })}
                            placeholder={t.placeholders.amount}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label required>{t.treasury.currency}</Label>
                        <Select
                            value={formData.currency}
                            onValueChange={val => setFormData({ ...formData, currency: val })}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="EUR">EUR</SelectItem>
                                <SelectItem value="USD">USD</SelectItem>
                                <SelectItem value="GBP">GBP</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label required>{t.masters.company}</Label>
                        <Select
                            value={formData.company_id}
                            onValueChange={val => setFormData({ ...formData, company_id: val })}
                            disabled={!dataLoaded}
                        >
                            <SelectTrigger>
                                <span className="block truncate">{getCompanyDisplay()}</span>
                            </SelectTrigger>
                            <SelectContent>
                                {companies.map(c => (
                                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label required>{t.masters.bankAccount}</Label>
                        <Select
                            value={formData.account_id}
                            onValueChange={val => setFormData({ ...formData, account_id: val })}
                        >
                            <SelectTrigger>
                                <span className="block truncate">{getAccountDisplay()}</span>
                            </SelectTrigger>
                            <SelectContent>
                                {accounts
                                    .filter(a => !formData.company_id || a.company_id === formData.company_id)
                                    .map(a => {
                                        const last4 = a.iban ? a.iban.slice(-4) : (a.account_number ? a.account_number.slice(-4) : '????')
                                        return (
                                            <SelectItem key={a.id} value={a.id}>{a.bank_name} **** {last4}</SelectItem>
                                        )
                                    })}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label>{t.masters.categoriesTitle}</Label>
                    <Select
                        value={formData.category_id}
                        onValueChange={val => setFormData({ ...formData, category_id: val })}
                        disabled={!dataLoaded}
                    >
                        <SelectTrigger>
                            <span className="block truncate">{getCategoryDisplay()}</span>
                        </SelectTrigger>
                        <SelectContent>
                            {categories
                                .filter(c => c.type === formData.type)
                                .map(c => (
                                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label>{t.masters.paymentMethodsTitle}</Label>

                    <Select
                        value={formData.payment_method}
                        onValueChange={val => setFormData({ ...formData, payment_method: val })}
                    >
                        <SelectTrigger>
                            <span className="block truncate">{getPaymentMethodDisplay()}</span>
                        </SelectTrigger>
                        <SelectContent>

                            {paymentMethods.filter(pm => pm.is_active).map(pm => (
                                <SelectItem key={pm.id} value={pm.id}>{pm.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label>{t.masters.tagsTitle}</Label>
                    <div className="flex flex-wrap gap-2 p-3 border rounded-md bg-muted/50 border-input">
                        {tags.length === 0 ? (
                            <span className="text-sm text-muted-foreground">No tags available</span>
                        ) : (
                            tags.map(tag => {
                                const isSelected = selectedTags.includes(tag.id)
                                return (
                                    <Badge
                                        key={tag.id}
                                        variant={isSelected ? "default" : "outline"}
                                        className={`cursor-pointer hover:opacity-80 transition-all ${isSelected
                                            ? `bg-${tag.color}-500 hover:bg-${tag.color}-600 border-${tag.color}-600`
                                            : `text-muted-foreground border-input hover:border-primary`
                                            }`}
                                        onClick={() => toggleTag(tag.id)}
                                    >
                                        {isSelected && <TagIcon className="w-3 h-3 mr-1" />}
                                        {tag.name}
                                    </Badge>
                                )
                            })
                        )}
                    </div>
                </div>

                <div className="space-y-2">
                    <Label required>{t.treasury.descriptionLabel}</Label>
                    <Input
                        required
                        value={formData.description}
                        onChange={e => setFormData({ ...formData, description: e.target.value })}
                        placeholder={t.placeholders.description}
                    />
                </div>

                <div className="space-y-2">
                    <Label>{t.treasury.counterparty}</Label>
                    <Input
                        placeholder={t.placeholders.counterparty}
                        value={formData.counterparty}
                        onChange={e => setFormData({ ...formData, counterparty: e.target.value })}
                    />
                </div>

                <div className="flex justify-end pt-4">
                    <Button type="submit" disabled={loading}>
                        <Save className="mr-2 h-4 w-4" />
                        {loading ? t.treasury.saving : t.treasury.saveMovement}
                    </Button>
                </div>
            </form>

            {isEditing && movementId && (
                <div className="bg-card p-6 rounded-lg border border-border">
                    <AttachmentManager
                        entityType="MOVEMENT"
                        entityId={movementId}
                    />
                </div>
            )}

            <div className="p-4 border rounded bg-slate-950 text-slate-200 text-xs font-mono">
                <p>Debug Info:</p>
                <p>Companies Loaded: {companies.length}</p>
                <p>Selected Comp ID: {formData.company_id}</p>
                <p>Company Display: {getCompanyDisplay()}</p>
                <p>Categories Loaded: {categories.length}</p>
                <p>Selected Cat ID: {formData.category_id}</p>
                <p>Category Display: {getCategoryDisplay()}</p>
                {companies.length > 0 && (
                    <p>First Comp: {companies[0].id} - {companies[0].name}</p>
                )}
            </div>
        </div>
    )
}
