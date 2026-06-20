"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Lock,
    ArrowLeft,
    ShieldCheck,
    Users,
    KeyRound,
    Eye,
    ShieldAlert,
    ArrowUpRight,
    Search,
    Filter,
    Plus,
    UserCheck,
    LockKeyhole,
    Globe,
    Zap,
    BadgeCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const roles = [
    { role: 'Administrador GDoc', users: 3, security: 'Max', scope: 'Global' },
    { role: 'Gestor Tesorería', users: 8, security: 'High', scope: 'Functional' },
    { role: 'Analista Riesgos', users: 12, security: 'Medium', scope: 'Read-Only' },
    { role: 'Auditor Externo', users: 2, security: 'Strict', scope: 'Temporal' },
];

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-[2.5rem] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-2xl", className)}>
            {children}
        </div>
    );
}

export default function DocumentalPermisos() {
    const router = useRouter();
    const handleBack = () => router.push('/configuracion/gestion-documental');

    return (
        <div className="min-h-screen bg-white dark:bg-black p-12 custom-scrollbar animate-in fade-in duration-1000">
            {/* Header */}
            <div className="mb-16 flex flex-col md:flex-row items-end justify-between gap-10">
                <div className="space-y-4">
                    <Button
                        variant="ghost"
                        onClick={handleBack}
                        className="h-10 px-4 -ml-2 text-slate-500 hover:text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl flex items-center gap-2 group transition-all"
                    >
                        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#C448FA]">Gestión Documental</span>
                    </Button>

                    <div className="space-y-2">
                        <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-[#C448FA]">
                            <Lock size={14} /> GRC Security & Access Matrix
                        </div>
                        <h1 className="text-6xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                            Permisos <span className="text-[#C448FA]">& GRC</span>
                        </h1>
                        <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-slate-500">
                            Role-Based Access Control, Security Contexts & Audit Guardians
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                     <Button className="h-14 px-10 rounded-[1.5rem] bg-slate-100 dark:bg-white/5 text-slate-800 dark:text-white text-[11px] font-black uppercase italic tracking-[0.2em] hover:bg-slate-200 dark:bg-white/10 transition-all flex items-center gap-3 border border-slate-200 dark:border-white/5">
                        <UserCheck size={18} /> Asignación Masiva
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                {/* Roles Matrix */}
                <main className="xl:col-span-8 space-y-10">
                     <PremiumShell className="p-10 space-y-10">
                        <div className="flex justify-between items-center">
                            <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Matriz de Roles</h4>
                            <div className="flex gap-4">
                                <Badge className="bg-emerald-500/10 text-emerald-500 border-none font-black text-[8px] uppercase px-4 py-2">Estado: Secured</Badge>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="text-[9px] font-black uppercase tracking-widest text-slate-600 italic">
                                    <tr className="border-b border-slate-200 dark:border-white/5">
                                        <th className="pb-6">Rol de Sistema</th>
                                        <th className="pb-6">Usuarios</th>
                                        <th className="pb-6">Nivel Seguridad</th>
                                        <th className="pb-6">Alcance</th>
                                        <th className="pb-6 text-right">Configurar</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {roles.map((r, i) => (
                                        <tr key={i} className="group hover:bg-white/[0.01] transition-colors">
                                            <td className="py-7 flex items-center gap-4">
                                                <div className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 group-hover:text-[#C448FA] transition-colors">
                                                    <Users size={18} />
                                                </div>
                                                <span className="text-[11px] font-black italic text-slate-800 dark:text-white uppercase tracking-widest">{r.role}</span>
                                            </td>
                                            <td className="py-7 text-[12px] font-black text-slate-500 italic tracking-tighter">{r.users}</td>
                                            <td className="py-7">
                                                <Badge className={cn(
                                                    "font-black text-[7px] uppercase border-none tracking-widest px-3",
                                                    r.security === 'Max' ? 'bg-[#C448FA]/10 text-[#C448FA]' : 
                                                    r.security === 'High' ? 'bg-indigo-500/10 text-indigo-500' : 'bg-slate-100 dark:bg-white/5 text-slate-600'
                                                )}>{r.security}</Badge>
                                            </td>
                                            <td className="py-7 text-[9px] font-black text-slate-700 uppercase italic tracking-widest">{r.scope}</td>
                                            <td className="py-7 text-right">
                                                <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-800 hover:text-slate-800 dark:text-white">
                                                    <ArrowUpRight size={18} />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                     </PremiumShell>
                </main>

                {/* Security Monitor */}
                <aside className="xl:col-span-4 space-y-8">
                     <PremiumShell className="p-10 space-y-10 bg-gradient-to-br from-indigo-500/5 to-transparent border-indigo-500/10 shadow-indigo-500/5">
                         <div className="flex items-center gap-4">
                             <ShieldAlert className="text-indigo-400" size={24} />
                             <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Protocolo GRC</h4>
                         </div>
                         <div className="space-y-8">
                             <div className="p-6 bg-white dark:bg-black rounded-2xl border border-slate-200 dark:border-white/5 space-y-6">
                                  <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest italic">
                                      <span className="text-slate-500">Security Index</span>
                                      <span className="text-emerald-500">A+ Certified</span>
                                  </div>
                                  <div className="flex gap-2">
                                       {[1,2,3,4,5,6].map(i => (
                                           <div key={i} className="h-3 flex-1 rounded-full bg-emerald-500/20" />
                                       ))}
                                  </div>
                             </div>
                             <p className="text-[9px] font-bold text-slate-700 uppercase italic tracking-widest leading-relaxed">
                                Todas las conexiones están cifradas mediante AES-256. El sistema audita cada "lectura" de metadatos de forma proactiva.
                             </p>
                             <div className="space-y-4">
                                 <Button className="w-full h-12 bg-[#C448FA] text-white text-[9px] font-black uppercase italic tracking-widest rounded-xl shadow-sm dark:shadow-[0_10px_30px_rgba(196,72,250,0.2)] hover:scale-105 transition-all">Rotar Claves Maestras</Button>
                                 <Button variant="ghost" className="w-full text-[9px] font-black uppercase text-slate-700 hover:text-slate-800 dark:text-white italic">Ver Registro de Amenazas</Button>
                             </div>
                         </div>
                     </PremiumShell>
                </aside>
            </div>
        </div>
    );
}
