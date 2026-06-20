"use client";

import React, { useState } from "react";
import {
    ArrowUpRight,
    ArrowDownRight,
    Calendar as CalendarIcon,
    ShieldCheck,
    Search,
    Filter,
    Download,
    AlertTriangle,
    CheckCircle2,
    Eye,
    MoreHorizontal,
    TrendingUp,
    Clock
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

/**
 * LYNTRAL OS - PROJECTION ENGINE V2 (MÁXIMO EXPONENTE)
 * Sistema de trazabilidad de liquidez con análisis de confianza.
 */
export function ProjectionTable() {
    const [searchTerm, setSearchTerm] = useState("");

    // Datos con Metadatos de IA (Confianza y Riesgo)
    const proyecciones = [
        {
            id: 1,
            fecha: "18 Feb",
            concepto: "Vencimiento Factura #9822",
            entidad: "Corporación Canarias SL",
            monto: 125000,
            tipo: "entrada",
            categoria: "Ventas",
            saldo: 967000,
            confianza: 95, // % de probabilidad de cobro en fecha
            estado: "confirmado"
        },
        {
            id: 2,
            fecha: "20 Feb",
            concepto: "Liquidación IGIC Q1",
            entidad: "Agencia Tributaria",
            monto: -42300,
            tipo: "salida",
            categoria: "Impuestos",
            saldo: 924700,
            confianza: 100,
            estado: "obligatorio"
        },
        {
            id: 3,
            fecha: "22 Feb",
            concepto: "Hito Desarrollo Software",
            entidad: "Global Tech Inc",
            monto: 85000,
            tipo: "entrada",
            categoria: "Servicios",
            saldo: 1009700,
            confianza: 65, // IA detecta riesgo de retraso
            estado: "estimado"
        },
        {
            id: 4,
            fecha: "25 Feb",
            concepto: "Remesa Seguros Sociales",
            entidad: "Seguridad Social",
            monto: -18900,
            tipo: "salida",
            categoria: "RRHH",
            saldo: 990800,
            confianza: 100,
            estado: "obligatorio"
        },
        {
            id: 5,
            fecha: "28 Feb",
            concepto: "Suscripciones Cloud AWS/GCP",
            entidad: "Proveedores IT",
            monto: -4500,
            tipo: "salida",
            categoria: "Operaciones",
            saldo: 986300,
            confianza: 98,
            estado: "recurrente"
        }
    ];

    return (
        <Card className="bg-white dark:bg-[#0a0a0a]/80 backdrop-blur-3xl border border-slate-300 dark:border-white/10 rounded-[3.5rem] p-2 shadow-sm dark:shadow-[0_0_80px_rgba(0,0,0,0.4)] overflow-hidden">

            {/* --- HEADER TÁCTICO --- */}
            <div className="p-10 border-b border-slate-200 dark:border-white/5 flex flex-col xl:flex-row items-center justify-between gap-8">
                <div className="flex items-center gap-6">
                    <div className="h-16 w-16 rounded-[2rem] bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center shadow-inner">
                        <TrendingUp className="h-8 w-8 text-indigo-500" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-black text-slate-800 dark:text-white italic tracking-tighter uppercase leading-none">
                            Libro de Proyección <span className="text-slate-700">2026</span>
                        </h3>
                        <div className="flex items-center gap-3 mt-2">
                            <Badge className="bg-emerald-500/10 text-emerald-500 border-none text-[8px] font-black uppercase tracking-widest px-3">IA Audit: Online</Badge>
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest italic flex items-center gap-2">
                                <Clock className="h-3 w-3" /> Última sincronización: Hace 4 min
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4 w-full xl:w-auto">
                    <div className="relative flex-1 xl:flex-none">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600" />
                        <Input
                            placeholder="FILTRAR POR ENTIDAD O CONCEPTO..."
                            className="h-14 bg-white/[0.03] border-slate-300 dark:border-white/10 pl-12 rounded-2xl text-[10px] font-black uppercase tracking-widest w-full xl:w-80 focus:ring-2 focus:ring-indigo-500/20 transition-all"
                        />
                    </div>
                    <Button variant="ghost" className="h-14 w-14 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 hover:bg-slate-200 dark:bg-white/10">
                        <Filter className="h-5 w-5 text-slate-800 dark:text-white" />
                    </Button>
                    <Button className="h-14 bg-white text-black hover:bg-slate-200 rounded-2xl px-8 text-[10px] font-black uppercase tracking-widest shadow-xl">
                        <Download className="mr-2 h-4 w-4" /> Excel Pro
                    </Button>
                </div>
            </div>

            {/* --- TABLA DE ALTA DENSIDAD --- */}
            <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="border-b border-slate-200 dark:border-white/5 bg-white/[0.01]">
                            <th className="p-6 text-left text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">Timeline</th>
                            <th className="p-6 text-left text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">Hito / Entidad</th>
                            <th className="p-6 text-center text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">IA Confianza</th>
                            <th className="p-6 text-right text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">Importe</th>
                            <th className="p-6 text-right text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">Saldo Proyectado</th>
                            <th className="p-6"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.03]">
                        {proyecciones.map((row) => (
                            <tr key={row.id} className="group hover:bg-indigo-600/[0.03] transition-all duration-300">
                                <td className="p-6">
                                    <div className="flex flex-col">
                                        <span className="text-sm font-black text-slate-800 dark:text-white italic tracking-tighter">{row.fecha}</span>
                                        <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Periodo Q1</span>
                                    </div>
                                </td>
                                <td className="p-6">
                                    <div className="flex items-center gap-4">
                                        <div className={cn(
                                            "h-10 w-10 rounded-xl flex items-center justify-center border",
                                            row.tipo === 'entrada' ? "bg-emerald-500/10 border-emerald-500/20" : "bg-rose-500/10 border-rose-500/20"
                                        )}>
                                            {row.tipo === 'entrada' ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <AlertTriangle className="h-5 w-5 text-rose-500" />}
                                        </div>
                                        <div>
                                            <p className="text-[11px] font-black text-slate-800 dark:text-white uppercase tracking-tight group-hover:text-indigo-400 transition-colors">{row.concepto}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-[9px] font-bold text-slate-600 uppercase italic">{row.entidad}</span>
                                                <span className="h-1 w-1 rounded-full bg-white dark:bg-slate-800" />
                                                <span className="text-[8px] font-black text-indigo-500/60 uppercase tracking-widest">{row.categoria}</span>
                                            </div>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-6">
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="w-24 h-1.5 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                            <div
                                                className={cn(
                                                    "h-full transition-all duration-1000",
                                                    row.confianza > 80 ? "bg-emerald-500" : row.confianza > 60 ? "bg-amber-500" : "bg-rose-500"
                                                )}
                                                style={{ width: `${row.confianza}%` }}
                                            />
                                        </div>
                                        <span className="text-[9px] font-black text-slate-500 dark:text-white/70 uppercase tracking-widest">{row.confianza}% Score</span>
                                    </div>
                                </td>
                                <td className="p-6 text-right">
                                    <div className={cn(
                                        "text-lg font-black italic tracking-tighter leading-none",
                                        row.tipo === 'entrada' ? "text-emerald-500" : "text-rose-500"
                                    )}>
                                        {row.tipo === 'entrada' ? '+' : '-'}{row.monto.toLocaleString()}€
                                    </div>
                                    <span className="text-[8px] font-black text-slate-700 uppercase tracking-widest">Bruto Estimado</span>
                                </td>
                                <td className="p-6 text-right">
                                    <div className="text-sm font-black text-slate-500 dark:text-white/70 tabular-nums bg-slate-100 dark:bg-white/5 py-2 px-4 rounded-xl inline-block border border-slate-200 dark:border-white/5">
                                        {row.saldo.toLocaleString()}€
                                    </div>
                                </td>
                                <td className="p-6 text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="rounded-full hover:bg-slate-200 dark:bg-white/10">
                                                <MoreHorizontal className="h-5 w-5 text-slate-600" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="bg-white dark:bg-[#0f0f0f] border-slate-300 dark:border-white/10 rounded-2xl p-2">
                                            <DropdownMenuItem className="text-[10px] font-black uppercase tracking-widest text-slate-300 gap-3 p-3 rounded-xl focus:bg-indigo-600 focus:text-white cursor-pointer">
                                                <Eye className="h-4 w-4" /> Ver Factura A3
                                            </DropdownMenuItem>
                                            <DropdownMenuItem className="text-[10px] font-black uppercase tracking-widest text-slate-300 gap-3 p-3 rounded-xl focus:bg-indigo-600 focus:text-white cursor-pointer">
                                                <CalendarIcon className="h-4 w-4" /> Reprogramar en Calendario
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* --- FOOTER DE INTEGRIDAD TOTAL --- */}
            <div className="p-10 bg-indigo-600/5 border-t border-slate-200 dark:border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center shadow-lg">
                        <ShieldCheck className="h-6 w-6 text-emerald-500" />
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-[0.3em]">Integridad de Datos Garantizada</p>
                        <p className="text-[9px] font-bold text-slate-500 uppercase italic">Este reporte es vinculante para el análisis de riesgos bancarios de 2026.</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <div className="text-right px-6 border-r border-slate-300 dark:border-white/10">
                        <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-1">Mínimo en Periodo</p>
                        <p className="text-xl font-black text-rose-500 italic leading-none">893.800€</p>
                    </div>
                    <div className="text-right px-6">
                        <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest mb-1">Máximo en Periodo</p>
                        <p className="text-xl font-black text-emerald-500 italic leading-none">1.009.700€</p>
                    </div>
                </div>
            </div>

        </Card>
    );
}
