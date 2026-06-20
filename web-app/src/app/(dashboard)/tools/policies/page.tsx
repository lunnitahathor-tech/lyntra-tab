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
import { Plus, Pencil, Trash2, Shield, ArrowLeft } from "lucide-react"
import Link from 'next/link'
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { AIPolicy } from '@/types'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"

export default function PoliciesPage() {
    const [policies, setPolicies] = useState<AIPolicy[]>([])
    const [loading, setLoading] = useState(true)
    const { t } = useLanguage()
    const { toast } = useToast()
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingPolicy, setEditingPolicy] = useState<AIPolicy | null>(null)

    // Form State
    const [formData, setFormData] = useState<Partial<AIPolicy>>({
        name: '',
        description: '',
        allowed_areas: [],
        access_level: 'READ_ONLY',
        filters: {},
        is_active: true
    })

    const AVAILABLE_AREAS = ['TREASURY', 'MASTERS', 'USERS', 'REPORTS', 'TOOLS']

    const DB_TABLES = [
        // Treasury Core
        { id: 'eth_treasury_movements', label: 'Treasury Movements' },
        { id: 'eth_account_balances', label: 'Account Balances' },
        { id: 'eth_intercompany_movements', label: 'Intercompany Movements' },

        // Banking
        { id: 'eth_bank_accounts', label: 'Bank Accounts' },
        { id: 'eth_banks', label: 'Banks' },
        { id: 'eth_bank_branches', label: 'Bank Branches' },
        { id: 'eth_bank_contacts', label: 'Bank Contacts' },
        { id: 'eth_bank_cards', label: 'Bank Cards' },
        { id: 'eth_card_types', label: 'Card Types' },
        { id: 'eth_financial_products', label: 'Financial Products' },
        { id: 'eth_product_types', label: 'Product Types' },

        // Organization & Contacts
        { id: 'eth_companies', label: 'Companies' },
        { id: 'eth_business_groups', label: 'Business Groups' },
        { id: 'eth_contacts', label: 'Contacts' },
        { id: 'eth_contact_types', label: 'Contact Types' },

        // Classification
        { id: 'eth_categories', label: 'Categories' },
        { id: 'eth_movement_categories', label: 'Movement Categories' },
        { id: 'eth_tags', label: 'Tags' },
        { id: 'eth_payment_methods', label: 'Payment Methods' },

        // Analytical Views (KPIs & Forecasts)
        { id: 'v_eth_real_balance_snapshot', label: 'View: Real Balance Snapshot' },
        { id: 'v_eth_projected_balance_curve', label: 'View: Projected Balance Curve' },
        { id: 'v_eth_cash_in_forecast', label: 'View: Cash In Forecast' },
        { id: 'v_eth_cash_out_forecast', label: 'View: Cash Out Forecast' },
        { id: 'v_eth_net_cashflow_period', label: 'View: Net Cashflow Period' },
        { id: 'v_eth_kpi_burn_rate', label: 'View: Burn Rate' },
        { id: 'v_eth_kpi_runway', label: 'View: Runway' },
        { id: 'v_eth_dashboard_kpis', label: 'View: Dashboard KPIs' },
        { id: 'v_eth_tax_forecast', label: 'View: Tax Forecast' },
        { id: 'v_eth_bank_fees_analysis', label: 'View: Bank Fees Analysis' },
        { id: 'v_eth_recurring_expenses', label: 'View: Recurring Expenses' },
        { id: 'v_eth_credit_policy_status', label: 'View: Credit Policy Status' },
        { id: 'v_eth_kpi_dso', label: 'View: DSO (Days Sales Outstanding)' },
        { id: 'v_eth_kpi_dpo', label: 'View: DPO (Days Payable Outstanding)' },

        // Geographic & Currency
        { id: 'eth_countries', label: 'Countries' },
        { id: 'eth_currencies', label: 'Currencies' },

        // System & AI
        { id: 'eth_users', label: 'Users (Restricted)' },
        { id: 'eth_audit_logs', label: 'Audit Logs' },
        { id: 'eth_ai_suggestions', label: 'AI Suggestions' },
        { id: 'eth_ai_logs', label: 'AI Logs' },
        { id: 'eth_treasury_kpis', label: 'Treasury KPI Cache' }
    ]

    useEffect(() => {
        fetchPolicies()
    }, [])

    async function fetchPolicies() {
        try {
            setLoading(true)
            const { data, error } = await lyntraSupabase
                .from('eth_ai_policies')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) throw error
            setPolicies(data as AIPolicy[])
        } catch (error: any) {
            console.error('Error fetching policies:', error)
            toast(t.common.error, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        try {
            if (editingPolicy) {
                const { error } = await lyntraSupabase
                    .from('eth_ai_policies')
                    .update(formData)
                    .eq('id', editingPolicy.id)
                if (error) throw error
                toast(t.common.updated, 'success')
            } else {
                const { error } = await lyntraSupabase
                    .from('eth_ai_policies')
                    .insert([formData])
                if (error) throw error
                toast(t.common.saved, 'success')
            }

            setIsDialogOpen(false)
            setEditingPolicy(null)
            setFormData({
                name: '',
                description: '',
                allowed_areas: [],
                access_level: 'READ_ONLY',
                filters: { tables: [] },
                is_active: true
            })
            fetchPolicies()
        } catch (error: any) {
            console.error('Error saving policy:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    async function handleDelete(id: string) {
        if (!confirm(t.common.confirmDelete)) return
        try {
            const response = await fetch(`/api/policies?id=${id}`, {
                method: 'DELETE',
            })
            const data = await response.json()

            if (!response.ok) {
                console.error("Delete failed details:", data);
                throw new Error(data.error || 'Failed to delete policy')
            }

            toast(t.common.deleted, 'success')
            window.location.reload()
        } catch (error: any) {
            console.error('Error deleting policy:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    function openEdit(policy: AIPolicy) {
        setEditingPolicy(policy)
        setFormData({
            name: policy.name,
            description: policy.description,
            allowed_areas: policy.allowed_areas,
            access_level: policy.access_level,
            filters: policy.filters || { tables: [] },
            is_active: policy.is_active
        })
        setIsDialogOpen(true)
    }

    function toggleArea(area: string) {
        const current = formData.allowed_areas || []
        if (current.includes(area)) {
            setFormData({ ...formData, allowed_areas: current.filter(a => a !== area) })
        } else {
            setFormData({ ...formData, allowed_areas: [...current, area] })
        }
    }

    function toggleTable(tableId: string) {
        const currentFilters = formData.filters || {}
        const currentTables = currentFilters.tables || []

        let newTables
        if (currentTables.includes(tableId)) {
            newTables = currentTables.filter((t: string) => t !== tableId)
        } else {
            newTables = [...currentTables, tableId]
        }

        setFormData({
            ...formData,
            filters: { ...currentFilters, tables: newTables }
        })
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/tools">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">{t.tools.policiesTitle}</h1>
                        <p className="text-muted-foreground">
                            {t.tools.policiesDesc}
                        </p>
                    </div>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={() => {
                            setEditingPolicy(null)
                            setFormData({
                                name: '',
                                description: '',
                                allowed_areas: [],
                                access_level: 'READ_ONLY',
                                filters: {},
                                is_active: true
                            })
                        }}>
                            <Plus className="mr-2 h-4 w-4" />
                            {t.tools.addPolicy}
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingPolicy ? t.tools.editPolicy : t.tools.addPolicy}</DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label>{t.masters.name}</Label>
                                <Input
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>{t.masters.description}</Label>
                                <Input
                                    value={formData.description || ''}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>{t.tools.accessLevel}</Label>
                                <Select
                                    value={formData.access_level}
                                    onValueChange={(val: any) => setFormData({ ...formData, access_level: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="READ_ONLY">{t.tools.readOnly}</SelectItem>
                                        <SelectItem value="READ_WRITE">{t.tools.readWrite}</SelectItem>
                                        <SelectItem value="SUGGEST_ONLY">{t.tools.suggestOnly}</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>{t.tools.allowedAreas}</Label>
                                <div className="grid grid-cols-2 gap-2 border rounded-md p-3">
                                    {AVAILABLE_AREAS.map(area => (
                                        <div key={area} className="flex items-center space-x-2">
                                            <Checkbox
                                                id={area}
                                                checked={formData.allowed_areas?.includes(area)}
                                                onCheckedChange={() => toggleArea(area)}
                                            />
                                            <label
                                                htmlFor={area}
                                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                            >
                                                {area}
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Database Access (Tables)</Label>
                                <div className="grid grid-cols-1 gap-2 border rounded-md p-3 max-h-40 overflow-y-auto">
                                    {DB_TABLES.map(table => (
                                        <div key={table.id} className="flex items-center space-x-2">
                                            <Checkbox
                                                id={table.id}
                                                checked={formData.filters?.tables?.includes(table.id)}
                                                onCheckedChange={() => toggleTable(table.id)}
                                            />
                                            <label
                                                htmlFor={table.id}
                                                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                            >
                                                {table.label} <span className="text-xs text-muted-foreground">({table.id})</span>
                                            </label>
                                        </div>
                                    ))}
                                </div>
                                <p className="text-xs text-muted-foreground">Select specific tables the AI is allowed to query.</p>
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                                    {t.common.cancel}
                                </Button>
                                <Button type="submit">
                                    {t.common.save}
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>{t.masters.name}</TableHead>
                            <TableHead>{t.tools.accessLevel}</TableHead>
                            <TableHead>{t.tools.allowedAreas}</TableHead>
                            <TableHead>{t.masters.status}</TableHead>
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
                        ) : policies.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                    {t.tools.noPolicies}
                                </TableCell>
                            </TableRow>
                        ) : (
                            policies.map((policy) => (
                                <TableRow key={policy.id}>
                                    <TableCell>
                                        <div className="font-medium">{policy.name}</div>
                                        <div className="text-xs text-slate-500">{policy.description}</div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{policy.access_level}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-wrap gap-1">
                                            {policy.allowed_areas?.map(area => (
                                                <Badge key={area} variant="secondary" className="text-[10px]">
                                                    {area}
                                                </Badge>
                                            ))}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={policy.is_active ? 'default' : 'secondary'}>
                                            {policy.is_active ? t.common.active : t.common.inactive}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => openEdit(policy)}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(policy.id)} className="text-red-500 hover:text-red-600">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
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
