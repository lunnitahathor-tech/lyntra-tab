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
import { Search, RefreshCw, FileText } from "lucide-react"
import { useLanguage } from '@/contexts/LanguageContext'
import { useToast } from '@/contexts/ToastContext'
import { AILog } from '@/types'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"

export default function AILogsPage() {
    const [logs, setLogs] = useState<AILog[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState('')
    const [selectedLog, setSelectedLog] = useState<AILog | null>(null)
    const [isDialogOpen, setIsDialogOpen] = useState(false)

    const { t } = useLanguage()
    const { toast } = useToast()

    useEffect(() => {
        fetchLogs()
    }, [])

    async function fetchLogs() {
        try {
            setLoading(true)
            const { data, error } = await lyntraSupabase
                .from('eth_ai_logs')
                .select('*, assistant:eth_virtual_assistants(name)')
                .order('created_at', { ascending: false })
                .limit(100) // Limit to last 100 for performance

            if (error) throw error
            setLogs(data || [])
        } catch (error: any) {
            console.error('Error fetching logs:', error)
            toast(t.common.error + ': ' + error.message, 'error')
        } finally {
            setLoading(false)
        }
    }

    const filteredLogs = logs.filter(log =>
        log.action.toLowerCase().includes(filter.toLowerCase()) ||
        log.assistant?.name.toLowerCase().includes(filter.toLowerCase()) ||
        log.status.toLowerCase().includes(filter.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{t.tools.logsTitle}</h1>
                    <p className="text-muted-foreground">
                        {t.tools.logsDesc}
                    </p>
                </div>
                <Button variant="outline" onClick={fetchLogs}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Refresh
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
                            <TableHead>{t.treasury.date}</TableHead>
                            <TableHead>{t.tools.action}</TableHead>
                            <TableHead>Assistant</TableHead>
                            <TableHead>{t.treasury.status}</TableHead>
                            <TableHead className="text-right">{t.tools.executionTime}</TableHead>
                            <TableHead className="text-right">{t.tools.tokens}</TableHead>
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
                        ) : filteredLogs.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                                    No logs found
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredLogs.map((log) => (
                                <TableRow key={log.id}>
                                    <TableCell className="font-mono text-xs">
                                        {new Date(log.created_at).toLocaleString()}
                                    </TableCell>
                                    <TableCell className="font-medium">{log.action}</TableCell>
                                    <TableCell>{log.assistant?.name || '-'}</TableCell>
                                    <TableCell>
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                            ${log.status === 'SUCCESS' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                log.status === 'ERROR' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                                                    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                                            {log.status}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right font-mono text-xs">
                                        {log.execution_time_ms ? `${log.execution_time_ms}ms` : '-'}
                                    </TableCell>
                                    <TableCell className="text-right font-mono text-xs">
                                        {log.tokens_used || '-'}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => {
                                            setSelectedLog(log)
                                            setIsDialogOpen(true)
                                        }}>
                                            <FileText className="h-4 w-4" />
                                        </Button>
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
                        <DialogTitle>Log Details</DialogTitle>
                    </DialogHeader>
                    {selectedLog && (
                        <div className="space-y-4 py-4">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="font-semibold">ID:</span> {selectedLog.id}
                                </div>
                                <div>
                                    <span className="font-semibold">Date:</span> {new Date(selectedLog.created_at).toLocaleString()}
                                </div>
                                <div>
                                    <span className="font-semibold">Action:</span> {selectedLog.action}
                                </div>
                                <div>
                                    <span className="font-semibold">Status:</span> {selectedLog.status}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h4 className="font-semibold text-sm">{t.tools.input}</h4>
                                <div className="bg-muted p-3 rounded-md text-xs font-mono whitespace-pre-wrap max-h-40 overflow-y-auto">
                                    {selectedLog.input_summary || '-'}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h4 className="font-semibold text-sm">{t.tools.output}</h4>
                                <div className="bg-muted p-3 rounded-md text-xs font-mono whitespace-pre-wrap max-h-60 overflow-y-auto">
                                    {selectedLog.output_summary || '-'}
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button onClick={() => setIsDialogOpen(false)}>Close</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
