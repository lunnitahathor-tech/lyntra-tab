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
import { Plus, Pencil, Trash2, Send, ArrowLeft } from "lucide-react"
import Link from 'next/link'
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { Webhook, Connector } from '@/types'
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
import { Switch } from "@/components/ui/switch"

export default function WebhooksPage() {
    const [webhooks, setWebhooks] = useState<Webhook[]>([])
    const [connectors, setConnectors] = useState<Connector[]>([])
    const [loading, setLoading] = useState(true)
    const { t } = useLanguage()
    const { toast } = useToast()
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingWebhook, setEditingWebhook] = useState<Webhook | null>(null)

    // Form State
    const [formData, setFormData] = useState<Partial<Webhook>>({
        name: '',
        connector_id: '',
        url_path: '',
        http_method: 'POST',
        event_type: 'MOVEMENT_CREATED',
        is_active: true
    })

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        try {
            setLoading(true)
            const { data: webhooksData, error: webhooksError } = await lyntraSupabase
                .from('eth_webhooks')
                .select('*, connector:eth_external_connectors(name)')
                .order('created_at', { ascending: false })

            if (webhooksError) throw webhooksError
            setWebhooks(webhooksData as Webhook[])

            const { data: connectorsData } = await lyntraSupabase
                .from('eth_external_connectors')
                .select('*')
                .eq('is_active', true)

            if (connectorsData) setConnectors(connectorsData as Connector[])

        } catch (error: any) {
            console.error('Error fetching data:', error)
            toast(t.common.error, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        try {
            if (editingWebhook) {
                const { error } = await lyntraSupabase
                    .from('eth_webhooks')
                    .update(formData)
                    .eq('id', editingWebhook.id)
                if (error) throw error
                toast(t.common.updated, 'success')
            } else {
                const { error } = await lyntraSupabase
                    .from('eth_webhooks')
                    .insert([formData])
                if (error) throw error
                toast(t.common.saved, 'success')
            }

            setIsDialogOpen(false)
            setEditingWebhook(null)
            setFormData({
                name: '',
                connector_id: '',
                url_path: '',
                http_method: 'POST',
                event_type: 'MOVEMENT_CREATED',
                is_active: true
            })
            fetchData()
        } catch (error: any) {
            console.error('Error saving webhook:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    async function handleDelete(id: string) {
        if (!confirm(t.common.confirmDelete)) return
        try {
            const { error } = await lyntraSupabase
                .from('eth_webhooks')
                .delete()
                .eq('id', id)
            if (error) throw error
            toast(t.common.deleted, 'success')
            fetchData()
        } catch (error: any) {
            console.error('Error deleting webhook:', error)
            toast(t.common.error, 'error')
        }
    }

    async function toggleActive(webhook: Webhook) {
        try {
            const { error } = await lyntraSupabase
                .from('eth_webhooks')
                .update({ is_active: !webhook.is_active })
                .eq('id', webhook.id)
            if (error) throw error

            setWebhooks(prev => prev.map(w =>
                w.id === webhook.id ? { ...w, is_active: !w.is_active } : w
            ))
        } catch (error: any) {
            toast(t.common.error, 'error')
        }
    }

    async function testWebhook(webhook: Webhook) {
        toast(t.tools.triggering, 'info')
        // Simulation
        try {
            await new Promise(resolve => setTimeout(resolve, 1000))
            const success = Math.random() > 0.1
            if (success) {
                toast(t.tools.webhookSuccess, 'success')
            } else {
                toast(t.tools.webhookFailed, 'error')
            }
        } catch (error) {
            toast(t.tools.webhookFailed, 'error')
        }
    }

    function openEdit(webhook: Webhook) {
        setEditingWebhook(webhook)
        setFormData({
            name: webhook.name,
            connector_id: webhook.connector_id,
            url_path: webhook.url_path,
            http_method: webhook.http_method,
            event_type: webhook.event_type,
            is_active: webhook.is_active
        })
        setIsDialogOpen(true)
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
                        <h1 className="text-3xl font-bold tracking-tight">{t.tools.webhooksTitle}</h1>
                        <p className="text-muted-foreground">
                            {t.tools.webhooksDesc}
                        </p>
                    </div>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={() => {
                            setEditingWebhook(null)
                            setFormData({
                                name: '',
                                connector_id: '',
                                url_path: '',
                                http_method: 'POST',
                                event_type: 'MOVEMENT_CREATED',
                                is_active: true
                            })
                        }}>
                            <Plus className="mr-2 h-4 w-4" />
                            {t.tools.addWebhook}
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingWebhook ? t.tools.editWebhook : t.tools.addWebhook}</DialogTitle>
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
                                <Label>Connector</Label>
                                <Select
                                    value={formData.connector_id}
                                    onValueChange={(val) => setFormData({ ...formData, connector_id: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Connector" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {connectors.map(c => (
                                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>{t.tools.event}</Label>
                                <Select
                                    value={formData.event_type}
                                    onValueChange={(val: any) => setFormData({ ...formData, event_type: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="MOVEMENT_CREATED">Movement Created</SelectItem>
                                        <SelectItem value="LIQUIDITY_ALERT">Liquidity Alert</SelectItem>
                                        <SelectItem value="CREDIT_LIMIT_WARNING">Credit Limit Warning</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                                <div className="col-span-1 space-y-2">
                                    <Label>Method</Label>
                                    <Select
                                        value={formData.http_method}
                                        onValueChange={(val: any) => setFormData({ ...formData, http_method: val })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="POST">POST</SelectItem>
                                            <SelectItem value="GET">GET</SelectItem>
                                            <SelectItem value="PUT">PUT</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="col-span-2 space-y-2">
                                    <Label>URL Path</Label>
                                    <Input
                                        value={formData.url_path}
                                        onChange={e => setFormData({ ...formData, url_path: e.target.value })}
                                        placeholder="/webhook/endpoint"
                                    />
                                </div>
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
                            <TableHead>{t.tools.event}</TableHead>
                            <TableHead>Connector</TableHead>
                            <TableHead>Path</TableHead>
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
                        ) : webhooks.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                    No webhooks found
                                </TableCell>
                            </TableRow>
                        ) : (
                            webhooks.map((webhook) => (
                                <TableRow key={webhook.id}>
                                    <TableCell className="font-medium">{webhook.name}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{webhook.event_type}</Badge>
                                    </TableCell>
                                    <TableCell>{webhook.connector?.name}</TableCell>
                                    <TableCell className="font-mono text-xs text-slate-500">
                                        {webhook.http_method} {webhook.url_path}
                                    </TableCell>
                                    <TableCell>
                                        <Switch
                                            checked={webhook.is_active}
                                            onCheckedChange={() => toggleActive(webhook)}
                                        />
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => testWebhook(webhook)}
                                            title={t.tools.testWebhook}
                                        >
                                            <Send className="h-4 w-4 text-blue-500" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => openEdit(webhook)}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(webhook.id)} className="text-red-500 hover:text-red-600">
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
