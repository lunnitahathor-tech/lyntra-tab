"use client";

import React from "react";
import { IAMUser } from "@/types/iam";
import { 
    MessageSquare, Bell, UserCheck, Clock, ShieldAlert,
    ExternalLink, Sparkles, UserPlus, Send, Check
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";

interface PresenceTabProps {
    user: IAMUser;
    onChange: (field: keyof IAMUser, value: any) => void;
}

export function PresenceTab({ user, onChange }: PresenceTabProps) {
    const handleMetadataChange = (field: string, value: any) => {
        onChange("metadata", { ...user.metadata, [field]: value });
    };

    const statusOptions = [
        { id: "ACTIVE", label: "Activo / Online", color: "bg-emerald-500", desc: "Disponible en el Nexus" },
        { id: "AWAY", label: "Ausente", color: "bg-amber-500", desc: "Fuera del escritorio" },
        { id: "DND", label: "No Molestar", color: "bg-rose-500", desc: "Silenciar alertas operativas" }
    ];

    const currentStatus = user.status || "ACTIVE";
    const userAccentColor = user.accent_color || "#7c5cfc";

    return (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {/* Presence Status */}
            <section className="xl:col-span-1 space-y-6">
                <div className="p-8 rounded-[2rem] border border-border bg-surf backdrop-blur-xl space-y-6 shadow-md">
                    <div className="flex items-center gap-2 border-b border-border pb-4">
                        <UserCheck size={14} className="text-primary" />
                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-prim">Estado en Tiempo Real</h4>
                    </div>

                    <div className="space-y-3">
                         {statusOptions.map((opt) => (
                             <button
                                key={opt.id}
                                onClick={() => onChange("status", opt.id)}
                                className={cn(
                                    "w-full flex items-center justify-between p-4 rounded-2xl border transition-all active:scale-[0.98] group",
                                    currentStatus === opt.id 
                                        ? "bg-primary/5 border-primary/20 text-prim shadow-lg" 
                                        : "bg-surf-2 border-border text-sec hover:border-primary/20 hover:bg-surf"
                                )}
                             >
                                <div className="flex items-center gap-4">
                                     <div className={cn("h-2.5 w-2.5 rounded-full shadow-sm", opt.color, currentStatus === opt.id && "animate-pulse")} />
                                     <div className="text-left">
                                         <p className="text-[11px] font-black tracking-tight uppercase italic text-prim">{opt.label}</p>
                                         <p className="text-[7.5px] font-bold text-sec uppercase tracking-widest opacity-60">{opt.desc}</p>
                                     </div>
                                </div>
                                {currentStatus === opt.id && <div className="h-4 w-4 bg-emerald-500 rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/40"><Check size={10} strokeWidth={4} className="text-white" /></div>}
                             </button>
                         ))}
                    </div>

                    <div className="p-4 rounded-xl bg-surf-2 border border-border space-y-3">
                         <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-emerald-500">
                             <Sparkles size={12} /> Lyntra Pulse
                         </div>
                         <p className="text-[8px] font-medium text-sec uppercase leading-relaxed tracking-wider">
                            Tu estado sincroniza el canal de presencia en tiempo real para todos los operadores de tu unidad.
                         </p>
                    </div>
                </div>
            </section>

            {/* Chat Preview & Identity */}
            <section className="xl:col-span-2 space-y-6">
                <div className="p-8 rounded-[2rem] border border-border bg-surf backdrop-blur-xl h-full space-y-8 shadow-md">
                    <div className="flex items-center justify-between border-b border-border pb-4">
                        <div className="flex items-center gap-3">
                            <MessageSquare size={14} className="text-primary" />
                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-prim">Identidad en el Chat Interno</h4>
                        </div>
                        <button className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-primary hover:underline">
                            Ir a Mis Conversaciones
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <div className="space-y-6">
                            <h5 className="text-[10px] font-black uppercase tracking-widest text-mut flex items-center gap-2 italic">
                                <UserPlus size={12} /> Preview Mensaje
                            </h5>
                            
                            {/* Mock Chat Message */}
                            <div className="space-y-4 p-6 rounded-2xl bg-surf-2 border border-border relative shadow-sm">
                                <div className="flex items-start gap-4">
                                    <div 
                                        className="h-10 w-10 rounded-xl flex items-center justify-center font-black text-xs text-on-accent flex-shrink-0 shadow-lg"
                                        style={{ backgroundColor: userAccentColor }}
                                    >
                                        {user.full_name?.charAt(0)}
                                    </div>
                                    <div className="space-y-1 content-center">
                                        <div className="flex items-center gap-2">
                                            <span 
                                                className="text-[11px] font-black italic tracking-tight uppercase"
                                                style={{ color: userAccentColor }}
                                            >
                                                {user.full_name}
                                            </span>
                                            <span className="text-[7px] font-black text-mut uppercase tracking-widest">Hace 2 min</span>
                                        </div>
                                        <div className="text-[11px] font-medium text-prim bg-surf p-2.5 rounded-lg border border-border leading-relaxed">
                                            Nexus: He actualizado los umbrales de liquidez para el trimestre. Revisad el análisis consolidado.
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 mt-4 px-1">
                                    <div className="h-5 w-5 rounded-md bg-surf-2 border border-border flex items-center justify-center text-sec hover:text-prim cursor-pointer transition-colors shadow-sm"><MessageSquare size={10}/></div>
                                    <div className="h-5 w-5 rounded-md bg-surf-2 border border-border flex items-center justify-center text-sec hover:text-prim cursor-pointer transition-colors shadow-sm"><Sparkles size={10}/></div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-8">
                             <div className="space-y-6">
                                <h5 className="text-[10px] font-black uppercase tracking-widest text-mut flex items-center gap-2 italic opacity-60">
                                    <Bell size={12} /> Configuración de Avisos
                                </h5>

                                <div className="space-y-5">
                                    {[
                                        { id: "chat_sound", label: "Alertas de Sonido", desc: "Emitir pulso al recibir mensajes" },
                                        { id: "chat_preview", label: "Vista Previa Nexus", desc: "Mostrar fragmentos en la barra lateral" },
                                        { id: "chat_mention", label: "Menciones Directas", desc: "Destacar con mi color personal" }
                                    ].map((pref) => (
                                        <div key={pref.id} className="flex items-center justify-between p-1">
                                            <div className="space-y-0.5">
                                                <p className="text-[11px] font-black text-prim uppercase italic tracking-tighter">{pref.label}</p>
                                                <p className="text-[8px] font-bold text-sec uppercase tracking-widest opacity-60">{pref.desc}</p>
                                            </div>
                                            <Switch 
                                                checked={user.metadata?.[pref.id] ?? true}
                                                onCheckedChange={(checked) => handleMetadataChange(pref.id, checked)}
                                                className="data-[state=checked]:bg-primary"
                                            />
                                        </div>
                                    ))}
                                </div>
                             </div>

                             <button className="w-full h-12 rounded-xl bg-primary/10 border border-primary/20 text-primary text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-primary/20 transition-all active:scale-95 group shadow-sm">
                                <Send size={14} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                                Probar Canal de Comunicación
                             </button>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
