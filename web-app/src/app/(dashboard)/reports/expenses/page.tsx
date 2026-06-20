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
import { useAuth } from '@/contexts/AuthContext'

import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
} from 'chart.js'
import { Doughnut } from 'react-chartjs-2'

ChartJS.register(
    ArcElement,
    Tooltip,
    Legend
)

const ChartComponent = ({ data, labels }: { data: number[], labels: string[] }) => {
    const chartData = {
        labels: labels,
        datasets: [
            {
                data: data,
                backgroundColor: [
                    '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#10b981',
                    '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#d946ef',
                    '#f43f5e', '#64748b'
                ],
                borderWidth: 1,
            },
        ],
    }

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'right' as const,
            },
        },
    }

    return <Doughnut data={chartData} options={options} />
}

export default function ExpensesPage() {
    const { t } = useLanguage()
    const { toast } = useToast()
    const { allowedCompanyIds, loading: authLoading } = useAuth()
    const [loading, setLoading] = useState(true)
    const [movements, setMovements] = useState<any[]>([])
    const [period, setPeriod] = useState('30') // days
    const [chartData, setChartData] = useState<number[]>([])
    const [chartLabels, setChartLabels] = useState<string[]>([])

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
                setChartLabels([])
                return
            }

            const endDate = new Date()
            const startDate = new Date()
            startDate.setDate(startDate.getDate() - parseInt(period))

            let query = lyntraSupabase
                .from('eth_treasury_movements')
                .select(`
                    *,
                    category:eth_categories(name, type),
                    eth_movement_tags(
                        tag:eth_tags(id, name)
                    )
                `)
                .eq('type', 'EXPENSE')
                .in('company_id', allowedCompanyIds)
                .gte('date_value', startDate.toISOString().split('T')[0])
                .lte('date_value', endDate.toISOString().split('T')[0])
                .order('date_value', { ascending: true })

            if (selectedCategory !== 'all') {
                query = query.eq('category_id', selectedCategory)
            }

            const { data, error } = await query

            if (error) throw error

            // Client-side filtering for Tags
            let filteredData = data || []
            if (selectedTag !== 'all') {
                filteredData = filteredData.filter((m: any) =>
                    m.eth_movement_tags?.some((mt: any) => mt.tag?.id === selectedTag)
                )
            }

            setMovements(filteredData)
            processChartData(filteredData)

        } catch (error: any) {
            console.error('Error fetching expenses:', error)
            toast(t.common.error, 'error')
        } finally {
            setLoading(false)
        }
    }

    function processChartData(data: any[]) {
        // Group by Category
        const grouped = data.reduce((acc: any, curr: any) => {
            const catName = curr.category?.name || 'Uncategorized'
            if (!acc[catName]) acc[catName] = 0
            acc[catName] += Number(curr.amount)
            return acc
        }, {})

        const labels = Object.keys(grouped)
        const values = Object.values(grouped) as number[]

        setChartLabels(labels)
        setChartData(values)
    }

    const totalExpense = movements.reduce((acc, m) => acc + Number(m.amount), 0)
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
                    <h1 className="text-2xl font-bold tracking-tight">Expenses Report</h1>
                    <p className="text-muted-foreground">
                        Breakdown of expenses for the last {period} days.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" className={activeFiltersCount > 0 ? "bg-accent" : ""}>
                                <Filter className="mr-2 h-4 w-4" />
                                Filters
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
                                    Clear Filters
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
                            <SelectItem value="7">Last 7 Days</SelectItem>
                            <SelectItem value="30">Last 30 Days</SelectItem>
                            <SelectItem value="90">Last 3 Months</SelectItem>
                            <SelectItem value="365">Last Year</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button variant="outline" size="icon" onClick={fetchData}>
                        <RefreshCw className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Total Expenses</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold text-red-600">
                            -{totalExpense.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                            Total expenses in the selected period.
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Expenses by Category</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[300px] flex justify-center">
                        {chartData.length > 0 ? (
                            <ChartComponent data={chartData} labels={chartLabels} />
                        ) : (
                            <div className="flex items-center justify-center h-full text-muted-foreground">
                                No data available
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Top Expense Categories</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {chartLabels.map((label, index) => (
                            <div key={label} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: ['#ef4444', '#f97316', '#f59e0b', '#84cc16', '#10b981', '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#d946ef', '#f43f5e', '#64748b'][index % 12] }}></div>
                                    <span className="font-medium">{label}</span>
                                </div>
                                <div className="text-right">
                                    <div className="font-bold text-red-600">
                                        -{chartData[index].toLocaleString()}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        {((chartData[index] / totalExpense) * 100).toFixed(1)}%
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
