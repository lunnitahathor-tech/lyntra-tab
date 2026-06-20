"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Settings,
    ArrowLeft,
    ShieldCheck,
    Bell,
    Lock,
    Globe,
    Zap,
    History,
    FileText,
    Sliders,
    Layers,
    Activity,
    Landmark,
    CreditCard,
    CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-[3rem] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-2xl", className)}>
            {children}
        </div>
    );
}

const configSections = [
    { id: 'general', label: 'Estrategia de Deuda', icon: Landmark },
    { id: 'covenants', label: 'Reglas de Covenants', icon: ShieldCheck },
    { id: 'alerts', label: 'Alertas Financieras', icon: Bell },
    { id: 'reporting', label: 'Métricas & Pool', icon: Layers },
    { id: 'security', label: 'Workflows & Aprobación', icon: Lock },
];

export default function ConfiguracionDeudaPage() {
    const router = useRouter();
    const { toast } = useToast();
    const handleBack = () => router.push('/deuda-financiacion');
    const [activeSection, setActiveSection] = useState('general');

    return (
        <div className="min-h-screen bg-white dark:bg-black p-12 custom-scrollbar animate-in fade-in duration-1000 uppercase">
            {/* Header */}
            <div className="mb-16 flex flex-col md:flex-row items-end justify-between gap-10">
                <div className="space-y-4">
                    <Button
                        variant="ghost"
                        onClick={handleBack}
                        className="h-10 px-4 -ml-2 text-slate-500 hover:text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl flex items-center gap-2 group transition-all"
                    >
                        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] font-black tracking-widest text-[#C448FA]">Financiación Estructural</span>
                    </Button>

                    <div className="space-y-2">
                        <div className="flex items-center gap-3 text-[10px] font-black tracking-[0.4em] text-[#C448FA]">
                            <Settings size={14} /> Debt Governance Framework
                        </div>
                        <h1 className="text-6xl font-black italic leading-none tracking-tighter text-slate-800 dark:text-white">
                            Configuración <span className="text-[#C448FA]">Deuda</span>
                        </h1>
                        <p className="px-1 text-[11px] font-black italic tracking-[0.4em] text-slate-500">
                            Financial Policy, Covenant Thresholds & Banking Risk Parameters
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                    <Button 
                        onClick={() => toast("Configuración de deuda actualizada", "success")}
                        className="h-14 px-10 rounded-[1.5rem] bg-[#C448FA] text-white text-[11px] font-black italic tracking-[0.2em] shadow-sm dark:shadow-[0_10px_30px_rgba(196,72,250,0.3)] hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                    >
                        <CheckCircle2 size={18} /> Validar & Guardar
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                {/* Navigation Sidebar */}
                <aside className="xl:col-span-3 space-y-4">
                    {configSections.map((section) => (
                        <button
                            key={section.id}
                            onClick={() => setActiveSection(section.id)}
                            className={cn(
                                "w-full p-6 flex items-center gap-6 rounded-[1.5rem] border transition-all group relative overflow-hidden",
                                activeSection === section.id 
                                    ? "bg-[#C448FA]/10 border-[#C448FA]/20 text-white shadow-xl shadow-sm dark:shadow-[#C448FA]/5" 
                                    : "bg-white/[0.01] border-slate-200 dark:border-white/5 text-slate-600 hover:bg-white/[0.03] hover:border-slate-300 dark:border-white/10 hover:text-slate-400"
                            )}
                        >
                            <section.icon size={20} className={activeSection === section.id ? "text-[#C448FA]" : ""} />
                            <span className="text-[10px] font-black italic tracking-widest">{section.label}</span>
                            {activeSection === section.id && (
                                <motion.div layoutId="activeRule" className="absolute left-0 top-0 bottom-0 w-1 bg-[#C448FA]" />
                            )}
                        </button>
                    ))}
                </aside>

                {/* Content Area */}
                <main className="xl:col-span-9 space-y-12">
                    <PremiumShell className="p-10 lg:p-16 space-y-12 min-h-[600px]">
                        <AnimatePresence mode="wait">
                            {activeSection === 'general' && (
                                <motion.div 
                                    key="general" 
                                    initial={{ opacity: 0, y: 10 }} 
                                    animate={{ opacity: 1, y: 0 }} 
                                    exit={{ opacity: 0, y: -10 }}
                                    className="space-y-12"
                                >
                                    <div className="space-y-6">
                                        <h3 className="text-2xl font-black italic text-slate-800 dark:text-white tracking-tighter">Parámetros de Política Financiera</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-slate-200 dark:border-white/5">
                                            <div className="space-y-6 group">
                                                <div className="flex justify-between items-center bg-white dark:bg-black/40 p-6 rounded-2xl border border-slate-200 dark:border-white/5 group-hover:border-[#C448FA]/20 transition-all">
                                                    <div>
                                                        <h4 className="text-[11px] font-black text-slate-800 dark:text-white italic tracking-widest">Sincronización Pool/CIRBE</h4>
                                                        <p className="text-[8px] font-bold text-slate-700 mt-1 uppercase">Actualización mensual automática de pool bancario</p>
                                                    </div>
                                                    <Switch defaultChecked className="data-[state=checked]:bg-[#C448FA]" />
                                                </div>
                                                <div className="flex justify-between items-center bg-white dark:bg-black/40 p-6 rounded-2xl border border-slate-200 dark:border-white/5 group-hover:border-[#C448FA]/20 transition-all">
                                                    <div>
                                                        <h4 className="text-[11px] font-black text-slate-800 dark:text-white italic tracking-widest">Target Leverage Ratio</h4>
                                                        <p className="text-[8px] font-bold text-slate-700 mt-1 uppercase">Límite superior de apalancamiento objetivo</p>
                                                    </div>
                                                    <Badge className="bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-white/50 border-none font-black text-[10px]">3.0 X</Badge>
                                                </div>
                                            </div>
                                            <div className="space-y-6 group">
                                                <div className="flex justify-between items-center bg-white dark:bg-black/40 p-6 rounded-2xl border border-slate-200 dark:border-white/5 group-hover:border-[#C448FA]/20 transition-all">
                                                    <div>
                                                        <h4 className="text-[11px] font-black text-slate-800 dark:text-white italic tracking-widest">Optimización Spreads IA</h4>
                                                        <p className="text-[8px] font-bold text-slate-700 mt-1 uppercase">Sugerir refinanciación si spread &gt; mercado</p>
                                                    </div>
                                                    <Switch defaultChecked className="data-[state=checked]:bg-[#C448FA]" />
                                                </div>
                                                <div className="flex justify-between items-center bg-white dark:bg-black/40 p-6 rounded-2xl border border-slate-200 dark:border-white/5 group-hover:border-[#C448FA]/20 transition-all">
                                                    <div>
                                                        <h4 className="text-[11px] font-black text-slate-800 dark:text-white italic tracking-widest">Horizonte Pool</h4>
                                                        <p className="text-[8px] font-bold text-slate-700 mt-1 uppercase">Días de visión para vencimientos estructurales</p>
                                                    </div>
                                                    <Badge className="bg-[#C448FA]/20 text-[#C448FA] border-none font-black text-[10px]">365 DÍAS</Badge>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-8 bg-gradient-to-r from-indigo-500/5 to-transparent border border-indigo-500/10 rounded-[2rem] flex items-center justify-between">
                                        <div className="flex items-center gap-6">
                                            <div className="h-14 w-14 bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-500">
                                                <Globe size={24} />
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-black italic text-slate-800 dark:text-white tracking-widest italic">Global Debt Fabric Integration</h4>
                                                <p className="text-[9px] font-bold text-slate-600 mt-1 uppercase">Conectar con proveedores de ratings y benchmarks de mercado</p>
                                            </div>
                                        </div>
                                        <Button className="h-10 px-6 border border-indigo-500/20 text-indigo-500 hover:bg-indigo-500 hover:text-white text-[9px] font-black italic rounded-xl transition-all">Conectar</Button>
                                    </div>
                                </motion.div>
                            )}
                            {activeSection !== 'general' && (
                                <motion.div 
                                    key="placeholder" 
                                    initial={{ opacity: 0 }} 
                                    animate={{ opacity: 1 }} 
                                    className="flex flex-col items-center justify-center h-full text-center space-y-6"
                                >
                                    <div className="h-20 w-20 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-800">
                                        <Settings size={32} />
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="text-[11px] font-black tracking-widest text-[#C448FA] italic uppercase">Configuración de Dominio</h3>
                                        <p className="text-[9px] font-bold text-slate-700 uppercase tracking-widest max-w-xs mx-auto">Parámetros avanzados de covenants y reglas GRC en desarrollo.</p>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </PremiumShell>
                </main>
            </div>
        </div>
    );
}
