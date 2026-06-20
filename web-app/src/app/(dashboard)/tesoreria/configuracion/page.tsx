"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Settings,
    ArrowLeft,
    Save,
    Search,
    Filter,
    ArrowRight,
    Landmark,
    ShieldCheck,
    AlertTriangle,
    Bell,
    Lock,
    Users,
    Activity,
    Globe,
    Zap,
    Cpu,
    Database,
    Cable,
    SearchCode,
    Sliders,
    RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";

import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Shell } from "@/shared/components/v2/Shell";

// Removed local PremiumShell

export default function ConfiguracionTesoreriaPage() {
    const router = useRouter();
    const { toast, success, error } = useToast();
    const [loading, setLoading] = useState(false);

    const handleBack = () => router.push('/tesoreria/bancos');

    const handleSave = async () => {
        setLoading(true);
        try {
            // Logic to save to /api/treasury/config (hypothetical or local state persistence)
            await new Promise(resolve => setTimeout(resolve, 800));
            success("Configuración de tesorería actualizada con éxito");
        } catch (err) {
            error("Error al guardar la configuración");
        } finally {
            setLoading(false);
        }
    };

    const sections = [
        { id: 'connectivity', label: 'Conectividad & APIs', icon: Cable, desc: 'Gestión de gateways bancarios y protocolos EBICS/Swift' },
        { id: 'rules', label: 'Reglas de Negocio', icon: Sliders, desc: 'Umbrales de liquidez y políticas de barrido automático' },
        { id: 'security', label: 'Seguridad & Firmas', icon: Lock, desc: 'Flujos de aprobación y autenticación multifactor' },
        { id: 'notifications', label: 'Alertas & Avisos', icon: Bell, desc: 'Configuración de señales operativas y push' },
    ];

    return (
        <EnterprisePageTemplate
            title="Configuración Tesorería"
            description="Lyntra Operational Defaults & GRC Thresholds · Domain Intelligence"
            breadcrumb={[
                { label: "Tesorería", href: "/tesoreria/bancos" }, 
                "Configuración"
            ]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-slate-500">APIs Activas</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">12 Connectors</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Salud Sistema</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">99.9%</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#C448FA]">Alertas GRC</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">0 Activas</div>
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
                        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Atrás</span>
                    </Button>
                    <Button 
                        onClick={handleSave}
                        disabled={loading}
                        className="h-12 px-8 rounded-xl bg-[#C448FA] text-white text-[10px] font-black uppercase italic tracking-[0.2em] shadow-lg shadow-[#C448FA]/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                    >
                        {loading ? <RefreshCw className="animate-spin" size={16} /> : <Save size={16} />}
                        <span>Guardar Cambios</span>
                    </Button>
                </div>
            }
        >
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                {/* Section Navigation */}
                <aside className="xl:col-span-1 space-y-4">
                     {sections.map((section) => (
                         <Shell key={section.id} className="p-6 group cursor-pointer hover:border-[#C448FA]/30 border-slate-200 dark:border-white/5 transition-all">
                             <div className="flex items-start gap-4">
                                 <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 group-hover:text-[#C448FA] transition-colors">
                                     <section.icon size={20} />
                                 </div>
                                 <div className="space-y-1">
                                     <h4 className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase tracking-widest opacity-80 group-hover:opacity-100">{section.label}</h4>
                                     <p className="text-[8px] font-bold text-slate-700 uppercase leading-none tracking-widest">{section.desc}</p>
                                 </div>
                             </div>
                         </Shell>
                     ))}
                </aside>

                <main className="xl:col-span-3 space-y-10">
                    <Shell className="p-10 space-y-10">
                        <div className="space-y-10">
                            <div className="flex items-center gap-4">
                                <Zap className="text-[#C448FA]" size={20} />
                                <h3 className="text-xl font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">Parámetros Operativos Centrales</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-4 border-t border-slate-200 dark:border-white/5">
                                 <div className="space-y-6">
                                     <div className="space-y-2">
                                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2 italic">Umbral de Liquidez Crítica (EUR)</label>
                                         <Input defaultValue="50,000" className="h-14 bg-white dark:bg-black border border-slate-200 dark:border-white/5 rounded-2xl text-xl font-black italic tracking-widest text-[#C448FA]" />
                                     </div>
                                     <div className="space-y-2">
                                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2 italic">Intervalo de Sincronización</label>
                                         <Input defaultValue="15 Minutos" className="h-14 bg-white dark:bg-black border border-slate-200 dark:border-white/5 rounded-2xl text-sm font-black italic tracking-widest text-slate-800 dark:text-white uppercase" />
                                     </div>
                                 </div>
                                 <div className="space-y-6">
                                     <div className="space-y-2">
                                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2 italic">Límite de Aprobación Individual</label>
                                         <Input defaultValue="250,000" className="h-14 bg-white dark:bg-black border border-slate-200 dark:border-white/5 rounded-2xl text-xl font-black italic tracking-widest text-slate-800 dark:text-white" />
                                     </div>
                                     <div className="space-y-2">
                                         <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2 italic">Protocolo de Comunicación</label>
                                         <Input defaultValue="EBICS 3.0" className="h-14 bg-white dark:bg-black border border-slate-200 dark:border-white/5 rounded-2xl text-sm font-black italic tracking-widest text-slate-800 dark:text-white uppercase" />
                                     </div>
                                 </div>
                            </div>

                            <div className="pt-10 space-y-6">
                                <div className="flex items-center justify-between p-6 bg-white/[0.01] border border-slate-200 dark:border-white/5 rounded-[1.5rem]">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-slate-800 dark:text-white uppercase italic tracking-widest">Auto-Reciliaction v5 Intelligence</p>
                                        <p className="text-[8px] font-bold text-slate-700 uppercase tracking-[0.2em]">Permite el emparejamiento asistido mediante LLM</p>
                                    </div>
                                    <div className="h-6 w-12 bg-[#C448FA] rounded-full relative cursor-pointer">
                                        <div className="h-4 w-4 bg-white rounded-full absolute right-1 top-1 shadow-sm" />
                                    </div>
                                </div>
                                <div className="flex items-center justify-between p-6 bg-white/[0.01] border border-slate-200 dark:border-white/5 rounded-[1.5rem]">
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-slate-800 dark:text-white uppercase italic tracking-widest">Barrido automático de Pooling</p>
                                        <p className="text-[8px] font-bold text-slate-700 uppercase tracking-[0.2em]">Ejecutar concentraciones de cierre al final de cada jornada</p>
                                    </div>
                                    <div className="h-6 w-12 bg-slate-100 dark:bg-white/5 rounded-full relative cursor-pointer">
                                        <div className="h-4 w-4 bg-slate-700 rounded-full absolute left-1 top-1 shadow-sm" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Shell>

                    <div className="p-10 rounded-[2.5rem] bg-rose-500/5 border border-rose-500/10 space-y-6 flex flex-col items-center text-center">
                        <div className="h-16 w-16 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-500">
                             <AlertTriangle size={28} />
                        </div>
                        <div className="space-y-2">
                            <h6 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white">Zona Crítica: Hard Reset</h6>
                            <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest px-12">Eliminar todos los tokens de conexión y purgar el cache de transacciones históricas</p>
                        </div>
                        <Button variant="ghost" className="w-full text-rose-500 font-black uppercase text-[10px] tracking-widest italic hover:bg-rose-500/10">
                            Resetear Dominio de Tesorería
                        </Button>
                    </div>
                </main>
            </div>
        </EnterprisePageTemplate>
    );
}
