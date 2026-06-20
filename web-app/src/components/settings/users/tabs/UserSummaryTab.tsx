"use client";

import React from "react";
import { IAMUser } from "@/types/iam";
import { 
  ShieldCheck, Fingerprint, Activity, Clock, Mail, 
  Settings, Key, Radio, Database, Server, User as UserIcon,
  Smartphone, Monitor, Globe, Bell, ShieldAlert,
  Lock, Tag, FileText
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

interface UserSummaryTabProps {
  user: IAMUser;
  onChange?: (field: keyof IAMUser, value: any) => void;
}

export function UserSummaryTab({ user, onChange }: UserSummaryTabProps) {
  const handleChange = (field: keyof IAMUser, value: string) => {
    if (onChange) {
      onChange(field, value);
    }
  };

  const userAccentColor = user.accent_color || "#7c5cfc";

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
      
      {/* Metrics Row - Real Attributes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-3">
         {[
            { label: "Nivel Seguridad", val: `LV.${user.security_level || '1'}`, icon: ShieldCheck, color: "text-primary" },
            { label: "Canal de Acceso", val: user.email ? "VERIFICADO" : "PENDIENTE", icon: Mail, color: user.email ? "text-emerald-500" : "text-amber-500" },
         ].map((stat, i) => (
            <div key={i} className="p-3 rounded-xl bg-surf border border-border flex items-center gap-4 group transition-all shadow-sm">
               <div className={cn("p-2 h-9 w-9 flex items-center justify-center rounded-lg bg-surf-2 border border-border shadow-inner transition-all group-hover:bg-primary/5", stat.color)}>
                  <stat.icon size={16} strokeWidth={2} />
               </div>
               <div className="space-y-0.5">
                  <p className="text-[10px] font-black uppercase tracking-widest text-mut leading-none italic opacity-60">{stat.label}</p>
                  <p className={cn("text-[16px] font-black italic tracking-tighter leading-none mt-1 uppercase", stat.color)}>{stat.val}</p>
               </div>
            </div>
         ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
         {/* Edit Identity Section */}
         <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-2">
               <h5 className="text-[10px] font-black uppercase tracking-[0.3em] text-mut flex items-center gap-2">
                  <UserIcon size={11} className="text-primary/40" /> Atributos Nodo
               </h5>
               <span className="text-[10px] font-black text-mut uppercase tracking-widest italic opacity-40">Modo Edición Activo</span>
            </div>
            
            <div className="space-y-3">
               <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-mut ml-1 flex items-center gap-2">
                     <Tag size={10} /> Identidad Nominal
                  </label>
                  <Input 
                     value={user.full_name || ""} 
                     onChange={(e) => handleChange("full_name", e.target.value)}
                     className="h-10 bg-surf border-border rounded-xl text-[12px] font-bold text-prim focus:ring-primary/20 focus:border-primary/50 transition-all placeholder:text-mut/40 px-3 shadow-sm"
                     placeholder="Nombre Completo Operador"
                  />
               </div>

               <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-mut ml-1 flex items-center gap-2">
                     <Mail size={10} /> Canal de Comunicación
                  </label>
                  <Input 
                     value={user.email || ""} 
                     onChange={(e) => handleChange("email", e.target.value)}
                     className="h-10 bg-surf border-border rounded-xl text-[12px] font-bold text-primary focus:ring-primary/20 focus:border-primary/50 transition-all placeholder:text-mut/40 px-3 shadow-sm"
                     placeholder="email@lyntra.io"
                  />
               </div>

               <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-mut ml-1 flex items-center gap-2">
                     <Database size={10} /> Unidad máster
                  </label>
                  <Input 
                     value={user.team || ""} 
                     onChange={(e) => handleChange("team", e.target.value)}
                     className="h-10 bg-surf border-border rounded-xl text-[12px] font-bold text-prim focus:ring-primary/20 focus:border-primary/50 transition-all placeholder:text-mut/40 px-3 shadow-sm"
                     placeholder="Departamento"
                  />
               </div>
            </div>
         </section>

         {/* Monitoring Section - Honest State */}
         <section className="space-y-4">
            <h5 className="text-[9px] font-black uppercase tracking-[0.3em] text-mut flex items-center gap-2">
               <Activity size={10} className="text-primary/40" /> Estado Sesión
            </h5>
            
            <div className="space-y-3">
               <div className="p-4 rounded-xl bg-surf border border-border relative overflow-hidden group shadow-sm">
                  <div className="space-y-4 relative z-10">
                      <div className="flex items-center justify-between">
                         <div className="space-y-0.5">
                            <p className="text-[10px] font-black uppercase tracking-widest text-mut opacity-60">Último Acceso</p>
                            <h4 className="text-base font-black text-prim italic tracking-tighter leading-none mt-1">
                               {user.last_login ? new Date(user.last_login).toLocaleDateString('es-ES', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : "Sin actividad registrada"}
                            </h4>
                         </div>
                         <div className={cn("px-2 py-1 rounded-md text-[8px] font-black border uppercase tracking-widest shadow-sm", user.last_login ? "text-emerald-500 border-emerald-500/20 bg-emerald-500/5 shadow-inner" : "text-mut border-border bg-surf-2")}>
                            {user.last_login ? "ACTIVO" : "PENDIENTE"}
                         </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                         <div className="space-y-1">
                            <p className="text-[8px] font-black uppercase tracking-widest text-mut opacity-60 flex items-center gap-1.5 leading-none"><Smartphone size={9}/> IP Origen</p>
                            <p className="text-[11px] font-bold text-sec uppercase tracking-tighter">{user.last_login_ip || "---"}</p>
                         </div>
                         <div className="space-y-1">
                            <p className="text-[8px] font-black uppercase tracking-widest text-mut opacity-60 flex items-center gap-1.5 leading-none"><Globe size={9}/> Ubicación</p>
                            <p className="text-[11px] font-bold text-sec uppercase tracking-tighter italic">{user.last_login_location || "Desconocida"}</p>
                         </div>
                      </div>
                  </div>
               </div>

               <div className="p-3 rounded-lg bg-surf-2/30 border border-dashed border-border flex items-center justify-center">
                   <p className="text-[8px] font-black text-mut uppercase tracking-[0.2em] italic">Métricas de actividad en desarrollo</p>
               </div>
            </div>
         </section>
      </div>

    </div>
  );
}
