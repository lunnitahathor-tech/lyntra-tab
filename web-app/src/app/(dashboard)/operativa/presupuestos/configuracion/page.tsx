"use client";

import React, { useState } from 'react';
import { useRouter } from "next/navigation";
import { 
    Settings2, 
    ShieldCheck, 
    Bell, 
    Layers, 
    Workflow, 
    Save, 
    Activity,
    Target,
    Zap
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from "@/contexts/ToastContext";

import { T } from "@/shared/components/v2/tokens";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

export default function PresupuestosConfiguracionPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [activeTab, setActiveTab] = useState("general");

    const handleSave = () => {
        toast("Configuración de presupuestos actualizada", "success");
    };

    return (
        <EnterprisePageTemplate
            title="CONFIGURACIÓN GLOBAL"
            description="Parámetros de gobernanza presupuestaria, reglas operativas y umbrales de control GRC."
            breadcrumb={[{ label: "PRESUPUESTOS", href: "/operativa/presupuestos" }, "CONFIGURACIÓN"]}
            headerActions={
                <Button 
                    onClick={handleSave}
                    className="h-11 px-8 rounded-xl bg-[#C448FA] text-white text-[10px] font-bold uppercase tracking-widest hover:scale-105 transition-all flex items-center gap-2"
                >
                    <Save size={18} /> Guardar Cambios
                </Button>
            }
        >
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-12">
                <TabsList className="h-14 w-full bg-white/5 border border-white/10 rounded-xl p-1.5 gap-2 backdrop-blur-3xl flex items-center">
                    {[
                        { id: 'general', label: 'Estructura', icon: Layers },
                        { id: 'thresholds', label: 'Umbrales', icon: Target },
                        { id: 'workflow', label: 'Flujo Trabajo', icon: Workflow },
                        { id: 'notifications', label: 'Alertas', icon: Bell },
                        { id: 'grc', label: 'Compliance', icon: ShieldCheck },
                    ].map((tab) => (
                        <TabsTrigger
                            key={tab.id}
                            value={tab.id}
                            className={cn(
                                "flex-1 h-full rounded-lg transition-all duration-300 gap-3 px-6",
                                "data-[state=active]:bg-[#C448FA]/20 data-[state=active]:text-[#C448FA] text-white/40 border border-transparent data-[state=active]:border-[#C448FA]/30"
                            )}
                        >
                            <tab.icon size={14} />
                            <span className="text-[9px] font-black uppercase tracking-widest">{tab.label}</span>
                        </TabsTrigger>
                    ))}
                </TabsList>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                    >
                        <TabsContent value="general" className="mt-0">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                                <div className="p-10 rounded-2xl border border-white/5 bg-white/[0.02] space-y-8">
                                    <div className="space-y-1">
                                        <h3 className="text-xl font-black uppercase italic text-white tracking-tighter">Categorías Base</h3>
                                        <p className="text-[9px] font-black uppercase tracking-widest text-[#C448FA]">Taxonomía de gastos corporativos</p>
                                    </div>
                                    <div className="space-y-4">
                                        {['Personal & HR', 'Cloud & Infra', 'Licencias SaaS', 'Marketing & Eventos', 'Mantenimiento'].map((cat, i) => (
                                            <div key={i} className="p-4 rounded-xl bg-white/[0.01] border border-white/5 flex items-center justify-between group hover:border-white/10 transition-all">
                                                <span className="text-[10px] font-bold uppercase tracking-widest text-white/70">{cat}</span>
                                                <Switch defaultChecked className="data-[state=checked]:bg-[#C448FA]" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="p-10 rounded-2xl border border-white/5 bg-white/[0.02] space-y-8">
                                    <div className="space-y-1">
                                        <h3 className="text-xl font-black uppercase italic text-white tracking-tighter">Divisa y Conversión</h3>
                                        <p className="text-[9px] font-black uppercase tracking-widest text-[#C448FA]">Normalización Matrix v5.2</p>
                                    </div>
                                    <div className="space-y-6">
                                        <div className="space-y-2 px-1">
                                            <Label className="text-[9px] font-black text-white/40 uppercase tracking-widest">Divisa de Consolidación</Label>
                                            <Input defaultValue="EURO (EUR)" className="h-12 bg-black border-white/10 text-[10px] font-bold text-[#C448FA] tracking-widest italic" />
                                        </div>
                                        <div className="space-y-2 px-1">
                                            <Label className="text-[9px] font-black text-white/40 uppercase tracking-widest">Tolerancia Decimal</Label>
                                            <Input defaultValue="2" type="number" className="h-12 bg-black border-white/10 text-[10px] font-bold text-[#C448FA]" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="thresholds" className="mt-0">
                            <div className="p-12 rounded-2xl border border-white/5 bg-white/[0.02] space-y-12">
                                <div className="space-y-1 text-center max-w-xl mx-auto">
                                    <h3 className="text-2xl font-black uppercase italic text-white tracking-tighter">Umbrales de Control Operativo</h3>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-[#C448FA]">Logic Auto-block & Early Warning Protocol</p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                                    <div className="p-8 rounded-[2rem] bg-black/40 border border-white/5 space-y-6">
                                        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                                            <span className="text-white/40 italic text-left">Alerta de Consumo</span>
                                            <span className="text-amber-500">80% EJECUTADO</span>
                                        </div>
                                        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                                            <div className="h-full w-[80%] bg-amber-500 rounded-full shadow-[0_0_10px_rgba(245,158,11,0.3)]" />
                                        </div>
                                        <p className="text-[9px] font-bold text-white/40 uppercase leading-relaxed tracking-wider text-left italic">
                                            El sistema lanzará una notificación push a los responsables de área al alcanzar este porcentaje de consumo mensual.
                                        </p>
                                    </div>
                                    <div className="p-8 rounded-[2rem] bg-black/40 border border-rose-500/10 space-y-6">
                                        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                                            <span className="text-white/40 italic text-left">Bloqueo de Gasto</span>
                                            <span className="text-rose-500">100% EJECUTADO</span>
                                        </div>
                                        <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                                            <div className="h-full w-[100%] bg-rose-500 rounded-full shadow-[0_0_10px_rgba(244,63,94,0.3)]" />
                                        </div>
                                        <p className="text-[9px] font-bold text-white/40 uppercase leading-relaxed tracking-wider text-left italic">
                                            Lyntra bloqueará nuevas facturas u órdenes de compra a menos que se autorice una desviación por GRC Board.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="workflow" className="mt-0">
                            <div className="p-12 rounded-2xl border border-[#C448FA]/20 bg-gradient-to-br from-[#C448FA]/5 to-transparent">
                                 <div className="flex flex-col lg:flex-row gap-20 items-center">
                                     <div className="flex-1 space-y-8">
                                         <div className="h-20 w-20 rounded-2xl bg-[#C448FA]/10 border border-[#C448FA]/20 flex items-center justify-center">
                                             <Workflow className="text-[#C448FA]" size={32} />
                                         </div>
                                         <div className="space-y-4">
                                             <h3 className="text-4xl font-black italic tracking-tighter text-white uppercase leading-none">Cadena de <br/><span className="text-[#C448FA]">Autorización</span></h3>
                                             <p className="text-[11px] font-bold text-white/40 uppercase tracking-widest leading-relaxed max-w-sm italic">
                                                 Configure la jerarquía de aprobación para planes anuales y desviaciones por encima del umbral establecido.
                                              </p>
                                         </div>
                                         <div className="flex items-center gap-4">
                                             <Switch className="data-[state=checked]:bg-[#C448FA]" defaultChecked />
                                             <Label className="text-[10px] font-black text-white uppercase tracking-widest italic">Activar Aprobación Multi-nivel</Label>
                                         </div>
                                     </div>
                                     <div className="flex-1 w-full space-y-4">
                                         {[
                                             { role: 'Responsable de Área', level: 'Nivel 01', status: 'Obligatorio' },
                                             { role: 'CFO / Controller Group', level: 'Nivel 02', status: 'Obligatorio' },
                                             { role: 'Governance & GRC Board', level: 'Nivel 03', status: 'Desviación > 12%' },
                                         ].map((lvl, i) => (
                                             <div key={i} className="p-6 rounded-2xl bg-black/60 border border-white/5 flex items-center justify-between group hover:border-[#C448FA]/30 transition-all">
                                                 <div className="flex items-center gap-6">
                                                     <span className="text-xl font-black italic text-[#C448FA] opacity-30 group-hover:opacity-100 transition-opacity">{lvl.level.slice(-2)}</span>
                                                     <p className="text-[11px] font-black text-white uppercase tracking-tighter">{lvl.role}</p>
                                                 </div>
                                                 <Badge variant="outline" className="text-[8px] font-black uppercase text-white/30 border-white/10">{lvl.status}</Badge>
                                             </div>
                                         ))}
                                     </div>
                                 </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="grc" className="mt-0">
                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                 {[
                                     { title: 'Trazabilidad Inyectada', status: 'ACTIVO', icon: Activity },
                                     { title: 'Inmutabilidad SAP', status: 'VERIFICADO', icon: ShieldCheck },
                                     { title: 'IA Brain Engine v5', status: 'ONLINE', icon: Zap },
                                 ].map((item, i) => (
                                     <div key={i} className="p-10 rounded-[2.5rem] bg-white/[0.02] border border-white/5 space-y-8 group hover:scale-[1.02] transition-transform">
                                         <item.icon className="text-[#C448FA]" size={28} />
                                         <div className="space-y-2 px-1 text-left">
                                             <h5 className="text-xl font-black italic text-white uppercase tracking-tighter text-left">{item.title}</h5>
                                             <Badge className="bg-emerald-500/10 text-emerald-400 border-none font-black text-[9px] uppercase tracking-widest">{item.status}</Badge>
                                         </div>
                                     </div>
                                 ))}
                             </div>
                        </TabsContent>
                    </motion.div>
                </AnimatePresence>
            </Tabs>

            <footer className="mt-24 pt-12 border-t border-white/5 flex items-center justify-between text-[8px] font-black uppercase tracking-[0.4em] text-white/30 italic">
                <div className="flex items-center gap-12">
                    <span>Protocolo: Lyntra-GRC-V5.2</span>
                    <span>Latencia: 4ms</span>
                </div>
                <span>© 2026 Lyntra Global Compliance Matrix</span>
            </footer>
        </EnterprisePageTemplate>
    );
}
