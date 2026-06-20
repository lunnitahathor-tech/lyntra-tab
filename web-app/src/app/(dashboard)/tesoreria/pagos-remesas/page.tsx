"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    CreditCard,
    ArrowLeft,
    Plus,
    Search,
    Filter,
    ArrowRight,
    Landmark,
    FileText,
    Zap,
    ShieldCheck,
    AlertTriangle,
    CheckCircle2,
    Clock,
    Download,
    Cpu,
    Briefcase,
    Globe,
    FileSpreadsheet,
    Mail,
    History as HistoryIcon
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

const pendingPayments = [
    { id: 'PAY-001', vendor: 'Amazon Web Services', dueDate: 'Today', amount: 1240.00, currency: 'EUR', status: 'Pending Approval', priority: 'High' },
    { id: 'PAY-002', vendor: 'Microsoft Ireland', dueDate: 'Tomorrow', amount: 4500.00, currency: 'EUR', status: 'Awaiting Funds', priority: 'Medium' },
    { id: 'PAY-003', vendor: 'Apple Inc.', dueDate: 'Mar 18', amount: 8400.00, currency: 'USD', status: 'Ready', priority: 'High' },
    { id: 'PAY-004', vendor: 'SaaS Solutions Ltd', dueDate: 'Mar 20', amount: 240.00, currency: 'EUR', status: 'Ready', priority: 'Low' },
];

