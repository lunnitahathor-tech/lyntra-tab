"use client";

import React from "react";
import { IAMUser } from "@/types/iam";
import { Shield, Mail, Phone, Building2, UserCheck, Edit3, Save, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface ProfileHeaderProps {
    user: IAMUser;
    onSave?: () => void;
    onSync?: () => void;
    isSaving?: boolean;
    isSyncing?: boolean;
}

export function ProfileHeader({ user, onSave, onSync, isSaving, isSyncing }: ProfileHeaderProps) {
    const initials = user.full_name?.split(" ").map(n => n[0]).join("").substring(0, 2).toUpperCase() || "??";
    const userAccentColor = user.accent_color || "#7c5cfc";

    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-[2rem] border border-border bg-surf backdrop-blur-3xl p-8 mb-8 shadow-2xl"
        >
            {/* Background Glow Overlay */}
            <div 
                className="absolute -top-24 -right-24 w-64 h-64 blur-[100px] opacity-10 rounded-full"
                style={{ backgroundColor: userAccentColor }}
            />

            <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
                <div className="flex flex-col md:flex-row items-center gap-8">
                    <div className="relative group">
                        {user.avatar_url ? (
                            <img 
                                src={user.avatar_url} 
                                alt={user.full_name || ""} 
                                className="h-24 w-24 rounded-3xl object-cover border-2 shadow-2xl transition-transform duration-500 group-hover:scale-105"
                                style={{ borderColor: `${userAccentColor}40` }}
                            />
                        ) : (
                            <div 
                                className="h-24 w-24 rounded-3xl flex items-center justify-center text-3xl font-black text-prim shadow-2xl border-2 transition-all duration-500 group-hover:scale-105 group-hover:rotate-3"
                                style={{ 
                                    backgroundColor: `${userAccentColor}10`, 
                                    borderColor: `${userAccentColor}40` 
                                }}
                            >
                                {initials}
                            </div>
                        )}
                        <div 
                            className="absolute -bottom-2 -right-2 h-8 w-8 rounded-xl border border-border flex items-center justify-center text-prim shadow-lg bg-surf"
                        >
                            <UserCheck size={14} style={{ color: userAccentColor }} />
                        </div>
                    </div>

                    <div className="text-center md:text-left space-y-2">
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                            <h1 className="text-3xl font-black italic tracking-tighter text-prim uppercase">{user.full_name}</h1>
                            <span 
                                className="px-2.5 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest border"
                                style={{ 
                                    color: userAccentColor, 
                                    borderColor: `${userAccentColor}40`,
                                    backgroundColor: `${userAccentColor}10`
                                }}
                            >
                                {user.role}
                            </span>
                        </div>
                        
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-[10px] font-black uppercase tracking-widest text-sec">
                            <div className="flex items-center gap-1.5 hover:text-prim transition-colors cursor-default">
                                <Building2 size={12} style={{ color: userAccentColor }} />
                                {user.team || "Unidad Sin Asignar"}
                            </div>
                            <span className="hidden md:block opacity-20">|</span>
                            <div className="flex items-center gap-1.5 hover:text-prim transition-colors cursor-default">
                                <Shield size={12} style={{ color: userAccentColor }} />
                                {user.security_level >= 5 ? "Arquitecto de Nexo" : 
                                 user.security_level === 4 ? "Custodio de Datos" :
                                 user.security_level === 3 ? "Auditor de Sistema" : "Operador Lyntra"}
                            </div>
                            <span className="hidden md:block opacity-20">|</span>
                            <div className="flex items-center gap-1.5 hover:text-prim transition-colors cursor-default">
                                <Mail size={12} className="text-primary" />
                                {user.email}
                            </div>
                        </div>

                        {/* Nexus Active Synchronized Status */}
                        <div className="flex items-center gap-2 pt-2">
                             <div className="relative flex h-2 w-2">
                                <span className={cn(
                                    "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
                                    isSyncing ? "bg-amber-400" : "bg-emerald-400"
                                )}></span>
                                <span className={cn(
                                    "relative inline-flex rounded-full h-2 w-2",
                                    isSyncing ? "bg-amber-500" : "bg-emerald-500"
                                )}></span>
                            </div>
                            <span className="text-[8px] font-black uppercase tracking-[0.2em] text-prim">
                                {isSyncing ? "Sincronizando Nexus..." : "Estado: Sincronizado"}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                    <button 
                        onClick={onSync}
                        disabled={isSyncing}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 rounded-xl border border-border bg-surf-2 px-6 py-3 text-[10px] font-black uppercase tracking-widest text-sec transition-all hover:bg-surf hover:text-prim active:scale-95 shadow-lg group"
                    >
                        {isSyncing ? <RefreshCw className="animate-spin" size={14} /> : <RefreshCw size={14} className="group-hover:rotate-180 transition-transform duration-500" />}
                        Sincronizar
                    </button>
                    <button 
                        onClick={onSave}
                        disabled={isSaving}
                        className="flex-1 md:flex-none flex items-center justify-center gap-2 rounded-xl text-on-accent px-8 py-3 text-[10px] font-black uppercase tracking-widest transition-all shadow-xl active:scale-95 disabled:opacity-50"
                        style={{ backgroundColor: userAccentColor }}
                    >
                        {isSaving ? <RefreshCw className="animate-spin" size={14} /> : <Save size={14} />}
                        Guardar Perfil
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
