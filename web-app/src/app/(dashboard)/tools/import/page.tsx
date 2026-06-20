'use client'

import { useState, useRef, useEffect } from 'react'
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
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from "@/components/ui/select"
import { Upload, FileText, Check, AlertCircle, Save } from "lucide-react"
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { useAuth } from '@/contexts/AuthContext'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import * as XLSX from 'xlsx'

export default function ImportPage() {
    const { t } = useLanguage()
    const { toast } = useToast()
    const { allowedCompanyIds, loading: authLoading } = useAuth()

    const [file, setFile] = useState<File | null>(null)
    const [previewData, setPreviewData] = useState<any[]>([])
    const [headers, setHeaders] = useState<string[]>([])
    const [mapping, setMapping] = useState({
        date: '',
        description: '',
        amount: '',
        type: '' // Optional, can infer from amount sign
    })
    const [selectedCompanyId, setSelectedCompanyId] = useState<string>('')
    const [companies, setCompanies] = useState<any[]>([])
    const [step, setStep] = useState(1) // 1: Upload, 2: Map, 3: Preview & Save
    const [loading, setLoading] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Load companies
    useEffect(() => {
        if (!authLoading && allowedCompanyIds.length > 0) {
            const fetchCompanies = async () => {
                const { data } = await lyntraSupabase.from('eth_companies').select('id, name').in('id', allowedCompanyIds)
                if (data) {
                    setCompanies(data)
                    if (data.length === 1) setSelectedCompanyId(data[0].id)
                }
            }
            fetchCompanies()
        }
    }, [authLoading, allowedCompanyIds])

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0])
        }
    }

    const parseFile = async (file: File) => {
        if (file.name.endsWith('.csv')) {
            const text = await file.text()
            const lines = text.split('\n').filter(l => l.trim())
            if (lines.length < 2) return null

            const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''))
            const data = lines.slice(1).map(line => {
                const values = line.split(',').map(v => v.trim().replace(/"/g, ''))
                const row: any = {}
                headers.forEach((h, i) => {
                    row[h] = values[i]
                })
                return row
            })
            return { headers, data }
        } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
            const data = await file.arrayBuffer()
            const workbook = XLSX.read(data)
            const sheetName = workbook.SheetNames[0]
            const sheet = workbook.Sheets[sheetName]
            const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][]

            if (jsonData.length < 2) return null

            const headers = jsonData[0].map(h => String(h).trim())
            const rows = jsonData.slice(1)
            const resultData = rows.map(row => {
                const obj: any = {}
                headers.forEach((h, i) => {
                    obj[h] = row[i]
                })
                return obj
            })
            return { headers, data: resultData }
        }
        return null
    }

    const handleUpload = async () => {
        if (!file) return

        try {
            const result = await parseFile(file)

            if (result) {
                setHeaders(result.headers)
                setPreviewData(result.data.slice(0, 5)) // Show first 5 for mapping
                setStep(2)
            } else {
                toast(t.tools.invalidFile, 'error')
            }
        } catch (error) {
            console.error('Error parsing file:', error)
            toast(t.tools.errorParsing, 'error')
        }
    }

    const handleMap = () => {
        if (!mapping.date || !mapping.description || !mapping.amount) {
            toast(t.tools.mapRequired, 'error')
            return
        }
        setStep(3)
    }

    const handleSave = async () => {
        if (!selectedCompanyId) {
            toast(t.validation.companyRequired, 'error')
            return
        }

        setLoading(true)
        try {
            const result = await parseFile(file!)
            if (!result) throw new Error('Failed to parse file')
            const { data } = result

            const movementsToInsert = data.map(row => {
                let amount = parseFloat(row[mapping.amount])
                let type = 'INCOME'

                // Logic to determine type if not mapped
                if (mapping.type && row[mapping.type]) {
                    const typeVal = String(row[mapping.type]).toUpperCase()
                    if (typeVal.includes('OUT') || typeVal.includes('EXPENSE') || typeVal.includes('DEBIT')) type = 'EXPENSE'
                } else {
                    // Infer from amount sign
                    if (amount < 0) {
                        type = 'EXPENSE'
                        amount = Math.abs(amount)
                    }
                }

                // Handle date parsing more robustly if needed
                let dateVal = row[mapping.date]
                // If Excel date number
                if (typeof dateVal === 'number') {
                    const dateObj = new Date(Math.round((dateVal - 25569) * 86400 * 1000))
                    dateVal = dateObj.toISOString().split('T')[0]
                } else {
                    // Try standard parsing
                    try {
                        dateVal = new Date(dateVal).toISOString().split('T')[0]
                    } catch (e) {
                        console.warn('Date parse error', dateVal)
                    }
                }

                return {
                    company_id: selectedCompanyId,
                    date_value: dateVal,
                    description: row[mapping.description],
                    amount: isNaN(amount) ? 0 : amount,
                    type: type,
                    currency: 'EUR', // Default for now
                    status: 'PENDING'
                }
            })

            const { error } = await lyntraSupabase.from('eth_treasury_movements').insert(movementsToInsert)

            if (error) throw error

            toast(`Successfully imported ${movementsToInsert.length} movements`, 'success')
            setStep(1)
            setFile(null)
            setPreviewData([])
            setMapping({ date: '', description: '', amount: '', type: '' })
        } catch (error: any) {
            console.error('Import error:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    if (authLoading) return <div className="p-8 text-center">Loading auth...</div>

    return (
        <div className="space-y-6 max-w-4xl mx-auto p-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">{t.masters.importTitle}</h1>
                <p className="text-muted-foreground">{t.masters.importDesc}</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>
                        Step {step}: {step === 1 ? t.masters.uploadFile : step === 2 ? t.masters.mapColumns : t.masters.review}
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Step 1: Upload */}
                    {step === 1 && (
                        <div className="space-y-4">
                            <div className="grid w-full max-w-sm items-center gap-1.5">
                                <Label htmlFor="file">File (CSV, Excel)</Label>
                                <Input id="file" type="file" accept=".csv, .xlsx, .xls" onChange={handleFileChange} ref={fileInputRef} />
                            </div>

                            <div className="space-y-2 max-w-sm">
                                <Label>{t.masters.company}</Label>
                                <Select value={selectedCompanyId} onValueChange={setSelectedCompanyId}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Company" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {companies.map(c => (
                                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <Button onClick={handleUpload} disabled={!file || !selectedCompanyId}>
                                <Upload className="mr-2 h-4 w-4" />
                                {t.masters.upload}
                            </Button>
                        </div>
                    )}

                    {/* Step 2: Map */}
                    {step === 2 && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <h3 className="font-medium">{t.masters.mapColumns}</h3>

                                    <div className="space-y-2">
                                        <Label>Date Column *</Label>
                                        <Select value={mapping.date} onValueChange={v => setMapping({ ...mapping, date: v })}>
                                            <SelectTrigger><SelectValue placeholder="Select column" /></SelectTrigger>
                                            <SelectContent>
                                                {headers.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Description Column *</Label>
                                        <Select value={mapping.description} onValueChange={v => setMapping({ ...mapping, description: v })}>
                                            <SelectTrigger><SelectValue placeholder="Select column" /></SelectTrigger>
                                            <SelectContent>
                                                {headers.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Amount Column *</Label>
                                        <Select value={mapping.amount} onValueChange={v => setMapping({ ...mapping, amount: v })}>
                                            <SelectTrigger><SelectValue placeholder="Select column" /></SelectTrigger>
                                            <SelectContent>
                                                {headers.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Type Column (Optional)</Label>
                                        <Select value={mapping.type} onValueChange={v => setMapping({ ...mapping, type: v })}>
                                            <SelectTrigger><SelectValue placeholder="Select column" /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">-- None (Infer from Amount) --</SelectItem>
                                                {headers.map(h => <SelectItem key={h} value={h}>{h}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="font-medium mb-2">File Preview (First 5 rows)</h3>
                                    <div className="border rounded-md p-2 bg-muted text-xs overflow-x-auto">
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    {headers.map(h => <TableHead key={h}>{h}</TableHead>)}
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {previewData.map((row, i) => (
                                                    <TableRow key={i}>
                                                        {headers.map(h => <TableCell key={h}>{row[h]}</TableCell>)}
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button variant="outline" onClick={() => setStep(1)}>{t.common.cancel}</Button>
                                <Button onClick={handleMap}>{t.common.next}</Button>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Review & Save */}
                    {step === 3 && (
                        <div className="space-y-4">
                            <Alert>
                                <AlertCircle className="h-4 w-4" />
                                <AlertTitle>{t.masters.review}</AlertTitle>
                                <AlertDescription>
                                    You are about to import movements into <strong>{companies.find(c => c.id === selectedCompanyId)?.name}</strong>.
                                    Please verify the mapping logic below.
                                </AlertDescription>
                            </Alert>

                            <div className="grid grid-cols-3 gap-4 text-sm">
                                <div className="p-4 border rounded bg-muted">
                                    <span className="font-semibold block mb-1">Date Source</span>
                                    {mapping.date}
                                </div>
                                <div className="p-4 border rounded bg-muted">
                                    <span className="font-semibold block mb-1">Description Source</span>
                                    {mapping.description}
                                </div>
                                <div className="p-4 border rounded bg-muted">
                                    <span className="font-semibold block mb-1">Amount Source</span>
                                    {mapping.amount}
                                </div>
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button variant="outline" onClick={() => setStep(2)}>{t.common.back}</Button>
                                <Button onClick={handleSave} disabled={loading}>
                                    {loading ? t.common.loading : (
                                        <>
                                            <Save className="mr-2 h-4 w-4" />
                                            {t.masters.confirmImport}
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
