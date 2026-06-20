"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    CheckSquare,
    ArrowLeft,
    RefreshCw,
    Search,
    Filter,
    ArrowRight,
    Landmark,
    FileText,
    Zap,
    ShieldCheck,
    AlertTriangle,
    CheckCircle2,
    XCircle,
    ArrowLeftRight,
    Activity,
    Box,
    Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";
import { useCompany } from "@/contexts/CompanyContext";
import { ChatButton } from "@/components/chat/ChatButton";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Shell } from "@/shared/components/v2/Shell";

const reconciliationItems = [
    { id: '1', date: 'Mar 15, 2024', bankTx: 'SCT / Amazon Web Services', bankAmt: -1240.00, erpMatch: 'INV-2024-088', erpAmt: 1240.00, confidence: 98, status: 'Matched' },
    { id: '2', date: 'Mar 14, 2024', bankTx: 'RCT / Client: Inditex', bankAmt: 84200.00, erpMatch: 'SO-100242', erpAmt: 84200.00, confidence: 100, status: 'Matched' },
    { id: '3', date: 'Mar 14, 2024', bankTx: 'SCT / Apple Ireland', bankAmt: -5420.50, erpMatch: 'Partial: INV-2024-091', erpAmt: 5000.00, confidence: 65, status: 'Conflict' },
    { id: '4', date: 'Mar 12, 2024', bankTx: 'Bank Fees / March', bankAmt: -12.50, erpMatch: 'None', erpAmt: 0, confidence: 0, status: 'Unmatched' },
];

