"use client";

import React from "react";
import { IAMUser, CompanyPermission } from "@/types/iam";
import { 
    Monitor, Globe, Clock, Landmark, Layers, Layout,
    Check, ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface PreferencesTabProps {
    user: IAMUser;
    onChange: (field: keyof IAMUser, value: any) => void;
}

export function PreferencesTab({ user, onChange }: PreferencesTabProps) {
    const handleMetadataChange = (field: string, value: any) => {
        onChange("metadata", { ...user.metadata, [field]: value });
    };

    // REAL DATA: Fetch companies from user object
    const companies = (user as any).companies as CompanyPermission[] || [];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            {/* Visual & Interface */}
            <section className="space-y-4">
                <div className="flex items-center gap-3 border-b border-border pb-4">
                    <Monitor size={14} className="text-primary" />
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-prim">Interfaz de Usuario</h4>
                </div>

                <div className="space-y-6">
                    <div className="group space-y-1.5 transition-all">
                        <label className="text-[9px] font-black uppercase tracking-widest text-prim ml-1">Tema del Sistema</label>
                        <Select 
                            defaultValue={user.metadata?.theme || "dark"}
                            onValueChange={(val) => handleMetadataChange("theme", val)}
                        >
                            <SelectTrigger className="h-12 bg-surf border-border rounded-xl text-[12px] font-bold text-prim focus:ring-primary/20 focus:border-primary/50 transition-all font-mono uppercase tracking-widest shadow-sm">
                                <SelectValue placeholder="Seleccionar tema" />
                            </SelectTrigger>
                            <SelectContent className="bg-surf border-border text-prim">
                                <SelectItem value="dark" className="text-[10px] font-black uppercase tracking-widest">Lyntra Dark (Premium)</SelectItem>
                                <SelectItem value="light" className="text-[10px] font-black uppercase tracking-widest">Lyntra Light (High Contrast)</SelectItem>
                                <SelectItem value="system" className="text-[10px] font-black uppercase tracking-widest">Automatic Sync</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="group space-y-1.5 transition-all">
                        <label className="text-[9px] font-black uppercase tracking-widest text-prim ml-1">Vista Inicial (Entry View)</label>
                        <Select 
                             defaultValue={user.metadata?.entry_view || "dashboard"}
                             onValueChange={(val) => handleMetadataChange("entry_view", val)}
                        >
                             <SelectTrigger className="h-12 bg-surf border-border rounded-xl text-[12px] font-bold text-prim focus:ring-primary/20 focus:border-primary/50 transition-all font-mono uppercase tracking-widest shadow-sm">
                                <SelectValue placeholder="Seleccionar vista" />
                            </SelectTrigger>
                            <SelectContent className="bg-surf border-border text-prim">
                                <SelectItem value="dashboard" className="text-[10px] font-black uppercase tracking-widest italic">Visión Consolidada Hub</SelectItem>
                                <SelectItem value="tesoreria" className="text-[10px] font-black uppercase tracking-widest italic">Tesorería Posición</SelectItem>
                                <SelectItem value="analisis" className="text-[10px] font-black uppercase tracking-widest italic">Consola Análisis Hub</SelectItem>
                                <SelectItem value="calendario" className="text-[10px] font-black uppercase tracking-widest italic">Calendario Operativo</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </section>

            {/* Regional Settings */}
            <section className="space-y-4">
                <div className="flex items-center gap-3 border-b border-border pb-4">
                    <Globe size={14} className="text-primary" />
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-prim">Localización y Formatos</h4>
                </div>

                <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="group space-y-1.5 transition-all">
                            <label className="text-[9px] font-black uppercase tracking-widest text-prim ml-1">Idioma</label>
                            <Select 
                                defaultValue={user.metadata?.language || "es"}
                                onValueChange={(val) => handleMetadataChange("language", val)}
                            >
                                <SelectTrigger className="h-12 bg-surf border-border rounded-xl text-[12px] font-bold text-prim uppercase tracking-widest shadow-sm">
                                    <SelectValue placeholder="Idioma" />
                                </SelectTrigger>
                                <SelectContent className="bg-surf border-border text-prim">
                                    <SelectItem value="es" className="text-[10px] font-black uppercase tracking-widest">Español (ES)</SelectItem>
                                    <SelectItem value="en" className="text-[10px] font-black uppercase tracking-widest">English (US)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="group space-y-1.5 transition-all">
                            <label className="text-[9px] font-black uppercase tracking-widest text-prim ml-1">Zona Horaria</label>
                            <Select 
                                defaultValue={user.metadata?.timezone || "cet"}
                                onValueChange={(val) => handleMetadataChange("timezone", val)}
                            >
                                <SelectTrigger className="h-12 bg-surf border-border rounded-xl text-[12px] font-bold text-prim uppercase tracking-widest shadow-sm">
                                    <SelectValue placeholder="Zona" />
                                </SelectTrigger>
                                <SelectContent className="bg-surf border-border text-prim">
                                    <SelectItem value="cet" className="text-[10px] font-black uppercase tracking-widest">Madrid (CET/UTC+1)</SelectItem>
                                    <SelectItem value="utc" className="text-[10px] font-black uppercase tracking-widest">Coordinated (UTC)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="group space-y-1.5 transition-all">
                        <label className="text-[9px] font-black uppercase tracking-widest text-prim ml-1">Divisa de Referencia Hub</label>
                        <Select 
                            defaultValue={user.metadata?.base_currency || "eur"}
                            onValueChange={(val) => handleMetadataChange("base_currency", val)}
                        >
                            <SelectTrigger className="h-12 bg-surf border-border rounded-xl text-[12px] font-bold text-prim uppercase tracking-widest shadow-sm">
                                <SelectValue placeholder="Divisa" />
                            </SelectTrigger>
                            <SelectContent className="bg-surf border-border text-prim">
                                <SelectItem value="eur" className="text-[10px] font-black uppercase tracking-widest italic">€ • Euro (European Union)</SelectItem>
                                <SelectItem value="usd" className="text-[10px] font-black uppercase tracking-widest italic">$ • USD (United States)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </section>

            {/* Organizations */}
            <section className="md:col-span-2 space-y-4 mt-4">
                <div className="flex items-center gap-3 border-b border-border pb-4">
                    <Landmark size={14} className="text-primary" />
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-prim">Acceso Predeterminado (Root Organization)</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
                    <div className="space-y-4">
                        <p className="text-[9px] font-medium text-sec uppercase tracking-widest px-1">Selecciona la entidad que se cargará por defecto al iniciar sesión.</p>
                        <div className="space-y-2">
                             {/* VISIÓN CONSOLIDADA Option */}
                             <button
                                onClick={() => handleMetadataChange("default_company", "all")}
                                className={cn(
                                    "w-full flex items-center justify-between p-4 rounded-xl border transition-all active:scale-[0.98] shadow-sm",
                                    (user.metadata?.default_company || "all") === "all" 
                                        ? "bg-primary/5 border-primary/20 text-prim shadow-md" 
                                        : "bg-surf border-border text-sec hover:border-primary/20 hover:bg-surf-2"
                                )}
                            >
                                <div className="flex items-center gap-4">
                                    <div className={cn(
                                        "h-10 w-10 rounded-lg flex items-center justify-center font-black text-[10px]",
                                        (user.metadata?.default_company || "all") === "all" ? "bg-primary text-on-accent" : "bg-surf-2 text-sec"
                                    )}>
                                        GLOBAL
                                    </div>
                                    <div className="text-left">
                                        <p className="text-[11px] font-black tracking-tight uppercase italic text-prim">VISIÓN CONSOLIDADA (HOLDING)</p>
                                        <p className="text-[7px] font-bold text-mut uppercase tracking-widest">ENTRY_NODE_ROOT</p>
                                    </div>
                                </div>
                                {(user.metadata?.default_company || "all") === "all" && <div className="h-4 w-4 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/40"><Check size={10} strokeWidth={4} className="text-on-accent" /></div>}
                            </button>

                             {companies.map((co) => (
                                <button
                                    key={co.company_id}
                                    onClick={() => handleMetadataChange("default_company", co.company_id)}
                                    className={cn(
                                        "w-full flex items-center justify-between p-4 rounded-xl border transition-all active:scale-[0.98] shadow-sm",
                                        user.metadata?.default_company === co.company_id 
                                            ? "bg-primary/5 border-primary/20 text-prim shadow-md" 
                                            : "bg-surf border-border text-sec hover:border-primary/20 hover:bg-surf-2"
                                    )}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={cn(
                                            "h-10 w-10 rounded-lg flex items-center justify-center font-black text-[10px]",
                                            user.metadata?.default_company === co.company_id ? "bg-primary text-on-accent" : "bg-surf-2 text-sec"
                                        )}>
                                            {co.company_code.substring(0,3).toUpperCase()}
                                        </div>
                                        <div className="text-left">
                                            <p className="text-[11px] font-black tracking-tight uppercase italic text-prim truncate max-w-[200px]">{co.company_name}</p>
                                            <p className="text-[7px] font-bold text-mut uppercase tracking-widest">ENTRY_NODE_{co.company_id.substring(0,8)}</p>
                                        </div>
                                    </div>
                                    {user.metadata?.default_company === co.company_id && <div className="h-4 w-4 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/40"><Check size={10} strokeWidth={4} className="text-on-accent" /></div>}
                                </button>
                             ))}
                        </div>
                    </div>
                    
                    <div className="p-8 rounded-[2rem] bg-primary/5 border border-primary/10 space-y-4 shadow-sm">
                         <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary italic">
                             <Layout size={14} /> Optimización de Flujo
                         </div>
                         <p className="text-[10px] font-bold text-sec uppercase tracking-widest leading-relaxed">
                            Lyntra memoriza tu espacio de trabajo. Al seleccionar una entidad por defecto, el Nexus optimizará los canales de datos para una carga inmediata de {user.metadata?.entry_view || "tu panel preferido"}.
                         </p>
                    </div>
                </div>
            </section>
        </div>
    );
}
