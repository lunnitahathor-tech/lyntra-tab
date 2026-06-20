"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowUpRight,
    ArrowLeft,
    Plus,
    Search,
    Filter,
    ArrowRight,
    Briefcase,
    ShieldCheck,
    AlertTriangle,
    CheckCircle2,
    Clock,
    Download,
    Cpu,
    Zap,
    History,
    FileSpreadsheet,
    Wallet
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Shell } from "@/shared/components/v2/Shell";

const expectedPayments = [
    { id: 'EP-001', vendor: 'Amazon Web Services', dueDate: 'Mar 25', amount: 12400.00, status: 'Provisioned', priority: 'High', category: 'Infrastructure' },
    { id: 'EP-002', vendor: 'Office Rent - Madrid', dueDate: 'Apr 01', amount: 45000.00, status: 'Committed', priority: 'Critical', category: 'Facilities' },
    { id: 'EP-003', vendor: 'Legal Counsel Ltd', dueDate: 'Apr 05', amount: 2500.00, status: 'Draft', priority: 'Low', category: 'Services' },
    { id: 'EP-004', vendor: 'Google Cloud Platform', dueDate: 'Apr 10', amount: 8400.00, status: 'Expected', priority: 'Medium', category: 'Infrastructure' },
];

export default function PagosCirculantePage() {
    const router = useRouter();
    const { toast } = useToast();
    const handleBack = () => router.push('/capital-circulante');

    return (
        <EnterprisePageTemplate
            title="Gestión de Pagos Previstos"
            description="EcoStream Energy · A/P Commitments & Provisioning · Abr 2026"
            breadcrumb={["Circulante", "Pagos"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">Compromisos 30D</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">€842K</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Ratio Cobertura</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">2.4x</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-rose-500">Provisiones Críticas</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">€45K</div>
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
                        onClick={() => toast("Enviando compromisos a cola de Tesorería...", "success")}
                        className="h-12 px-8 rounded-xl bg-[#BC13FE] text-white text-[10px] font-black uppercase italic tracking-widest shadow-lg shadow-[#BC13FE]/20 hover:scale-105 transition-all"
                    >
                        <Wallet size={16} className="mr-2" /> Push a Tesorería
                    </Button>
                </div>
            }
        >
            <div className="space-y-12">
                {/* Payment Pipeline KPIs */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                        { label: 'Compromisos 30D', value: '€842K', trend: 'Budgeted', sub: 'Total Previsto', accent: 'violet' },
                        { label: 'Ratio Cobertura Cobro', value: '2.4x', trend: 'Safe', sub: 'Cobros vs Pagos', accent: 'emerald' },
                        { label: 'Provisiones Críticas', value: '€45K', trend: 'Immediate', sub: 'Próxima Semana', accent: 'rose' },
                        { label: 'Buffer de Liquidez Req.', value: '€120K', trend: 'Calculated', sub: 'IA Safety Margin', accent: 'amber' },
                    ].map((kpi, i) => (
                        <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                            <Shell className="p-8 space-y-4 group hover:border-[#BC13FE]/20 transition-all">
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{kpi.label}</p>
                                <div className="space-y-1">
                                    <h3 className="text-3xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">{kpi.value}</h3>
                                    <div className="flex items-center gap-2">
                                        <span className={cn(
                                            "text-[9px] font-black uppercase tracking-widest italic",
                                            kpi.accent === 'rose' ? "text-rose-500" : kpi.accent === 'emerald' ? "text-emerald-500" : "text-[#BC13FE]"
                                        )}>
                                            {kpi.trend}
                                        </span>
                                        <span className="text-[8px] font-bold text-slate-700 uppercase tracking-widest">{kpi.sub}</span>
                                    </div>
                                </div>
                            </Shell>
                        </motion.div>
                    ))}
                </div>

                <Shell className="p-10 space-y-10">
                    <div className="flex justify-between items-center">
                        <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Pipeline de Pagos Esperados</h4>
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600" />
                                <Input placeholder="FILTRAR PROVEEDOR..." className="h-10 pl-10 bg-slate-100 dark:bg-white/5 border-none text-[9px] font-black uppercase tracking-widest text-[#BC13FE]" />
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto rounded-[2rem] border border-slate-200 dark:border-white/5">
                        <table className="w-full text-left">
                            <thead className="bg-slate-100 dark:bg-white/5 text-[9px] font-black uppercase tracking-widest text-slate-500 italic">
                                <tr>
                                    <th className="px-8 py-6">Proveedor / Categoría</th>
                                    <th className="px-8 py-6">F. Vencimiento</th>
                                    <th className="px-8 py-6">Estado Compromiso</th>
                                    <th className="px-8 py-6 text-right">Importe Previsto</th>
                                    <th className="px-8 py-6 text-center text-[8px]">Acción</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {expectedPayments.map((ep, i) => (
                                    <tr key={ep.id} className="group hover:bg-slate-50 dark:bg-white/[0.02] transition-colors">
                                        <td className="px-8 py-6">
                                            <div>
                                                <div className="text-sm font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">{ep.vendor}</div>
                                                <div className="text-[8px] font-bold text-slate-700 uppercase tracking-widest">{ep.category}</div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                             <div className="flex items-center gap-2 font-black italic text-[10px] uppercase text-slate-500 dark:text-white/70">
                                                 <Clock size={12} className={ep.priority === 'Critical' ? 'text-rose-500' : 'text-slate-700'} />
                                                 {ep.dueDate}
                                             </div>
                                        </td>
                                        <td className="px-8 py-6">
                                             <Badge className={cn(
                                                 "px-2 py-0 border-none font-black text-[8px] uppercase tracking-widest",
                                                 ep.status === 'Committed' ? "bg-emerald-500/10 text-emerald-500" : 
                                                 ep.status === 'Provisioned' ? "bg-[#BC13FE]/10 text-[#BC13FE]" :
                                                 "bg-slate-100 dark:bg-white/5 text-slate-500"
                                             )}>{ep.status}</Badge>
                                        </td>
                                        <td className="px-8 py-6 text-right font-black italic text-slate-800 dark:text-white text-xl">
                                            {Number(ep.amount).toLocaleString('es-ES', { minimumFractionDigits: 2 })} <span className="text-[10px] text-slate-700 uppercase">EUR</span>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                             <Button className="h-10 px-6 bg-slate-100 dark:bg-white/5 hover:bg-[#BC13FE]/20 text-[9px] font-black uppercase text-slate-400 hover:text-white rounded-xl transition-all">Editar</Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Shell>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                     <Shell className="p-10 space-y-6 border-[#BC13FE]/20">
                          <div className="flex items-center gap-3">
                              <ShieldCheck className="text-[#BC13FE]" size={20} />
                              <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Validación de Compromisos</h5>
                          </div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed">
                              98% de los pagos previstos para Abril están alineados con el presupuesto aprobado.
                          </p>
                          <Button variant="ghost" className="h-12 border border-slate-200 dark:border-white/5 text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all">Ver Comparativa Budget</Button>
                     </Shell>
                     <Shell className="p-10 space-y-6 border-amber-500/20">
                          <div className="flex items-center gap-3">
                              <AlertTriangle className="text-amber-500" size={20} />
                              <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Tensión de Salida Detectada</h5>
                          </div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed">
                              Picos de pago previstos entre el 1 y el 5 de Abril. Se requiere revisión de política de pagos.
                          </p>
                     </Shell>
                </div>
            </div>
        </EnterprisePageTemplate>
    );
}
