"use client";

import React from "react";
import { IAMUser } from "@/types/iam";
import { 
  ShieldCheck, Fingerprint, Activity, Clock, Mail, 
  Settings, Key, Radio, Database, Server, UserCheck,
  Smartphone, Monitor, Globe, Bell, ShieldAlert,
  Lock, Tag, FileText, Smartphone as Phone, 
  Trash2, RotateCcw, Shield as ShieldIcon,
  HardDrive, Zap, Trash
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";

interface UserSecurityTabProps {
  user: IAMUser;
  onUpdateUser?: (field: string, value: any) => void;
  onResetPassword?: () => void;
}

export function UserSecurityTab({ user, onUpdateUser, onResetPassword }: UserSecurityTabProps) {
  
  const mfaMethods = user.mfa_methods?.length > 0 ? user.mfa_methods : [];
  const sessions = []; // Future implementation

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500 pb-16">
      
      {/* Risk Master Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
         <div className="md:col-span-2 p-4 rounded-2xl bg-surf border border-border flex items-center justify-between group overflow-hidden relative shadow-sm">
            <div className="flex items-center gap-5 relative z-10">
               <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500 shadow-xl">
                  <ShieldCheck size={20} />
               </div>
               <div className="space-y-1">
                  <h4 className="text-[14px] font-black italic tracking-tighter text-prim leading-none italic">Estado de Protección</h4>
                  <p className="text-[9px] font-black text-mut uppercase tracking-widest leading-none">Cifrado de Punto a Punto: ACTIVO</p>
               </div>
            </div>
            <div className="text-right relative z-10">
               <span className="text-[10px] font-black italic text-emerald-500 bg-emerald-500/5 px-3 py-1.5 rounded-lg border border-emerald-500/10 uppercase tracking-widest">Óptimo</span>
            </div>
         </div>
         <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10 flex flex-col justify-center gap-1.5 shadow-sm">
            <span className="text-[8px] font-black text-primary uppercase tracking-widest">Nivel de Acceso Nominal</span>
            <div className="flex items-center justify-between">
               <span className="text-xl font-black italic text-prim tracking-tighter">LV.{user.security_level || 1}</span>
               <Zap size={14} className="text-primary" />
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         {/* MFA Area */}
         <section className="space-y-4">
            <h5 className="text-[9px] font-black uppercase tracking-[0.3em] text-mut flex items-center gap-2">
               <Fingerprint size={10} className="text-primary/40" /> Protocolos de Autenticación
            </h5>
            
            <div className="p-4 rounded-2xl bg-surf border border-border space-y-4 shadow-sm">
               <div className="flex items-center justify-between pb-4 border-b border-border">
                  <div className="space-y-0.5">
                     <p className="text-[11px] font-black italic text-prim tracking-tighter leading-none italic">Multi-Factor (MFA)</p>
                     <p className="text-[8px] font-black text-mut uppercase tracking-widest leading-none">Segunda capa de validación</p>
                  </div>
                  <Switch 
                     checked={user.mfa_enabled} 
                     onCheckedChange={(val) => onUpdateUser?.("mfa_enabled", val)} 
                     className="data-[state=checked]:bg-primary"
                  />
               </div>

               <div className="space-y-2">
                  <p className="text-[8px] font-black text-mut uppercase tracking-widest ml-1">Métodos Registrados</p>
                  {mfaMethods.length > 0 ? mfaMethods.map((method, idx) => (
                     <div key={idx} className="flex items-center justify-between p-3 rounded-xl bg-surf-2 border border-border hover:border-primary/20 transition-all group">
                        <div className="flex items-center gap-3">
                           <div className="h-7 w-7 rounded-lg bg-surf border border-border flex items-center justify-center text-mut group-hover:text-primary transition-colors">
                              <Phone size={12} />
                           </div>
                           <span className="text-[10px] font-black italic tracking-tighter text-sec group-hover:text-prim">{method}</span>
                        </div>
                        <span className="text-[7.5px] font-black text-emerald-500 bg-emerald-500/5 px-2 py-1 rounded-md border border-emerald-500/10">ACTIVO</span>
                     </div>
                  )) : (
                    <div className="p-4 text-center bg-surf-2/50 rounded-xl border border-dashed border-border">
                        <p className="text-[8px] font-black text-mut uppercase tracking-widest italic">Sin métodos MFA adicionales</p>
                    </div>
                  )}
               </div>
            </div>
         </section>

         {/* Password Management Area */}
         <section className="space-y-4">
            <h5 className="text-[9px] font-black uppercase tracking-[0.3em] text-mut flex items-center gap-2">
               <Key size={10} className="text-primary/40" /> Gestión de Credenciales
            </h5>
            
            <div className="p-4 rounded-2xl bg-surf border border-border space-y-4 shadow-sm">
               <div className="space-y-3">
                  <div className="flex items-center justify-between">
                     <p className="text-[9px] font-black text-mut uppercase tracking-widest">Antigüedad de Clave</p>
                     <span className="text-[10px] font-black text-prim italic tracking-tighter">{user.password_age_days || 0} Días</span>
                  </div>
                  <div className="h-1.5 w-full bg-surf-2 rounded-full overflow-hidden">
                     <div className="h-full bg-primary" style={{ width: `${Math.min((user.password_age_days || 0)*1.1, 100)}%` }} />
                  </div>
               </div>

               <div className="pt-4 border-t border-border">
                  <Button 
                    variant="outline" 
                    onClick={onResetPassword}
                    className="w-full h-9 rounded-lg border-border bg-surf-2 text-[9px] font-black uppercase tracking-widest hover:bg-surf hover:text-prim flex items-center justify-center gap-2 transition-all active:scale-95 shadow-sm"
                  >
                     <RotateCcw size={10} /> Resetear Acceso (Enviar Email)
                  </Button>
               </div>
            </div>
         </section>
      </div>

      {/* Sessions Area */}
      <section className="space-y-4">
         <div className="flex items-center justify-between">
            <h5 className="text-[9px] font-black uppercase tracking-[0.3em] text-mut flex items-center gap-2">
               <Monitor size={10} className="text-primary/40" /> Sesiones Activas
            </h5>
         </div>
         
         <div className="py-12 text-center border-2 border-dashed border-border rounded-[2rem] bg-surf-2/20">
            <Monitor size={30} className="mx-auto text-mut opacity-20 mb-3" />
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-mut italic">No se han detectado sesiones concurrentes</p>
         </div>
      </section>

    </div>
  );
}
