"use client";

import React from "react";
import { IAMUser } from "@/types/iam";
import { Shield, ShieldCheck, ShieldAlert, Key, Lock, Fingerprint, Activity, Layers, Database, Server, UserCheck, Cloud, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";

interface UserPermissionsTabProps {
  user: IAMUser;
}

export function UserPermissionsTab({ user }: UserPermissionsTabProps) {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500 pb-10">
      
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
         <div className="space-y-1.5 text-center md:text-left">
            <h5 className="text-[10px] font-black uppercase tracking-[0.3em] text-mut opacity-30">Protocolos de Autoridad</h5>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
               <div className="p-2.5 rounded-lg bg-surf border border-border flex items-center gap-3">
                  <div className="h-1 w-1 rounded-full bg-primary shadow-[0_0_5px_var(--primary)]" />
                  <span className="text-[11px] font-black text-prim italic tracking-tighter leading-none">RLS_PROTO</span>
                  <span className="h-3 w-px bg-border" />
                  <span className="text-[9px] font-bold text-mut uppercase tracking-widest leading-none">ACTIVED_SEC</span>
               </div>
            </div>
         </div>
      </div>

      <div className="py-20 text-center border-2 border-dashed border-border rounded-[2rem] bg-surf-2/20 space-y-4">
         <Layers size={40} className="mx-auto text-mut opacity-20" />
         <div className="space-y-1">
            <p className="text-[11px] font-black uppercase tracking-[0.3em] text-mut italic">Módulo de Permisos Granulares</p>
            <p className="text-[9px] font-black text-mut uppercase tracking-widest opacity-60">En fase de sincronización con el motor de políticas RBAC</p>
         </div>
      </div>
      
      <div className="p-4 rounded-xl border border-border bg-surf-2/50 space-y-2">
         <p className="text-[10px] font-black uppercase tracking-widest text-mut">Configuración Actual</p>
         <div className="flex items-center justify-between p-3 rounded-lg bg-surf border border-border">
            <div className="flex items-center gap-3">
               <ShieldCheck size={14} className="text-primary" />
               <p className="text-[12px] font-black italic tracking-tighter text-prim">Rol Global: {user.role}</p>
            </div>
            <span className="text-[8px] font-black text-emerald-500 bg-emerald-500/5 px-2 py-1 rounded-md border border-emerald-500/10">HEREDADO</span>
         </div>
      </div>
    </div>
  );
}