export default function PagosPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { activeCompanyId } = useCompany();
    const [searchTerm, setSearchTerm] = useState("");

    const handleBack = () => router.push('/tesoreria');

    return (
        <EnterprisePageTemplate
            title="Gestión de Pagos & Remesas"
            description="EcoStream Energy · Global Payments Factory · Abr 2026"
            breadcrumb={["Tesorería", "Pagos y Remesas"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">Total a Pagar (7D)</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">€1.24M</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Ahorro Early Pay</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">€4.2K</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-rose-500">Pendiente Aprob.</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">1 REMESA</div>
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
                        onClick={() => toast("Exportando remesa SEPA en formato XML...", "success")}
                        className="h-12 px-6 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/70 text-[10px] font-black uppercase italic tracking-widest hover:bg-slate-200 transition-all flex items-center gap-3 shadow-sm border border-slate-200 dark:border-white/10"
                    >
                        <FileSpreadsheet size={16} /> Generar Remesa SEPA
                    </Button>
                    <Button 
                        onClick={() => toast("Iniciando flujo de creación de pago manual", "success")}
                        className="h-12 px-8 rounded-xl bg-[#BC13FE] text-white text-[10px] font-black uppercase italic tracking-widest shadow-lg shadow-[#BC13FE]/20 hover:scale-105 transition-all flex items-center gap-3"
                    >
                        <Plus size={18} /> Crear Pago Manual
                    </Button>
                </div>
            }
        >
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                <div className="xl:col-span-8 space-y-10">
                     <Shell className="p-10 space-y-10 border-[#BC13FE]/10">
                        <div className="flex justify-between items-center">
                            <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Cola de Pagos Pendientes</h4>
                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                                    <Input 
                                        placeholder="FILTRAR PROVEEDOR..." 
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="h-10 pl-10 bg-slate-100 dark:bg-white/5 border-none text-[9px] font-black uppercase tracking-widest text-[#BC13FE]" 
                                    />
                                </div>
                                <Button variant="ghost" className="h-10 text-[9px] font-black uppercase text-slate-500 hover:text-slate-800 dark:text-white border border-slate-200 dark:border-white/5 rounded-xl">
                                    <Filter size={14} className="mr-2" /> High Priority
                                </Button>
                            </div>
                        </div>

                        <div className="overflow-x-auto rounded-[2.5rem] border border-slate-200 dark:border-white/5 shadow-sm">
                            <table className="w-full text-left">
                                <thead className="bg-slate-100 dark:bg-white/5 text-[10px] font-black uppercase tracking-widest text-slate-500 italic">
                                    <tr>
                                        <th className="px-8 py-7 uppercase">Proveedor / Ref</th>
                                        <th className="px-8 py-7 uppercase">Vencimiento</th>
                                        <th className="px-8 py-7 uppercase">Estado Flow</th>
                                        <th className="px-8 py-7 text-right uppercase">Importe</th>
                                        <th className="px-8 py-7 text-center text-[8px] uppercase">Acción</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                                    {pendingPayments.map((pay, i) => (
                                        <tr key={pay.id} className="group hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors">
                                            <td className="px-8 py-7">
                                                <div>
                                                    <div className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter group-hover:text-[#BC13FE] transition-colors">{pay.vendor}</div>
                                                    <div className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">{pay.id}</div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-7">
                                                 <div className="flex items-center gap-2 font-black italic text-[11px] uppercase text-slate-400 dark:text-white/70">
                                                     <Clock size={12} className={pay.dueDate === 'Today' ? 'text-rose-500' : 'text-slate-700'} />
                                                     {pay.dueDate}
                                                 </div>
                                            </td>
                                            <td className="px-8 py-7">
                                                 <Badge className={cn(
                                                     "px-3 py-1.5 border-none font-black text-[9px] uppercase tracking-widest rounded-xl shadow-sm italic",
                                                     pay.status === 'Ready' ? "bg-emerald-500/10 text-emerald-500" : 
                                                     pay.status === 'Pending Approval' ? "bg-amber-500/10 text-amber-500" :
                                                     "bg-slate-100 dark:bg-white/5 text-slate-500"
                                                 )}>{pay.status}</Badge>
                                            </td>
                                            <td className="px-8 py-7 text-right font-black italic text-slate-800 dark:text-white text-2xl uppercase tracking-widest">
                                                {Number(pay.amount).toLocaleString('es-ES', { minimumFractionDigits: 2 })} <span className="text-[10px] text-slate-500 uppercase">{pay.currency}</span>
                                            </td>
                                            <td className="px-8 py-7 text-center">
                                                 <Button className="h-12 px-8 bg-slate-100 dark:bg-white/5 hover:bg-[#BC13FE] text-[10px] font-black uppercase text-slate-500 hover:text-white rounded-2xl shadow-sm transition-all">Pagar</Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                     </Shell>
                </div>

                <div className="xl:col-span-4 space-y-10">
                    <Shell className="p-10 space-y-10 bg-gradient-to-br from-[#BC13FE]/5 to-transparent border-[#BC13FE]/20 group">
                         <div className="flex items-center gap-4">
                             <div className="h-12 w-12 rounded-[1.5rem] bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 flex items-center justify-center text-[#BC13FE] shadow-sm group-hover:scale-110 transition-transform">
                                <ShieldCheck size={28} />
                             </div>
                             <h5 className="text-[13px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Centro de Aprobaciones</h5>
                         </div>
                         <div className="space-y-6 pt-6 border-t border-slate-200 dark:border-white/5">
                             <div className="p-8 rounded-[2.5rem] bg-white dark:bg-black/40 border border-[#BC13FE]/10 space-y-8 shadow-sm">
                                 <div className="space-y-2">
                                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic opacity-60">Remesa Global v5.0 (Cierre Mensual)</p>
                                     <h6 className="text-4xl font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">€1.24M</h6>
                                 </div>
                                 <div className="flex gap-4">
                                     <Button className="flex-1 h-14 bg-[#BC13FE] text-white text-[10px] font-black uppercase italic tracking-widest rounded-2xl hover:scale-105 transition-all shadow-lg shadow-[#BC13FE]/20">Firmar & Ejecutar</Button>
                                     <Button variant="ghost" className="h-14 w-14 border border-slate-200 dark:border-white/5 text-rose-500 hover:bg-rose-500/10 rounded-2xl transition-all shadow-sm">
                                         <AlertTriangle size={20} />
                                     </Button>
                                 </div>
                             </div>
                             <p className="text-[8px] font-black text-center text-slate-500 uppercase tracking-widest opacity-40 italic">Requiere Doble Factor de Autenticación (MFA/2FA)</p>
                         </div>
                    </Shell>

                    <Shell className="p-10 space-y-8">
                         <div className="flex items-center gap-4">
                             <HistoryIcon className="text-slate-400" size={18} />
                             <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Remesas Ejecutadas</h5>
                         </div>
                         <div className="space-y-6 pt-6 border-t border-slate-200 dark:border-white/5 font-black uppercase text-[10px]">
                             {[
                                 { id: 'BATCH-44', date: 'Yesterday', amt: '€182K', res: 'Success' },
                                 { id: 'BATCH-43', date: 'Mar 12', amt: '€42.5K', res: 'Success' },
                                 { id: 'BATCH-42', date: 'Mar 10', amt: '€1.1M', res: 'Success' },
                             ].map((b, i) => (
                                 <div key={i} className="flex justify-between items-center group/batch cursor-pointer p-2 hover:bg-slate-50 dark:hover:bg-white/5 rounded-xl transition-all">
                                     <div>
                                         <p className="text-[11px] font-black text-slate-800 dark:text-white uppercase tracking-tighter group-hover/batch:text-[#BC13FE] transition-colors italic">{b.id}</p>
                                         <p className="text-[8px] font-bold text-slate-500 uppercase">{b.date}</p>
                                     </div>
                                     <div className="text-right">
                                         <div className="text-[14px] font-black italic text-slate-800 dark:text-white uppercase tracking-widest">{b.amt}</div>
                                         <div className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">{b.res}</div>
                                     </div>
                                 </div>
                             ))}
                         </div>
                         <Button variant="ghost" className="w-full text-slate-500 hover:text-slate-800 dark:text-white/70 hover:dark:text-white font-black uppercase text-[9px] tracking-[0.2em] italic pt-4">Ver Histórico Completo</Button>
                    </Shell>
                </div>
            </div>
        </EnterprisePageTemplate>
    );
}
