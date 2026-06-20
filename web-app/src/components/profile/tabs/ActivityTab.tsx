"use client";

import React from "react";
import { IAMUser, AuditEvent } from "@/types/iam";
import { 
    Clock, Terminal, Activity as ActivityIcon, ShieldCheck, 
    AlertTriangle, Info, Search, Filter, History
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ActivityTabProps {
    user: IAMUser;
}

export function ActivityTab({ user }: ActivityTabProps) {
    const events = (user as any).activity as AuditEvent[] || [];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {/* Real Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                    { label: "Operaciones 24h", val: "0", icon: Terminal, color: "text-primary" },
                    { label: "Último Cambio", val: "Hoy", icon: Clock, color: "text-emerald-500" },
                    { label: "Nivel de Auditoría", val: "FULL_TRACE", icon: ShieldCheck, color: "text-amber-500" },
                ].map((stat, i) => (
                    <div key={i} className="p-6 rounded-[2rem] border border-border bg-surf backdrop-blur-xl shadow-sm">
                        <div className="flex items-center gap-3">
                            <stat.icon size={16} className={stat.color} />
                            <div>
                                <p className="text-[9px] font-black uppercase tracking-widest text-mut">{stat.label}</p>
                                <p className="text-sm font-black text-prim uppercase tracking-tighter italic">{stat.val}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Logs Section */}
            <div className="p-8 rounded-[2.5rem] border border-border bg-surf relative overflow-hidden shadow-md">
                <div className="flex items-center justify-between mb-8 border-b border-border pb-6">
                    <div className="flex items-center gap-3">
                        <History size={16} className="text-primary" />
                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-prim">Registro Maestro de Actividad</h4>
                    </div>
                    
                    <div className="flex items-center gap-2">
                        <button className="h-8 px-4 rounded-xl bg-surf-2 border border-border text-[9px] font-black uppercase tracking-widest text-mut hover:text-prim transition-colors">
                            Filtrar Nodo
                        </button>
                    </div>
                </div>

                <div className="space-y-4">
                    {events.length > 0 ? (
                        events.map((event) => (
                            <div 
                                key={event.id}
                                className="flex items-start gap-6 p-5 rounded-2xl bg-surf-2 border border-border/50 hover:bg-surf-2/80 transition-all group"
                            >
                                <div className={cn(
                                    "h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm transition-transform group-hover:scale-110",
                                    event.severity === "CRITICAL" ? "bg-rose-500/10 text-rose-500 border border-rose-500/20" :
                                    event.severity === "WARNING" ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" :
                                    "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                                )}>
                                    {event.severity === "CRITICAL" ? <AlertTriangle size={18} /> : 
                                     event.severity === "WARNING" ? <Info size={18} /> : 
                                     <ShieldCheck size={18} />}
                                </div>

                                <div className="flex-grow space-y-1">
                                    <div className="flex items-center justify-between">
                                        <p className="text-[11px] font-black text-prim uppercase italic tracking-tighter">{event.action}</p>
                                        <div className="flex items-center gap-2 text-[8px] font-bold text-mut uppercase tracking-widest">
                                            <Clock size={10} /> {new Date(event.timestamp).toLocaleString()}
                                        </div>
                                    </div>
                                    <p className="text-[10px] font-medium text-sec leading-relaxed tracking-wide opacity-80 uppercase">{event.details}</p>
                                    <div className="flex items-center gap-3 mt-2">
                                        <span className="text-[7px] font-black text-primary uppercase tracking-widest italic">{event.module}</span>
                                        <span className="h-1 w-1 rounded-full bg-border" />
                                        <span className="text-[7px] font-bold text-mut uppercase tracking-widest">IP: {event.ip}</span>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
                            <div className="h-16 w-16 rounded-3xl bg-surf-2 border border-border flex items-center justify-center text-mut opacity-30">
                                <ActivityIcon size={32} />
                            </div>
                            <div className="space-y-1">
                                <h5 className="text-[10px] font-black uppercase tracking-widest text-prim">Sin actividad reciente</h5>
                                <p className="text-[9px] font-medium text-mut uppercase tracking-widest max-w-[200px] leading-relaxed">
                                    El Nexus no ha registrado eventos operativos en este ciclo de sesión.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {events.length > 5 && (
                    <button className="w-full mt-8 py-4 rounded-2xl bg-surf-2 border border-border text-[9px] font-black uppercase tracking-widest text-primary hover:bg-primary/5 transition-all active:scale-[0.99] italic">
                        Cargar Historial Completo (Nexus_Audit)
                    </button>
                )}
            </div>
        </div>
    );
}
