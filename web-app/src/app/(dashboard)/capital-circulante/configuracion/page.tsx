"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Settings,
    ArrowLeft,
    ShieldCheck,
    AlertTriangle,
    Bell,
    Lock,
    Cpu,
    Zap,
    History,
    FileText,
    TrendingUp,
    CheckCircle2,
    Sliders,
    Globe,
    Layers,
    Activity,
    Users,
    CreditCard
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/contexts/ToastContext";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Shell } from "@/shared/components/v2/Shell";

const configSections = [
    { id: 'general', label: 'Defaults Operativos', icon: Sliders },
    { id: 'risk', label: 'Umbrales de Riesgo', icon: ShieldCheck },
    { id: 'alerts', label: 'Alertas & GRC', icon: Bell },
    { id: 'integrations', label: 'Conectividad ERP', icon: Globe },
    { id: 'security', label: 'Permisos & Workflow', icon: Lock },
];

export default function ConfiguracionCirculantePage() {
    const router = useRouter();
    const { toast } = useToast();
    const handleBack = () => router.push('/capital-circulante');
    const [activeSection, setActiveSection] = useState('general');

    return (
        <EnterprisePageTemplate
            title="Configuración Circulante"
            description="EcoStream Energy · Governance Rules & Risk Thresholds · Abr 2026"
            breadcrumb={["Circulante", "Configuración"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">DSO Target</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">45 DÍAS</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Smart Defaults</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">ACTIVO (IA)</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">Horizonte</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">90 DÍAS</div>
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
                        onClick={() => toast("Configuración guardada correctamente", "success")}
                        className="h-12 px-8 rounded-xl bg-[#BC13FE] text-white text-[10px] font-black uppercase italic tracking-widest shadow-lg shadow-[#BC13FE]/20 hover:scale-105 transition-all"
                    >
                        <CheckCircle2 size={16} className="mr-2" /> Guardar Cambios
                    </Button>
                </div>
            }
        >
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                {/* Navigation Sidebar */}
                <aside className="xl:col-span-3 space-y-3">
                    <nav className="p-2 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-2xl backdrop-blur-3xl">
                        {configSections.map((section) => (
                            <button
                                key={section.id}
                                onClick={() => setActiveSection(section.id)}
                                className={cn(
                                    "w-full p-5 flex items-center gap-5 rounded-xl transition-all group relative overflow-hidden",
                                    activeSection === section.id 
                                        ? "bg-white dark:bg-white/10 text-slate-900 dark:text-white shadow-sm" 
                                        : "hover:bg-white/50 dark:hover:bg-white/5 text-slate-500 hover:text-slate-800 dark:hover:text-white"
                                )}
                            >
                                <section.icon size={18} className={activeSection === section.id ? "text-[#BC13FE]" : "text-slate-400"} />
                                <span className="text-[10px] font-black uppercase tracking-widest">{section.label}</span>
                                {activeSection === section.id && (
                                    <motion.div layoutId="activeRule" className="absolute left-0 top-0 bottom-0 w-1 bg-[#BC13FE]" />
                                )}
                            </button>
                        ))}
                    </nav>
                </aside>

                {/* Content Area */}
                <main className="xl:col-span-9">
                    <Shell className="p-10 lg:p-16 space-y-12 min-h-[600px] border-[#BC13FE]/10">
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
                                        <h3 className="text-2xl font-black italic text-slate-800 dark:text-white tracking-tighter uppercase">Parámetros Operativos por Defecto</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-slate-200 dark:border-white/5">
                                            <div className="space-y-6">
                                                <div className="flex justify-between items-center bg-slate-50 dark:bg-black/40 p-6 rounded-2xl border border-slate-200 dark:border-white/5 hover:border-[#BC13FE]/20 transition-all group">
                                                    <div>
                                                        <h4 className="text-[11px] font-black text-slate-800 dark:text-white uppercase italic tracking-widest group-hover:text-[#BC13FE] transition-colors">Workflow de Impagos IA</h4>
                                                        <p className="text-[8px] font-bold text-slate-500 mt-1 uppercase tracking-tight">Activar reclamación automática de facturas &gt; 15 días</p>
                                                    </div>
                                                    <Switch className="data-[state=checked]:bg-[#BC13FE]" />
                                                </div>
                                                <div className="flex justify-between items-center bg-slate-50 dark:bg-black/40 p-6 rounded-2xl border border-slate-200 dark:border-white/5 hover:border-[#BC13FE]/20 transition-all group">
                                                    <div>
                                                        <h4 className="text-[11px] font-black text-slate-800 dark:text-white uppercase italic tracking-widest group-hover:text-[#BC13FE] transition-colors">DSO Target Corporativo</h4>
                                                        <p className="text-[8px] font-bold text-slate-500 mt-1 uppercase tracking-tight">Límite de alerta para DSO consolidado (Default: 45D)</p>
                                                    </div>
                                                    <Badge className="bg-white dark:bg-white/5 text-slate-900 dark:text-white/70 border-slate-200 dark:border-white/10 font-black text-[10px]">45 DÍAS</Badge>
                                                </div>
                                            </div>
                                            <div className="space-y-6">
                                                <div className="flex justify-between items-center bg-slate-50 dark:bg-black/40 p-6 rounded-2xl border border-slate-200 dark:border-white/5 hover:border-[#BC13FE]/20 transition-all group">
                                                    <div>
                                                        <h4 className="text-[11px] font-black text-slate-800 dark:text-white uppercase italic tracking-widest group-hover:text-[#BC13FE] transition-colors">Bloqueo por Límite</h4>
                                                        <p className="text-[8px] font-bold text-slate-500 mt-1 uppercase tracking-tight">Impedir nuevas operaciones si el riesgo &gt; Límite V2</p>
                                                    </div>
                                                    <Switch defaultChecked className="data-[state=checked]:bg-[#BC13FE]" />
                                                </div>
                                                <div className="flex justify-between items-center bg-slate-50 dark:bg-black/40 p-6 rounded-2xl border border-slate-200 dark:border-white/5 hover:border-[#BC13FE]/20 transition-all group">
                                                    <div>
                                                        <h4 className="text-[11px] font-black text-slate-800 dark:text-white uppercase italic tracking-widest group-hover:text-[#BC13FE] transition-colors">Horizonte de Previsión</h4>
                                                        <p className="text-[8px] font-bold text-slate-500 mt-1 uppercase tracking-tight">Días de proyección por defecto en dashboard</p>
                                                    </div>
                                                    <Badge className="bg-[#BC13FE]/10 text-[#BC13FE] border-none font-black text-[10px]">90 DÍAS</Badge>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-8 bg-gradient-to-r from-[#BC13FE]/5 to-transparent border border-[#BC13FE]/10 rounded-[2.5rem] flex items-center justify-between group hover:border-[#BC13FE]/30 transition-all">
                                        <div className="flex items-center gap-6">
                                            <div className="h-14 w-14 bg-[#BC13FE]/10 rounded-2xl flex items-center justify-center text-[#BC13FE] shadow-sm">
                                                <Zap size={24} />
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-black italic text-slate-800 dark:text-white tracking-widest uppercase">Smart Defaults Engine</h4>
                                                <p className="text-[9px] font-bold text-slate-500 mt-1 uppercase tracking-wider">Optimizar umbrales dinámicamente según histórico operativo</p>
                                            </div>
                                        </div>
                                        <Button className="h-12 px-8 border border-[#BC13FE]/20 bg-white dark:bg-white/5 text-[#BC13FE] hover:bg-[#BC13FE] hover:text-white text-[10px] font-black uppercase italic rounded-xl transition-all shadow-sm">Activar IA</Button>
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
                                    <div className="h-20 w-20 rounded-[2rem] bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-400">
                                        <Sliders size={32} />
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="text-[12px] font-black tracking-widest text-[#BC13FE] italic uppercase">Sección Restringida</h3>
                                        <p className="text-[10px] font-bold text-slate-700 dark:text-slate-500 uppercase tracking-widest max-w-xs mx-auto leading-relaxed">Esta sección de gobernanza avanzada está disponible bajo demanda del administrador GRC.</p>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </Shell>
                </main>
            </div>
        </EnterprisePageTemplate>
    );
}
