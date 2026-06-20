"use client";

import React from "react";
import { IAMUser, ActiveSession } from "@/types/iam";
import { 
    Shield, ShieldCheck, Key, Smartphone, Laptop, Globe, 
    Monitor, LogOut, ChevronRight, AlertCircle, Fingerprint, Lock
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";

interface SecurityTabProps {
    user: IAMUser;
    onChange?: (field: keyof IAMUser, value: any) => void;
}

export function SecurityTab({ user, onChange }: SecurityTabProps) {
    const safeOnChange = onChange || (() => undefined);

    const handleMetadataChange = (field: string, value: any) => {
        safeOnChange("metadata", { ...user.metadata, [field]: value });
    };

    const sessions = (user as any).sessions as ActiveSession[] || [];

    return (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {/* MFA & Passwords */}
            <section className="space-y-6">
                <div className="p-8 rounded-[2.5rem] border border-border bg-surf backdrop-blur-xl space-y-8 shadow-md relative overflow-hidden">
                    <div className="flex items-center gap-3 border-b border-border pb-6">
                        <Lock size={16} className="text-primary" />
                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-prim">Autenticación Avanzada</h4>
                    </div>

                    <div className="space-y-6">
                        <div className="flex items-center justify-between p-6 rounded-2xl bg-primary/5 border border-primary/20">
                            <div className="flex items-center gap-4">
                                <div className="h-10 w-10 rounded-xl bg-primary text-on-accent flex items-center justify-center shadow-lg shadow-primary/20">
                                    <Fingerprint size={20} />
                                </div>
                                <div className="space-y-0.5">
                                    <p className="text-[11px] font-black text-prim uppercase italic tracking-tighter">Multi-Factor (2FA/MFA)</p>
                                    <p className="text-[8px] font-bold text-sec uppercase tracking-widest opacity-60">Status: {user.mfa_enabled ? "PROTEGIDO" : "RIESGO DETECTADO"}</p>
                                </div>
                            </div>
                            <Switch 
                                checked={user.mfa_enabled}
                                onCheckedChange={(val) => safeOnChange("mfa_enabled" as any, val)}
                                className="data-[state=checked]:bg-emerald-500"
                            />
                        </div>

                        <div className="space-y-4">
                            <button className="w-full flex items-center justify-between p-5 rounded-2xl border border-border bg-surf-2 hover:border-primary/40 transition-all group">
                                <div className="flex items-center gap-4">
                                    <div className="h-8 w-8 rounded-lg bg-surf border border-border flex items-center justify-center text-sec">
                                        <Key size={14} />
                                    </div>
                                    <p className="text-[9px] font-black text-prim uppercase tracking-widest">Rotar Credencial / Password</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-[7px] font-bold text-mut uppercase">Expira en {90 - (user.password_age_days || 0)} días</span>
                                    <ChevronRight size={14} className="text-mut group-hover:translate-x-1 transition-transform" />
                                </div>
                            </button>
                        </div>
                    </div>

                    <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/10 flex items-start gap-3">
                        <AlertCircle size={14} className="text-amber-500 flex-shrink-0" />
                        <p className="text-[8px] font-bold text-sec uppercase leading-relaxed tracking-wider italic">
                            Nexus Security: Recomendamos activar 2FA para operar en módulos críticos de Tesorería (Pagos / Límites).
                        </p>
                    </div>
                </div>
            </section>

            {/* Active Sessions */}
            <section className="space-y-6">
                <div className="p-8 rounded-[2.5rem] border border-border bg-surf backdrop-blur-xl space-y-8 shadow-md">
                    <div className="flex items-center justify-between border-b border-border pb-6">
                        <div className="flex items-center gap-3">
                            <Monitor size={16} className="text-primary" />
                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-prim">Sesiones de Red Activas</h4>
                        </div>
                        <span className="text-[8px] font-black text-primary uppercase bg-primary/10 px-2 py-1 rounded-md border border-primary/20">
                            {sessions.length} Dispositivo{sessions.length !== 1 ? 's' : ''}
                        </span>
                    </div>

                    <div className="space-y-3">
                        {sessions.map((session) => (
                            <div key={session.id} className="p-5 rounded-2xl bg-surf-2 border border-border/50 group hover:border-primary/20 transition-all">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="h-10 w-10 rounded-xl bg-surf border border-border flex items-center justify-center text-prim shadow-sm group-hover:bg-primary/5 transition-colors">
                                            {session.device.includes("Mobile") ? <Smartphone size={18}/> : <Laptop size={18}/>}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <p className="text-[11px] font-black text-prim uppercase italic tracking-tighter">{session.device}</p>
                                                {session.is_current && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />}
                                            </div>
                                            <p className="text-[8px] font-bold text-mut uppercase tracking-widest">{session.browser} • {session.ip} • {session.location}</p>
                                        </div>
                                    </div>
                                    {!session.is_current && (
                                        <button className="h-8 w-8 rounded-lg bg-surf flex items-center justify-center text-rose-500/40 hover:text-rose-500 hover:bg-rose-500/10 transition-all active:scale-75 shadow-sm">
                                            <LogOut size={14} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    <button className="w-full h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[9px] font-black uppercase tracking-widest hover:bg-rose-500/20 transition-all active:scale-[0.98] flex items-center justify-center gap-3 shadow-sm">
                        <LogOut size={16} />
                        Invalidar todas las sesiones
                    </button>
                </div>
            </section>
        </div>
    );
}
