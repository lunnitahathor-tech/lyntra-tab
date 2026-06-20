"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    History,
    ArrowLeft,
    Download,
    Search,
    Filter,
    ArrowUpRight,
    RefreshCw,
    CheckSquare,
    CreditCard,
    ArrowDownLeft,
    ArrowUpRight as ArrowUpRightLarge,
    Calendar,
    BadgeCheck,
    Tag,
    MoreHorizontal,
    FileSearch,
    Landmark,
    FilterX
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Shell } from "@/shared/components/v2/Shell";

const transactions = [
    { id: '1', date: 'Today, 10:45', desc: 'SCT / Amazon Web Services', amount: -1240.00, currency: 'EUR', bank: 'Santander', category: 'Computing', status: 'Booked' },
    { id: '2', date: 'Today, 09:12', desc: 'SCT / Apple Ireland', amount: -5420.50, currency: 'EUR', bank: 'BBVA', category: 'Hardware', status: 'Processing' },
    { id: '3', date: 'Yesterday, 18:00', desc: 'RCT / Client Payment: Inditex', amount: 84200.00, currency: 'EUR', bank: 'Santander', category: 'Sales', status: 'Booked' },
    { id: '4', date: 'Yesterday, 14:20', desc: 'CHASE / Transfer from USD', amount: 15400.00, currency: 'USD', bank: 'Citi', category: 'Liquidity', status: 'Booked' },
    { id: '5', date: 'Mar 14, 09:00', desc: 'SCT / Payroll March 2024', amount: -128000.00, currency: 'EUR', bank: 'CaixaBank', category: 'Human Resources', status: 'Booked' },
];

