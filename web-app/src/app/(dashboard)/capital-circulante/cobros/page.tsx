"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    ArrowDownLeft,
    ArrowLeft,
    Plus,
    Search,
    Filter,
    ArrowRight,
    Users,
    ShieldCheck,
    AlertTriangle,
    CheckCircle2,
    Clock,
    Download,
    Mail,
    Phone,
    FileText,
    TrendingUp,
    Calendar,
    Zap,
    History
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Shell } from "@/shared/components/v2/Shell";

const expectedCollections = [
    { id: 'COL-101', client: 'Inditex Group', dueDate: 'Today', amount: 84200.00, status: 'Confirmed', priority: 'High', invoice: 'INV-2024-001' },
    { id: 'COL-102', client: 'Mercadona SA', dueDate: 'Tomorrow', amount: 120500.00, status: 'Pending Confirmation', priority: 'Medium', invoice: 'INV-2024-005' },
    { id: 'COL-103', client: 'Global Logistics', dueDate: 'Mar 18', amount: 5400.00, status: 'In Dispute', priority: 'High', invoice: 'INV-2023-998' },
    { id: 'COL-104', client: 'Apple Ireland', dueDate: 'Mar 20', amount: 18200.00, status: 'Expected', priority: 'Low', invoice: 'INV-2024-012' },
];

