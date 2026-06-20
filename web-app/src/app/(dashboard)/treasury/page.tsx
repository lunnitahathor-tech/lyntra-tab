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
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { TreasuryMovement } from '@/types'
import { Plus, Search, MoreHorizontal, Sparkles, Settings, Download, Upload } from 'lucide-react'
import { AiSuggestionReview } from '@/components/treasury/AiSuggestionReview'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { useToast } from '@/contexts/ToastContext'
import { webhookService } from '@/lib/webhook-service'
import { aiService } from '@/lib/ai-service'
import { useAuth } from '@/contexts/AuthContext'
import { useLanguage } from '@/contexts/LanguageContext'
import { useAssistant } from '@/contexts/AssistantContext'
import Link from 'next/link'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export default function TreasuryPage() {
    const { t, language } = useLanguage()
    const { toast } = useToast()
    const { user, allowedCompanyIds, loading: authLoading } = useAuth()
    const { activeAssistant } = useAssistant()
    const [movements, setMovements] = useState<TreasuryMovement[]>([])
    const [loading, setLoading] = useState(true)
    const [reviewingId, setReviewingId] = useState<string | null>(null)
    const [aiPolicy, setAiPolicy] = useState<any>(null)
    const [page, setPage] = useState(1)
    const [pageSize] = useState(50)
    const [totalCount, setTotalCount] = useState(0)
    const [shouldAnalyze, setShouldAnalyze] = useState(false)
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [categories, setCategories] = useState<any[]>([])
    const [companies, setCompanies] = useState<any[]>([])

    useEffect(() => {
        if (!authLoading) {
            fetchMovements()
            ensureAiConfiguration()
            fetchCategories()
            fetchCompanies()
        }
    }, [page, startDate, endDate, authLoading, allowedCompanyIds])

    const fetchCategories = async () => {
        try {
            const token = localStorage.getItem('eth_auth_token');
            // Use API if token exists, fallback to lyntraSupabase (usually empty if RLS blocks)
            if (token) {
                const response = await fetch('/api/masters/categories', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                if (response.ok) {
                    const data = await response.json();
                    setCategories(data);
                    return;
                }
            }
            // Fallback
            const { data } = await lyntraSupabase.from('eth_categories').select('*').order('name')
            if (data) setCategories(data)
        } catch (error) {
            console.error("Error fetching categories:", error);
        }
    }

    const fetchCompanies = async () => {
        if (allowedCompanyIds.length > 0) {
            const { data } = await lyntraSupabase.from('eth_companies').select('id, name').in('id', allowedCompanyIds)
            if (data) setCompanies(data)
        }
    }

    const fetchMovements = async () => {
        try {
            setLoading(true)

            if (allowedCompanyIds.length === 0) {
                setMovements([])
                setTotalCount(0)
                return
            }

            let query = lyntraSupabase
                .from('eth_treasury_movements')
                .select(`
                    *,
                    eth_ai_suggestions(
                        id,
                        status,
                        confidence_score
                    ),
                    company:eth_companies(name)
                `, { count: 'exact' })
                .in('company_id', allowedCompanyIds)
                .order('date_value', { ascending: false })
                .range((page - 1) * pageSize, page * pageSize - 1)

            if (startDate) query = query.gte('date_value', startDate)
            if (endDate) query = query.lte('date_value', endDate)

            const { data, error, count } = await query

            if (error) throw error
            setMovements(data || [])
            if (count) setTotalCount(count)
        } catch (error) {
            console.error('Error fetching movements:', error)
        } finally {
            setLoading(false)
        }
    }

    const ensureAiConfiguration = async () => {
        console.log('Starting AI Configuration Check...');
        // 1. Ensure Policy
        let policyId = null;
        const { data: policy } = await lyntraSupabase.from('eth_ai_policies').select('*').limit(1).maybeSingle();

        if (policy) {
            console.log('Found existing policy:', policy);
            // Force activate if inactive
            if (!policy.is_active) {
                console.log('Policy is inactive, activating...');
                await lyntraSupabase.from('eth_ai_policies').update({ is_active: true }).eq('id', policy.id);
                policy.is_active = true;
            }
            // Ensure permissions
            if (!policy.allowed_areas?.includes('TREASURY')) {
                const newAreas = [...(policy.allowed_areas || []), 'TREASURY'];
                await lyntraSupabase.from('eth_ai_policies').update({ allowed_areas: newAreas }).eq('id', policy.id);
                policy.allowed_areas = newAreas;
            }

            setAiPolicy(policy);
            policyId = policy.id;
        } else {
            console.log('Creating default policy...');
            const { data: newPolicy } = await lyntraSupabase.from('eth_ai_policies').insert([{
                name: 'Default Policy',
                is_active: true,
                allowed_areas: ['CATEGORIZATION', 'TREASURY'],
                access_level: 'READ_WRITE'
            }]).select().single();
            if (newPolicy) {
                setAiPolicy(newPolicy);
                policyId = newPolicy.id;
            }
        }

        // 2. Ensure Provider (Placeholder)
        let providerId = null;
        const { data: provider } = await lyntraSupabase.from('eth_ai_providers').select('id').limit(1).maybeSingle();
        if (provider) {
            providerId = provider.id;
        } else {
            console.log('Creating demo provider...');
            const { data: newProvider } = await lyntraSupabase.from('eth_ai_providers').insert([{
                name: 'Demo Provider',
                type: 'OPENAI',
                base_url: 'https://api.openai.com/v1',
                api_key: 'sk-demo', // Placeholder
                is_active: true
            }]).select('id').single();
            if (newProvider) providerId = newProvider.id;
        }

        // 3. Ensure Active Assistant
        if (policyId && providerId) {
            const { data: assistant } = await lyntraSupabase.from('eth_virtual_assistants').select('*').limit(1).maybeSingle();

            if (assistant) {
                console.log('Found assistant:', assistant);
                // Force activate if inactive
                if (!assistant.is_active) {
                    console.log('Assistant is inactive, activating...');
                    await lyntraSupabase.from('eth_virtual_assistants').update({ is_active: true }).eq('id', assistant.id);
                }
                // Ensure links are correct
                if (assistant.provider_id !== providerId || assistant.policy_id !== policyId) {
                    console.log('Updating assistant links...');
                    await lyntraSupabase.from('eth_virtual_assistants').update({
                        provider_id: providerId,
                        policy_id: policyId
                    }).eq('id', assistant.id);
                }
            } else {
                console.log('Creating default assistant...');
                // Create a default assistant
                await lyntraSupabase.from('eth_virtual_assistants').insert([{
                    name: 'Treasury Assistant',
                    model: 'gpt-4o-mini',
                    system_prompt: 'You are a helpful treasury assistant.',
                    is_active: true,
                    provider_id: providerId,
                    policy_id: policyId
                }]);
            }
        }
    }

    const toggleAi = async () => {
        if (!aiPolicy) return
        const newValue = !aiPolicy.is_active
        const { error } = await lyntraSupabase.from('eth_ai_policies').update({ is_active: newValue }).eq('id', aiPolicy.id)
        if (!error) {
            setAiPolicy({ ...aiPolicy, is_active: newValue })
            toast(newValue ? 'AI Suggestions Enabled' : 'AI Suggestions Disabled', 'success')
        }
    }

    const hasPendingSuggestion = (movement: any) => {
        return movement.eth_ai_suggestions?.some((s: any) => s.status === 'PENDING')
    }

    const [isNewDialogOpen, setIsNewDialogOpen] = useState(false)
    const [newMovement, setNewMovement] = useState<Partial<TreasuryMovement>>({
        type: 'EXPENSE',
        currency: 'EUR',
        status: 'PENDING',
        date_value: new Date().toISOString().split('T')[0]
    })

    const handleCreateMovement = async () => {
        try {
            if (!newMovement.amount || !newMovement.description || !newMovement.date_value) {
                toast(t.validation.required, 'error')
                return
            }

            let companyIdToUse = newMovement.company_id
            if (!companyIdToUse) {
                if (allowedCompanyIds.length === 1) {
                    companyIdToUse = allowedCompanyIds[0]
                } else if (allowedCompanyIds.length > 1) {
                    toast(t.validation.companyRequired, 'error')
                    return
                } else {
                    toast(t.common.error, 'error')
                    return
                }
            }

            const movementToSave = {
                ...newMovement,
                company_id: companyIdToUse
            }

            const { data: inserted, error } = await lyntraSupabase
                .from('eth_treasury_movements')
                .insert([movementToSave])
                .select()
                .single()

            if (error) throw error

            void webhookService.trigger(companyIdToUse, 'MOVEMENT_CREATED', inserted)

            toast(t.common.saved, 'success')
            setIsNewDialogOpen(false)
            setNewMovement({
                type: 'EXPENSE',
                currency: 'EUR',
                status: 'PENDING',
                date_value: new Date().toISOString().split('T')[0]
            })
            fetchMovements()
        } catch (error: any) {
            console.error('Error creating movement:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    const handleAnalyze = (movement: any) => {
        setShouldAnalyze(true)
        setReviewingId(movement.id)
    }

    const handleExport = (format: 'xlsx' | 'csv' | 'pdf') => {
        toast(t.common.downloading, 'info')
        const dataToExport = movements.map(m => ({
            Date: m.date_value,
            Description: m.description,
            Amount: m.amount,
            Currency: m.currency,
            Type: m.type,
            Category: categories.find(c => c.id === m.category_id)?.name || '',
            Company: (m as any).company?.name || ''
        }))

        if (format === 'xlsx') {
            const ws = XLSX.utils.json_to_sheet(dataToExport)
            const wb = XLSX.utils.book_new()
            XLSX.utils.book_append_sheet(wb, ws, "Movements")
            XLSX.writeFile(wb, "treasury_movements.xlsx")
        } else if (format === 'csv') {
            const ws = XLSX.utils.json_to_sheet(dataToExport)
            const csv = XLSX.utils.sheet_to_csv(ws)
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
            const link = document.createElement("a")
            const url = URL.createObjectURL(blob)
            link.setAttribute("href", url)
            link.setAttribute("download", "treasury_movements.csv")
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
        } else if (format === 'pdf') {
            const doc = new jsPDF()
            autoTable(doc, {
                head: [['Date', 'Description', 'Amount', 'Currency', 'Type', 'Category', 'Company']],
                body: dataToExport.map(row => Object.values(row)),
            })
            doc.save('treasury_movements.pdf')
        }
    }

    if (authLoading) return <div className="p-8 text-center">Loading...</div>

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{t.nav.treasury}</h1>
                    <p className="text-muted-foreground">{t.treasury.description}</p>
                </div>
                <div className="flex gap-2">
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="outline" size="icon">
                                <Settings className="h-4 w-4" />
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>AI Settings</DialogTitle>
                                <DialogDescription>Configure AI behavior for treasury movements.</DialogDescription>
                            </DialogHeader>
                            <div className="flex items-center space-x-2 py-4">
                                <input
                                    type="checkbox"
                                    id="ai-mode"
                                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                    checked={aiPolicy?.is_active || false}
                                    onChange={toggleAi}
                                />
                                <Label htmlFor="ai-mode">Enable AI Categorization Suggestions</Label>
                            </div>
                        </DialogContent>
                    </Dialog>

                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="outline">
                                <Download className="mr-2 h-4 w-4" />
                                {t.common.export}
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{t.common.exportFormat}</DialogTitle>
                            </DialogHeader>
                            <div className="flex flex-col gap-2">
                                <Button variant="ghost" onClick={() => handleExport('xlsx')}>{t.common.excel}</Button>
                                <Button variant="ghost" onClick={() => handleExport('csv')}>{t.common.csv}</Button>
                                <Button variant="ghost" onClick={() => handleExport('pdf')}>{t.common.pdf}</Button>
                            </div>
                        </DialogContent>
                    </Dialog>

                    <Link href="/tools/import">
                        <Button variant="outline">
                            <Upload className="mr-2 h-4 w-4" />
                            {t.common.import}
                        </Button>
                    </Link>

                    <Dialog open={isNewDialogOpen} onOpenChange={setIsNewDialogOpen}>
                        <DialogTrigger asChild>
                            <Button disabled={allowedCompanyIds.length === 0}>
                                <Plus className="mr-2 h-4 w-4" />
                                {t.dashboard.newMovement}
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{t.dashboard.newMovement}</DialogTitle>
                                <DialogDescription>Record a new treasury movement.</DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>{t.treasury.type}</Label>
                                        <select
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                            value={newMovement.type}
                                            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setNewMovement({ ...newMovement, type: e.target.value as 'INCOME' | 'EXPENSE' })}
                                        >
                                            <option value="INCOME">{t.treasury.income}</option>
                                            <option value="EXPENSE">{t.treasury.expense}</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>{t.treasury.amount}</Label>
                                        <Input
                                            type="number"
                                            step="0.01"
                                            value={newMovement.amount || ''}
                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewMovement({ ...newMovement, amount: parseFloat(e.target.value) })}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>{t.treasury.date}</Label>
                                    <Input
                                        type="date"
                                        value={newMovement.date_value}
                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewMovement({ ...newMovement, date_value: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>{t.treasury.descriptionLabel}</Label>
                                    <Input
                                        value={newMovement.description || ''}
                                        onChange={e => setNewMovement({ ...newMovement, description: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Category</Label>
                                    <select
                                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        value={newMovement.category_id || ''}
                                        onChange={e => setNewMovement({ ...newMovement, category_id: e.target.value })}
                                    >
                                        <option value="">Select Category</option>
                                        {categories.map(c => (
                                            <option key={c.id} value={c.id}>{c.name}</option>
                                        ))}
                                    </select>
                                </div>
                                {allowedCompanyIds.length > 1 && (
                                    <div className="space-y-2">
                                        <Label>{t.masters.company}</Label>
                                        <select
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                            value={newMovement.company_id || ''}
                                            onChange={e => setNewMovement({ ...newMovement, company_id: e.target.value })}
                                        >
                                            <option value="">Select Company</option>
                                            {companies.map(c => (
                                                <option key={c.id} value={c.id}>{c.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>
                            <div className="flex justify-end gap-2">
                                <Button variant="outline" onClick={() => setIsNewDialogOpen(false)}>{t.common.cancel}</Button>
                                <Button onClick={handleCreateMovement}>{t.common.save}</Button>
                            </div>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 bg-card p-4 rounded-lg border">
                <div className="flex items-center gap-2">
                    <Label>{t.treasury.filters}:</Label>
                    <Input
                        type="date"
                        className="w-auto"
                        value={startDate}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setStartDate(e.target.value)}
                    />
                    <span>-</span>
                    <Input
                        type="date"
                        className="w-auto"
                        value={endDate}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEndDate(e.target.value)}
                    />
                </div>
                <div className="flex-1"></div>
                <div className="relative w-64">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input placeholder={t.common.search} className="pl-8" />
                </div>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>{t.treasury.date}</TableHead>
                                <TableHead>{t.treasury.descriptionLabel}</TableHead>
                                <TableHead>{t.masters.company}</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>{t.treasury.type}</TableHead>
                                <TableHead className="text-right">{t.treasury.amount}</TableHead>
                                <TableHead className="w-[100px]"></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8">
                                        {t.common.loading}
                                    </TableCell>
                                </TableRow>
                            ) : movements.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                        No movements found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                movements.map((movement: any) => (
                                    <>
                                        <TableRow key={movement.id}>
                                            <TableCell>{new Date(movement.date_value).toLocaleDateString()}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    {movement.description}
                                                    {hasPendingSuggestion(movement) && (
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="h-6 px-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                                            onClick={() => setReviewingId(reviewingId === movement.id ? null : movement.id)}
                                                        >
                                                            <Sparkles className="h-3 w-3 mr-1" />
                                                            Review AI
                                                        </Button>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell>{movement.company?.name || '-'}</TableCell>
                                            <TableCell>
                                                <Badge variant="outline">
                                                    {categories.find(c => c.id === movement.category_id)?.name || '-'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant={movement.type === 'INCOME' ? 'default' : 'secondary'}>
                                                    {movement.type}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className={`text-right font-medium ${movement.type === 'INCOME' ? 'text-green-600' : 'text-red-600'}`}>
                                                {movement.type === 'INCOME' ? '+' : '-'}
                                                {new Intl.NumberFormat('en-US', { style: 'currency', currency: movement.currency }).format(movement.amount)}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1 relative z-10">
                                                    {!hasPendingSuggestion(movement) && (
                                                        <button
                                                            type="button"
                                                            className="h-8 w-8 inline-flex items-center justify-center rounded-md bg-purple-50 hover:bg-purple-100 text-purple-600 cursor-pointer transition-all active:scale-95 border border-purple-100 shadow-sm mr-1"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                handleAnalyze(movement);
                                                            }}
                                                            title="Analyze with AI"
                                                        >
                                                            <Sparkles className="h-4 w-4 pointer-events-none" />
                                                        </button>
                                                    )}
                                                    <Link href={`/treasury/${movement.id}`}>
                                                        <Button variant="ghost" size="icon" title="Edit Movement">
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /><path d="m15 5 4 4" /></svg>
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="text-red-500 hover:text-red-600"
                                                        onClick={async () => {
                                                            if (confirm(t.common.confirmDelete || 'Are you sure you want to delete this movement?')) {
                                                                try {
                                                                    const { error } = await lyntraSupabase
                                                                        .from('eth_treasury_movements')
                                                                        .delete()
                                                                        .eq('id', movement.id)

                                                                    if (error) throw error
                                                                    toast(t.common.deleted || 'Movement deleted', 'success')
                                                                    fetchMovements()
                                                                } catch (error: any) {
                                                                    console.error('Delete error:', error);
                                                                    if (error.code === '23503') {
                                                                        toast(language === 'es'
                                                                            ? "No se puede eliminar el movimiento porque tiene registros relacionados (adjuntos, etc)."
                                                                            : "Cannot delete movement because it has related records (attachments, etc).", 'error');
                                                                    } else {
                                                                        toast(language === 'es' ? "Error al eliminar" : "Error deleting movement", 'error');
                                                                    }
                                                                }
                                                            }
                                                        }}
                                                        title="Delete Movement"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    </>
                                ))
                            )}
                        </TableBody>
                    </Table>
                    <div className="flex items-center justify-end space-x-2 p-4">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage(p => Math.max(1, p - 1))}
                            disabled={page === 1}
                        >
                            Previous
                        </Button>
                        <div className="text-sm text-muted-foreground">
                            Page {page} of {Math.ceil(totalCount / pageSize)}
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPage(p => p + 1)}
                            disabled={page >= Math.ceil(totalCount / pageSize)}
                        >
                            Next
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <AiSuggestionReview
                isOpen={!!reviewingId}
                movementId={reviewingId || ''}
                onClose={() => {
                    setReviewingId(null)
                    setShouldAnalyze(false)
                    fetchMovements()
                }}
                onApplied={() => {
                    fetchMovements()
                    fetchCategories()
                    setReviewingId(null)
                    setShouldAnalyze(false)
                }}
                triggerAnalysis={shouldAnalyze}
            />

        </div >
    )
}
