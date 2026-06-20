"use client";

import React, { useRef, useState } from "react";
import { IAMUser } from "@/types/iam";
import { 
    Tag, Mail, Phone, Building2, User as UserIcon, 
    Camera, Trash2, Check, Palette, Sparkles, AlertTriangle,
    Image as ImageIcon, Edit3
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface GeneralTabProps {
    user: IAMUser;
    onChange: (field: keyof IAMUser, value: any) => void;
}

const LYN_COLORS = [
    { name: "Lyntra Violet", value: "#7c5cfc" },
    { name: "Deep Indigo", value: "#6366f1" },
    { name: "Cyan Spark", value: "#0ea5e9" },
    { name: "Emerald Flow", value: "oklch(0.7 0.15 160)" },
    { name: "Amber Glow", value: "#f5a623" },
    { name: "Crimson Risk", value: "#f43f5e" },
    { name: "Plum Royal", value: "#C448FA" },
    { name: "Mint Fresh", value: "#22d3ee" }
];

const AVATAR_BANK = [
    "/avatars/01.png",
    "/avatars/02.png",
    "/avatars/03.png",
    "/avatars/04.png",
    "/avatars/05.png"
];

export function GeneralTab({ user, onChange }: GeneralTabProps) {
    const [isBioEditing, setIsBioEditing] = useState(false);

    const userAccentColor = user.accent_color || "#7c5cfc";

    return (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {/* Left: ADN Digital Section */}
            <div className="xl:col-span-1 space-y-6">
                <section className="p-8 rounded-[2rem] border border-border bg-surf backdrop-blur-xl relative group transition-all hover:border-primary/10 shadow-md">
                    <div className="flex flex-col items-center gap-6">
                        <div className="relative">
                            <div 
                                className="h-32 w-32 rounded-[2.5rem] border-2 shadow-2xl flex items-center justify-center overflow-hidden transition-all duration-500 group-hover:scale-105 bg-surf-2"
                                style={{ borderColor: `${userAccentColor}40` }}
                            >
                                {user.avatar_url ? (
                                    <img src={user.avatar_url} alt="Profile preview" className="h-full w-full object-cover" />
                                ) : (
                                    <div 
                                        className="h-full w-full flex items-center justify-center text-5xl font-black text-prim italic"
                                        style={{ backgroundColor: `${userAccentColor}20` }}
                                    >
                                        {user.full_name?.charAt(0)}
                                    </div>
                                )}
                            </div>
                            
                            {user.avatar_url && (
                                <button 
                                    onClick={() => onChange("avatar_url", null)}
                                    className="absolute -top-2 -right-2 h-8 w-8 rounded-xl bg-danger/10 border border-danger/20 text-danger shadow-xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all opacity-0 group-hover:opacity-100"
                                >
                                    <Trash2 size={14} />
                                </button>
                            )}
                        </div>

                        <div className="text-center space-y-2">
                             <div className="flex items-center justify-center gap-2">
                                <h3 className="text-lg font-black italic uppercase text-prim tracking-widest">{user.full_name}</h3>
                                <Edit3 size={14} className="text-mut hover:text-prim cursor-pointer transition-colors" />
                             </div>
                            <p className="text-[9px] font-bold text-sec uppercase tracking-[0.2em]">{user.role} · {user.team || "Lyntra Operator"}</p>
                        </div>
                    </div>
                </section>

                {/* ADN Digital: Matriz de identidad visual */}
                <section className="p-8 rounded-[2rem] border border-border bg-surf backdrop-blur-xl space-y-6 shadow-md">
                    <div className="flex items-center gap-2 border-b border-border pb-4">
                        <Palette size={14} style={{ color: userAccentColor }} />
                        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-prim">ADN Digital (Matrix)</h4>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-3">
                            <label className="text-[9px] font-black uppercase tracking-widest text-prim ml-1 italic opacity-50">Identidad Cromática</label>
                            <div className="grid grid-cols-4 gap-3">
                                {LYN_COLORS.map((col) => (
                                    <button
                                        key={col.value}
                                        onClick={() => onChange("accent_color", col.value)}
                                        className={cn(
                                            "group relative h-10 w-full rounded-xl transition-all hover:scale-110 active:scale-95",
                                            (user.accent_color?.toLowerCase() === col.value.toLowerCase()) ? "ring-2 ring-primary ring-offset-4 ring-offset-background" : "border border-border"
                                        )}
                                        style={{ backgroundColor: col.value }}
                                        title={col.name}
                                    >
                                        {(user.accent_color?.toLowerCase() === col.value.toLowerCase()) && <Check size={12} className="text-white absolute inset-0 m-auto" />}
                                        <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl" />
                                    </button>
                                ))}
                            </div>
                        </div>
 
                        <div className="space-y-3">
                            <label className="text-[9px] font-black uppercase tracking-widest text-prim ml-1 italic opacity-50">Banco de Avatares</label>
                            <div className="grid grid-cols-5 gap-2">
                                {AVATAR_BANK.map((avatarPath) => (
                                    <button
                                        key={avatarPath}
                                        onClick={() => onChange("avatar_url", avatarPath)}
                                        className={cn(
                                            "group relative h-10 w-full rounded-xl overflow-hidden transition-all hover:scale-110 active:scale-95 border-2",
                                            user.avatar_url === avatarPath ? "border-primary" : "border-border shadow-sm"
                                        )}
                                    >
                                        <img src={avatarPath} alt="Avatar option" className="h-full w-full object-cover" />
                                        {user.avatar_url === avatarPath && (
                                            <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                                                <Check size={14} className="text-white drop-shadow-lg" strokeWidth={3} />
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-surf-2 border border-border space-y-3">
                        <div className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-primary">
                            <Sparkles size={12} /> Sincronización ADN
                        </div>
                        <p className="text-[8px] font-medium text-sec uppercase leading-relaxed tracking-wider">
                            Tu color personal se reflejará en el chat interno, menciones y asignaciones operativas en toda la plataforma.
                        </p>
                    </div>
                </section>
            </div>

            {/* Right: Data Form (Nodo Identity & Filiación Operativa) */}
            <div className="xl:col-span-2 space-y-8">
                <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Bloque: Nodo Identity */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 border-b border-border pb-4">
                            <Tag size={14} className="text-primary" />
                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-prim">Nodo Identity</h4>
                        </div>

                        <div className="space-y-4">
                            <div className="group space-y-1.5 transition-all">
                                <div className="flex items-center justify-between px-1">
                                    <label className="text-[9px] font-black uppercase tracking-widest text-prim">Nombre Completo</label>
                                    <button className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">
                                        <Edit3 size={10} /> Editar
                                    </button>
                                </div>
                                <Input 
                                    value={user.full_name || ""} 
                                    onChange={(e) => onChange("full_name", e.target.value)}
                                    className="h-12 bg-surf border-border rounded-xl text-[12px] font-bold text-prim focus:ring-primary/20 focus:border-primary/50 transition-all placeholder:text-mut shadow-sm"
                                    placeholder="Nombre Nominal"
                                />
                            </div>

                            <div className="group space-y-1.5 opacity-80">
                                <label className="text-[9px] font-black uppercase tracking-widest text-prim px-1">Email Primario (Bloqueado)</label>
                                <Input 
                                    value={user.email || ""} 
                                    readOnly
                                    className="h-12 bg-surf-2 border-border rounded-xl text-[12px] font-bold text-sec italic cursor-not-allowed shadow-inner"
                                    placeholder="email@lyntra.io"
                                />
                            </div>

                            <div className="group space-y-1.5">
                                <div className="flex items-center justify-between px-1">
                                    <label className="text-[9px] font-black uppercase tracking-widest text-prim">Teléfono Operativo</label>
                                    <button className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">
                                        <Edit3 size={10} /> Editar
                                    </button>
                                </div>
                                <Input 
                                    value={user.phone || ""} 
                                    onChange={(e) => onChange("phone", e.target.value)}
                                    className="h-12 bg-surf border-border rounded-xl text-[12px] font-bold text-prim focus:ring-primary/20 focus:border-primary/50 transition-all placeholder:text-mut shadow-sm"
                                    placeholder="+34 600..."
                                />
                            </div>
                        </div>
                    </div>

                    {/* Bloque: Filiación Operativa */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3 border-b border-border pb-4">
                            <Building2 size={14} className="text-primary" />
                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-prim">Filiación Operativa</h4>
                        </div>

                        <div className="space-y-4">
                            <div className="group space-y-1.5">
                                <div className="flex items-center justify-between px-1">
                                    <label className="text-[9px] font-black uppercase tracking-widest text-prim">Cargo / Puesto</label>
                                    <button className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">
                                        <Edit3 size={10} /> Editar
                                    </button>
                                </div>
                                <Input 
                                    value={user.job_title || ""} 
                                    onChange={(e) => onChange("job_title", e.target.value)}
                                    className="h-12 bg-surf border-border rounded-xl text-[12px] font-bold text-prim focus:ring-primary/20 focus:border-primary/50 transition-all placeholder:text-mut shadow-sm"
                                    placeholder="Ej: Senior Treasury Manager"
                                />
                            </div>

                            <div className="group space-y-1.5">
                                <div className="flex items-center justify-between px-1">
                                    <label className="text-[9px] font-black uppercase tracking-widest text-prim">Unidad / Departamento</label>
                                    <button className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1">
                                        <Edit3 size={10} /> Editar
                                    </button>
                                </div>
                                <Input 
                                    value={user.team || ""} 
                                    onChange={(e) => onChange("team", e.target.value)}
                                    className="h-12 bg-surf border-border rounded-xl text-[12px] font-bold text-prim focus:ring-primary/20 focus:border-primary/50 transition-all placeholder:text-mut shadow-sm"
                                    placeholder="Ej: Corporate Finance"
                                />
                            </div>

                            <div className="group space-y-1.5">
                                <div className="flex items-center justify-between px-1">
                                    <label className="text-[9px] font-black uppercase tracking-widest text-prim italic">Nota de Identidad / Bio Corta</label>
                                    <div className="flex items-center gap-2">
                                        <button 
                                            onClick={() => setIsBioEditing(!isBioEditing)}
                                            className="text-[9px] font-black uppercase text-primary hover:underline flex items-center gap-1"
                                        >
                                            {isBioEditing ? <><Check size={10}/> Preview</> : <><Edit3 size={10}/> Editor</>}
                                        </button>
                                    </div>
                                </div>
                                <div className="relative">
                                    {isBioEditing ? (
                                        <Textarea 
                                            value={user.metadata?.bio || ""}
                                            onChange={(e) => onChange("metadata", { ...user.metadata, bio: e.target.value })}
                                            className="min-h-[120px] bg-surf border-border rounded-xl text-[11px] font-medium text-prim focus:ring-primary/20 focus:border-primary/50 transition-all placeholder:text-mut leading-relaxed font-mono shadow-sm"
                                            placeholder="Escribe tu perfil operativo..."
                                        />
                                    ) : (
                                        <div className="min-h-[120px] p-4 bg-surf-2 border border-border rounded-xl text-[11px] font-medium text-sec leading-relaxed overflow-y-auto shadow-inner">
                                            {user.metadata?.bio || "Sin descripción operativa."}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Info Alert: Nexus Active Validation */}
                <div className="p-6 rounded-[2.5rem] bg-primary/5 border border-primary/10 flex items-start gap-5 relative overflow-hidden group/alert shadow-sm">
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/0 via-primary/[0.02] to-primary/0 translate-x-[-100%] group-hover/alert:translate-x-[100%] transition-transform duration-1000" />
                    
                    <div className="h-12 w-12 rounded-2xl bg-surf border border-border flex items-center justify-center text-primary flex-shrink-0 relative shadow-md">
                        <Sparkles size={24} className="animate-pulse" />
                        <div className="absolute -top-1 -right-1 h-3 w-3 bg-emerald-500 rounded-full border-2 border-background shadow-[0_0_10px_#10b981]" />
                    </div>
                    
                    <div className="space-y-1 relative z-10">
                        <div className="flex items-center gap-3">
                            <h6 className="text-[12px] font-black uppercase tracking-[0.1em] text-prim italic">Validación Nexus Active</h6>
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[8px] font-black uppercase tracking-widest flex items-center gap-1.5 animate-pulse">
                                <div className="h-1 w-1 bg-emerald-500 rounded-full" /> Sincronizado
                            </span>
                        </div>
                        <p className="text-[9px] font-medium text-sec uppercase leading-relaxed tracking-widest opacity-60">
                            Identidad Operativa vinculada al registro maestro global. Protocolo de auditoría activo para cambios en Nodo Identity.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
