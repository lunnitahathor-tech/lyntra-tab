"use client";

import React from "react";
import { CompanyPermission } from "@/types/iam";
import { 
  Building2, ShieldCheck, ShieldAlert, Key, Lock, 
  Fingerprint, Activity, Layers, Database, Server, 
  UserCheck, Cloud, LayoutGrid, Globe, ExternalLink,
  Plus, Trash2, ArrowRight, Settings, Edit3
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "@/components/ui/select";

interface UserCompaniesTabProps {
  userId?: string;
  companies?: CompanyPermission[];
  onAddCompany?: () => void;
  onRemoveCompany?: (id: string) => void;
  onUpdateRole?: (companyId: string, role: string) => void;
}

const ROLES = ["Admin", "Manager", "Operator", "Viewer", "Member"];
 
export function UserCompaniesTab({ 
  userId,
  companies, 
  onAddCompany, 
  onRemoveCompany,
  onUpdateRole
}: UserCompaniesTabProps) {
  
  // Use provided companies or empty array
  const displayCompanies: CompanyPermission[] = companies || [];
  
  // Debug logging
  React.useEffect(() => {
    console.log("[UserCompaniesTab] Received companies:", companies);
    console.log("[UserCompaniesTab] Display count:", displayCompanies.length);
  }, [companies, displayCompanies.length]);
 
  const normalizeRole = (role: string) => {
    if (!role) return "Operator";
    const mapped: Record<string, string> = {
        'operator': 'Operator',
        'admin': 'Admin',
        'manager': 'Manager',
        'viewer': 'Viewer',
        'member': 'Member'
    };
    return mapped[role.toLowerCase()] || (role.charAt(0).toUpperCase() + role.slice(1).toLowerCase());
  };
 
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500 pb-16">
      
      {/* Header Info */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
         <div className="space-y-1.5">
            <h5 className="text-[9px] font-black uppercase tracking-[0.3em] text-mut opacity-50">Sincronización Holding</h5>
            <div className="flex items-center gap-4">
               <div className="p-2.5 rounded-lg bg-surf border border-border flex items-center gap-4 shadow-sm">
                  <Globe size={12} className="text-primary/40" />
                  <span className="text-[11px] font-black text-prim italic tracking-tighter leading-none tracking-tight">MULTI_COMPANY_SYNC</span>
                  <span className="h-4 w-px bg-border" />
                  <span className="text-[8px] font-bold text-mut uppercase tracking-widest leading-none">Activo en {displayCompanies.length} Sociedades</span>
               </div>
            </div>
         </div>
         <Button 
            onClick={onAddCompany}
            className="h-9 px-5 bg-primary text-on-accent hover:bg-primary/90 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all"
         >
            <Plus className="mr-2 h-3.5 w-3.5" /> Vincular Sociedad
         </Button>
      </div>
 
      {/* Society Grid */}
      <div className="grid grid-cols-1 gap-3">
         {displayCompanies.length > 0 ? (
           displayCompanies.map((company, i) => (
            <div key={i} className="group p-4 rounded-2xl border border-border bg-surf-2/30 hover:bg-surf hover:border-primary/20 transition-all flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
               
               <div className="flex items-center gap-5 min-w-0 relative z-10 flex-1">
                  <div className="h-10 w-10 rounded-xl bg-surf border border-border flex items-center justify-center text-primary/40 shadow-inner group-hover:scale-105 group-hover:text-primary transition-all duration-500">
                     <Building2 size={18} />
                  </div>
                  <div className="space-y-1.5 min-w-0">
                     <div className="flex items-center gap-3">
                        <h4 className="text-[13px] font-black italic tracking-tighter text-prim leading-none truncate">{company.company_name}</h4>
                     </div>                     <div className="flex items-center gap-3">
                        <div className="relative group/select">
                           <Select 
                             value={normalizeRole(company.role_in_company || "")} 
                             onValueChange={(val) => onUpdateRole?.(company.company_id, val)}
                           >
                             <SelectTrigger className="h-7 w-auto min-w-[110px] bg-primary/5 border-primary/10 text-primary text-[8px] font-black uppercase tracking-[0.2em] rounded-lg hover:bg-primary/10 transition-all pl-3 pr-8 relative">
                               <SelectValue />
                               <Edit3 size={10} className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-40 group-hover/select:opacity-100 transition-opacity" />
                             </SelectTrigger>
                             <SelectContent className="bg-surf-2 border-border shadow-2xl rounded-xl">
                               {ROLES.map(r => (
                                 <SelectItem key={r} value={r} className="text-[9px] font-black uppercase tracking-widest focus:bg-primary/10 focus:text-primary">
                                   {r}
                                 </SelectItem>
                               ))}
                             </SelectContent>
                           </Select>
                        </div>
                        <span className="text-[7.5px] font-black text-mut uppercase tracking-widest opacity-30 italic">Matrix_Edition</span>
                     </div>
                  </div>
               </div>
 
               {/* Matrix Summary Small */}
               <div className="flex items-center gap-1.5 relative z-10">
                  {company.modules && Object.entries(company.modules).slice(0,3).map(([mod, lvl], idx) => (
                     <div key={idx} className="px-2.5 py-1.5 rounded-lg bg-surf border border-border flex flex-col gap-1 min-w-[65px] group/mod hover:border-primary/30 transition-colors">
                        <span className="text-[6px] font-black text-mut uppercase tracking-widest leading-none opacity-50 group-hover/mod:opacity-100">{mod}</span>
                        <span className={cn("text-[8px] font-black italic tracking-tighter leading-none uppercase", 
                           lvl === 'APPROVE' ? 'text-emerald-500' : lvl === 'WRITE' ? 'text-primary' : 'text-sec'
                        )}>{lvl === 'APPROVE' ? 'APROBAR' : lvl === 'WRITE' ? 'EDITAR' : 'LEER'}</span>
                     </div>
                  ))}
               </div>
 
               {/* Actions */}
               <div className="flex items-center gap-2 relative z-10 shrink-0">
                  {company.origin === 'BYPASS' ? (
                     <div className="h-9 w-9 flex items-center justify-center text-mut/30" title="Acceso implícito por rol">
                        <Lock size={12} />
                     </div>
                  ) : (
                     <button 
                       onClick={() => onRemoveCompany?.(company.company_id)}
                       className="h-9 w-9 rounded-xl bg-surf border border-border flex items-center justify-center text-mut hover:text-rose-500 hover:bg-rose-500/10 hover:border-rose-500/20 transition-all active:scale-90"
                       title="Desvincular Sociedad"
                     >
                        <Trash2 size={14} />
                     </button>
                  )}
               </div>

 
            </div>
          ))
         ) : (
           <div className="py-20 text-center border-2 border-dashed border-border rounded-[2.5rem] bg-surf-2/10">
              <Building2 size={48} strokeWidth={1} className="mx-auto text-mut opacity-10 mb-6" />
              <p className="text-[12px] font-black uppercase tracking-[0.4em] text-mut italic opacity-30">Sin sociedades vinculadas</p>
           </div>
         )}
      </div>

      {/* Safety Info */}
      <div className="p-4 rounded-xl border border-border bg-surf-2/50 flex items-start gap-4">
         <div className="h-6 w-6 rounded-md bg-amber-500/10 flex items-center justify-center border border-amber-500/20 shadow-inner shrink-0">
            <Lock size={12} className="text-amber-500/60" />
         </div>
         <div className="space-y-1">
            <p className="text-[9px] font-black text-prim uppercase tracking-widest leading-none italic">Sincronización de Privilegios</p>
            <p className="text-[8px] font-medium text-mut leading-relaxed uppercase tracking-tighter">
               Cualquier cambio en la vinculación de sociedades requiere un refresco de caché de identidad global para surtir efecto en los nodos regionales.
            </p>
         </div>
      </div>

    </div>
  );
}
