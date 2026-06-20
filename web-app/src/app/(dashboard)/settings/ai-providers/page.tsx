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
} from "@/components/ui/dialog"
import { Plus, Pencil, Trash2, Search, Server, Eye, EyeOff } from "lucide-react"
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { AIProvider } from '@/types'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RoutingManager } from './RoutingManager'

export default function AIProvidersPage() {
    const [providers, setProviders] = useState<AIProvider[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [currentProvider, setCurrentProvider] = useState<Partial<AIProvider>>({})
    const [isEditing, setIsEditing] = useState(false)
    const [showApiKey, setShowApiKey] = useState(false)
    const [apiKeyInput, setApiKeyInput] = useState('')
    const [isSaving, setIsSaving] = useState(false)

    const { t } = useLanguage()
    const { toast } = useToast()

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        try {
            setLoading(true)
            const response = await fetch('/api/ai-providers')
            const result = await response.json()

            if (!response.ok) {
                throw new Error(result.error || 'Failed to fetch providers')
            }

            setProviders(result.data || [])
        } catch (error: any) {
            console.error('Error fetching providers:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function handleSave() {
        if (!currentProvider.name || !currentProvider.provider_type) {
            toast(t.validation.required, 'error')
            return
        }

        try {
            setIsSaving(true)

            const payload = {
                id: currentProvider.id,
                name: currentProvider.name,
                provider_type: currentProvider.provider_type,
                base_url: currentProvider.base_url,
                is_active: currentProvider.is_active !== undefined ? currentProvider.is_active : true,
                api_key: apiKeyInput || undefined
            }

            const response = await fetch('/api/ai-providers', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to save provider')
            }

            toast(isEditing ? t.common.updated : t.common.saved, 'success')
            setIsDialogOpen(false)
            fetchData()
        } catch (error: any) {
            console.error('Error saving provider:', error)
            toast(t.common.error + ': ' + (error.message || 'Unknown error'), 'error')
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDelete(id: string) {
        if (!confirm(t.common.confirmDelete)) return

        try {
            const response = await fetch(`/api/ai-providers?id=${id}`, {
                method: 'DELETE',
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.error || 'Failed to delete provider')
            }

            toast(t.common.deleted, 'success')
            fetchData()
        } catch (error: any) {
            console.error('Error deleting provider:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    async function handleTest(providerId: string) {
        try {
            toast('Testing connection...', 'info')
            const response = await fetch('/api/ai-providers/test', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ provider_id: providerId })
            })
            const result = await response.json()

            if (result.success) {
                toast(result.message || 'Connection successful!', 'success')
            } else {
                toast('Test Failed: ' + (result.error || 'Unknown error'), 'error')
            }
        } catch (error: any) {
            toast('Test Error: ' + error.message, 'error')
        }
    }

    function openNewDialog() {
        setCurrentProvider({ is_active: true, provider_type: 'OPENAI' })
        setApiKeyInput('')
        setIsEditing(false)
        setIsDialogOpen(true)
    }

    function openEditDialog(provider: AIProvider) {
        setCurrentProvider(provider)
        setApiKeyInput('') // Don't show existing key for security
        setIsEditing(true)
        setIsDialogOpen(true)
    }

    const filteredProviders = providers.filter(p =>
        p.name.toLowerCase().includes(filter.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">AI Settings</h1>
                    <p className="text-muted-foreground">
                        Manage AI providers, document types, and routing logic.
                    </p>
                </div>
            </div>

            <Tabs defaultValue="providers" className="w-full">
                <TabsList className="mb-4">
                    <TabsTrigger value="providers">Providers</TabsTrigger>
                    <TabsTrigger value="routing">Routing & Documents</TabsTrigger>
                </TabsList>

                <TabsContent value="providers" className="space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">Registered Providers</h2>
                        <Button onClick={openNewDialog}>
                            <Plus className="mr-2 h-4 w-4" />
                            New Provider
                        </Button>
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
                                    <TableHead>Type</TableHead>
                                    <TableHead>Base URL</TableHead>
                                    <TableHead>{t.common.status}</TableHead>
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
                                ) : filteredProviders.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                            No providers found
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredProviders.map((provider) => (
                                        <TableRow key={provider.id}>
                                            <TableCell className="font-medium flex items-center gap-2">
                                                <Server className="h-4 w-4 text-slate-500" />
                                                {provider.name}
                                            </TableCell>
                                            <TableCell>{provider.provider_type}</TableCell>
                                            <TableCell className="text-muted-foreground text-sm font-mono">
                                                {provider.base_url || '-'}
                                            </TableCell>
                                            <TableCell>
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                            ${provider.is_active ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                        'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400'}`}>
                                                    {provider.is_active ? t.common.active : t.common.inactive}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="icon" onClick={() => openEditDialog(provider)}>
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button variant="ghost" size="sm" onClick={() => handleTest(provider.id)} className="h-8 w-16 text-xs bg-muted hover:bg-muted/80">
                                                    Test
                                                </Button>
                                                <Button variant="ghost" size="icon" onClick={() => handleDelete(provider.id)} className="text-red-500 hover:text-red-600">
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </TabsContent>

                <TabsContent value="routing">
                    <RoutingManager />
                </TabsContent>
            </Tabs>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{isEditing ? 'Edit Provider' : 'New Provider'}</DialogTitle>
                    </DialogHeader>

                    {/* Use a standard form to ensure enter key works and state is managed cleanly */}
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>{t.masters.name}</Label>
                            <Input
                                value={currentProvider.name || ''}
                                onChange={(e) => setCurrentProvider({ ...currentProvider, name: e.target.value })}
                                placeholder="e.g. OpenAI Production"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Provider Type</Label>
                            <select
                                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={currentProvider.provider_type || ''}
                                onChange={(e) => setCurrentProvider({ ...currentProvider, provider_type: e.target.value as any })}
                            >
                                <option value="" disabled>Select type</option>
                                <option value="OPENAI">OpenAI</option>
                                <option value="GEMINI">Google Gemini</option>
                                <option value="ANTHROPIC">Anthropic</option>
                                <option value="GROQ">Groq</option>
                                <option value="LOCAL">Local (Ollama/LM Studio)</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <Label>API Key</Label>
                            <div className="relative">
                                <Input
                                    type={showApiKey ? "text" : "password"}
                                    value={apiKeyInput}
                                    onChange={(e) => setApiKeyInput(e.target.value)}
                                    placeholder={isEditing ? "(Unchanged)" : "sk-..."}
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                                    onClick={() => setShowApiKey(!showApiKey)}
                                >
                                    {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </Button>
                            </div>
                            {isEditing && <p className="text-xs text-muted-foreground">Leave blank to keep existing key</p>}
                        </div>
                        <div className="space-y-2">
                            <Label>Base URL (Optional)</Label>
                            <Input
                                value={currentProvider.base_url || ''}
                                onChange={(e) => setCurrentProvider({ ...currentProvider, base_url: e.target.value })}
                                placeholder="https://api.openai.com/v1"
                            />
                        </div>
                        <div className="flex items-center space-x-2">
                            <input
                                type="checkbox"
                                id="isActive"
                                className="h-4 w-4 rounded border-input text-indigo-600 focus:ring-indigo-500"
                                checked={currentProvider.is_active !== false}
                                onChange={(e) => setCurrentProvider({ ...currentProvider, is_active: e.target.checked })}
                            />
                            <Label htmlFor="isActive">{t.common.active}</Label>
                        </div>
                    </div>

                    {/* Explicitly using div instead of DialogFooter to avoid any potential styling/behavior issues */}
                    <div className="flex justify-end gap-2 pt-4">
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)} disabled={isSaving}>
                            {t.common.cancel}
                        </Button>
                        <Button
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();

                                handleSave();
                            }}
                            disabled={isSaving}
                            className="bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                            {isSaving ? 'Saving...' : t.common.save}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}
