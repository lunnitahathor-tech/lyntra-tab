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
import { cn } from '@/lib/utils'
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
        { id: 'eth_bank_transactions', label: 'Bank Transactions (Real)' },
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
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                    <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-10 w-10 rounded-xl hover:bg-muted border border-transparent hover:border-border transition-all"
                        asChild
                    >
                        <Link href="/configuracion/gobierno-maestros/configuracion">
                            <ArrowLeft className="h-4 w-4 text-muted-foreground" />
                        </Link>
                    </Button>
                    <div>
                        <h1 className="text-4xl font-black text-foreground uppercase tracking-tighter italic flex items-center gap-3 leading-none">
                            <Shield className="h-8 w-8 text-accent" />
                            Gobernanza de <span className="text-accent">IA</span>
                        </h1>
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground italic px-1 mt-1">
                            Políticas de acceso y protocolos de inferencia
                        </p>
                    </div>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button 
                            className="h-14 px-10 rounded-[1.5rem] bg-accent text-accent-foreground text-[11px] font-black uppercase italic tracking-[0.2em] shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                            onClick={() => {
                                setEditingPolicy(null)
                                setFormData({
                                    name: '',
                                    description: '',
                                    allowed_areas: [],
                                    access_level: 'READ_ONLY',
                                    filters: {},
                                    is_active: true
                                })
                            }}
                        >
                            <Plus className="h-4 w-4" />
                            {t.tools.addPolicy}
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-card border-border rounded-[2.5rem] p-10 max-w-2xl backdrop-blur-3xl shadow-2xl">
                        <DialogHeader className="mb-8">
                            <DialogTitle className="text-2xl font-black uppercase tracking-tighter italic text-foreground flex items-center gap-3">
                                <Shield className="h-6 w-6 text-accent" />
                                {editingPolicy ? t.tools.editPolicy : t.tools.addPolicy}
                            </DialogTitle>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 block">{t.masters.name}</Label>
                                <Input
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    className="h-12 rounded-xl bg-muted border-border text-[11px] font-black uppercase tracking-widest text-foreground focus:border-accent/50"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 block">{t.masters.description}</Label>
                                <Input
                                    value={formData.description || ''}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    className="h-12 rounded-xl bg-muted border-border text-[11px] font-black uppercase tracking-widest text-foreground focus:border-accent/50"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 block">{t.tools.accessLevel}</Label>
                                <Select
                                    value={formData.access_level}
                                    onValueChange={(val: any) => setFormData({ ...formData, access_level: val })}
                                >
                                    <SelectTrigger className="h-12 rounded-xl bg-muted border-border text-[11px] font-black uppercase tracking-widest text-foreground focus:border-accent/50">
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
                                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 block">{t.tools.allowedAreas}</Label>
                                <div className="grid grid-cols-2 gap-4 border border-border rounded-2xl p-6 bg-muted/20">
                                    {AVAILABLE_AREAS.map(area => (
                                        <div key={area} className="flex items-center space-x-3 group">
                                            <Checkbox
                                                id={area}
                                                checked={formData.allowed_areas?.includes(area)}
                                                onCheckedChange={() => toggleArea(area)}
                                                className="h-5 w-5 rounded-md border-border data-[state=checked]:bg-accent data-[state=checked]:text-accent-foreground"
                                            />
                                            <label
                                                htmlFor={area}
                                                className="text-[11px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-foreground cursor-pointer transition-colors"
                                            >
                                                {area}
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 block">Database Access (Tables)</Label>
                                <div className="grid grid-cols-1 gap-3 border border-border rounded-2xl p-6 bg-muted/20 max-h-60 overflow-y-auto custom-scrollbar">
                                    {DB_TABLES.map(table => (
                                        <div key={table.id} className="flex items-center space-x-3 group">
                                            <Checkbox
                                                id={table.id}
                                                checked={formData.filters?.tables?.includes(table.id)}
                                                onCheckedChange={() => toggleTable(table.id)}
                                                className="h-5 w-5 rounded-md border-border data-[state=checked]:bg-accent data-[state=checked]:text-accent-foreground"
                                            />
                                            <label
                                                htmlFor={table.id}
                                                className="flex flex-col cursor-pointer"
                                            >
                                                <span className="text-[11px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-foreground transition-colors">{table.label}</span>
                                                <span className="text-[9px] font-bold text-muted-foreground/40 font-mono tracking-tighter">({table.id})</span>
                                            </label>
                                        </div>
                                    ))}
                                </div>
                                <p className="text-[10px] text-muted-foreground/60 italic font-black uppercase tracking-widest px-1">Select specific tables the AI is allowed to query.</p>
                            </div>

                            <div className="flex justify-end gap-4 pt-6">
                                <Button 
                                    type="button" 
                                    variant="outline" 
                                    onClick={() => setIsDialogOpen(false)}
                                    className="h-12 px-8 rounded-xl border-border hover:bg-muted text-[10px] font-black uppercase tracking-widest"
                                >
                                    {t.common.cancel}
                                </Button>
                                <Button 
                                    type="submit"
                                    className="h-12 px-10 rounded-xl bg-foreground text-background font-black text-[10px] uppercase tracking-widest hover:scale-105 active:scale-95 transition-all"
                                >
                                    {t.common.save}
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="rounded-[3rem] border border-border bg-card shadow-2xl overflow-hidden backdrop-blur-3xl">
                <div className="p-8 border-b border-border bg-muted/20">
                    <h3 className="text-xl font-black uppercase tracking-tighter text-foreground italic flex items-center gap-3">
                        <Plus className="h-5 w-5 text-accent" />
                        Registro de Protocolos
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="border-border hover:bg-transparent bg-muted/30">
                                <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground italic">{t.masters.name}</TableHead>
                                <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground italic">{t.tools.accessLevel}</TableHead>
                                <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground italic">{t.tools.allowedAreas}</TableHead>
                                <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground italic">{t.masters.status}</TableHead>
                                <TableHead className="px-10 py-6 text-right text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground italic">{t.common.actions}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-20">
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="h-10 w-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center">
                                                <Shield className="h-6 w-6 text-accent animate-pulse" />
                                            </div>
                                            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">{t.common.loading}</span>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : policies.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-20 text-muted-foreground">
                                        <div className="text-[10px] font-black uppercase tracking-[0.3em] italic opacity-50">
                                            {t.tools.noPolicies}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                policies.map((policy) => (
                                    <TableRow key={policy.id} className="border-border hover:bg-muted/30 group transition-all">
                                        <TableCell className="px-10 py-8">
                                            <div className="text-md font-black uppercase italic text-foreground tracking-tight">{policy.name}</div>
                                            <div className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-1 opacity-60">{policy.description}</div>
                                        </TableCell>
                                        <TableCell className="px-10 py-8">
                                            <Badge variant="outline" className="rounded-lg border-border bg-muted/50 text-[9px] font-black uppercase tracking-widest text-foreground px-3 py-1">
                                                {policy.access_level}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="px-10 py-8">
                                            <div className="flex flex-wrap gap-2">
                                                {policy.allowed_areas?.map(area => (
                                                    <Badge key={area} variant="secondary" className="rounded-md bg-muted text-[8px] font-black uppercase tracking-tighter px-2 py-0.5 border border-border">
                                                        {area}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </TableCell>
                                        <TableCell className="px-10 py-8">
                                            <Badge 
                                                className={cn(
                                                    "rounded-full text-[8px] font-black uppercase tracking-widest px-3 py-1",
                                                    policy.is_active 
                                                        ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" 
                                                        : "bg-muted text-muted-foreground border border-border"
                                                )}
                                            >
                                                {policy.is_active ? t.common.active : t.common.inactive}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="px-10 py-8 text-right">
                                            <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <Button 
                                                    variant="ghost" 
                                                    size="icon" 
                                                    onClick={() => openEdit(policy)}
                                                    className="h-10 w-10 rounded-xl hover:bg-muted border border-transparent hover:border-border text-foreground transition-all"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button 
                                                    variant="ghost" 
                                                    size="icon" 
                                                    onClick={() => handleDelete(policy.id)} 
                                                    className="h-10 w-10 rounded-xl hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 text-muted-foreground hover:text-rose-500 transition-all"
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
            </div>
        </div>
    )
}
