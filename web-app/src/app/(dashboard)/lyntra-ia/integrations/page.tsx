"use client";

import React, { useState } from 'react';
import {
    Zap,
    MessageSquare,
    Send,
    Mail,
    Globe,
    BarChart,
    Search,
    Filter,
    Plus,
    ChevronRight,
    Activity,
    ShieldCheck,
    ArrowLeft
} from 'lucide-react';
import { cn } from "@/lib/utils";
import { BrainIntegrationCard } from "@/components/brain/BrainIntegrationCard";
import { useBrainIntegrations } from "@/hooks/use-brain";
import Link from 'next/link';
import { BRAIN_INTEGRATION_PROVIDERS } from "@/lib/brain/integrations";
import { useCompany } from "@/contexts/CompanyContext";

export default function BrainIntegrationsPage() {
    const { activeCompanyId } = useCompany();
    const companyId = activeCompanyId && activeCompanyId !== "all" ? activeCompanyId : null;
    const { data: integrations, loading, error, refetch } = useBrainIntegrations(companyId);
    const [searchQuery, setSearchQuery] = useState("");
    const [filterStatus, setFilterStatus] = useState<string>("all");

    // Filter logic
    const filtered = ((integrations as any) || []).filter((int: any) => {
        const matchesSearch = (int.name as any).toLowerCase().includes((searchQuery as any).toLowerCase()) ||
            (int.provider as any).toLowerCase().includes((searchQuery as any).toLowerCase());
        const matchesStatus = filterStatus === "all" || (int.status as any) === filterStatus;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="min-h-screen bg-white dark:bg-[#050505] text-white">
            {/* Navigation Header */}
            <header className="sticky top-0 z-50 bg-white dark:bg-[#050505]/80 backdrop-blur-xl border-b border-slate-200 dark:border-white/5 px-8 py-4">
                <div className="flex items-center justify-between max-w-7xl mx-auto">
                    <div className="flex items-center gap-6">
                        <Link
                            href="/brain"
                            className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 flex items-center justify-center hover:bg-[#C448FA]/20 hover:border-[#C448FA]/40 transition-all text-white/60 hover:text-white"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                        <div>
                            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
                                Integrations
                            </h1>
                            <p className="text-[11px] text-slate-500 dark:text-white/40 font-mono uppercase tracking-widest mt-0.5">
                                Operational Context Hub
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="px-3 py-1.5 rounded-lg bg-[#C448FA]/10 border border-[#C448FA]/20 flex items-center gap-2">
                            <Activity className="h-3.5 w-3.5 text-[#C448FA]" />
                            <span className="text-[11px] font-bold text-[#C448FA] uppercase tracking-tighter">System Health: 100%</span>
                        </div>
                        <button className="h-10 px-4 rounded-xl bg-[#C448FA]/10 border border-[#C448FA]/20 hover:bg-[#C448FA]/20 transition-all text-[#C448FA] text-sm font-bold flex items-center gap-2">
                            <Plus className="h-4 w-4" />
                            Add Connector
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-8 py-10 space-y-10">
                {/* Search & Filters */}
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative w-full md:w-96">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 dark:text-white/20" />
                        <input
                            type="text"
                            placeholder="Search integrations..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery((e.target as any).value)}
                            className="w-full h-11 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl pl-10 pr-4 text-sm focus:outline-none focus:border-[#C448FA]/50 transition-all placeholder:text-slate-500 dark:text-white/10"
                        />
                    </div>

                    <div className="flex gap-2 p-1 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl overflow-x-auto w-full md:w-auto">
                        {(['all', 'connected', 'error', 'syncing', 'disconnected'] as any).map((status: any) => (
                            <button
                                key={status}
                                onClick={() => setFilterStatus(status)}
                                className={cn(
                                    "px-4 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-widest transition-all whitespace-nowrap",
                                    filterStatus === status
                                        ? "bg-[#C448FA] text-white shadow-sm dark:shadow-[0_0_15px_rgba(196,72,250,0.3)]"
                                        : "text-white/40 hover:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5"
                                )}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {loading ? (
                        (((globalThis as any).Array.from({ length: 6 }) as any)).map((_: any, i: number) => (
                            <div key={i} className="h-64 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl animate-pulse" />
                        ))
                    ) : filtered.length > 0 ? (
                        filtered.map((integration) => (
                            <BrainIntegrationCard
                                key={integration.id}
                                integration={integration}
                                onToggle={(id, active) => {
                                    console.log('Toggle', id, active);
                                    // In real app, call updateIntegrationStatus
                                }}
                            />
                        ))
                    ) : (
                        <div className="col-span-full py-32 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-white/5 rounded-3xl">
                            <Zap className="h-12 w-12 text-slate-500 dark:text-white/10 mb-4" />
                            <h3 className="text-lg font-bold text-slate-700 dark:text-white/80">No integrations found</h3>
                            <p className="text-sm text-slate-500 dark:text-white/40 mt-1">Try adjusting your filters or search query.</p>
                        </div>
                    )}
                </div>

                {/* Catalog / Suggested */}
                <div className="space-y-6 pt-10 border-t border-slate-200 dark:border-white/5">
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <h2 className="text-lg font-bold">Suggested Connectors</h2>
                            <p className="text-xs text-slate-500 dark:text-white/40">Popular enterprise tools ready to be linked with Brain AI.</p>
                        </div>
                        <button className="text-[11px] font-bold text-[#C448FA] uppercase tracking-widest flex items-center gap-1.5 group">
                            Full Catalog
                            <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                        {(BRAIN_INTEGRATION_PROVIDERS as any).map((provider: any) => (
                            <button
                                key={provider.id}
                                className="group flex flex-col items-center p-6 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-2xl hover:border-[#C448FA]/30 hover:bg-[#C448FA]/5 transition-all"
                            >
                                <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-white/5 group-hover:bg-[#C448FA]/20 flex items-center justify-center text-white/40 group-hover:text-[#C448FA] transition-all mb-3">
                                    <ShieldCheck className="h-5 w-5" />
                                </div>
                                <span className="text-[11px] font-bold text-slate-700 dark:text-white/60 group-hover:text-white transition-colors text-center">
                                    {provider.name}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            </main>
        </div>
    );
}
