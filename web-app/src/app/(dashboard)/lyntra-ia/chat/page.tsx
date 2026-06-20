"use client";

import React, { useState } from 'react';
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { AIChatInterface } from "./_components/AIChatInterface";
import { ExternalNotifications } from "./_components/ExternalNotifications";
import { Card } from '@/components/ui/card';
import { 
    Sparkles, 
    BrainCircuit, 
    ShieldCheck, 
    Zap, 
    Maximize2, 
    Minimize2,
    Database,
    FileText,
    LayoutDashboard,
    Banknote,
    Mail,
    Calendar,
    Settings
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function AIChatPage() {
    const [isInmersive, setIsInmersive] = useState(false);
    
    return (
        <EnterprisePageTemplate
            title="Lyntra AI: Copiloto Operativo"
            description="Asistente conversacional de alto rendimiento para inteligencia de negocio y ejecución de workflows."
            fullWidth
            noPadding
            headerActions={
                <div className="flex items-center gap-4">
                    <div className="hidden md:flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1E40AF]/10 border border-[#1E40AF]/20">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6] animate-pulse" />
                        <span className="text-[9px] font-black text-[#1E40AF] dark:text-[#60A5FA] uppercase tracking-widest">Contexto: Corporativo Global</span>
                    </div>
                </div>
            }
            breadcrumb={["Inteligencia Artificial", "Copiloto Operativo"]}
        >
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 pb-20 mt-4">

                {/* Main Content Area */}
                <div className="lg:col-span-3 space-y-8">
                    {/* Hero Branding / Vision */}
                    <div className="p-10 rounded-[3rem] bg-gradient-to-br from-[#0B0F1A] to-[#111827] border border-white/5 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#3B82F6]/5 rounded-full blur-[100px] -mr-40 -mt-40 group-hover:bg-[#3B82F6]/10 transition-all duration-1000" />
                        
                        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                            <div className="w-20 h-20 rounded-[2rem] bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                                <BrainCircuit size={32} className="text-[#3B82F6]" />
                            </div>
                            <div className="text-center md:text-left space-y-2">
                                <h1 className="text-2xl font-black text-white uppercase tracking-tight">Lyntra Brain Engine <span className="text-[#3B82F6]">v6.2</span></h1>
                                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest leading-relaxed">
                                    Motor de razonamiento local entrenado para finanzas, tesorería y gestión de activos. 
                                    Sin salida de datos a la nube. 100% Cifrado.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Chat Interface */}
                    <AIChatInterface />
                </div>

                {/* Sidebar Context & Config */}
                <div className="space-y-8">
                    {/* Knowledge Nucleus - THE CORE SOURCES */}
                    <Card className="p-8 bg-white dark:bg-black/40 border-slate-200 dark:border-white/5 backdrop-blur-md rounded-[2.5rem] space-y-6">
                        <div className="flex items-center gap-3">
                            <Database size={20} className="text-[#3B82F6]" />
                            <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest">Núcleo de Conocimiento</h3>
                        </div>
                        
                        <p className="text-[10px] text-slate-500 dark:text-white/30 font-bold uppercase leading-relaxed">
                            Fuentes activas para consulta y cruce de datos en tiempo real.
                        </p>

                        <div className="grid grid-cols-1 gap-3">
                            <SourceItem icon={<LayoutDashboard size={14} />} label="ERP & Contabilidad" active />
                            <SourceItem icon={<Banknote size={14} />} label="Posición Bancaria (PSD2)" active />
                            <SourceItem icon={<FileText size={14} />} label="Gestión Documental" active />
                            <SourceItem icon={<Mail size={14} />} label="Correo & Outlook" />
                            <SourceItem icon={<Calendar size={14} />} label="Calendario Operativo" />
                        </div>
                    </Card>

                    {/* Quick Insights / Strategic Reasoning */}
                    <Card className="p-8 bg-white dark:bg-black/40 border-slate-200 dark:border-white/5 backdrop-blur-md rounded-[2.5rem] space-y-6">
                        <div className="flex items-center gap-3 text-emerald-500">
                            <Sparkles size={20} />
                            <h3 className="text-sm font-black uppercase tracking-widest">Capabilities</h3>
                        </div>
                        <div className="space-y-4">
                            <CapabilityItem 
                                label="Análisis de Caja" 
                                desc="Consolidación de saldos y detección de brechas." 
                            />
                            <CapabilityItem 
                                label="Risk Advisory" 
                                desc="Sugerencia de coberturas FX por volatilidad." 
                            />
                            <CapabilityItem 
                                label="Neural Forecast" 
                                desc="Predicción de flujos a 13 semanas (Local)." 
                            />
                        </div>
                    </Card>

                    {/* External Channels (Relegated to Secondary) */}
                    <div className="pt-4 border-t border-slate-200 dark:border-white/10 opacity-60 hover:opacity-100 transition-opacity">
                        <ExternalNotifications />
                    </div>

                    {/* Privacy & Guarantee */}
                    <div className="p-6 bg-[#3B82F6]/5 border border-[#3B82F6]/10 rounded-[2rem] space-y-4">
                        <div className="flex items-center gap-3 text-[#3B82F6]">
                            <ShieldCheck size={18} />
                            <h4 className="text-[10px] font-black uppercase tracking-widest">Enterprise Guard</h4>
                        </div>
                        <p className="text-[10px] text-slate-500 dark:text-white/40 font-bold uppercase leading-relaxed">
                            Aislamiento total de prompts. Sus datos financieros nunca entrenan modelos públicos.
                        </p>
                    </div>
                </div>

            </div>
        </EnterprisePageTemplate>
    );
}

function SourceItem({ icon, label, active = false }: any) {
    return (
        <div className={cn(
            "flex items-center justify-between p-3 rounded-xl border transition-all",
            active 
                ? "bg-[#3B82F6]/5 border-[#3B82F6]/20 text-slate-800 dark:text-white" 
                : "bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/5 text-slate-400 dark:text-white/20"
        )}>
            <div className="flex items-center gap-3">
                <div className={cn(active ? "text-[#3B82F6]" : "text-slate-400")}>{icon}</div>
                <span className="text-[10px] font-black uppercase tracking-tight">{label}</span>
            </div>
            {active && <div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6] shadow-[0_0_5px_#3B82F6]" />}
        </div>
    );
}

function CapabilityItem({ label, desc }: any) {
    return (
        <div className="space-y-1">
            <p className="text-[10px] font-black text-slate-800 dark:text-white uppercase">{label}</p>
            <p className="text-[9px] text-slate-500 dark:text-white/30 font-bold uppercase leading-snug">{desc}</p>
        </div>
    );
}