export default function ConciliacionPage() {
    const router = useRouter();
    const { toast, success, error } = useToast();
    const { activeCompanyId } = useCompany();
    const [searchTerm, setSearchTerm] = useState("");
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/banks/movements');
            const data = await res.json();
            if (Array.isArray(data)) {
                setItems(data.map(m => ({
                    id: m.id,
                    date: new Date(m.posted_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }),
                    bankTx: m.description,
                    bankAmt: Number(m.amount || 0),
                    erpMatch: 'None', // Default since we don't have ERP match engine yet
                    erpAmt: 0,
                    confidence: 0,
                    status: 'Unmatched',
                    entity: m.eth_bank_accounts?.bank_name || 'Banco'
                })));
            }
        } catch (err) {
            console.error("Error loading reconciliation:", err);
            error("Error al cargar movimientos");
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => {
        loadData();
    }, []);

    const handleBack = () => router.push('/tesoreria/bancos');

    const filteredItems = items.filter(it => 
        it.bankTx.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <EnterprisePageTemplate
            title="Motor de Conciliación"
            description="EcoStream Energy · Bank Statement Matching & ERP Auto-casación · Abr 2026"
            breadcrumb={[
                { label: "Tesorería", href: "/tesoreria/bancos" },
                "Conciliación"
            ]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">Tasa de Casación</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                            {loading ? "..." : (items.length > 0 ? "0%" : "100%")}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Pendiente</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                            {loading ? "..." : `${items.length} ITEMS`}
                        </div>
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
                        onClick={() => toast("Iniciando auto-matching asistido por IA...", "success")}
                        className="h-12 px-8 rounded-xl bg-[#BC13FE] text-white text-[10px] font-black uppercase italic tracking-widest shadow-lg shadow-[#BC13FE]/20 hover:scale-105 transition-all"
                    >
                        <Sparkles size={16} className="mr-2" /> Auto-Match Asistido
                    </Button>
                </div>
            }
        >
            <div className="space-y-12">
                <Shell className="p-10 space-y-10 border-[#BC13FE]/10">
                    <div className="flex flex-col xl:flex-row justify-between items-center gap-8">
                        <div className="flex items-center gap-8 w-full xl:w-auto">
                            <div className="relative w-full xl:w-96">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-700" />
                                <Input 
                                    placeholder="FILTRAR MOVIMIENTOS..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="h-14 pl-12 bg-white dark:bg-black border border-slate-200 dark:border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-800 dark:text-white" 
                                />
                            </div>
                            <Badge className="bg-slate-100 dark:bg-white/5 text-slate-500 font-bold text-[9px] uppercase border-none px-4 py-2 rounded-xl italic">
                                {loading ? "Cargando..." : `${filteredItems.length} Items por conciliar`}
                            </Badge>
                        </div>
                    </div>

                    <div className="overflow-x-auto rounded-[2.5rem] border border-slate-200 dark:border-white/5">
                        <table className="w-full text-left">
                            <thead className="bg-slate-100 dark:bg-white/5 text-[9px] font-black uppercase tracking-widest text-slate-500 italic">
                                <tr>
                                    <th className="px-8 py-7 uppercase">Extracto Bancario</th>
                                    <th className="px-8 py-7 text-center uppercase"><ArrowLeftRight size={14} className="mx-auto" /></th>
                                    <th className="px-8 py-7 uppercase">Emparejamiento ERP</th>
                                    <th className="px-8 py-7 uppercase">Confianza</th>
                                    <th className="px-8 py-7 pr-12 text-right uppercase">Acción</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredItems.map((item, i) => (
                                    <tr key={item.id} className="group hover:bg-slate-50 dark:bg-white/[0.02] transition-colors">
                                        <td className="px-8 py-7">
                                            <div className="space-y-1">
                                                <div className="text-[8px] font-black text-[#BC13FE] uppercase tracking-widest">{item.entity}</div>
                                                <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter group-hover:text-[#BC13FE] transition-colors">{item.bankTx}</div>
                                                <div className="text-2xl font-black italic text-slate-800 dark:text-white tracking-widest">
                                                    {Number(item.bankAmt).toLocaleString('es-ES', { minimumFractionDigits: 2 })} <span className="text-[10px] text-slate-600">EUR</span>
                                                </div>
                                                <div className="text-[9px] font-bold text-slate-500 uppercase">{item.date}</div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-7 text-center">
                                             <div className={cn(
                                                 "h-12 w-12 mx-auto rounded-2xl flex items-center justify-center border transition-all",
                                                 item.status === 'Matched' ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-500" : 
                                                 item.status === 'Conflict' ? "bg-rose-500/10 border-rose-500/20 text-rose-500" :
                                                 "bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 text-slate-500"
                                             )}>
                                                 {item.status === 'Matched' ? <CheckCircle2 size={24} /> : 
                                                  item.status === 'Conflict' ? <AlertTriangle size={24} /> :
                                                  <XCircle size={24} />}
                                             </div>
                                        </td>
                                        <td className="px-8 py-7">
                                            {item.status === 'Unmatched' ? (
                                                <Button variant="ghost" className="h-14 w-full border border-dashed border-slate-300 dark:border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-800 dark:text-white hover:border-[#BC13FE]/30 transition-all">Buscar Match ERP</Button>
                                            ) : (
                                                <div className="space-y-1">
                                                    <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">{item.erpMatch}</div>
                                                    <div className="text-2xl font-black italic text-slate-400 dark:text-white/40 tracking-widest">
                                                        {Number(item.erpAmt).toLocaleString('es-ES', { minimumFractionDigits: 2 })} <span className="text-[10px] text-slate-600">EUR</span>
                                                    </div>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-8 py-7">
                                             <div className="flex flex-col gap-2">
                                                 <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-500">
                                                     <span>Score</span>
                                                     <span className={cn(item.confidence > 80 ? "text-emerald-500" : "text-amber-500")}>{item.confidence}%</span>
                                                 </div>
                                                 <div className="h-1.5 w-32 bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                                     <motion.div 
                                                         initial={{ width: 0 }}
                                                         animate={{ width: `${item.confidence}%` }}
                                                         className={cn("h-full", item.confidence > 80 ? "bg-emerald-500" : "bg-amber-500")} 
                                                     />
                                                 </div>
                                             </div>
                                        </td>
                                        <td className="px-8 py-7 pr-12 text-right">
                                             <Button className={cn(
                                                 "h-12 px-8 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-sm",
                                                 item.status === 'Matched' ? "bg-slate-100 dark:bg-white/5 text-slate-400 hover:bg-slate-200 dark:hover:bg-white/10" : "bg-[#BC13FE] text-white"
                                             )}>
                                                 {item.status === 'Matched' ? 'Deshacer' : 'Confirmar'}
                                             </Button>
                                        </td>
                                    </tr>
                                ))}
                                {filteredItems.length === 0 && !loading && (
                                    <tr>
                                        <td colSpan={5} className="py-20 text-center">
                                            <div className="max-w-xs mx-auto space-y-3">
                                                <div className="h-12 w-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto">
                                                    <CheckCircle2 size={24} />
                                                </div>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Todo conciliado</p>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Shell>
            </div>
        </EnterprisePageTemplate>
    );
}
