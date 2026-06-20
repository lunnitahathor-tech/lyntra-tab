"use client";

import React, { useState, useEffect } from "react";
import {
    Settings2,
    Activity,
    AlertCircle,
    CheckCircle2,
    Clock,
    RotateCcw,
    Search,
    Filter,
    ArrowRight,
    Database,
    Cpu,
    Layers
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BrainJob } from "@/lib/brain/jobs";
import { useTenantSupabase } from "@/hooks/useTenantSupabase";
import { retryJob, cancelJob } from "@/lib/brain/job-dispatcher";

export default function BrainJobsPage() {
    const [jobs, setJobs] = useState<BrainJob[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const { supabase } = useTenantSupabase();

    useEffect(() => {
        fetchJobs();
        const subscription = supabase
            .channel('brain_jobs_realtime')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'brain_jobs' }, () => {
                fetchJobs();
            })
            .subscribe();

        return () => {
            subscription.unsubscribe();
        };
    }, [filter, supabase]);

    async function fetchJobs() {
        if (!supabase) return;
        let query = supabase
            .from('brain_jobs')
            .select('*')
            .order('created_at', { ascending: false });

        if (filter !== 'all') {
            query = query.eq('status', filter);
        }

        const { data, error } = await query.limit(50);

        if (!error && data) {
            setJobs(data as BrainJob[]);
        }
        setLoading(false);
    }

    const stats = {
        queued: (jobs as any).filter((j: any) => j.status === 'queued').length,
        running: (jobs as any).filter((j: any) => j.status === 'running').length,
        failed: (jobs as any).filter((j: any) => j.status === 'failed' || j.status === 'dead_letter').length,
        completed: (jobs as any).filter((j: any) => j.status === 'completed').length
    };

    return (
        <div className="flex flex-col h-full bg-white dark:bg-[#050505] text-white">
            {/* Header */}
            <div className="h-16 border-b border-slate-200 dark:border-white/5 flex items-center justify-between px-6 bg-white dark:bg-black/40 backdrop-blur-md">
                <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-purple-500/20 flex items-center justify-center border border-purple-500/30">
                        <Cpu className="h-5 w-5 text-purple-400" />
                    </div>
                    <div>
                        <h1 className="text-lg font-bold tracking-tight">Automation Engine</h1>
                        <p className="text-[10px] text-slate-500 dark:text-white/40 uppercase font-black tracking-widest">Job Queues & Async Workers</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button className="h-9 px-4 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:bg-white/10 text-xs font-bold transition-all border border-slate-300 dark:border-white/10">
                        Configurar Workers
                    </button>
                    <button
                        onClick={() => fetchJobs()}
                        className="h-9 w-9 rounded-lg bg-purple-500 text-white flex items-center justify-center hover:bg-purple-600 transition-all shadow-lg shadow-purple-500/20"
                    >
                        <RotateCcw className="h-4 w-4" />
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <StatCard label="En Cola" value={stats.queued} icon={<Clock className="h-4 w-4" />} color="text-blue-400" bgColor="bg-blue-500/10" />
                    <StatCard label="En Ejecución" value={stats.running} icon={<Activity className="h-4 w-4" />} color="text-purple-400" bgColor="bg-purple-500/10" />
                    <StatCard label="Fallidos" value={stats.failed} icon={<AlertCircle className="h-4 w-4" />} color="text-rose-400" bgColor="bg-rose-500/10" />
                    <StatCard label="Completados" value={stats.completed} icon={<CheckCircle2 className="h-4 w-4" />} color="text-emerald-400" bgColor="bg-emerald-500/10" />
                </div>

                {/* Filters & Search */}
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 p-4 rounded-xl">
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full md:w-auto">
                        {(['all', 'queued', 'running', 'completed', 'failed', 'dead_letter'] as any).map((s: string) => (
                            <button
                                key={s}
                                onClick={() => setFilter(s)}
                                className={cn(
                                    "px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border",
                                    filter === s
                                        ? "bg-purple-500 border-purple-400 text-white"
                                        : "bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 text-white/40 hover:text-white/60"
                                )}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                    <div className="relative w-full md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 dark:text-white/20" />
                        <input
                            type="text"
                            placeholder="Buscar job ID o tipo..."
                            className="w-full bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-lg pl-10 pr-4 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500/50 transition-all"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery((e.target as any).value)}
                        />
                    </div>
                </div>

                {/* Jobs Table */}
                <div className="bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-xl overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-[10px] text-slate-500 dark:text-white/40 uppercase font-black tracking-widest border-b border-slate-200 dark:border-white/5 bg-white/[0.01]">
                                <th className="px-6 py-4">Job Info</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Attempts</th>
                                <th className="px-6 py-4">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {(jobs as any).filter((j: any) => {
                                const q = (searchQuery as string).toLowerCase();
                                const type = (j.job_type as string) || "";
                                const jid = (j.id as string) || "";
                                return type.toLowerCase().includes(q) ||
                                    jid.toLowerCase().includes(q);
                            }).map((job: any) => (
                                <tr key={job.id} className="group hover:bg-slate-50 dark:bg-white/[0.02] transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className={cn(
                                                "h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border",
                                                job.priority === 'high' ? "bg-rose-500/10 border-rose-500/20 text-rose-400" : "bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 text-white/40"
                                            )}>
                                                {getJobIcon(job.job_type)}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="text-xs font-bold text-slate-700 dark:text-white/90 truncate max-w-[200px]">{job.job_type}</div>
                                                <div className="text-[10px] text-slate-500 dark:text-white/30 font-mono truncate max-w-[150px]">{job.id}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <StatusBadge status={job.status} />
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="h-1.5 w-24 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                                <div
                                                    className={cn(
                                                        "h-full rounded-full transition-all",
                                                        job.attempt_count >= job.max_attempts ? "bg-rose-500" : "bg-purple-500"
                                                    )}
                                                    style={{ width: `${(job.attempt_count / job.max_attempts) * 100}%` }}
                                                />
                                            </div>
                                            <span className="text-[10px] text-slate-500 dark:text-white/40 font-mono">{job.attempt_count}/{job.max_attempts}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-1">
                                            {['failed', 'dead_letter', 'cancelled'].includes(job.status) && (
                                                <button
                                                    onClick={() => retryJob(job.id)}
                                                    className="p-2 rounded-lg hover:bg-emerald-500/10 text-white/40 hover:text-emerald-400 transition-all"
                                                    title="Reintentar manual"
                                                >
                                                    <RotateCcw className="h-4 w-4" />
                                                </button>
                                            )}
                                            {['queued', 'retry_scheduled', 'leased'].includes(job.status) && (
                                                <button
                                                    onClick={() => cancelJob(job.id)}
                                                    className="p-2 rounded-lg hover:bg-rose-500/10 text-white/40 hover:text-rose-400 transition-all"
                                                    title="Cancelar job"
                                                >
                                                    <AlertCircle className="h-4 w-4" />
                                                </button>
                                            )}
                                            <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/40 hover:text-slate-700 dark:text-white/80 transition-all">
                                                <Filter className="h-4 w-4" />
                                            </button>
                                            <button className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/40 hover:text-slate-700 dark:text-white/80 transition-all text-purple-400">
                                                <ArrowRight className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function StatCard({ label, value, icon, color, bgColor }: any) {
    return (
        <div className="bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 p-4 rounded-xl flex items-center justify-between group hover:border-slate-300 dark:border-white/10 transition-all">
            <div>
                <p className="text-[10px] text-slate-500 dark:text-white/40 uppercase font-black tracking-widest mb-1">{label}</p>
                <p className={cn("text-2xl font-bold tracking-tight", color)}>{value}</p>
            </div>
            <div className={cn("h-10 w-10 rounded-lg flex items-center justify-center transition-all group-hover:scale-110", bgColor, color)}>
                {icon}
            </div>
        </div>
    );
}

function StatusBadge({ status }: { status: string }) {
    const configs: any = {
        queued: { color: "text-blue-400 bg-blue-500/10 border-blue-500/20", label: "Queued" },
        leased: { color: "text-amber-400 bg-amber-500/10 border-amber-500/20", label: "Leased" },
        running: { color: "text-purple-400 bg-purple-500/10 border-purple-500/20", label: "Running" },
        completed: { color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20", label: "Success" },
        failed: { color: "text-rose-400 bg-rose-500/10 border-rose-500/20", label: "Failed" },
        dead_letter: { color: "text-rose-600 bg-rose-600/10 border-rose-600/20", label: "Dead Letter" },
        retry_scheduled: { color: "text-orange-400 bg-orange-500/10 border-orange-500/20", label: "Retrying" }
    };

    const config = configs[status] || configs.queued;

    return (
        <div className={cn(
            "px-2 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border inline-flex items-center gap-1.5",
            config.color
        )}>
            {status === 'running' && <Activity className="h-2.5 w-2.5 animate-pulse" />}
            {config.label}
        </div>
    );
}

function getJobIcon(type: string) {
    if (type.includes('ai')) return <Cpu className="h-4 w-4" />;
    if (type.includes('snapshot')) return <Database className="h-4 w-4" />;
    if (type.includes('delivery')) return <Layers className="h-4 w-4" />;
    return <Settings2 className="h-4 w-4" />;
}
