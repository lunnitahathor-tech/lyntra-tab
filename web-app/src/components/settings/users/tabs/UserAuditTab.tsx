"use client";

import React from "react";
import { IAMUser } from "@/types/iam";
import { 
  ShieldCheck, Activity, Clock, Mail, 
  Settings, Key, Radio, Database, Server, 
  UserCheck, Globe, History, Eye, Search,
  ArrowRight, Filter, Download, Zap, AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils";

interface UserAuditTabProps {
  user: IAMUser;
}

import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";

interface AuditLog {
  id: string;
  title: string;
  message: string;
  type: string;
  created_at: string;
  meta: any;
}

export function UserAuditTab({ user }: UserAuditTabProps) {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLogs() {
        try {
            const res = await fetch(`/api/governance/audit?targetUserId=${user.id}`);
            const data = await res.json();
            if (data.success) {
                setLogs(data.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }
    fetchLogs();
  }, [user.id]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500 pb-16">
      
      {/* Activity Analytics Row - Real State */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-4 rounded-xl bg-surf border border-border space-y-2 group transition-all hover:border-primary/30 shadow-sm">
               <div className="flex items-center gap-3">
                  <div className="p-1.5 h-6 w-6 flex items-center justify-center rounded-md bg-transparent border border-primary text-primary">
                     <Activity size={11} strokeWidth={2.5} />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-mut leading-none italic">Eventos Registrados</p>
               </div>
               <p className="text-[14px] font-black italic tracking-tighter text-sec">{loading ? "..." : logs.length} Operaciones de Gobierno</p>
            </div>
            <div className="p-4 rounded-xl bg-surf border border-border space-y-2 group transition-all hover:border-emerald-500/30 shadow-sm">
               <div className="flex items-center gap-3">
                  <div className="p-1.5 h-6 w-6 flex items-center justify-center rounded-md bg-emerald-500/5 border border-emerald-500/10 text-emerald-500">
                     <ShieldCheck size={11} strokeWidth={2.5} />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-mut leading-none italic">Nivel de Confianza</p>
               </div>
               <p className="text-[14px] font-black italic tracking-tighter text-emerald-500 uppercase">Verificado por IA</p>
            </div>
      </div>

      {/* Main Audit Logs */}
      <div className="space-y-3">
         <h5 className="text-[9px] font-black uppercase tracking-[0.3em] text-mut flex items-center gap-2 px-1">
            <History size={10} className="text-primary/40" /> Timeline de Gobierno
         </h5>

         <div className="min-h-[200px] space-y-2">
            {loading ? (
                <div className="flex items-center justify-center py-20 bg-surf-2/20 border-2 border-dashed border-border rounded-[2rem]">
                    <Loader2 size={24} className="animate-spin text-mut opacity-30" />
                </div>
            ) : logs.length > 0 ? (
                logs.map((log) => (
                    <div key={log.id} className="p-4 rounded-xl bg-surf border border-border hover:border-primary/20 transition-all group flex items-start gap-4 shadow-sm">
                        <div className={cn("p-2 rounded-lg border flex-shrink-0", 
                            log.type === 'CRITICAL' ? 'bg-rose-500/5 border-rose-500/10 text-rose-500' :
                            log.type === 'SECURITY' || log.type === 'WARNING' ? 'bg-amber-500/5 border-amber-500/10 text-amber-500' :
                            'bg-primary/5 border-primary/10 text-primary'
                        )}>
                            {log.type === 'CRITICAL' ? <AlertCircle size={14} /> : <Zap size={14} />}
                        </div>
                        <div className="space-y-1 flex-1">
                            <div className="flex items-center justify-between">
                                <h6 className="text-[11px] font-black italic text-prim leading-none">{log.title}</h6>
                                <span className="text-[8px] font-black text-mut uppercase tracking-widest">
                                    {new Date(log.created_at).toLocaleString()}
                                </span>
                            </div>
                            <p className="text-[10px] font-bold text-mut leading-tight">{log.message}</p>
                            {log.meta && Object.keys(log.meta).length > 0 && (
                                <div className="mt-2 text-[7px] font-mono text-mut/40 uppercase tracking-widest border-l-2 border-border pl-2 line-clamp-1 group-hover:line-clamp-none transition-all">
                                    {JSON.stringify(log.meta)}
                                </div>
                            )}
                        </div>
                    </div>
                ))
            ) : (
                <div className="rounded-[2.5rem] bg-surf-2/20 border-2 border-dashed border-border overflow-hidden py-24 text-center">
                    <History size={40} className="mx-auto text-mut opacity-20 mb-6" />
                    <div className="space-y-2">
                        <h3 className="text-[12px] font-black text-prim uppercase tracking-[0.3em] italic">Vault Vacío</h3>
                        <p className="text-[9px] font-black text-mut uppercase tracking-widest opacity-60">No se han registrado eventos de gobierno críticos todavía</p>
                    </div>
                </div>
            )}
         </div>
      </div>

      {/* Safety Notice */}
      <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 flex items-start gap-4 shadow-sm">
         <AlertCircle size={14} className="text-primary mt-0.5 shrink-0" />
         <div className="space-y-1">
            <p className="text-[9px] font-black text-primary uppercase tracking-widest leading-none italic">Sistema de Trazabilidad Lyntra</p>
            <p className="text-[8.5px] font-medium text-sec leading-relaxed uppercase tracking-tighter">
               Los registros de auditoría comenzarán a generarse automáticamente tras la primera operación de nivel 2 realizada por el usuario.
            </p>
         </div>
      </div>

    </div>
  );
}

// Helper icons because BarChart2 was missing
function BarChart2(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}