export default function CobrosCirculantePage() {
    const router = useRouter();
    const { toast } = useToast();
    const handleBack = () => router.push('/capital-circulante');

    return (
        <EnterprisePageTemplate
            title="Gestión de Cobros"
            description="EcoStream Energy · Expected Inflows & Receivable Follow-up · Abr 2026"
            breadcrumb={["Circulante", "Cobros"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">Entradas 15D</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">€2.4M</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Cobros Hoy</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">€84.2K</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-rose-500">En Riesgo</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">€18.5K</div>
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
                        onClick={() => toast("Generando remesa de cobro (CORE/COR1)...", "success")}
                        className="h-12 px-6 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/70 text-[10px] font-black uppercase italic tracking-widest hover:bg-slate-200"
                    >
                        <Calendar size={14} className="mr-2" /> Generar Remesa
                    </Button>
                    <Button 
                        onClick={() => toast("Registrando compromiso de cobro manual...", "success")}
                        className="h-12 px-8 rounded-xl bg-[#BC13FE] text-white text-[10px] font-black uppercase italic tracking-widest shadow-lg shadow-[#BC13FE]/20 hover:scale-105 transition-all"
                    >
                        <Plus size={16} /> Registrar Compromiso
                    </Button>
                </div>
            }
        >
            <div className="space-y-12">
                {/* Collection KPIs */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                        { label: 'Entradas 15D (Extim.)', value: '€2.4M', trend: 'High Confidence', sub: 'Previsión Cobro', accent: 'emerald' },
                        { label: 'Cobros hoy', value: '€84.2K', trend: '1 Item', sub: 'Pendiente Banco', accent: 'indigo' },
                        { label: 'Cobros en Riesgo', value: '€18.5K', trend: 'Alert', sub: 'Disputas Activas', accent: 'rose' },
                        { label: 'Tasa de Acierto Forecast', value: '94%', trend: 'Stable', sub: 'IA Reliability', accent: 'violet' },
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
                        <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Cola de Cobros Esperanzados</h4>
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-600" />
                                <Input placeholder="FILTRAR CLIENTE..." className="h-10 pl-10 bg-slate-100 dark:bg-white/5 border-none text-[9px] font-black uppercase tracking-widest text-[#BC13FE]" />
                            </div>
                            <Button variant="ghost" className="h-10 text-[9px] font-black uppercase text-slate-500 hover:text-slate-800 dark:text-white border border-slate-200 dark:border-white/5 rounded-xl">
                                <Filter size={14} className="mr-2" /> High Priority
                            </Button>
                        </div>
                    </div>

                    <div className="overflow-x-auto rounded-[2rem] border border-slate-200 dark:border-white/5">
                        <table className="w-full text-left">
                            <thead className="bg-slate-100 dark:bg-white/5 text-[9px] font-black uppercase tracking-widest text-slate-500 italic">
                                <tr>
                                    <th className="px-8 py-6">Factura / Cliente</th>
                                    <th className="px-8 py-6">F. Vencimiento</th>
                                    <th className="px-8 py-6">Estado</th>
                                    <th className="px-8 py-6 text-right">Importe</th>
                                    <th className="px-8 py-6 text-center text-[8px]">Acción</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {expectedCollections.map((col, i) => (
                                    <tr key={col.id} className="group hover:bg-slate-50 dark:bg-white/[0.02] transition-colors">
                                        <td className="px-8 py-6">
                                            <div>
                                                <div className="text-sm font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">{col.client}</div>
                                                <div className="text-[8px] font-bold text-slate-700 uppercase tracking-widest">{col.invoice}</div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                             <div className="flex items-center gap-2 font-black italic text-[10px] uppercase text-slate-500 dark:text-white/70">
                                                 <Clock size={12} className={col.dueDate === 'Today' ? 'text-emerald-500' : 'text-slate-700'} />
                                                 {col.dueDate}
                                             </div>
                                        </td>
                                        <td className="px-8 py-6">
                                             <Badge className={cn(
                                                 "px-2 py-0 border-none font-black text-[8px] uppercase tracking-widest",
                                                 col.status === 'Confirmed' ? "bg-emerald-500/10 text-emerald-500" : 
                                                 col.status === 'Pending Confirmation' ? "bg-amber-500/10 text-amber-500" :
                                                 col.status === 'In Dispute' ? "bg-rose-500/10 text-rose-500" :
                                                 "bg-slate-100 dark:bg-white/5 text-slate-500"
                                             )}>{col.status}</Badge>
                                        </td>
                                        <td className="px-8 py-6 text-right font-black italic text-slate-800 dark:text-white text-xl">
                                            {Number(col.amount).toLocaleString('es-ES', { minimumFractionDigits: 2 })} <span className="text-[10px] text-slate-700 uppercase">EUR</span>
                                        </td>
                                        <td className="px-8 py-6 text-center">
                                             <div className="flex items-center justify-center gap-2">
                                                 <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-600 hover:text-slate-800 dark:text-white"><Mail size={14} /></Button>
                                                 <Button className="h-8 px-4 bg-slate-100 dark:bg-white/5 hover:bg-[#BC13FE]/20 text-[8px] font-black uppercase text-slate-400 hover:text-white rounded-lg transition-all">Ver Detalle</Button>
                                             </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Shell>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                     <Shell className="p-10 space-y-6 bg-gradient-to-br from-[#BC13FE]/5 to-transparent border-[#BC13FE]/20">
                          <div className="flex items-center gap-3">
                              <Zap className="text-[#BC13FE]" size={20} />
                              <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Motor de Reclamación IA</h5>
                          </div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed">
                              Se han detectado 4 clientes con retraso habitual. ¿Deseas automatizar el envío de recordatorios de pago?
                          </p>
                          <Button className="h-12 px-6 bg-[#BC13FE] text-white text-[9px] font-black uppercase tracking-widest rounded-xl hover:scale-105 transition-all">Activar Workflows</Button>
                     </Shell>
                     <Shell className="p-10 space-y-6">
                          <div className="flex items-center gap-3">
                              <History className="text-slate-500" size={20} />
                              <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Audit de Cobro Reciente</h5>
                          </div>
                          <div className="space-y-3">
                              <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-tighter text-slate-500">
                                  <span>Últimos 7 días</span>
                                  <span className="text-emerald-500">€1.4M Cobrados</span>
                              </div>
                              <div className="h-1.5 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                  <div className="h-full bg-emerald-500" style={{ width: '84%' }} />
                              </div>
                          </div>
                     </Shell>
                </div>
            </div>
        </EnterprisePageTemplate>
    );
}
