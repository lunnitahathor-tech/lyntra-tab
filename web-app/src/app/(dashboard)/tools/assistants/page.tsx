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
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Plus, Pencil, Trash2, Search, Bot, Shield, Server } from "lucide-react"
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { useAssistant } from '@/contexts/AssistantContext'
import { Assistant, AIProvider, AIPolicy } from '@/types'
import { usePermissions } from '@/hooks/usePermissions'
import { PERMISSIONS } from '@/lib/permissions'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const MODELS_BY_PROVIDER: Record<string, string[]> = {
    'OPENAI': ['gpt-5.1', 'gpt-5', 'gpt-4.1', 'gpt-4o', 'gpt-4o-mini', 'o3', 'o3-mini', 'o4-mini'],
    'GEMINI': ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-1.5-flash-8b', 'gemini-pro'],
    'ANTHROPIC': ['claude-3-5-sonnet-20240620', 'claude-3-opus-20240229', 'claude-3-sonnet-20240229', 'claude-3-haiku-20240307'],
    'GROQ': [
        'llama-3.3-70b-versatile',
        'llama-3.1-8b-instant',
        'qwen/qwen3-32b'
    ],
    'LOCAL': ['llama3', 'mistral', 'custom']
}

export default function AssistantsPage() {
    const [assistants, setAssistants] = useState<Assistant[]>([])
    const [providers, setProviders] = useState<AIProvider[]>([])
    const [policies, setPolicies] = useState<AIPolicy[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [currentAssistant, setCurrentAssistant] = useState<Partial<Assistant>>({})
    const [isEditing, setIsEditing] = useState(false)

    const { t, language } = useLanguage()
    const { toast } = useToast()
    const { hasPermission } = usePermissions()
    // Integrate global Assistant Context to refresh Chat selector on changes
    const { refreshAssistants } = useAssistant()

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        try {
            setLoading(true)

            // Fetch Assistants via API
            const assistantsResponse = await fetch('/api/assistants')
            const assistantsResult = await assistantsResponse.json()
            if (!assistantsResponse.ok) throw new Error(assistantsResult.error || 'Failed to fetch assistants')
            setAssistants(assistantsResult.data || [])

            // Fetch Providers via API
            const providersResponse = await fetch('/api/ai-providers')
            const providersResult = await providersResponse.json()

            if (!providersResponse.ok) throw new Error(providersResult.error || 'Failed to fetch providers')
            setProviders((providersResult.data || []).filter((p: any) => p.is_active))

            // Fetch Policies
            const { data: policiesData, error: policiesError } = await lyntraSupabase
                .from('eth_ai_policies')
                .select('*')
                .order('name')

            if (policiesError) throw policiesError
            setPolicies(policiesData || [])

        } catch (error: any) {
            console.error('Error fetching data:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function handleSave() {
        try {
            if (!currentAssistant.name || !currentAssistant.model || !currentAssistant.provider_id) {
                toast(t.validation.required, 'error')
                return
            }

            const assistantData = {
                id: currentAssistant.id,
                name: currentAssistant.name,
                model: currentAssistant.model,
                provider_id: currentAssistant.provider_id,
                policy_id: currentAssistant.policy_id,
                system_prompt: currentAssistant.system_prompt,
                is_active: currentAssistant.is_active !== undefined ? currentAssistant.is_active : true,
                temperature_enabled: currentAssistant.temperature_enabled,
                temperature: currentAssistant.temperature,
                use_ocr_for_documents: currentAssistant.use_ocr_for_documents,
                config: currentAssistant.config
            }

            const response = await fetch('/api/assistants', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(assistantData),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to save assistant')
            }

            toast(isEditing ? t.common.updated : t.common.saved, 'success')
            setIsDialogOpen(false)
            fetchData()
            // Refresh global context so Chat selector updates immediately
            refreshAssistants()
        } catch (error: any) {
            console.error('Error saving assistant:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    async function handleDelete(id: string) {
        if (!confirm(t.common.confirmDelete)) return

        try {
            const response = await fetch(`/api/assistants?id=${id}`, {
                method: 'DELETE',
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to delete assistant')
            }

            toast(t.common.deleted, 'success')
            fetchData()
            // Refresh global context so Chat selector updates immediately
            refreshAssistants()
        } catch (error: any) {
            console.error('Error deleting assistant:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    function openNewDialog() {
        setCurrentAssistant({ is_active: true, temperature_enabled: false })
        setIsEditing(false)
        setIsDialogOpen(true)
    }

    function openEditDialog(assistant: Assistant) {
        setCurrentAssistant(assistant)
        setIsEditing(true)
        setIsDialogOpen(true)
    }

    const filteredAssistants = assistants.filter(a =>
        a.name.toLowerCase().includes(filter.toLowerCase())
    )

    const selectedProvider = providers.find(p => p.id === currentAssistant.provider_id)
    const availableModels = selectedProvider ? MODELS_BY_PROVIDER[selectedProvider.provider_type] || [] : []

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{t.tools.assistantsTitle}</h1>
                    <p className="text-muted-foreground">
                        {t.tools.assistantsDesc}
                    </p>
                </div>
                {hasPermission(PERMISSIONS.MANAGE_ASSISTANTS) && (
                    <Button onClick={openNewDialog}>
                        <Plus className="mr-2 h-4 w-4" />
                        {t.tools.addAssistant}
                    </Button>
                )}
            </div>

            <div className="flex items-center gap-2">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder={t.common.search}
                        className="pl-9"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    />
                </div>
            </div>

            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>{t.masters.name}</TableHead>
                            <TableHead>Provider</TableHead>
                            <TableHead>{t.tools.model}</TableHead>
                            <TableHead>Policy</TableHead>
                            <TableHead>{t.common.status}</TableHead>
                            <TableHead className="text-right">{t.common.actions}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8">
                                    {t.common.loading}
                                </TableCell>
                            </TableRow>
                        ) : filteredAssistants.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                    No assistants found
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredAssistants.map((assistant) => (
                                <TableRow key={assistant.id}>
                                    <TableCell className="font-medium flex items-center gap-2">
                                        <Bot className="h-4 w-4 text-slate-500" />
                                        {assistant.name}
                                    </TableCell>
                                    <TableCell className="flex items-center gap-2">
                                        <Server className="h-3 w-3 text-muted-foreground" />
                                        {assistant.provider?.name || '-'}
                                    </TableCell>
                                    <TableCell>{assistant.model}</TableCell>
                                    <TableCell className="flex items-center gap-2">
                                        <Shield className="h-3 w-3 text-muted-foreground" />
                                        {assistant.policy?.name || '-'}
                                    </TableCell>
                                    <TableCell>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                            ${assistant.is_active ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400'}`}>
                                            {assistant.is_active ? t.common.active : t.common.inactive}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {hasPermission(PERMISSIONS.MANAGE_ASSISTANTS) && (
                                            <div className="flex justify-end gap-2">
                                                <Button variant="ghost" size="icon" onClick={() => openEditDialog(assistant)}>
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="icon" onClick={() => handleDelete(assistant.id)} className="text-red-500 hover:text-red-600">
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

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>{isEditing ? t.common.edit : t.tools.addAssistant}</DialogTitle>
                    </DialogHeader>
                    <div className="grid grid-cols-2 gap-4 py-4">
                        <div className="space-y-2 col-span-2">
                            <Label>{t.masters.name} *</Label>
                            <Input
                                value={currentAssistant.name || ''}
                                onChange={(e) => setCurrentAssistant({ ...currentAssistant, name: e.target.value })}
                                placeholder="e.g. Treasury Expert"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Provider *</Label>
                            <select
                                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={currentAssistant.provider_id || ''}
                                onChange={(e) => setCurrentAssistant({ ...currentAssistant, provider_id: e.target.value, model: '' })}
                            >
                                <option value="" disabled>Select provider</option>
                                {providers.map(p => (
                                    <option key={p.id} value={p.id}>{p.name} ({p.provider_type})</option>
                                ))}
                            </select>
                        </div>


                        <div className="space-y-2">
                            <Label>{t.tools.model} *</Label>
                            <select
                                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={currentAssistant.model || ''}
                                onChange={(e) => setCurrentAssistant({ ...currentAssistant, model: e.target.value })}
                                disabled={!currentAssistant.provider_id}
                            >
                                <option value="" disabled>Select model</option>
                                {availableModels.map(m => (
                                    <option key={m} value={m}>{m}</option>
                                ))}
                                <option value="custom">Custom...</option>
                            </select>
                        </div>

                        {currentAssistant.model &&
                            !currentAssistant.model.startsWith('o') &&
                            !currentAssistant.model.includes('gemini-3') && (
                                <div className="space-y-4 rounded-md border p-4">
                                    <div className="flex items-center justify-between">
                                        <div className="space-y-0.5">
                                            <Label className="text-base">Temperature Control</Label>
                                            <p className="text-xs text-muted-foreground">
                                                Enable manual temperature control
                                            </p>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <input
                                                type="checkbox"
                                                id="tempEnabled"
                                                className="h-4 w-4 rounded border-input text-indigo-600 focus:ring-indigo-500"
                                                checked={currentAssistant.temperature_enabled ?? false}
                                                onChange={(e) => {
                                                    const isEnabled = e.target.checked
                                                    setCurrentAssistant(prev => ({
                                                        ...prev,
                                                        temperature_enabled: isEnabled,
                                                        // Set default 0.7 if enabling and no value exists
                                                        temperature: isEnabled && (prev.temperature === undefined || prev.temperature === null) ? 0.7 : prev.temperature
                                                    }))
                                                }}
                                            />
                                            <Label htmlFor="tempEnabled">{currentAssistant.temperature_enabled ? 'ON' : 'OFF'}</Label>
                                        </div>
                                    </div>

                                    {currentAssistant.temperature_enabled && (
                                        <div className="space-y-2 pt-2">
                                            <Label>Temperature ({currentAssistant.temperature ?? 0.7})</Label>
                                            <div className="flex items-center gap-4">
                                                <input
                                                    type="range"
                                                    min="0"
                                                    max="2"
                                                    step="0.1"
                                                    className="w-full"
                                                    value={currentAssistant.temperature ?? 0.7}
                                                    onChange={(e) => setCurrentAssistant({
                                                        ...currentAssistant,
                                                        temperature: parseFloat(e.target.value)
                                                    })}
                                                />
                                                <span className="w-12 text-sm text-right">
                                                    {currentAssistant.temperature ?? 0.7}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground">Controls randomness: 0 is strict, 2 is creative. Default: 0.7</p>
                                        </div>
                                    )}
                                </div>
                            )}

                        <div className="flex items-center space-x-2 col-span-2">
                            <input
                                type="checkbox"
                                id="useOcr"
                                className="h-4 w-4 rounded border-input text-indigo-600 focus:ring-indigo-500"
                                checked={currentAssistant.use_ocr_for_documents ?? false}
                                onChange={(e) => setCurrentAssistant({ ...currentAssistant, use_ocr_for_documents: e.target.checked })}
                            />
                            <Label htmlFor="useOcr">
                                {language === 'es' ? 'Usar OCR interno para documentos' : 'Use backend OCR for documents'}
                            </Label>
                        </div>
                        <p className="text-xs text-muted-foreground col-span-2 pl-6">
                            {language === 'es'
                                ? 'Habilitar solo para modelos sin capacidades de visión nativa (ej. Llama 3 texto).'
                                : 'Enable only for models without native vision capabilities (e.g. Llama 3 text).'}
                        </p>

                        <div className="space-y-2 col-span-2">
                            <Label>AI Policy</Label>
                            <select
                                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={currentAssistant.policy_id || 'none'}
                                onChange={(e) => setCurrentAssistant({ ...currentAssistant, policy_id: e.target.value === 'none' ? undefined : e.target.value })}
                            >
                                <option value="none">None (Unrestricted)</option>
                                {policies.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                            <p className="text-xs text-muted-foreground">Controls what data this assistant can access.</p>
                        </div>

                        <div className="space-y-2 col-span-2">
                            <Label>System Prompt *</Label>
                            <Textarea
                                value={currentAssistant.system_prompt || ''}
                                onChange={(e) => setCurrentAssistant({ ...currentAssistant, system_prompt: e.target.value })}
                                placeholder="You are a helpful financial assistant. You have access to treasury data..."
                                className="h-32 font-mono text-sm"
                            />
                        </div>

                        <div className="flex items-center space-x-2 col-span-2">
                            <input
                                type="checkbox"
                                id="isActive"
                                className="h-4 w-4 rounded border-input text-indigo-600 focus:ring-indigo-500"
                                checked={currentAssistant.is_active !== false}
                                onChange={(e) => setCurrentAssistant({ ...currentAssistant, is_active: e.target.checked })}
                            />
                            <Label htmlFor="isActive">{t.common.active}</Label>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)}>{t.common.cancel}</Button>
                        <Button onClick={handleSave}>{t.common.save}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
