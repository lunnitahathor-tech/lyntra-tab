'use client';

import React, { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { 
    Table, 
    TableBody, 
    TableCell, 
    TableHead, 
    TableHeader, 
    TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle 
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";
import { Activity, AlertCircle, CheckCircle2, Clock, Info } from 'lucide-react';

export function AutomationExecutionLogs({ companyId, ruleId }: { companyId: string, ruleId?: string }) {
    const [executions, setExecutions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedExec, setSelectedExec] = useState<any>(null);
    const [logs, setLogs] = useState<any[]>([]);
    const [logsLoading, setLogsLoading] = useState(false);

    const supabase = createClient();

    useEffect(() => {
        fetchExecutions();
    }, [companyId, ruleId]);

    const fetchExecutions = async () => {
        setLoading(true);
        let query = supabase
            .from('brain_automation_executions')
            .select('*, rule:brain_automation_rules(name)')
            .eq('company_id', companyId)
            .order('created_at', { ascending: false })
            .limit(50);

        if (ruleId) query = query.eq('rule_id', ruleId);

        const { data } = await query;
        if (data) setExecutions(data);
        setLoading(false);
    };

    const fetchLogs = async (executionId: string) => {
        setLogsLoading(true);
        const { data } = await supabase
            .from('brain_automation_execution_logs')
            .select('*')
            .eq('execution_id', executionId)
            .order('created_at', { ascending: true });
        
        if (data) setLogs(data);
        setLogsLoading(false);
    };

    const handleViewLogs = (exec: any) => {
        setSelectedExec(exec);
        fetchLogs(exec.id);
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed': return <CheckCircle2 className="h-4 w-4 text-green-500" />;
            case 'failed': return <AlertCircle className="h-4 w-4 text-red-500" />;
            case 'running': return <Activity className="h-4 w-4 text-blue-500 animate-pulse" />;
            default: return <Clock className="h-4 w-4 text-gray-500" />;
        }
    };

    return (
        <div className="space-y-4">
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Execution ID</TableHead>
                            <TableHead>Rule</TableHead>
                            <TableHead>Trigger</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Started</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={6} className="text-center">Loading...</TableCell></TableRow>
                        ) : executions.length === 0 ? (
                            <TableRow><TableCell colSpan={6} className="text-center">No executions found.</TableCell></TableRow>
                        ) : (
                            executions.map((exec) => (
                                <TableRow key={exec.id}>
                                    <TableCell className="font-mono text-xs">{exec.id.split('-')[0]}...</TableCell>
                                    <TableCell>{exec.rule?.name || 'Unknown'}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{exec.trigger_event}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {getStatusIcon(exec.status)}
                                            <span className="capitalize text-xs">{exec.status}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-xs">
                                        {format(new Date(exec.started_at), 'MMM d, HH:mm:ss')}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm" onClick={() => handleViewLogs(exec)}>
                                            View Logs
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <Dialog open={!!selectedExec} onOpenChange={() => setSelectedExec(null)}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Execution Details - {selectedExec?.id.split('-')[0]}...</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="text-muted-foreground">Rule:</span> {selectedExec?.rule?.name}
                            </div>
                            <div>
                                <span className="text-muted-foreground">Trigger:</span> {selectedExec?.trigger_event}
                            </div>
                            {selectedExec?.error_message && (
                                <div className="col-span-2 text-red-500 p-2 bg-red-50 rounded border border-red-100">
                                    Error: {selectedExec.error_message}
                                </div>
                            )}
                        </div>

                        <ScrollArea className="h-[300px] w-full rounded-md border p-4 bg-slate-50">
                            {logsLoading ? (
                                <div className="text-center py-4">Loading logs...</div>
                            ) : logs.length === 0 ? (
                                <div className="text-center py-4 text-muted-foreground">No granular logs recorded for this execution.</div>
                            ) : (
                                <div className="space-y-2">
                                    {logs.map((log) => (
                                        <div key={log.id} className="text-xs border-b border-slate-200 pb-2 mb-2 last:border-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                {log.level === 'error' ? <AlertCircle className="h-3 w-3 text-red-500" /> : <Info className="h-3 w-3 text-blue-500" />}
                                                <span className="font-bold uppercase opacity-70">{log.level}</span>
                                                <span className="text-slate-500 dark:text-white/70">{format(new Date(log.created_at), 'HH:mm:ss.SSS')}</span>
                                            </div>
                                            <div className="font-medium text-slate-800">{log.message}</div>
                                            {log.metadata && Object.keys(log.metadata).length > 0 && (
                                                <pre className="mt-1 p-1 bg-slate-200 rounded text-[10px] overflow-x-auto">
                                                    {JSON.stringify(log.metadata, null, 2)}
                                                </pre>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </ScrollArea>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
