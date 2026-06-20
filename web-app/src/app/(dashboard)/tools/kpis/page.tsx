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
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Pencil, Trash2, Loader2, ArrowLeft } from "lucide-react"
import { useToast } from '@/contexts/ToastContext'
import { TreasuryKPI } from '@/types'
import { useRouter } from 'next/navigation'

export default function KPIManagementPage() {
    const router = useRouter()
    const { toast } = useToast()
    const [kpis, setKpis] = useState<TreasuryKPI[]>([])
    const [loading, setLoading] = useState(true)
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingKPI, setEditingKPI] = useState<TreasuryKPI | null>(null)
    const [formData, setFormData] = useState<Partial<TreasuryKPI>>({
        is_active: true
    })
    const [saving, setSaving] = useState(false)

    useEffect(() => {
        fetchKPIs()
    }, [])

    async function fetchKPIs() {
        try {
            setLoading(true)
            const { data: { session } } = await lyntraSupabase.auth.getSession()
            const res = await fetch('/api/tools/kpis', {
                headers: { Authorization: `Bearer ${session?.access_token}` }
            })
            if (!res.ok) throw new Error('Failed to fetch KPIs')
            const data = await res.json()
            setKpis(data)
        } catch (error: any) {
            toast(error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    function handleEdit(kpi: TreasuryKPI) {
        setEditingKPI(kpi)
        setFormData({ ...kpi })
        setIsDialogOpen(true)
    }

    function handleAddNew() {
        setEditingKPI(null)
        setFormData({ is_active: true, cash_impact: 'NEUTRAL' })
        setIsDialogOpen(true)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!formData.code || !formData.name) {
            toast('Code and Name are required', 'error')
            return
        }


        try {
            setSaving(true)
            const { data: { session } } = await lyntraSupabase.auth.getSession()
            const url = '/api/tools/kpis'
            const method = editingKPI ? 'PUT' : 'POST'
            const body = editingKPI ? { ...formData, id: editingKPI.id } : formData

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${session?.access_token}`
                },
                body: JSON.stringify(body)
            })


            if (!res.ok) {
                const error = await res.json()
                throw new Error(error.error || 'Failed to save KPI')
            }

            toast(editingKPI ? 'KPI updated' : 'KPI created', 'success')
            setIsDialogOpen(false)
            fetchKPIs()
        } catch (error: any) {
            toast(error.message, 'error')
        } finally {
            setSaving(false)
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Are you sure you want to delete this KPI?')) return

        try {
            const { data: { session } } = await lyntraSupabase.auth.getSession()
            const res = await fetch(`/api/tools/kpis?id=${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${session?.access_token}` }
            })

            if (!res.ok) throw new Error('Failed to delete KPI')

            toast('KPI deleted', 'success')
            fetchKPIs()
        } catch (error: any) {
            toast(error.message, 'error')
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center space-x-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Gestión de KPIs</h1>
                    <p className="text-muted-foreground">Configuración de indicadores clave de rendimiento.</p>
                </div>
            </div>

            <div className="flex justify-end">
                <Button onClick={handleAddNew}>
                    <Plus className="mr-2 h-4 w-4" />
                    Nuevo KPI
                </Button>
            </div>

            <div className="border rounded-md">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Código</TableHead>
                            <TableHead>Nombre</TableHead>
                            <TableHead>Impacto de Caja</TableHead>
                            <TableHead>Source View</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8">
                                    <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                                </TableCell>
                            </TableRow>
                        ) : kpis.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                    No hay KPIs configurados.
                                </TableCell>
                            </TableRow>
                        ) : (
                            kpis.map((kpi) => (
                                <TableRow key={kpi.id}>
                                    <TableCell className="font-mono">{kpi.code}</TableCell>
                                    <TableCell className="font-medium">{kpi.name}</TableCell>
                                    <TableCell>
                                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
                                            ${kpi.cash_impact === 'INFLOW' ? 'bg-green-100 text-green-800' :
                                                kpi.cash_impact === 'OUTFLOW' ? 'bg-red-100 text-red-800' :
                                                    'bg-gray-100 text-gray-800'}`}>
                                            {kpi.cash_impact || '-'}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-sm font-mono text-muted-foreground">{kpi.source_view || '-'}</TableCell>
                                    <TableCell>
                                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium
                                            ${kpi.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'}`}>
                                            {kpi.is_active ? 'Activo' : 'Inactivo'}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(kpi)}>
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(kpi.id)} className="text-red-500 hover:text-red-600">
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

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{editingKPI ? 'Editar KPI' : 'Nuevo KPI'}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="code">Código *</Label>
                                <Input
                                    id="code"
                                    value={formData.code || ''}
                                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="cash_impact">Impacto de Caja</Label>
                                <Select
                                    value={formData.cash_impact || undefined}
                                    onValueChange={(val: any) => setFormData({ ...formData, cash_impact: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Seleccionar" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="INFLOW">INFLOW</SelectItem>
                                        <SelectItem value="OUTFLOW">OUTFLOW</SelectItem>
                                        <SelectItem value="NEUTRAL">NEUTRAL</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="name">Nombre *</Label>
                            <Input
                                id="name"
                                value={formData.name || ''}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="formula">Fórmula (Descripción)</Label>
                            <Textarea
                                id="formula"
                                value={formData.formula_description || ''}
                                onChange={(e) => setFormData({ ...formData, formula_description: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="source_view">Vista de Origen</Label>
                            <Input
                                id="source_view"
                                value={formData.source_view || ''}
                                onChange={(e) => setFormData({ ...formData, source_view: e.target.value })}
                                placeholder="e.g. public.eth_treasury_movements"
                            />
                        </div>

                        <div className="flex items-center space-x-2 pt-2">
                            <Checkbox
                                id="is_active"
                                checked={formData.is_active}
                                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked as boolean })}
                            />
                            <Label htmlFor="is_active">Activo</Label>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                            <Button type="submit" disabled={saving}>
                                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Guardar
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}
