'use client'

import { useEffect, useState } from 'react'
import { lyntraSupabase } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { RefreshCw, Filter, X } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Category, Tag } from '@/types'
import { Badge } from "@/components/ui/badge"
import { useAuth } from '@/contexts/AuthContext'

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js'
import { Bar } from 'react-chartjs-2'

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
)

const ChartComponent = ({ data, t }: { data: any[], t: any }) => {
    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top' as const,
            },
        },
        scales: {
            x: {
                grid: {
                    display: false
                }
            },
            y: {
                grid: {
                    color: '#f3f4f6'
                }
            }
        }
    }

    const chartData = {
        labels: data.map(d => new Date(d.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })),
        datasets: [
            {
                label: t.treasury.income,
                data: data.map(d => d.income),
                backgroundColor: '#10b981',
                borderRadius: 4,
            },
            {
                label: t.treasury.expense,
                data: data.map(d => d.expense),
                backgroundColor: '#ef4444',
                borderRadius: 4,
            },
        ],
    }

    return <Bar options={options} data={chartData} />
}

export default function CashFlowPage() {
    const { t } = useLanguage()
    const { toast } = useToast()
    const { allowedCompanyIds, loading: authLoading } = useAuth()
    const [loading, setLoading] = useState(true)
    const [movements, setMovements] = useState<any[]>([])
    const [period, setPeriod] = useState('30') // days
    const [chartData, setChartData] = useState<any[]>([])

    // Filters
    const [categories, setCategories] = useState<Category[]>([])
    const [tags, setTags] = useState<Tag[]>([])
    const [selectedCategory, setSelectedCategory] = useState<string>('all')
    const [selectedTag, setSelectedTag] = useState<string>('all')

    useEffect(() => {
        fetchMasterData()
    }, [])

    useEffect(() => {
        if (!authLoading) {
            fetchData()
        }
    }, [period, selectedCategory, selectedTag, authLoading, allowedCompanyIds])

    async function fetchMasterData() {
        const { data: categoriesData } = await lyntraSupabase.from('eth_categories').select('*').order('name')
        const { data: tagsData } = await lyntraSupabase.from('eth_tags').select('*').order('name')

        if (categoriesData) setCategories(categoriesData as any)
        if (tagsData) setTags(tagsData as any)
    }

    async function fetchData() {
        try {
            setLoading(true)

            if (allowedCompanyIds.length === 0) {
                setMovements([])
                setChartData([])
                return
            }

            const startDate = new Date()
            const endDate = new Date()
            endDate.setDate(endDate.getDate() + parseInt(period))

            let query = lyntraSupabase
                .from('eth_treasury_movements')
                .select(`
                    *,
                    category:eth_categories(name, type),
                    eth_movement_tags(
                        tag:eth_tags(id, name)
                    )
                `)
                .in('company_id', allowedCompanyIds)
                .gte('date_value', startDate.toISOString().split('T')[0])
                .lte('date_value', endDate.toISOString().split('T')[0])
                .order('date_value', { ascending: true })

            if (selectedCategory !== 'all') {
                query = query.eq('category_id', selectedCategory)
            }

            const { data, error } = await query

            if (error) throw error

            // Client-side filtering for Tags (since it's a many-to-many relationship)
            let filteredData = data || []
            if (selectedTag !== 'all') {
                filteredData = filteredData.filter((m: any) =>
                    m.eth_movement_tags?.some((mt: any) => mt.tag?.id === selectedTag)
                )
            }

            setMovements(filteredData)
            processChartData(filteredData)

        } catch (error: any) {
            console.error('Error fetching forecast:', error)
            toast(t.common.error, 'error')
        } finally {
            setLoading(false)
        }
    }

    function processChartData(data: any[]) {
        // Group by date
        const grouped = data.reduce((acc: any, curr: any) => {
            const date = curr.date_value
            if (!acc[date]) acc[date] = { date, income: 0, expense: 0 }

            if (curr.type === 'INCOME') acc[date].income += Number(curr.amount)
            else if (curr.type === 'EXPENSE') acc[date].expense += Number(curr.amount)

            return acc
        }, {})

        // Fill in missing dates
        const filledData = []
        const days = parseInt(period)
        for (let i = 0; i < days; i++) {
            const d = new Date()
            d.setDate(d.getDate() + i)
            const dateStr = d.toISOString().split('T')[0]

            if (grouped[dateStr]) {
                filledData.push(grouped[dateStr])
            } else {
                filledData.push({ date: dateStr, income: 0, expense: 0 })
            }
        }

        setChartData(filledData)
    }

    const totalIncome = movements.filter(m => m.type === 'INCOME').reduce((acc, m) => acc + Number(m.amount), 0)
    const totalExpense = movements.filter(m => m.type === 'EXPENSE').reduce((acc, m) => acc + Number(m.amount), 0)
    const netFlow = totalIncome - totalExpense

    // Calculate Category Breakdown
    const categoryBreakdown = movements.reduce((acc: any, curr: any) => {
        const catName = curr.category?.name || 'Uncategorized'
        const type = curr.type
        if (!acc[catName]) acc[catName] = { income: 0, expense: 0 }

        if (type === 'INCOME') acc[catName].income += Number(curr.amount)
        else if (type === 'EXPENSE') acc[catName].expense += Number(curr.amount)

        return acc
    }, {})

    const activeFiltersCount = [selectedCategory !== 'all', selectedTag !== 'all'].filter(Boolean).length

    const clearFilters = () => {
        setSelectedCategory('all')
        setSelectedTag('all')
    }

    if (authLoading) return <div className="p-8 text-center">Loading auth...</div>

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Cash Flow Forecast</h1>
                    <p className="text-muted-foreground">
                        Projected cash flow for the next {period} days based on scheduled movements.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" className={activeFiltersCount > 0 ? "bg-accent" : ""}>
                                <Filter className="mr-2 h-4 w-4" />
                                {t.treasury.filters}
                                {activeFiltersCount > 0 && (
                                    <span className="ml-2 rounded-full bg-primary text-primary-foreground px-2 py-0.5 text-xs">
                                        {activeFiltersCount}
                                    </span>
                                )}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-80 p-4" align="end">
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">{t.masters.categoriesTitle}</label>
                                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                                        <SelectTrigger>
                                            <SelectValue placeholder={t.masters.allCategories} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">{t.masters.allCategories}</SelectItem>
                                            {categories.map(c => (
                                                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">{t.masters.tagsTitle}</label>
                                    <Select value={selectedTag} onValueChange={setSelectedTag}>
                                        <SelectTrigger>
                                            <SelectValue placeholder={t.masters.allTags} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">{t.masters.allTags}</SelectItem>
                                            {tags.map(t => (
                                                <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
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

                    <Select value={period} onValueChange={setPeriod}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Select period" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="7">Next 7 Days</SelectItem>
                            <SelectItem value="14">Next 14 Days</SelectItem>
                            <SelectItem value="30">Next 30 Days</SelectItem>
                            <SelectItem value="90">Next 3 Months</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button variant="outline" size="icon" onClick={fetchData}>
                        <RefreshCw className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Projected Income</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-emerald-600">
                            +{totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Projected Expenses</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-red-600">
                            -{totalExpense.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Net Cash Flow</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold ${netFlow >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                            {netFlow >= 0 ? '+' : ''}{netFlow.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <Card className="col-span-2">
                    <CardHeader>
                        <CardTitle>Daily Projection</CardTitle>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <ChartComponent data={chartData} t={t} />
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Category Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {Object.entries(categoryBreakdown).map(([name, values]: [string, any]) => (
                                <div key={name} className="flex items-center justify-between">
                                    <div className="space-y-1">
                                        <p className="text-sm font-medium leading-none">{name}</p>
                                    </div>
                                    <div className="text-right">
                                        {values.income > 0 && (
                                            <div className="text-xs text-emerald-600">+{values.income.toLocaleString()}</div>
                                        )}
                                        {values.expense > 0 && (
                                            <div className="text-xs text-red-600">-{values.expense.toLocaleString()}</div>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {Object.keys(categoryBreakdown).length === 0 && (
                                <div className="text-sm text-muted-foreground text-center py-4">
                                    No data available
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
