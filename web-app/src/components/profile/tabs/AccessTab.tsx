"use client";

import React from "react";
import { IAMUser, CompanyPermission } from "@/types/iam";
import { 
    Layers, Landmark, ShieldCheck, CheckCircle2, 
    MoreVertical, ArrowUpRight, Activity as ActivityIcon, Key, 
    History, Terminal, Info, Database, Layout, ExternalLink, Lock, ShieldAlert
} from "lucide-react";
import { T } from "@/shared/components/v2/tokens";
import { cn } from "@/lib/utils";

interface AccessTabProps {
    user: IAMUser;
}

type PermissionLevel = "NONE" | "READ" | "WRITE" | "APPROVE";

export function AccessTab({ user }: AccessTabProps) {
    // REAL DATA: Fetch companies from user object (passed from page.tsx after API fetch)
    const companies = (user as any).companies as CompanyPermission[] || [];
    const userAccentColor = user.accent_color || "#7c5cfc";

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {/* Header Info */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h3 className="text-xl font-black italic tracking-tighter uppercase text-prim">Gobierno de Accesos</h3>
                    <p className="text-[10px] font-bold text-sec uppercase tracking-[0.2em]">Visualización de nodos y privilegios federados</p>
                </div>
                
                <div className="flex items-center gap-4 bg-surf-2 p-4 rounded-2xl border border-border">
                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                        <ShieldCheck size={20} />
                    </div>
                    <div>
                        <p className="text-[8px] font-black uppercase tracking-widest text-mut">Nivel de Seguridad</p>
                        <p className="text-xs font-black text-prim">Tier {user.security_level || 0} • {user.security_level >= 9 ? 'Master Admin' : 'Node Auth'}</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
                <section className="xl:col-span-2 space-y-6">
                    <div className="flex items-center gap-3 border-b border-border pb-4">
                        <Landmark size={14} className="text-primary" />
                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-prim">Nodos de Empresa Asignados</h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {companies.length > 0 ? (
                            companies.map((co) => (
                                <div 
                                    key={co.company_id} 
                                    className="group p-6 rounded-[2rem] border border-border bg-surf hover:border-primary/30 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/5 relative overflow-hidden"
                                >
                                    <div className="relative space-y-6">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center gap-4">
                                                <div 
                                                    className="h-12 w-12 rounded-2xl flex items-center justify-center font-black text-xs text-on-accent shadow-xl"
                                                    style={{ backgroundColor: userAccentColor }}
                                                >
                                                    {co.company_code.substring(0,3).toUpperCase()}
                                                </div>
                                                <div>
                                                    <h4 className="text-[10px] font-black uppercase italic tracking-tight text-prim truncate max-w-[140px]">{co.company_name}</h4>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className="text-[7px] font-black uppercase px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 italic">
                                                            {co.role_in_company}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="h-8 w-8 rounded-full bg-surf-2 border border-border flex items-center justify-center text-sec cursor-pointer hover:bg-primary/10 hover:text-primary transition-all active:scale-90 shadow-sm">
                                                <ExternalLink size={12} />
                                            </div>
                                        </div>

                                        {/* Permissions Matrix */}
                                        <div className="grid grid-cols-5 gap-1.5 pt-4 border-t border-border/50">
                                            {(Object.entries(co.modules || {}) as [string, PermissionLevel][]).map(([mod, level]) => (
                                                <div key={mod} className="flex flex-col items-center gap-1 p-1 rounded-lg bg-surf-2/50 border border-border/30">
                                                    <span className="text-[5px] font-black uppercase tracking-widest text-mut truncate w-full text-center">{mod.substring(0,4)}</span>
                                                    <div className={cn(
                                                        "h-1 w-full rounded-full",
                                                        level === "APPROVE" ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" :
                                                        level === "WRITE" ? "bg-blue-500" :
                                                        level === "READ" ? "bg-amber-500" : "bg-border/30"
                                                    )} />
                                                    <span className="text-[5px] font-bold uppercase text-sec opacity-70">{level.substring(0,3)}</span>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="flex items-center justify-between text-[7px] font-black uppercase tracking-widest pt-2 opacity-30 italic">
                                            <span className="flex items-center gap-1"><Lock size={8} /> {co.origin}</span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="col-span-full p-12 rounded-[2rem] border border-dashed border-border flex flex-col items-center justify-center text-center space-y-4 bg-surf/50">
                                <div className="h-12 w-12 rounded-2xl bg-surf-2 flex items-center justify-center text-mut border border-border">
                                    <ShieldAlert size={24} />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-[10px] font-black uppercase tracking-widest text-prim">Sin Nodos</h4>
                                    <p className="text-[9px] font-medium text-mut max-w-[200px] mx-auto">No hay empresas vinculadas a este perfil.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                <section className="space-y-6">
                    <div className="flex items-center gap-3 border-b border-border pb-4">
                        <Key size={14} className="text-primary" />
                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-prim">Matriz de Gobierno</h4>
                    </div>

                    <div className="p-8 rounded-[2rem] border border-border bg-surf-2/50 backdrop-blur-md space-y-6 shadow-md">
                        <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-primary italic">
                            <Layers size={14} /> Jerarquía de Identidad
                        </div>

                        <div className="space-y-4">
                             {[
                                { label: "Nivel de Seguridad", val: `Tier ${user.security_level || 0}`, icon: ShieldCheck, color: "text-primary" },
                                { label: "Validación Biocore", val: "ACTIVE_PASS", icon: CheckCircle2, color: "text-emerald-500" },
                                { label: "Firma Digital", val: "NEXUS_RSA_4K", icon: Key, color: "text-amber-500" },
                             ].map((item, i) => (
                                <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-surf border border-border/50 shadow-sm">
                                     <div className="flex items-center gap-3">
                                         <item.icon size={14} className={item.color} />
                                         <p className="text-[8px] font-black uppercase text-mut tracking-widest">{item.label}</p>
                                     </div>
                                     <p className="text-[9px] font-black text-prim italic uppercase tracking-widest">{item.val}</p>
                                </div>
                             ))}
                        </div>

                        <div className="p-6 rounded-2xl bg-primary/5 border border-primary/10 space-y-3">
                             <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-primary italic">
                                 <Database size={12} /> Compliance Nexus
                             </div>
                             <p className="text-[9px] font-medium text-sec uppercase leading-relaxed tracking-widest opacity-60 italic">
                                Tus privilegios están sujetos a la política de gobierno de la organización.
                             </p>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
