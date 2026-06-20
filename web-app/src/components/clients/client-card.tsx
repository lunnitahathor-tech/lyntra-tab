'use client'

import React from 'react'
import { ArrowUpRight, MoreHorizontal, Activity, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export interface Client {
    id: string;
    name: string;
    status: 'estable' | 'critico' | 'vigilancia';
    pending: string;
    risk: number;
    lastActivity: string;
}

interface ClientCardProps {
    client: Client;
}

export function ClientCard({ client }: ClientCardProps) {
    return (
        <div className="group relative bg-white/[0.01] border border-slate-200 dark:border-white/5 rounded-[2.2rem] p-7 transition-all duration-500 hover:bg-white/[0.03] hover:border-indigo-500/40 overflow-hidden">
            {/* Gradiente de riesgo dinámico en el fondo */}
            <div className={cn(
                "absolute -right-8 -top-8 h-32 w-32 blur-[50px] opacity-10 transition-opacity group-hover:opacity-20",
                client.status === 'critico' ? "bg-rose-500" : "bg-indigo-500"
            )} />

            <div className="relative z-10 space-y-6">
                <div className="flex justify-between items-start">
                    <div className="space-y-1">
                        <Badge variant="outline" className={cn(
                            "text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-lg",
                            client.status === 'estable' ? "border-emerald-500/30 text-emerald-500 bg-emerald-500/5" :
                                client.status === 'critico' ? "border-rose-500/30 text-rose-500 bg-rose-500/5" :
                                    "border-amber-500/30 text-amber-500 bg-amber-500/5"
                        )}>
                            {client.status}
                        </Badge>
                        <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-tight line-clamp-1 group-hover:text-indigo-400 transition-colors">
                            {client.name}
                        </h3>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-600 hover:text-slate-800 dark:text-white rounded-xl">
                        <MoreHorizontal size={16} />
                    </Button>
                </div>

                {/* Risk Meter */}
                <div className="space-y-2">
                    <div className="flex justify-between text-[9px] font-black uppercase tracking-widest text-slate-500">
                        <span>Nivel de Riesgo</span>
                        <span className={client.risk > 70 ? "text-rose-500" : "text-indigo-400"}>{client.risk}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                        <div
                            className={cn(
                                "h-full transition-all duration-1000",
                                client.risk > 70 ? "bg-rose-500" : "bg-indigo-500"
                            )}
                            style={{ width: `${client.risk}%` }}
                        />
                    </div>
                </div>

                <div className="pt-6 border-t border-slate-200 dark:border-white/5 flex items-center justify-between">
                    <div>
                        <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-1">Pendiente Cobro</p>
                        <p className="text-xl font-black text-slate-800 dark:text-white italic tracking-tighter">{client.pending}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                        <div className="flex items-center gap-1.5 text-slate-500">
                            <Clock size={10} />
                            <span className="text-[9px] font-bold uppercase">{client.lastActivity}</span>
                        </div>
                        <div className="h-9 w-9 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center group-hover:bg-indigo-600 transition-all">
                            <ArrowUpRight size={16} className="text-slate-800 dark:text-white" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}