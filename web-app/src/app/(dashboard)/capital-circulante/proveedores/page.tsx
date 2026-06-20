
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
    Briefcase, ArrowLeft, Plus, Search, Filter,
    ArrowRight, Download, Mail, Phone, Globe,
    CreditCard, TrendingUp, Truck, ShieldAlert, Box
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";
import { useCompany } from "@/contexts/CompanyContext";

import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Shell } from "@/shared/components/v2/Shell";

export default function ProveedoresCirculantePage() {
    const router = useRouter();
    const { toast } = useToast();
    const { activeCompanyId, activeCompany } = useCompany();
    const [loading, setLoading] = useState(true);
    const [suppliers, setSuppliers] = useState<any[]>([]);
    const [stats, setStats] = useState<any>(null);

    async function loadData() {
        setLoading(true);
        try {
            const query = activeCompanyId && activeCompanyId !== 'all' ? `?company_id=${activeCompanyId}` : '';
            const res = await fetch(`/api/treasury/working-capital/counterparties${query}${query ? '&' : '?'}type=SUPPLIER`);
            const data = await res.json();
            if (data.success) {
                setSuppliers(data.data || []);
            }

            const statsRes = await fetch(`/api/treasury/working-capital${query}`);
            const statsData = await statsRes.json();
            if (statsData.success) {
                setStats(statsData.data.metrics);
            }
        } catch (err) {
            console.error("Error loading suppliers:", err);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadData();
    }, [activeCompanyId]);

    const handleBack = () => router.push('/capital-circulante');

    return (
        <EnterprisePageTemplate
            title="Gestión de Proveedores"
            description={`${activeCompanyId === 'all' ? 'Consolidación Global' : activeCompany?.name || '...'} · A/P Performance & Vendor Risk Mapping`}
            breadcrumb={["Capital Circulante", "Proveedores"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#C448FA]">Deuda Viva</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white">
                            {loading ? "..." : `€${((stats?.total_ap || 0)/1000).toFixed(0)}K`}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">DPO Global</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white">
                            {loading ? "..." : `${stats?.dpo || 0} d`}
                        </div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-slate-500">Registrados</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white">
                            {loading ? "..." : suppliers.length}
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
                        onClick={() => toast("Exportando maestro de proveedores...", "success")}
                        className="h-12 px-6 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/70 text-[10px] font-black uppercase italic tracking-widest hover:bg-slate-200"
                    >
                        <Download size={14} className="mr-2" /> Exportar
                    </Button>
                    <Button 
                        onClick={() => toast("Añadiendo proveedor al maestro...", "success")}
                        className="h-12 px-8 rounded-xl bg-[#C448FA] text-white text-[10px] font-black uppercase italic tracking-[0.2em] shadow-lg shadow-[#C448FA]/20 hover:scale-105 transition-all flex items-center gap-3"
                    >
                        <Plus size={16} /> Nuevo Proveedor
                    </Button>
                </div>
            }
        >

            {/* Account Payables Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {[
                    { label: 'Cuentas a Pagar', value: `€${((stats?.total_ap || 0)/1000).toFixed(0)}K`, sub: 'Facturas Pendientes', accent: 'violet' },
                    { label: 'DPO Estimado', value: `${stats?.dpo || 0} d`, sub: 'Periodo de Pago', accent: 'emerald' },
                    { label: 'Liquidez Neta WC', value: `€${((stats?.net_wc || 0)/1000).toFixed(0)}K`, sub: 'AR - AP', accent: 'indigo' },
                    { label: 'Counterparties', value: suppliers.length, sub: 'Proveedores Reales', accent: 'amber' },
                ].map((kpi, i) => (
                    <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                        <Shell className="p-8 space-y-4 group hover:border-[#C448FA]/20 transition-all">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{kpi.label}</p>
                            <div className="space-y-1">
                                <h3 className="text-3xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">
                                    {loading ? "..." : kpi.value}
                                </h3>
                                <div className="flex items-center gap-2">
                                    <span className="text-[8px] font-bold text-slate-700 uppercase tracking-widest">{kpi.sub}</span>
                                </div>
                            </div>
                        </Shell>
                    </motion.div>
                ))}
            </div>

            {/* Suppliers Table Area */}
            <Shell className="p-10 space-y-10">
                <div className="flex flex-col xl:flex-row justify-between items-center gap-8">
                    <div className="flex items-center gap-8 w-full xl:w-auto">
                        <div className="relative w-full xl:w-96">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-700" />
                            <Input placeholder="BUSCAR POR NOMBRE O CIF..." className="h-12 pl-12 bg-white dark:bg-black border border-slate-200 dark:border-white/5 rounded-2xl text-[9px] font-black uppercase tracking-widest text-[#C448FA]" />
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto rounded-[2.5rem] border border-slate-200 dark:border-white/5">
                    {suppliers.length > 0 ? (
                        <table className="w-full text-left">
                            <thead className="bg-slate-100 dark:bg-white/5 text-[9px] font-black uppercase tracking-widest text-slate-500 italic">
                                <tr>
                                    <th className="px-8 py-7">Empresa Lyntra</th>
                                    <th className="px-8 py-7">Razón Social / CIF</th>
                                    <th className="px-8 py-7">Estado</th>
                                    <th className="px-8 py-7">Creado</th>
                                    <th className="px-8 py-7 pr-12 text-right">Acción</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {suppliers.map((sup, i) => (
                                    <tr key={sup.id} className="group hover:bg-slate-50 dark:bg-white/[0.02] transition-colors">
                                        <td className="px-8 py-7">
                                             <div className="text-[10px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">
                                                 {sup.eth_companies?.name || 'N/A'}
                                             </div>
                                        </td>
                                        <td className="px-8 py-7">
                                            <div className="flex items-center gap-4">
                                                <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 group-hover:text-[#C448FA] transition-colors font-black text-[10px]">
                                                    {sup.name?.substring(0, 2).toUpperCase() || '??'}
                                                </div>
                                                <div>
                                                    <div className="text-[10px] font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">{sup.name}</div>
                                                    <div className="text-[8px] font-bold text-slate-700 uppercase">{sup.tax_id || 'SIN CIF'}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-7">
                                             <Badge className={cn(
                                                 "px-3 py-1 font-black text-[8px] uppercase border-none rounded-lg",
                                                 sup.status === 'ACTIVE' ? "bg-emerald-500/10 text-emerald-500" : "bg-slate-500/10 text-slate-500"
                                             )}>{sup.status || 'UNKNOWN'}</Badge>
                                        </td>
                                        <td className="px-8 py-7 font-black italic text-slate-600">
                                            {new Date(sup.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-8 py-7 pr-12 text-right">
                                             <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 hover:text-[#C448FA]">
                                                 <ArrowRight size={16} />
                                             </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="py-24 text-center opacity-30 flex flex-col items-center gap-6">
                            <Briefcase size={64} strokeWidth={1} className="text-slate-400" />
                            <div className="space-y-2">
                                <h3 className="text-xl font-black uppercase tracking-[0.2em]">Cero obligaciones pendientes</h3>
                                <p className="text-[10px] font-bold uppercase tracking-widest italic max-w-sm mx-auto leading-relaxed">
                                    {loading ? "Cargando cartera de proveedores..." : "No se han detectado proveedores registrados en el catálogo real de Lyntra."}
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </Shell>
        </EnterprisePageTemplate>
    );
}