export default function MovimientosPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [searchTerm, setSearchTerm] = useState("");

    const handleBack = () => router.push('/tesoreria');

    return (
        <EnterprisePageTemplate
            title="Libro de Movimientos"
            description="EcoStream Energy · Consolidated Transaction History & AI Categorization · Abr 2026"
            breadcrumb={["Tesorería", "Movimientos"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">Saldo Hoy</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">€4.06M</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Movimientos 24h</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">12</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">Tasa Conciliación</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">94%</div>
                    </div>
                </div>
            }
            actions={
                <div className="flex items-center gap-3">
                    <Button
                        variant="ghost"
                        onClick={handleBack}
                        className="h-10 px-4 text-slate-500 hover:text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl flex items-center gap-2 group transition-all"
                    >
                        <ArrowLeft size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Atrás</span>
                    </Button>
                    <Button 
                        onClick={() => toast("Cargando nuevos movimientos vía API...", "success")}
                        className="h-12 px-6 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/70 text-[10px] font-black uppercase italic tracking-widest hover:bg-slate-200 transition-all flex items-center gap-3 shadow-sm border border-slate-200 dark:border-white/10"
                    >
                        <RefreshCw size={16} /> Refresh Data
                    </Button>
                    <Button 
                        onClick={() => toast("Exportando listado de movimientos a XLSX", "success")}
                        className="h-12 px-8 rounded-xl bg-[#BC13FE] text-white text-[10px] font-black uppercase italic tracking-widest shadow-lg shadow-[#BC13FE]/20 hover:scale-105 transition-all flex items-center gap-3"
                    >
                        <Download size={18} /> Exportar Libro
                    </Button>
                </div>
            }
        >
            <div className="space-y-12">
                <Shell className="p-10 space-y-10 border-[#BC13FE]/10">
                    <div className="flex flex-col xl:flex-row justify-between items-center gap-8">
                        <div className="relative w-full xl:w-[450px]">
                            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-700" />
                            <Input 
                                placeholder="BUSCAR POR DESCRIPCIÓN, BANCO O MONTO..." 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="h-16 pl-14 bg-white dark:bg-black border border-slate-200 dark:border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-800 dark:text-white focus:outline-[#BC13FE]/30"
                            />
                        </div>
                        <div className="flex flex-wrap items-center gap-4">
                            <Button variant="ghost" className="h-12 px-6 text-[9px] font-black uppercase text-slate-500 hover:text-slate-800 dark:text-white border border-slate-200 dark:border-white/5 rounded-2xl shadow-sm">
                                <Calendar size={14} className="mr-2 text-[#BC13FE]" /> Mar 2024
                            </Button>
                            <Button variant="ghost" className="h-12 px-6 text-[9px] font-black uppercase text-slate-500 hover:text-slate-800 dark:text-white border border-slate-200 dark:border-white/5 rounded-2xl shadow-sm">
                                <Landmark size={14} className="mr-2" /> Todos los Bancos
                            </Button>
                            <Button variant="ghost" className="h-12 px-6 text-[9px] font-black uppercase text-slate-500 hover:text-slate-800 dark:text-white border border-slate-200 dark:border-white/5 rounded-2xl shadow-sm">
                                <Tag size={14} className="mr-2" /> Categoría
                            </Button>
                            <div className="h-12 w-[1px] bg-slate-100 dark:bg-white/5 mx-2" />
                            <Button variant="ghost" className="h-12 w-12 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl text-slate-500 hover:text-[#BC13FE] shadow-sm">
                                <FilterX size={18} />
                            </Button>
                        </div>
                    </div>

                    <div className="overflow-x-auto rounded-[2.5rem] border border-slate-200 dark:border-white/5 shadow-sm">
                        <table className="w-full text-left">
                            <thead className="bg-slate-100 dark:bg-white/5 text-[9px] font-black uppercase tracking-widest text-slate-500 italic font-black">
                                <tr>
                                    <th className="px-8 py-7 uppercase">Fecha / Referencia</th>
                                    <th className="px-8 py-7 uppercase">Concepto & Entidad</th>
                                    <th className="px-8 py-7 uppercase">Banco</th>
                                    <th className="px-8 py-7 uppercase">Categoría</th>
                                    <th className="px-8 py-7 text-right uppercase">Monto</th>
                                    <th className="px-8 py-7 pr-12 text-center text-[8px] uppercase">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-white/5 uppercase">
                                {transactions.map((tx, i) => (
                                    <motion.tr 
                                        key={tx.id} 
                                        initial={{ opacity: 0, x: -10 }} 
                                        animate={{ opacity: 1, x: 0 }} 
                                        transition={{ delay: i * 0.05 }}
                                        className="group hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
                                    >
                                        <td className="px-8 py-7">
                                            <div>
                                                <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter group-hover:text-[#BC13FE] transition-colors">{tx.date}</div>
                                                <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">ID: {tx.id.padStart(4, '0')}</div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-7 max-w-sm">
                                             <div className="flex items-center gap-4">
                                                 <div className={cn(
                                                     "h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 border transition-all",
                                                     tx.amount < 0 ? "bg-rose-500/5 text-rose-500 border-rose-500/10" : "bg-emerald-500/5 text-emerald-500 border-emerald-500/10"
                                                 )}>
                                                     {tx.amount < 0 ? <ArrowUpRightLarge size={20} /> : <ArrowDownLeft size={20} />}
                                                 </div>
                                                 <div>
                                                     <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter truncate group-hover:text-[#BC13FE] transition-colors">{tx.desc}</div>
                                                     <div className="flex items-center gap-3 mt-1">
                                                         <Badge className={cn(
                                                             "bg-white dark:bg-white/5 text-[7px] font-black uppercase px-2 py-0 border border-slate-200 dark:border-white/10 rounded-lg shadow-sm italic",
                                                             tx.status === 'Booked' ? "text-slate-500" : "text-[#BC13FE]"
                                                         )}>{tx.status}</Badge>
                                                     </div>
                                                 </div>
                                             </div>
                                        </td>
                                        <td className="px-8 py-7 text-[10px] font-black text-slate-500 uppercase italic tracking-widest">{tx.bank}</td>
                                        <td className="px-8 py-7">
                                             <div className="flex items-center gap-2">
                                                 <div className="h-1.5 w-1.5 rounded-full bg-[#BC13FE]" />
                                                 <span className="text-[9px] font-black italic text-[#BC13FE] uppercase tracking-widest">{tx.category}</span>
                                             </div>
                                        </td>
                                        <td className="px-8 py-7 text-right">
                                            <div className={cn(
                                                "text-2xl font-black italic tracking-widest uppercase",
                                                tx.amount < 0 ? "text-slate-800 dark:text-white" : "text-emerald-500"
                                            )}>
                                                {tx.amount < 0 ? '-' : '+'}
                                                {Math.abs(tx.amount).toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                                                <span className="text-[10px] ml-1 text-slate-500">{tx.currency}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-7 pr-12 text-right">
                                             <div className="flex justify-center gap-3">
                                                 <Button variant="ghost" size="icon" className="h-10 w-10 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-xl hover:text-[#BC13FE] transition-all shadow-sm">
                                                     <FileSearch size={16} />
                                                 </Button>
                                                 <Button variant="ghost" size="icon" className="h-10 w-10 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-xl hover:text-slate-800 dark:text-white transition-all shadow-sm">
                                                     <MoreHorizontal size={16} />
                                                 </Button>
                                             </div>
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="pt-8 flex justify-between items-center text-[10px] font-black uppercase tracking-widest italic text-slate-500">
                        <span>Showing 5 of 1,240 transactions</span>
                        <div className="flex gap-4">
                            <Button variant="ghost" className="h-10 px-8 border border-slate-200 dark:border-white/10 rounded-xl hover:text-slate-800 dark:text-white transition-all shadow-sm bg-white dark:bg-white/5">Anterior</Button>
                            <Button variant="ghost" className="h-10 px-8 border border-slate-200 dark:border-white/10 rounded-xl hover:text-slate-800 dark:text-white transition-all shadow-sm bg-white dark:bg-white/5">Siguiente</Button>
                        </div>
                    </div>
                </Shell>
            </div>
        </EnterprisePageTemplate>
    );
}
