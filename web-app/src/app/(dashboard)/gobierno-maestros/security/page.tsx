"use client";

import React, { useState, useEffect } from "react";
import {
    ShieldAlert,
    ShieldCheck,
    ShieldX,
    Lock,
    Fingerprint,
    History,
    RefreshCcw,
    AlertTriangle,
    CheckCircle2,
    Activity,
    Shield,
    Key
} from "lucide-react";
import { ActiveUsersGrid } from "@/components/settings/ActiveUsersGrid";
import { AuditLogTable } from "@/components/settings/AuditLogTable";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function SecuritySettingsPage() {
    const { user } = useAuth();
    const { toast } = useToast();
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const fetchSecurityData = async () => {
        if (!user?.id) return;
        setLoading(true);
        try {
            const res = await fetch('/api/settings/security', {
                headers: {
                    'Authorization': `Bearer session_${user.id}_${Date.now()}`
                }
            });
            const result = await res.json();
            if (result.success) {
                setData(result.data);
            }
        } catch (error) {
            toast("Error sincronizando logs de seguridad", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSecurityData();
    }, [user?.id]);

    const handleAction = (action: string) => {
        toast(`Acción ${action} registrada por protocolo`, "success");
    };

    const securityStats = [
        { label: "IPs Bloqueadas", value: data?.blocked_ips || 0, color: "text-rose-500", icon: ShieldX },
        { label: "Alertas Activas", value: data?.active_alerts || 0, color: "text-amber-500", icon: AlertTriangle },
        { label: "Consultas SQL", value: "3.2k", color: "text-emerald-500", icon: History },
        { label: "Uptime Firewall", value: "99.9%", color: "text-[#C448FA]", icon: ShieldCheck }
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
            {/* Header Area */}
            <div className="flex items-center justify-between mb-2">
                <div className="space-y-1">
                    <h1 className="text-4xl font-black text-slate-800 dark:text-white uppercase tracking-tighter italic flex items-center gap-3">
                        <Shield className="h-8 w-8 text-[#C448FA]" />
                        Seguridad & <span className="text-[#C448FA]">Gobernanza</span>
                    </h1>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500 italic px-1">
                        Protocolos de protección y trazabilidad institucional
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <div className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-sm dark:shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">Firewall Activo</span>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {securityStats.map((stat, i) => (
                    <div key={i} className="p-8 rounded-[2.5rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-300 dark:border-white/10 backdrop-blur-3xl group hover:border-[#C448FA]/30 transition-all">
                        <div className="flex items-center gap-5">
                            <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center bg-slate-100 dark:bg-white/5 group-hover:bg-slate-200 dark:bg-white/10 transition-colors", stat.color)}>
                                <stat.icon className="h-5 w-5" />
                            </div>
                            <div>
                                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-500">{stat.label}</h4>
                                <p className="text-2xl font-black italic tracking-tighter text-slate-800 dark:text-white">{stat.value}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                {/* Control de Acceso y Sesiones */}
                <div className="xl:col-span-8 space-y-8">
                    <div className="bg-slate-50 dark:bg-white/[0.02] border border-slate-300 dark:border-white/10 rounded-[3rem] p-8 backdrop-blur-3xl shadow-2xl overflow-hidden relative group">
                        <div className="flex items-center justify-between mb-8 relative z-10">
                            <div className="flex items-center gap-4">
                                <div className="p-4 rounded-2xl bg-gradient-to-br from-white/5 to-transparent border border-slate-300 dark:border-white/10">
                                    <Lock size={24} className="text-[#C448FA]" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tighter leading-none">Nodos de Acceso Activos</h3>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-2 italic">Monitoreo de sesiones en tiempo real</p>
                                </div>
                            </div>
                            <button onClick={fetchSecurityData} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-[10px] font-black uppercase tracking-widest text-[#C448FA] hover:bg-slate-200 dark:bg-white/10 transition-all">
                                <RefreshCcw size={12} className={cn(loading && "animate-spin")} /> Actualizar Radar
                            </button>
                        </div>
                        <div className="relative z-10 rounded-[2rem] border border-slate-200 dark:border-white/5 bg-white dark:bg-black/40 overflow-hidden px-2">
                             <ActiveUsersGrid sessions={data?.sessions || []} />
                        </div>
                    </div>

                    <div className="bg-slate-50 dark:bg-white/[0.02] border border-slate-300 dark:border-white/10 rounded-[3rem] p-8 backdrop-blur-3xl shadow-2xl overflow-hidden relative group">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="p-4 rounded-2xl bg-gradient-to-br from-white/5 to-transparent border border-slate-300 dark:border-white/10">
                                <History size={24} className="text-indigo-400" />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tighter leading-none">Zona de Fallos</h3>
                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-2 italic">Registro de errores y excepciones del sistema</p>
                            </div>
                        </div>
                        <div className="relative z-10 rounded-[2rem] border border-slate-200 dark:border-white/5 bg-white dark:bg-black/40 overflow-hidden">
                             <AuditLogTable logs={data?.errors || []} />
                        </div>
                    </div>
                </div>

                {/* Zona de Protocolos / Firewall */}
                <div className="xl:col-span-4 space-y-8">
                    <div className="bg-white text-black rounded-[2.5rem] p-10 shadow-2xl overflow-hidden relative group">
                        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                            <Fingerprint size={120} />
                        </div>
                        <h3 className="text-2xl font-black uppercase tracking-tighter italic text-[#C448FA] relative z-10">Protocolo MFA</h3>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-black/40 mb-10 relative z-10 italic">Biometría Multinodo Hardened</p>
                        
                        <div className="space-y-6 relative z-10">
                            <div className="flex items-center justify-between p-5 rounded-2xl bg-white dark:bg-black/5 border border-black/10">
                                <div>
                                    <h5 className="text-[10px] font-black uppercase text-[#C448FA]">MFA Requerido</h5>
                                    <p className="text-[8px] font-black uppercase text-black/40 tracking-widest mt-1">Nivel 9 mandatorio</p>
                                </div>
                                <div className="h-7 w-12 rounded-full bg-[#C448FA] relative flex items-center px-1 cursor-pointer">
                                    <div className="h-5 w-5 rounded-full bg-white absolute right-1 shadow-lg" />
                                </div>
                            </div>
                            <p className="text-[9px] font-bold text-black/40 uppercase leading-relaxed tracking-tight px-1">
                                El despliegue global del protocolo MFA forzará la revalidación de credenciales en todos los terminales.
                            </p>
                            <button className="w-full py-5 rounded-[1.5rem] bg-white dark:bg-black text-slate-800 dark:text-white font-black text-[10px] uppercase tracking-[0.2em] shadow-xl hover:scale-[1.02] active:scale-95 transition-all">
                                Aplicar Regla Global
                            </button>
                        </div>
                    </div>

                    <div className="p-8 rounded-[3rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-300 dark:border-white/10">
                        <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-6 px-1 flex items-center gap-3">
                            <ShieldAlert size={14} className="text-rose-500" /> Intentos de Intrusión
                        </h3>
                        <div className="space-y-4">
                            {(data?.failed_logins || []).slice(0, 5).map((attempt: any, i: number) => (
                                <div key={i} className="flex items-center justify-between p-5 rounded-3xl bg-white dark:bg-black/40 border border-slate-200 dark:border-white/5 group hover:border-rose-500/30 transition-all">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-500 border border-rose-500/20">
                                            <AlertTriangle className="h-4 w-4" />
                                        </div>
                                        <div className="text-left">
                                            <h5 className="text-[10px] font-black uppercase text-slate-800 dark:text-white tracking-widest">{attempt.identifier}</h5>
                                            <p className="text-[8px] font-bold text-slate-500 uppercase mt-1">{attempt.ip_address}</p>
                                        </div>
                                    </div>
                                    <span className="text-[8px] font-black uppercase text-rose-500 bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/20">
                                        BLOQUEADO
                                    </span>
                                </div>
                            ))}
                            {(!data?.failed_logins || data.failed_logins.length === 0) && (
                                <div className="py-12 text-center bg-slate-50 dark:bg-white/[0.02] rounded-[3rem] border border-dashed border-slate-300 dark:border-white/10 flex flex-col items-center">
                                    <CheckCircle2 className="h-8 w-8 text-emerald-500/40 mb-3" />
                                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-600">Perímetro Seguro</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
