"use client";

import React from "react";
import {
    CheckCircle2,
    Clock,
    ArrowUpRight,
    ChevronRight,
    TrendingUp,
    CreditCard,
    History,
    ArrowRight,
    ShieldAlert,
    AlertCircle,
    Zap
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import { TreasuryAlert, AlertSeverity } from "./types";

interface AlertDetailProps {
    alert: TreasuryAlert;
    onResolve: () => void;
    onSnooze: (id: string, days: number) => void;
    onEscalate: (id: string) => void;
}

const SEVERITY_CONFIG: Record<AlertSeverity, { bg: string, text: string, icon: any }> = {
    CRITICAL: { bg: "bg-red-500/10", text: "text-red-500", icon: ShieldAlert },
    WARNING: { bg: "bg-amber-500/10", text: "text-amber-500", icon: AlertCircle },
    OPERATIVE: { bg: "bg-blue-500/10", text: "text-blue-500", icon: Zap },
    INFO: { bg: "bg-slate-500/10", text: "text-slate-400", icon: Clock },
};

export function AlertDetail({ alert, onResolve, onSnooze, onEscalate }: AlertDetailProps) {
    const cfg = SEVERITY_CONFIG[alert.severity];
    const Icon = cfg.icon;

    return (
        <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-8 duration-500 bg-gradient-to-b from-black/0 to-black/20">

            {/* Header Detalle */}
            <div className="p-10 border-b border-slate-200 dark:border-white/5 space-y-8 bg-white/[0.01]">
                <div className="flex items-start justify-between gap-6">
                    <div className="flex items-center gap-6">
                        <div className={cn(
                            "p-5 rounded-3xl shadow-sm dark:shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-slate-200 dark:border-white/5 relative",
                            cfg.bg, cfg.text
                        )}>
                            <Icon size={40} strokeWidth={2.5} />
                            <div className="absolute -inset-1 opacity-20 blur-xl rounded-full bg-current pointer-events-none" />
                        </div>
                        <div className="space-y-1">
                            <div className="flex items-center gap-3">
                                <Badge className={cn("rounded-lg px-2.5 py-1 text-[9px] font-black uppercase tracking-widest shadow-lg", cfg.bg, cfg.text)}>
                                    {alert.severity}
                                </Badge>
                                <div className="h-1 w-1 rounded-full bg-white/20" />
                                <span className="text-[10px] font-black text-slate-500 dark:text-white/30 uppercase tracking-[0.2em]">{alert.id}</span>
                            </div>
                            <h2 className="text-3xl font-black text-slate-800 dark:text-white uppercase tracking-tighter leading-[1.1] max-w-2xl break-words">
                                {alert.title}
                            </h2>
                        </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className="text-[9px] font-black text-slate-500 dark:text-white/20 uppercase tracking-widest mb-1">Estado de Triaje</span>
                        <div className="px-4 py-1.5 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg shadow-indigo-500/5 flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse" />
                            {alert.status}
                        </div>
                    </div>
                </div>

                {/* Financial Tags */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <DataPoint label="Entidad" value={alert.company_name} icon={TrendingUp} />
                    {alert.bank_account ? (
                        <DataPoint label="Cuenta Origen" value={alert.bank_account} icon={CreditCard} />
                    ) : (
                        <DataPoint label="Categoría" value={alert.category} icon={ArrowRight} />
                    )}
                    {alert.amount && (
                        <DataPoint
                            label="Impacto Neto"
                            value={`${alert.amount.toLocaleString("es-ES", { minimumFractionDigits: 2 })} ${alert.currency}`}
                            icon={TrendingUp}
                            highlight={alert.amount < 0 ? "red" : "green"}
                        />
                    )}
                    <DataPoint
                        label="DeadLine / Vencimiento"
                        value={alert.due_date ? format(parseISO(alert.due_date), "dd MMM, yyyy", { locale: es }) : "Pendiente"}
                        icon={Clock}
                    />
                </div>
            </div>

            {/* Cuerpo Detalle Con Tabs */}
            <div className="flex-1 overflow-y-auto custom-scrollbar bg-white dark:bg-black/10">
                <Tabs defaultValue="summary" className="w-full h-full flex flex-col">
                    <div className="px-10 py-4 border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02]">
                        <TabsList className="bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl p-1 shrink-0">
                            <TabsTrigger value="summary" className="text-[10px] font-black uppercase tracking-widest px-6 data-[state=active]:bg-white data-[state=active]:text-black rounded-lg">Resumen</TabsTrigger>
                            <TabsTrigger value="notes" className="text-[10px] font-black uppercase tracking-widest px-6 data-[state=active]:bg-white data-[state=active]:text-black rounded-lg">Notas</TabsTrigger>
                            <TabsTrigger value="evidence" className="text-[10px] font-black uppercase tracking-widest px-6 data-[state=active]:bg-white data-[state=active]:text-black rounded-lg">Evidencias</TabsTrigger>
                            <TabsTrigger value="history" className="text-[10px] font-black uppercase tracking-widest px-6 data-[state=active]:bg-white data-[state=active]:text-black rounded-lg">Historial</TabsTrigger>
                        </TabsList>
                    </div>

                    <div className="flex-1 overflow-y-auto p-10 space-y-10">
                        <TabsContent value="summary" className="space-y-10 mt-0 outline-none">
                            {/* Bloque Acción Recomendada */}
                            <div className="p-8 bg-indigo-600/10 border border-indigo-500/30 rounded-[2.5rem] relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
                                    <Zap size={60} className="text-indigo-400" />
                                </div>
                                <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                                    <Zap size={14} /> Acción Recomendada por IA
                                </h4>
                                <p className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tight leading-snug relative z-10">
                                    {alert.category === "LIQUIDITY" 
                                        ? `Transferir ${Math.abs(alert.amount || 0).toLocaleString()} ${alert.currency} desde cuenta remunerada para cubrir déficit.`
                                        : alert.category === "COLLECTION"
                                        ? "Contactar con el departamento de cuentas por cobrar para iniciar reclamación formal."
                                        : "Revisar los metadatos del evento y validar la integridad de la transacción."}
                                </p>
                            </div>

                            {/* Descripción */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-white/20 flex items-center gap-2">
                                        <ArrowRight size={14} className="text-indigo-500" /> Diagnóstico del Sistema
                                    </h4>
                                </div>
                                <div className="text-base font-medium text-slate-500 dark:text-white/70 leading-relaxed bg-white/[0.03] p-8 rounded-[2rem] border border-slate-200 dark:border-white/5 shadow-inner">
                                    <p>{alert.description || "No hay información adicional registrada para esta alerta."}</p>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="notes" className="mt-0 outline-none">
                            <div className="space-y-6">
                                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-white/20 flex items-center gap-2 mb-8">
                                    <History size={14} className="text-indigo-500" /> Hilo Compartido de Notas
                                </h4>
                                {/* Mock of Shared Notes */}
                                <div className="space-y-6">
                                    <div className="p-6 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-[2rem] text-xs font-medium text-slate-500 dark:text-white/70">
                                        No hay comentarios en este ítem. Las notas añadidas aquí se verán reflejadas en el tablero Kanban asociado.
                                    </div>
                                    <div className="bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-2xl p-2 flex gap-2">
                                        <Input
                                            placeholder="Añadir comentario interno o nota técnica..."
                                            className="bg-transparent border-none h-12 text-xs font-bold focus-visible:ring-0"
                                        />
                                        <Button size="icon" variant="ghost" className="h-12 w-12 rounded-xl text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5">
                                            <ArrowRight size={18} />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="history" className="mt-0 outline-none">
                            <div className="space-y-8">
                                <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 dark:text-white/20 flex items-center gap-2 px-2">
                                    <History size={14} className="text-indigo-500" /> Trazabilidad & Registro de Eventos
                                </h4>
                                <div className="space-y-6 ml-4 border-l-2 border-slate-200 dark:border-white/5 pl-10 relative">
                                    {(alert.history || []).map((ev) => (
                                        <div key={ev.id} className="relative mb-10">
                                            <div className="absolute -left-[49px] top-0 h-4 w-4 rounded-full bg-white dark:bg-black border-2 border-indigo-500" />
                                            <div className="flex items-center gap-4 mb-3">
                                                <Avatar className="h-8 w-8 border-2 border-slate-200 dark:border-white/5">
                                                    <AvatarFallback className="bg-indigo-600 text-[9px] font-black text-white">{ev.user_name.slice(0, 2).toUpperCase()}</AvatarFallback>
                                                </Avatar>
                                                <div className="flex flex-col">
                                                    <span className="text-[11px] font-black text-slate-700 dark:text-white/80 uppercase">{ev.user_name}</span>
                                                    <span className="text-[9px] font-bold text-slate-500 dark:text-white/20 uppercase">{format(parseISO(ev.timestamp), "HH:mm, dd MMM yyyy", { locale: es })}</span>
                                                </div>
                                            </div>
                                            <div className="text-xs font-semibold text-slate-500 dark:text-white/70 bg-slate-50 dark:bg-white/[0.02] p-5 rounded-2xl border border-slate-200 dark:border-white/5 w-fit min-w-[240px]">
                                                {ev.content}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="evidence" className="mt-0 outline-none">
                             <div className="flex flex-col items-center justify-center py-20 opacity-20 bg-slate-50 dark:bg-white/[0.02] rounded-[3rem] border border-dashed border-slate-300 dark:border-white/10">
                                <ShieldAlert size={40} className="mb-4" />
                                <p className="text-[10px] uppercase font-black tracking-widest text-center">No se han adjuntado evidencias<br/>documentales a este ítem.</p>
                             </div>
                        </TabsContent>
                    </div>
                </Tabs>
            </div>

            {/* ACCIONES RÁPIDAS (FOOTER) - Glass Morphism */}
            <footer className="p-10 border-t border-slate-200 dark:border-white/5 bg-white dark:bg-black/60 flex items-center justify-between gap-8 backdrop-blur-3xl shrink-0">
                <div className="flex items-center gap-4 flex-1 overflow-x-auto no-scrollbar pb-2 sm:pb-0">
                    <Button
                        onClick={onResolve}
                        className="h-14 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-widest px-10 rounded-[1.25rem] gap-3 shadow-sm dark:shadow-[0_10px_30px_rgba(16,185,129,0.2)] active:scale-95 transition-all shrink-0"
                    >
                        <CheckCircle2 size={18} /> Resolver Alerta <span className="bg-slate-200 dark:bg-white/10 px-2 py-0.5 rounded text-[9px] ml-1 opacity-50 font-bold">E</span>
                    </Button>

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                className="h-14 border border-slate-300 dark:border-white/10 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-white/80 text-xs font-black uppercase tracking-widest px-8 rounded-[1.25rem] gap-3 transition-all shrink-0"
                            >
                                <Clock size={18} /> Posponer
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="bg-[#111] border-slate-300 dark:border-white/10 rounded-2xl p-2 shadow-2xl w-56 animate-in zoom-in-95 duration-200" align="start">
                            <DropdownMenuItem onClick={() => onSnooze(alert.id, 1)} className="text-[10px] font-black uppercase tracking-widest py-4 rounded-xl cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5">Mañana a las 09:00</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onSnooze(alert.id, 7)} className="text-[10px] font-black uppercase tracking-widest py-4 rounded-xl cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5">Próximo Lunes</DropdownMenuItem>
                            <div className="h-px bg-slate-100 dark:bg-white/5 my-1" />
                            <DropdownMenuItem className="text-[10px] font-black uppercase tracking-widest py-4 rounded-xl cursor-pointer text-indigo-400 hover:bg-indigo-500/10">Personalizar Fecha...</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <Button
                        variant="ghost"
                        onClick={() => onEscalate(alert.id)}
                        className="h-14 border border-slate-300 dark:border-white/10 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-white/40 hover:text-red-400 text-xs font-black uppercase tracking-widest px-8 rounded-[1.25rem] gap-3 transition-all shrink-0"
                    >
                        <ArrowUpRight size={18} /> Escalar
                    </Button>
                </div>

                <div className="h-10 w-px bg-slate-200 dark:bg-white/10 shrink-0" />

                <Button
                    className="h-14 bg-white text-black hover:bg-indigo-50 text-xs font-black uppercase tracking-widest px-10 rounded-[1.25rem] gap-3 shadow-2xl shadow-indigo-500/20 active:scale-95 transition-all shrink-0"
                >
                    {alert.category === "COLLECTION" ? "Analizar DSO" : alert.category === "LIQUIDITY" ? "Ver Liquidez" : "Ejecutar Acción"}
                    <ChevronRight size={18} />
                </Button>
            </footer>
        </div>
    );
}

function DataPoint({ label, value, icon: Icon, highlight }: { label: string, value: string, icon: any, highlight?: "red" | "green" }) {
    return (
        <div className="px-6 py-4 bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-[1.25rem] flex items-center gap-4 group hover:border-slate-300 dark:border-white/10 transition-all shadow-lg hover:bg-white/[0.05]">
            <div className="p-3 bg-slate-100 dark:bg-white/5 rounded-2xl text-slate-500 dark:text-white/20 group-hover:text-indigo-400 transition-all group-hover:scale-110">
                <Icon size={18} strokeWidth={2.5} />
            </div>
            <div className="min-w-0">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/20 mb-1 leading-none">{label}</p>
                <p className={cn(
                    "text-xs font-black uppercase tracking-tight truncate",
                    highlight === "red" ? "text-red-400" : highlight === "green" ? "text-emerald-400" : "text-slate-700 dark:text-white/90"
                )}>
                    {value}
                </p>
            </div>
        </div>
    );
}
