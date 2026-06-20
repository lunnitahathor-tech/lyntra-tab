'use client'

import { useEffect, useState } from 'react'
import { lyntraSupabase } from '@/lib/supabase'
import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Check, X, Sparkles, ArrowRight, BrainCircuit, ArrowLeft } from "lucide-react"
import Link from 'next/link'
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { TreasuryMovement, Category, Tag } from '@/types'

type MovementWithCategory = TreasuryMovement & {
    category?: { name: string; color: string } | null
}
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function AICategorizationPage() {
    const [movements, setMovements] = useState<MovementWithCategory[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const [tags, setTags] = useState<Tag[]>([])
    const [loading, setLoading] = useState(true)
    const [analyzing, setAnalyzing] = useState(false)
    const { t } = useLanguage()
    const { toast } = useToast()

    useEffect(() => {
        fetchData()
    }, [])

    async function fetchData() {
        try {
            setLoading(true)

            // Fetch Categories and Tags for reference
            const { data: cats } = await lyntraSupabase.from('eth_categories').select('*')
            if (cats) setCategories(cats as Category[])

            const { data: tgs } = await lyntraSupabase.from('eth_tags').select('*')
            if (tgs) setTags(tgs as Tag[])

            // Fetch movements with suggestions OR unclassified ones we want to analyze
            // For this view, we primarily want to show movements that HAVE suggestions
            const { data, error } = await lyntraSupabase
                .from('eth_treasury_movements')
                .select('*, category:eth_categories(name, color)')
                .not('ai_suggestion', 'is', null)
                .order('date_value', { ascending: false })

            if (error) throw error
            setMovements(data as MovementWithCategory[])
        } catch (error: any) {
            console.error('Error fetching data:', error)
            toast(t.common.error, 'error')
        } finally {
            setLoading(false)
        }
    }

    async function runAnalysis() {
        setAnalyzing(true)
        toast(t.treasury.aiCategorization.analyzing, 'info')

        try {
            // 1. Fetch unclassified movements (or all, depending on policy)
            const { data: unclassified } = await lyntraSupabase
                .from('eth_treasury_movements')
                .select('*')
                .is('category_id', null)
                .limit(10) // Limit for demo

            if (!unclassified || unclassified.length === 0) {
                toast(t.common.error + ': No data', 'info')
                setAnalyzing(false)
                return
            }

            // 2. Call API for each movement
            let successCount = 0
            for (const m of unclassified) {
                try {
                    const response = await fetch('/api/ai/suggest', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ movementId: m.id })
                    })

                    if (response.ok) {
                        successCount++
                    } else {
                        console.error('Failed to analyze movement:', m.id)
                    }
                } catch (error) {
                    console.error('Error calling API:', error)
                }
            }

            if (successCount > 0) {
                toast(t.treasury.aiCategorization.analyzeSuccess, 'success')
                fetchData() // Refresh list
            } else {
                toast(t.common.error, 'error')
            }

        } catch (error: any) {
            console.error('Analysis error:', error)
            toast(t.common.error, 'error')
        } finally {
            setAnalyzing(false)
        }
    }

    async function applySuggestion(movement: MovementWithCategory) {
        if (!movement.ai_suggestion) return

        try {
            // Apply category and tags
            const updateData: any = {
                category_id: movement.ai_suggestion.category_id,
                ai_suggestion: null // Clear suggestion after applying
            }

            const { error } = await lyntraSupabase
                .from('eth_treasury_movements')
                .update(updateData)
                .eq('id', movement.id)

            if (error) throw error

            // If tags suggested, we would insert into eth_movement_tags here
            // For now, we just handle category

            // Log execution
            await lyntraSupabase.from('eth_ai_logs').insert([{
                action_type: 'EXECUTION',
                model: 'User-Action',
                input: `Apply suggestion for ${movement.id}`,
                output: 'Applied',
                tokens_used: 0,
                execution_time_ms: 0
            }])

            toast(t.treasury.aiCategorization.applySuccess, 'success')
            setMovements(prev => prev.filter(m => m.id !== movement.id))
        } catch (error: any) {
            toast(t.common.error, 'error')
        }
    }

    async function rejectSuggestion(movement: MovementWithCategory) {
        try {
            const { error } = await lyntraSupabase
                .from('eth_treasury_movements')
                .update({ ai_suggestion: null }) // Just clear it
                .eq('id', movement.id)

            if (error) throw error

            toast(t.treasury.aiCategorization.rejectSuccess, 'success')
            setMovements(prev => prev.filter(m => m.id !== movement.id))
        } catch (error: any) {
            toast(t.common.error, 'error')
        }
    }

    function getCategoryName(id?: string) {
        if (!id) return '-'
        return categories.find(c => c.id === id)?.name || 'Unknown'
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/treasury">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                            <Sparkles className="h-6 w-6 text-purple-500" />
                            {t.treasury.aiCategorization.title}
                        </h1>
                        <p className="text-muted-foreground">
                            {t.treasury.aiCategorization.desc}
                        </p>
                    </div>
                </div>
                <Button onClick={runAnalysis} disabled={analyzing} className="bg-purple-600 hover:bg-purple-700 text-white">
                    {analyzing ? (
                        <>
                            <BrainCircuit className="mr-2 h-4 w-4 animate-pulse" />
                            {t.treasury.aiCategorization.analyzing}
                        </>
                    ) : (
                        <>
                            <BrainCircuit className="mr-2 h-4 w-4" />
                            {t.treasury.aiCategorization.analyze}
                        </>
                    )}
                </Button>
            </div>

            <div className="grid gap-4">
                {loading ? (
                    <Card>
                        <CardContent className="p-8 text-center text-muted-foreground">
                            {t.common.loading}
                        </CardContent>
                    </Card>
                ) : movements.length === 0 ? (
                    <Card>
                        <CardContent className="p-12 flex flex-col items-center justify-center text-center space-y-4">
                            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                                <Check className="h-6 w-6 text-green-500" />
                            </div>
                            <div>
                                <h3 className="text-lg font-medium">{t.treasury.aiCategorization.noSuggestions}</h3>
                                <p className="text-sm text-muted-foreground">Run analysis to find new suggestions.</p>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="rounded-md border bg-card">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>{t.treasury.date}</TableHead>
                                    <TableHead>{t.treasury.descriptionLabel}</TableHead>
                                    <TableHead>{t.treasury.amount}</TableHead>
                                    <TableHead>{t.treasury.aiCategorization.current}</TableHead>
                                    <TableHead className="w-[30px]"></TableHead>
                                    <TableHead>{t.treasury.aiCategorization.suggested}</TableHead>
                                    <TableHead>{t.treasury.aiCategorization.confidence}</TableHead>
                                    <TableHead className="text-right">{t.common.actions}</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {movements.map((movement) => (
                                    <TableRow key={movement.id}>
                                        <TableCell className="font-mono text-xs">
                                            {new Date(movement.date_value).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell className="max-w-[200px] truncate" title={movement.description || undefined}>
                                            {movement.description}
                                        </TableCell>
                                        <TableCell className={movement.amount < 0 ? 'text-red-600' : 'text-emerald-600'}>
                                            {movement.amount.toLocaleString()}
                                        </TableCell>
                                        <TableCell>
                                            {movement.category ? (
                                                <Badge variant="outline" style={{ borderColor: movement.category.color, color: movement.category.color }}>
                                                    {movement.category.name}
                                                </Badge>
                                            ) : (
                                                <span className="text-slate-400 text-xs">-</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <ArrowRight className="h-4 w-4 text-slate-300" />
                                        </TableCell>
                                        <TableCell>
                                            {movement.ai_suggestion?.category_id && (
                                                <div className="flex flex-col gap-1">
                                                    <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-200 border-purple-200">
                                                        <Sparkles className="w-3 h-3 mr-1" />
                                                        {getCategoryName(movement.ai_suggestion.category_id)}
                                                    </Badge>
                                                    {movement.ai_suggestion.reason && (
                                                        <span className="text-[10px] text-slate-500">
                                                            {movement.ai_suggestion.reason}
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {movement.ai_suggestion?.confidence && (
                                                <div className="flex items-center gap-2">
                                                    <div className="h-1.5 w-16 bg-slate-100 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full ${movement.ai_suggestion.confidence > 0.8 ? 'bg-green-500' : 'bg-amber-500'}`}
                                                            style={{ width: `${movement.ai_suggestion.confidence * 100}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-xs font-medium">
                                                        {Math.round(movement.ai_suggestion.confidence * 100)}%
                                                    </span>
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right space-x-2">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                onClick={() => rejectSuggestion(movement)}
                                            >
                                                <X className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                size="sm"
                                                className="bg-green-600 hover:bg-green-700 text-white"
                                                onClick={() => applySuggestion(movement)}
                                            >
                                                <Check className="h-4 w-4 mr-1" />
                                                {t.treasury.aiCategorization.apply}
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </div>
        </div>
    )
}
