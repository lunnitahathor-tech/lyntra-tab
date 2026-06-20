"use client";

import React, { useState } from "react";
import {
    Zap,
    Bell,
    Mail,
    MessageSquare,
    Cpu,
    ShieldCheck,
    CheckCircle2,
    Save,
    ExternalLink,
    Code,
    Plus,
    Key,
    Activity,
    Globe,
    ArrowLeft
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/contexts/ToastContext";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function IntegrationsSettingsPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);

    const handleSave = () => {
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            toast("Protocolos de integración sincronizados", "success");
        }, 1500);
    };

    const integrations = [
        { id: 'slack', name: 'Slack Workplace', desc: 'Canales de auditoría y alertas directas', icon: MessageSquare, status: 'Conectado', active: true },
        { id: 'sap', name: 'SAP ERP Bridge', desc: 'Sincronización de asientos contables', icon: Cpu, status: 'Configurar', active: false },
        { id: 'api', name: 'Lyntra REST API', desc: 'Claves de acceso para sistemas externos', icon: Code, status: 'Activo', active: true },
    ];

    return (
        <div className="min-h-screen bg-app p-12 custom-scrollbar animate-in fade-in duration-1000">
            {/* Header Area */}
            <header className="mb-20 flex flex-col md:flex-row items-end justify-between gap-8">
                <div className="space-y-4">
                    <Button
                        variant="ghost"
                        onClick={() => router.push('/configuracion/gobierno-maestros/configuracion')}
                        className="h-10 px-4 -ml-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-xl flex items-center gap-2 group transition-all"
                    >
                        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Panel de Control</span>
                    </Button>

                    <div className="space-y-2">
                        <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-accent">
                            <Zap size={14} /> Nexus Gateway
                        </div>
                        <h1 className="text-6xl font-black uppercase italic leading-none tracking-tighter text-foreground">
                            Integraciones <span className="text-accent">&</span> APIS
                        </h1>
                        <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-muted-foreground">
                            Ecosystem Connectivity & Neural Bridge
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className="text-right hidden xl:block">
                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Latencia Global</p>
                        <span className="text-xs font-black text-emerald-500 italic">24ms (Optimal)</span>
                    </div>
                    <Button 
                        onClick={handleSave}
                        className="h-14 px-10 rounded-[1.5rem] bg-accent text-accent-foreground text-[11px] font-black uppercase italic tracking-[0.2em] shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                    >
                        <Save size={18} /> Sincronizar Nexus
                    </Button>
                </div>
            </header>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                {/* Sidebar Stats Area */}
                <div className="xl:col-span-4 space-y-8">
                    <motion.div 
                        whileHover={{ y: -5 }}
                        className="rounded-[2.5rem] border border-border bg-card p-10 backdrop-blur-3xl relative overflow-hidden group shadow-2xl"
                    >
                        <div className="space-y-8 relative z-10">
                            <div className="h-20 w-20 rounded-[2rem] bg-accent/10 border border-accent/20 flex items-center justify-center">
                                <Zap className="h-10 w-10 text-accent glow-electric" />
                            </div>
                            <div>
                                <h3 className="text-3xl font-black uppercase italic tracking-tighter text-foreground">Lyntra Nexus™</h3>
                                <p className="text-[10px] font-black text-accent uppercase tracking-[0.3em] mt-2 italic">Nodo de Conectividad Grado 9</p>
                            </div>

                            <div className="space-y-6 pt-6 border-t border-border">
                                {integrations.map((int, i) => (
                                    <div key={i} className="flex justify-between items-center">
                                        <div className="flex items-center gap-3">
                                            <div className={cn("h-2 w-2 rounded-full shadow-lg", int.active ? "bg-emerald-500 shadow-emerald-500/20" : "bg-muted-foreground/30")} />
                                            <span className="text-[11px] font-black uppercase tracking-widest text-muted-foreground">{int.name}</span>
                                        </div>
                                        <span className={cn("text-[9px] font-black uppercase tracking-widest italic", int.active ? "text-emerald-500" : "text-amber-500")}>
                                            {int.status}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            <Button className="w-full h-14 rounded-2xl bg-muted border border-border text-foreground hover:bg-muted/80 text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-3 transition-all">
                                <ExternalLink size={16} /> Market Registry
                            </Button>
                        </div>
                        <div className="absolute -bottom-10 -right-10 opacity-5 group-hover:opacity-10 transition-opacity">
                            <Zap size={240} />
                        </div>
                    </motion.div>

                    <div className="p-8 rounded-[2rem] border border-border bg-muted/20 space-y-4">
                        <div className="flex items-center gap-3 text-muted-foreground">
                             <Activity size={14} />
                             <span className="text-[9px] font-black uppercase tracking-widest">Tráfico de Red (24h)</span>
                        </div>
                        <div className="h-20 w-full flex items-end gap-1 px-2">
                             {[40, 60, 45, 90, 65, 30, 85, 45, 70, 95, 60, 40].map((h, i) => (
                                 <div key={i} className="flex-1 bg-accent/30 rounded-t-sm" style={{ height: `${h}%` }} />
                             ))}
                        </div>
                    </div>
                </div>

                {/* Main Config Area */}
                <div className="xl:col-span-8 space-y-12">
                    {/* Notification Protocols */}
                    <div className="space-y-8">
                        <div className="space-y-1 px-2">
                            <h3 className="text-2xl font-black uppercase italic text-foreground tracking-tighter">Protocolos de Alerta</h3>
                            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-accent">Multichannel Sync & Push Registry</p>
                        </div>
                        
                        <div className="grid gap-4">
                            {[
                                { id: 'push', title: "Alertas Neurales", desc: "Notificaciones instantáneas en Lyntra OS", icon: Bell, active: true },
                                { id: 'email', title: "Email Institucional", desc: "Reportes consolidados GRC", icon: Mail, active: true },
                                { id: 'slack_int', title: "Slack Bridge", desc: "Streaming de auditoría en tiempo real", icon: MessageSquare, active: false },
                            ].map((channel) => (
                                <div key={channel.id} className="p-8 rounded-[2.5rem] bg-card border border-border flex items-center justify-between group hover:bg-muted/50 transition-all shadow-lg">
                                    <div className="flex gap-8 items-center">
                                        <div className="h-16 w-16 rounded-[1.5rem] bg-muted flex items-center justify-center border border-border group-hover:border-accent/20 group-hover:bg-accent/10 transition-all">
                                            <channel.icon className="h-8 w-8 text-muted-foreground group-hover:text-accent transition-colors" />
                                        </div>
                                        <div>
                                            <h4 className="text-lg font-black uppercase italic text-foreground leading-none">{channel.title}</h4>
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-2 opacity-70">{channel.desc}</p>
                                        </div>
                                    </div>
                                    <Switch defaultChecked={channel.active} className="data-[state=checked]:bg-accent" />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* AI Connectors */}
                    <div className="space-y-8">
                        <div className="space-y-1 px-2">
                            <h3 className="text-2xl font-black uppercase italic text-foreground tracking-tighter">Cerebros Digitales</h3>
                            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-accent">LLM Matrix & Cognitive Interfaces</p>
                        </div>

                        <div className="grid gap-6">
                            {[
                                { id: 'gemini', name: 'Google Gemini Pro', model: 'gemini-1.5-pro-latest', key: '••••••••••••••••' },
                                { id: 'openai', name: 'OpenAI GPT-4o', model: 'gpt-4o-2024-05-13', key: '' },
                            ].map((ai) => (
                                <div key={ai.id} className="p-10 rounded-[2.5rem] bg-card border border-border group hover:border-accent/30 transition-all shadow-lg">
                                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
                                        <div className="flex gap-8 items-center">
                                            <div className="h-16 w-16 rounded-[1.5rem] bg-muted border border-border flex items-center justify-center group-hover:bg-accent/10 group-hover:border-accent/20">
                                                <Cpu className="h-8 w-8 text-muted-foreground group-hover:text-accent" />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-3">
                                                    <h4 className="text-xl font-black uppercase italic text-foreground tracking-tight">{ai.name}</h4>
                                                    {ai.key && <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[8px] font-black uppercase italic tracking-widest">Active</span>}
                                                </div>
                                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-2">ID: {ai.model}</p>
                                            </div>
                                        </div>
                                        <div className="flex flex-1 max-w-md items-center gap-4">
                                            <div className="relative flex-1">
                                                <Key className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                <Input 
                                                    type="password"
                                                    placeholder="ENTER API KEY"
                                                    className="h-14 w-full rounded-2xl bg-background border-border pl-12 text-[10px] font-mono tracking-[0.3em] uppercase text-accent focus:border-accent/50"
                                                    defaultValue={ai.key}
                                                />
                                            </div>
                                            <Button className="h-14 px-8 rounded-2xl bg-foreground text-background font-black text-[10px] uppercase tracking-[0.2em] hover:scale-105 active:scale-95 transition-all">
                                                Check
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Webhooks Area */}
                    <div className="space-y-8">
                         <div className="space-y-1 px-2">
                             <h3 className="text-2xl font-black uppercase italic text-foreground tracking-tighter">Webhooks de Grupo</h3>
                             <p className="text-[9px] font-black uppercase tracking-[0.3em] text-accent">Event Driven Architecture Hub</p>
                         </div>
                         <div className="rounded-[2.5rem] border border-border overflow-hidden bg-background/20 shadow-2xl">
                             <table className="w-full text-left">
                                 <thead className="bg-muted/50 text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground italic">
                                     <tr>
                                         <th className="px-10 py-6">Endpoint</th>
                                         <th className="px-10 py-6">Trigger</th>
                                         <th className="px-10 py-6 text-right">Status</th>
                                     </tr>
                                 </thead>
                                 <tbody className="divide-y divide-border border-t border-border">
                                     {[
                                         { name: "ERP Bridge", event: "LEDGER_SYNC", active: true },
                                         { name: "Liquidity Alert", event: "CASH_BELOW_THRESHOLD", active: false }
                                     ].map((wh, i) => (
                                         <tr key={i} className="hover:bg-muted/20 transition-colors">
                                             <td className="px-10 py-8">
                                                 <div className="text-sm font-black italic text-foreground">{wh.name}</div>
                                                 <div className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest mt-1">https://api.internal.holding/hooks/v1</div>
                                             </td>
                                             <td className="px-10 py-8">
                                                 <span className="px-3 py-1 rounded-lg bg-accent/10 border border-accent/20 text-accent text-[9px] font-black uppercase italic">{wh.event}</span>
                                             </td>
                                             <td className="px-10 py-8 text-right">
                                                 <Switch defaultChecked={wh.active} className="data-[state=checked]:bg-accent scale-90" />
                                             </td>
                                         </tr>
                                     ))}
                                 </tbody>
                             </table>
                             <div className="p-8 bg-muted/20 border-t border-border">
                                 <Button className="w-full h-14 rounded-2xl bg-muted border border-border text-foreground hover:bg-muted/80 text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-3">
                                     <Plus size={16} /> Registrar Nuevo Punto de Enlace
                                 </Button>
                             </div>
                         </div>
                    </div>
                </div>
            </div>

            <footer className="mt-20 border-t border-border pt-10 flex items-center justify-between text-[9px] font-black uppercase tracking-[0.3em] text-muted-foreground italic">
                <div className="flex items-center gap-8">
                    <span>Nexus Protocol v4.2</span>
                    <span>MTBF: 42,000h</span>
                </div>
                <span>© 2026 Lyntra Global Governance Hub</span>
            </footer>
        </div>
    );
}
