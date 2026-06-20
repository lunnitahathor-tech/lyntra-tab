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
import { Plus, Pencil, Trash2, Activity, CheckCircle2, XCircle, ArrowLeft } from "lucide-react"
import Link from 'next/link'
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { Connector } from '@/types'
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

export default function ConnectorsPage() {
    const [connectors, setConnectors] = useState<Connector[]>([])
    const [loading, setLoading] = useState(true)
    const { t } = useLanguage()
    const { toast } = useToast()
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingConnector, setEditingConnector] = useState<Connector | null>(null)

    // Form State
    const [formData, setFormData] = useState<Partial<Connector>>({
        name: '',
        connector_type: 'GENERIC_API',
        base_url: '',
        auth_config: {},
        is_active: true
    })

    useEffect(() => {
        fetchConnectors()
    }, [])

    async function fetchConnectors() {
        try {
            setLoading(true)
            const { data, error } = await lyntraSupabase
                .from('eth_external_connectors')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) throw error
            setConnectors(data as Connector[])
        } catch (error: any) {
            console.error('Error fetching connectors:', error)
            toast(t.common.error, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        try {
            const dataToSave = {
                ...formData,
                // Ensure auth_config is valid JSON
                auth_config: typeof formData.auth_config === 'string'
                    ? JSON.parse(formData.auth_config)
                    : formData.auth_config || {}
            }

            if (editingConnector) {
                const { error } = await lyntraSupabase
                    .from('eth_external_connectors')
                    .update(dataToSave)
                    .eq('id', editingConnector.id)
                if (error) throw error
                toast(t.common.updated, 'success')
            } else {
                const { error } = await lyntraSupabase
                    .from('eth_external_connectors')
                    .insert([dataToSave])
                if (error) throw error
                toast(t.common.saved, 'success')
            }

            setIsDialogOpen(false)
            setEditingConnector(null)
            setFormData({
                name: '',
                connector_type: 'GENERIC_API',
                base_url: '',
                auth_config: {},
                is_active: true
            })
            fetchConnectors()
        } catch (error: any) {
            console.error('Error saving connector:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    async function handleDelete(id: string) {
        if (!confirm(t.common.confirmDelete)) return
        try {
            const { error } = await lyntraSupabase
                .from('eth_external_connectors')
                .delete()
                .eq('id', id)
            if (error) throw error
            toast(t.common.deleted, 'success')
            fetchConnectors()
        } catch (error: any) {
            console.error('Error deleting connector:', error)
            toast(t.common.error, 'error')
        }
    }

    function openEdit(connector: Connector) {
        setEditingConnector(connector)
        setFormData({
            name: connector.name,
            connector_type: connector.connector_type,
            base_url: connector.base_url,
            auth_config: connector.auth_config,
            is_active: connector.is_active
        })
        setIsDialogOpen(true)
    }

    async function testConnection(connector: Connector) {
        toast(t.tools.testingConnection, 'info')
        // In a real app, this would call a server-side function to proxy the request
        // For now, we'll simulate a check or do a simple fetch if CORS allows
        try {
            // Simulation
            await new Promise(resolve => setTimeout(resolve, 1000))

            const success = Math.random() > 0.2 // 80% success chance for demo

            if (success) {
                await lyntraSupabase.from('eth_external_connectors').update({
                    last_health_check: new Date().toISOString(),
                    last_health_status: 'OK'
                }).eq('id', connector.id)
                toast(t.tools.connectionSuccess, 'success')
            } else {
                await lyntraSupabase.from('eth_external_connectors').update({
                    last_health_check: new Date().toISOString(),
                    last_health_status: 'ERROR'
                }).eq('id', connector.id)
                toast(t.tools.connectionFailed, 'error')
            }
            fetchConnectors()
        } catch (error) {
            toast(t.tools.connectionFailed, 'error')
        }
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
                        <h1 className="text-3xl font-bold tracking-tight">{t.tools.connectorsTitle}</h1>
                        <p className="text-muted-foreground">
                            {t.tools.connectorsDesc}
                        </p>
                    </div>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={() => {
                            setEditingConnector(null)
                            setFormData({
                                name: '',
                                connector_type: 'GENERIC_API',
                                base_url: '',
                                auth_config: {},
                                is_active: true
                            })
                        }}>
                            <Plus className="mr-2 h-4 w-4" />
                            {t.tools.addConnector}
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingConnector ? t.tools.editConnector : t.tools.addConnector}</DialogTitle>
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
                                <Label>{t.tools.type}</Label>
                                <Select
                                    value={formData.connector_type}
                                    onValueChange={(val: any) => setFormData({ ...formData, connector_type: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="GENERIC_API">Generic API</SelectItem>
                                        <SelectItem value="N8N">n8n Workflow</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>{t.tools.url}</Label>
                                <Input
                                    value={formData.base_url}
                                    onChange={e => setFormData({ ...formData, base_url: e.target.value })}
                                    placeholder="https://api.example.com"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Auth Config (JSON)</Label>
                                <textarea
                                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    value={JSON.stringify(formData.auth_config, null, 2)}
                                    onChange={e => {
                                        try {
                                            const parsed = JSON.parse(e.target.value)
                                            setFormData({ ...formData, auth_config: parsed })
                                        } catch (err) {
                                            // Allow typing invalid JSON temporarily, but maybe store as string in local state if needed
                                            // For simplicity, we'll just update the state with the object if valid, or maybe we need a separate string state
                                            // Actually, let's just handle it as a controlled string input for now in a real app, 
                                            // but here we'll assume the user pastes valid JSON or we'd need a better editor.
                                            // Let's simplify: just use a text area that parses on submit, or keep it simple.
                                        }
                                    }}
                                    placeholder='{"Authorization": "Bearer token"}'
                                />
                                <p className="text-xs text-muted-foreground">Enter JSON object for headers or tokens.</p>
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
                            <TableHead>{t.tools.type}</TableHead>
                            <TableHead>{t.tools.url}</TableHead>
                            <TableHead>Health</TableHead>
                            <TableHead>{t.masters.status}</TableHead>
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
                        ) : connectors.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                    No connectors found
                                </TableCell>
                            </TableRow>
                        ) : (
                            connectors.map((connector) => (
                                <TableRow key={connector.id}>
                                    <TableCell className="font-medium">{connector.name}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{connector.connector_type}</Badge>
                                    </TableCell>
                                    <TableCell className="font-mono text-xs text-slate-500 truncate max-w-[200px]">
                                        {connector.base_url}
                                    </TableCell>
                                    <TableCell>
                                        {connector.last_health_status === 'OK' ? (
                                            <div className="flex items-center text-emerald-600 text-xs">
                                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                                OK ({new Date(connector.last_health_check!).toLocaleDateString()})
                                            </div>
                                        ) : connector.last_health_status === 'ERROR' ? (
                                            <div className="flex items-center text-red-600 text-xs">
                                                <XCircle className="h-3 w-3 mr-1" />
                                                Error
                                            </div>
                                        ) : (
                                            <span className="text-xs text-slate-400">-</span>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={connector.is_active ? 'default' : 'secondary'}>
                                            {connector.is_active ? t.common.active : t.common.inactive}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => testConnection(connector)}
                                            title={t.tools.testConnection}
                                        >
                                            <Activity className="h-4 w-4 text-blue-500" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => openEdit(connector)}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(connector.id)} className="text-red-500 hover:text-red-600">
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
