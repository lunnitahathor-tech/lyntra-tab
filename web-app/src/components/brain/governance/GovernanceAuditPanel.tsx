"use client";

import React, { useEffect, useState } from "react";
import {
  History,
  Search,
  Filter,
  ShieldCheck,
  User,
  Clock,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Eye,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { GovernanceAuditService } from "@/lib/brain/governance-audit.service";
import { GovernanceAuditAction, GovernanceAuditCategory, GovernanceAuditResult } from "@/lib/brain/governance-audit.contracts";

interface GovernanceAuditPanelProps {
  category?: GovernanceAuditCategory;
  targetId?: string;
  className?: string;
}

export function GovernanceAuditPanel({ 
  category: initialCategory, 
  targetId,
  className 
}: GovernanceAuditPanelProps) {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [category, setCategory] = useState<GovernanceAuditCategory | 'ALL'>(initialCategory || 'ALL');
  const [result, setResult] = useState<GovernanceAuditResult | 'ALL'>('ALL');
  const [search, setSearch] = useState("");

  const loadLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchErr } = await GovernanceAuditService.queryEvents({
        category: category === 'ALL' ? undefined : category,
        result: result === 'ALL' ? undefined : result,
        limit: 50
      });

      if (fetchErr) throw fetchErr;
      setLogs(data || []);
    } catch (err: any) {
      setError(err.message || "Error al cargar la auditoría");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, [category, result, targetId]);

  const filteredLogs = logs.filter(log => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      log.action.toLowerCase().includes(q) ||
      log.actor_user_id.toLowerCase().includes(q) ||
      log.reason_code?.toLowerCase().includes(q)
    );
  });

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-500/10 rounded-xl border border-purple-500/20">
            <History className="h-5 w-5 text-purple-400" />
          </div>
          <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight">
            Trazabilidad Superior
          </h3>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-500 dark:text-white/20 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtro rápido..."
              className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-lg py-1.5 pl-9 pr-4 text-[10px] font-medium text-slate-800 dark:text-white focus:outline-none focus:border-purple-500/50 w-48 transition-all"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as any)}
            className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-lg py-1.5 px-3 text-[10px] font-black uppercase text-slate-700 dark:text-white/60 focus:outline-none focus:border-purple-500/50"
          >
            <option value="ALL">TODAS LAS CATEGORÍAS</option>
            <option value="POLICY">POLICY</option>
            <option value="COMMAND">COMMAND</option>
            <option value="FEDERATED">FEDERATED</option>
            <option value="SANDBOX">SANDBOX</option>
            <option value="SECURITY">SECURITY</option>
          </select>

          <select
            value={result}
            onChange={(e) => setResult(e.target.value as any)}
            className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 rounded-lg py-1.5 px-3 text-[10px] font-black uppercase text-slate-700 dark:text-white/60 focus:outline-none focus:border-purple-500/50"
          >
            <option value="ALL">TODOS LOS RESULTADOS</option>
            <option value="SUCCESS">SUCCESS</option>
            <option value="BLOCKED">BLOCKED</option>
            <option value="DENIED">DENIED</option>
            <option value="FAILED">FAILED</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/5 border border-rose-500/20 rounded-2xl flex items-center gap-3">
          <AlertCircle className="h-4 w-4 text-rose-500" />
          <p className="text-[11px] font-medium text-rose-300">{error}</p>
        </div>
      )}

      <div className="space-y-2 max-h-[500px] overflow-y-auto no-scrollbar pr-2">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 bg-slate-100 dark:bg-white/5 animate-pulse rounded-xl" />
          ))
        ) : filteredLogs.length === 0 ? (
          <div className="h-32 flex flex-col items-center justify-center bg-white/[0.01] rounded-2xl border border-dashed border-slate-200 dark:border-white/5 text-center">
            <History className="h-8 w-8 text-white/5 mb-2" />
            <p className="text-[10px] font-bold text-slate-500 dark:text-white/10 uppercase">
              No se han encontrado registros de auditoría
            </p>
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 hover:border-purple-500/20 transition-all group"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "px-2 py-0.5 rounded text-[9px] font-black uppercase",
                    log.result_status === 'SUCCESS' ? "bg-emerald-500/10 text-emerald-500" :
                    log.result_status === 'BLOCKED' ? "bg-amber-500/10 text-amber-500" :
                    log.result_status === 'DENIED' ? "bg-rose-500/10 text-rose-500" :
                    "bg-slate-500/10 text-slate-500"
                  )}>
                    {log.result_status}
                  </div>
                  <span className="text-[11px] font-black text-slate-800 dark:text-white uppercase tracking-tight">
                    {log.action}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 dark:text-white/20">
                  <Clock className="h-3 w-3" />
                  {new Date(log.occurred_at).toLocaleString()}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mt-3">
                <div className="flex items-center gap-2 overflow-hidden">
                  <User className="h-3 w-3 text-slate-500 dark:text-white/10 shrink-0" />
                  <span className="text-[9px] font-medium text-slate-500 dark:text-white/40 truncate">
                    Actor: {log.actor_user_id.slice(0, 8)}...
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-3 w-3 text-slate-500 dark:text-white/10 shrink-0" />
                  <span className="text-[9px] font-medium text-slate-500 dark:text-white/40 uppercase truncate">
                    {log.category} | {log.entity_type}
                  </span>
                </div>
                <div className="flex items-center gap-2 justify-end">
                  <button className="p-1 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded transition-all opacity-0 group-hover:opacity-100">
                    <Eye className="h-3 w-3 text-slate-500 dark:text-white/20 hover:text-white" />
                  </button>
                </div>
              </div>
              
              {log.reason_code && (
                <div className="mt-2 pt-2 border-t border-slate-200 dark:border-white/5">
                  <p className="text-[9px] font-black text-rose-500/60 uppercase italic">
                    Motivo: {log.reason_code}
                  </p>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
