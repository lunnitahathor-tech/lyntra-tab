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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Pencil, Trash2, Search, Filter, X, ArrowLeft } from "lucide-react"
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { Company, IntercompanyMovement } from '@/types'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'

export default function IntercompanyPage() {
    const router = useRouter()
    const [movements, setMovements] = useState<IntercompanyMovement[]>([])
    const [companies, setCompanies] = useState<Company[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [currentMovement, setCurrentMovement] = useState<Partial<IntercompanyMovement>>({})
    const [isEditing, setIsEditing] = useState(false)

    const { t } = useLanguage()
    const { toast } = useToast()
    const { allowedCompanyIds, loading: authLoading } = useAuth()

    // Filters
    const [selectedOrigin, setSelectedOrigin] = useState<string>('all')
    const [selectedDestination, setSelectedDestination] = useState<string>('all')
    const [selectedStatus, setSelectedStatus] = useState<string>('all')
    const [dateRange, setDateRange] = useState({ start: '', end: '' })

    useEffect(() => {
        if (!authLoading) {
            fetchData()
        }
    }, [authLoading, allowedCompanyIds])

    async function fetchData() {
        try {
            setLoading(true)

            if (allowedCompanyIds.length === 0) {
                setMovements([])
                setCompanies([])
                return
            }

            // Fetch movements where Origin OR Destination is in allowedCompanyIds
            const { data: movementsData, error: movementsError } = await lyntraSupabase
                .from('eth_intercompany_movements')
                .select(`
                    *,
                    origin:eth_companies!origin_company_id(name),
                    destination:eth_companies!destination_company_id(name)
                `)
                .or(`origin_company_id.in.(${allowedCompanyIds.join(',')}),destination_company_id.in.(${allowedCompanyIds.join(',')})`)
                .order('movement_date', { ascending: false })

            // Fetch only allowed companies for the dropdowns
            const { data: companiesData } = await lyntraSupabase
                .from('eth_companies')
                .select('*')
                .in('id', allowedCompanyIds)
                .order('name')

            if (movementsError) throw movementsError
            setMovements(movementsData || [])
            setCompanies(companiesData || [])
        } catch (error: any) {
            console.error('Error fetching data:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function handleSave() {
        try {
            if (!currentMovement.origin_company_id || !currentMovement.destination_company_id || !currentMovement.amount || !currentMovement.movement_date) {
                toast(t.validation.required, 'error')
                return
            }

            if (currentMovement.origin_company_id === currentMovement.destination_company_id) {
                toast(t.common.error + ': Same company', 'error')
                return
            }

            const movementData = {
                origin_company_id: currentMovement.origin_company_id,
                destination_company_id: currentMovement.destination_company_id,
                movement_date: currentMovement.movement_date,
                amount: currentMovement.amount,
                currency: currentMovement.currency || 'EUR',
                type: currentMovement.type || 'TRANSFER',
                status: currentMovement.status || 'PENDING',
                description: currentMovement.description
            }

            let error
            if (isEditing && currentMovement.id) {
                const { error: updateError } = await lyntraSupabase
                    .from('eth_intercompany_movements')
                    .update(movementData)
                    .eq('id', currentMovement.id)
                error = updateError
            } else {
                const { error: insertError } = await lyntraSupabase
                    .from('eth_intercompany_movements')
                    .insert([movementData])
                error = insertError
            }

            if (error) throw error

            toast(isEditing ? t.common.updated : t.common.saved, 'success')
            setIsDialogOpen(false)
            fetchData()
        } catch (error: any) {
            console.error('Error saving movement:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    async function handleDelete(id: string) {
        if (!confirm(t.common.confirmDelete)) return

        try {
            const { error } = await lyntraSupabase
                .from('eth_intercompany_movements')
                .delete()
                .eq('id', id)

            if (error) throw error
            toast(t.common.deleted, 'success')
            fetchData()
        } catch (error: any) {
            console.error('Error deleting movement:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        }
    }

    function openNewDialog() {
        setCurrentMovement({
            currency: 'EUR',
            type: 'TRANSFER',
            status: 'PENDING',
            movement_date: new Date().toISOString().split('T')[0]
        })
        setIsEditing(false)
        setIsDialogOpen(true)
    }

    function openEditDialog(movement: IntercompanyMovement) {
        setCurrentMovement(movement)
        setIsEditing(true)
        setIsDialogOpen(true)
    }

    const clearFilters = () => {
        setSelectedOrigin('all')
        setSelectedDestination('all')
        setSelectedStatus('all')
        setDateRange({ start: '', end: '' })
        setFilter('')
    }

    const filteredMovements = movements.filter(m => {
        const matchesText = m.description?.toLowerCase().includes(filter.toLowerCase())
        const matchesOrigin = selectedOrigin === 'all' || m.origin_company_id === selectedOrigin
        const matchesDest = selectedDestination === 'all' || m.destination_company_id === selectedDestination
        const matchesStatus = selectedStatus === 'all' || m.status === selectedStatus
        const matchesDateStart = !dateRange.start || new Date(m.movement_date) >= new Date(dateRange.start)
        const matchesDateEnd = !dateRange.end || new Date(m.movement_date) <= new Date(dateRange.end)

        return matchesText && matchesOrigin && matchesDest && matchesStatus && matchesDateStart && matchesDateEnd
    })

    const activeFiltersCount = [
        selectedOrigin !== 'all',
        selectedDestination !== 'all',
        selectedStatus !== 'all',
        dateRange.start !== '',
        dateRange.end !== ''
    ].filter(Boolean).length

    return (
        <div className="space-y-6">
            <div className="flex items-center space-x-4">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{t.treasury.intercompanyTitle}</h1>
                    <p className="text-muted-foreground">
                        {t.treasury.intercompanyDesc}
                    </p>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-80">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder={t.common.search}
                            className="pl-9"
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        />
                    </div>

                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" className={activeFiltersCount > 0 ? "bg-accent" : ""}>
                                <Filter className="mr-2 h-4 w-4" />
                                {t.treasury.filters}
                                {activeFiltersCount > 0 && (
                                    <span className="ml-2 rounded-full bg-slate-900 text-white px-2 py-0.5 text-xs dark:bg-slate-100 dark:text-slate-900">
                                        {activeFiltersCount}
                                    </span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-80 p-4" align="end">
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">{t.treasury.originCompany}</label>
                                    <Select value={selectedOrigin} onValueChange={setSelectedOrigin}>
                                        <SelectTrigger>
                                            <SelectValue placeholder={t.treasury.allCompanies} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">{t.treasury.allCompanies}</SelectItem>
                                            {companies.map(c => (
                                                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">{t.treasury.destinationCompany}</label>
                                    <Select value={selectedDestination} onValueChange={setSelectedDestination}>
                                        <SelectTrigger>
                                            <SelectValue placeholder={t.treasury.allCompanies} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">{t.treasury.allCompanies}</SelectItem>
                                            {companies.map(c => (
                                                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">{t.treasury.status}</label>
                                    <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                                        <SelectTrigger>
                                            <SelectValue placeholder={t.treasury.status} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All</SelectItem>
                                            <SelectItem value="PENDING">{t.treasury.pending}</SelectItem>
                                            <SelectItem value="SETTLED">{t.treasury.settled}</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">{t.treasury.startDate}</label>
                                        <Input
                                            type="date"
                                            value={dateRange.start}
                                            onChange={e => setDateRange({ ...dateRange, start: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">{t.treasury.endDate}</label>
                                        <Input
                                            type="date"
                                            value={dateRange.end}
                                            onChange={e => setDateRange({ ...dateRange, end: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <Button variant="ghost" className="w-full" onClick={clearFilters}>
                                    {t.treasury.clearFilters}
                                </Button>
                            </div>
                        </PopoverContent>
                    </Popover>

                    {activeFiltersCount > 0 && (
                        <Button variant="ghost" size="icon" onClick={clearFilters}>
                            <X className="h-4 w-4" />
                        </Button>
                    )}
                </div>

                <Button onClick={openNewDialog}>
                    <Plus className="mr-2 h-4 w-4" />
                    {t.treasury.newIntercompany}
                </Button>
            </div>

            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>{t.treasury.date}</TableHead>
                            <TableHead>{t.treasury.originCompany}</TableHead>
                            <TableHead>{t.treasury.destinationCompany}</TableHead>
                            <TableHead>{t.treasury.type}</TableHead>
                            <TableHead className="text-right">{t.treasury.amount}</TableHead>
                            <TableHead>{t.treasury.status}</TableHead>
                            <TableHead className="text-right">{t.common.actions}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center py-8">
                                    {t.common.loading}
                                </TableCell>
                            </TableRow>
                        ) : filteredMovements.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                    No movements found
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredMovements.map((movement: any) => (
                                <TableRow key={movement.id}>
                                    <TableCell>{new Date(movement.movement_date).toLocaleDateString()}</TableCell>
                                    <TableCell>{movement.origin?.name}</TableCell>
                                    <TableCell>{movement.destination?.name}</TableCell>
                                    <TableCell>
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground">
                                            {movement.type}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right font-medium">
                                        {movement.currency === 'EUR' ? '€' : movement.currency === 'USD' ? '$' : '£'}
                                        {Number(movement.amount).toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                                    </TableCell>
                                    <TableCell>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                            ${movement.status === 'SETTLED' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                                            {movement.status}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(movement)}>
                                            <Pencil className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(movement.id)} className="text-red-500 hover:text-red-600">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{isEditing ? t.treasury.editIntercompany : t.treasury.newIntercompany}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>{t.treasury.originCompany}</Label>
                                <Select
                                    value={currentMovement.origin_company_id}
                                    onValueChange={(val) => setCurrentMovement({ ...currentMovement, origin_company_id: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Origin" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {companies.map(c => (
                                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>{t.treasury.destinationCompany}</Label>
                                <Select
                                    value={currentMovement.destination_company_id}
                                    onValueChange={(val) => setCurrentMovement({ ...currentMovement, destination_company_id: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Destination" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {companies.map(c => (
                                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>{t.treasury.amount}</Label>
                                <Input
                                    type="number"
                                    step="0.01"
                                    value={currentMovement.amount || ''}
                                    onChange={(e) => setCurrentMovement({ ...currentMovement, amount: parseFloat(e.target.value) })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>{t.treasury.date}</Label>
                                <Input
                                    type="date"
                                    value={currentMovement.movement_date || ''}
                                    onChange={(e) => setCurrentMovement({ ...currentMovement, movement_date: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>{t.treasury.type}</Label>
                                <Select
                                    value={currentMovement.type || 'TRANSFER'}
                                    onValueChange={(val: any) => setCurrentMovement({ ...currentMovement, type: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="TRANSFER">{t.treasury.transfer}</SelectItem>
                                        <SelectItem value="LOAN">{t.treasury.loan}</SelectItem>
                                        <SelectItem value="REPAYMENT">{t.treasury.repayment}</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label>{t.treasury.status}</Label>
                                <Select
                                    value={currentMovement.status || 'PENDING'}
                                    onValueChange={(val: any) => setCurrentMovement({ ...currentMovement, status: val })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="PENDING">{t.treasury.pending}</SelectItem>
                                        <SelectItem value="SETTLED">{t.treasury.settled}</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>{t.treasury.descriptionLabel}</Label>
                            <Input
                                value={currentMovement.description || ''}
                                onChange={(e) => setCurrentMovement({ ...currentMovement, description: e.target.value })}
                            />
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
