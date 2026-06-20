"use client";

import React, { useState, useEffect } from "react";
import { LyntraAlert, AlertStatus, AlertSeverity, ComplianceCase } from "@/lib/treasury/contracts/alerts";
import { AlertService } from "@/lib/treasury/services/alert.service";
import { Bell, ShieldAlert, CheckCircle, Info, Filter, ArrowUpRight, Briefcase, User, Search } from "lucide-react";

export function AlertTriageInbox({ companyId }: { companyId: string }) {
  const [alerts, setAlerts] = useState<LyntraAlert[]>([]);
  const [cases, setCases] = useState<ComplianceCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<AlertStatus | "ALL" | "CASES">("PENDING");

  useEffect(() => {
    if (activeFilter === "CASES") {
        // loadCases(); // Simplified for now
    } else {
        loadAlerts();
    }
  }, [companyId, activeFilter]);

  async function loadAlerts() {
    setLoading(true);
    try {
      const data = await AlertService.getAlerts(companyId, { 
        status: activeFilter === "ALL" || activeFilter === "CASES" ? undefined : activeFilter 
      });
      setAlerts(data);
    } catch (err) {
      console.error("Failed to load alerts", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleAction(alertId: string, action: 'ACKNOWLEDGE' | 'ESCALATE' | 'RESOLVE' | 'INVESTIGATE') {
    try {
      if (action === 'INVESTIGATE') {
        const newCase = await AlertService.createCase({
            company_id: companyId,
            title: `Investigation: ${alerts.find(a => a.id === alertId)?.title}`,
            owner_id: "system-analyst",
            severity: alerts.find(a => a.id === alertId)?.severity || 'MEDIUM',
            description: "Automatically created from alert triage."
        });
        await AlertService.associateAlertToCase(alertId, newCase.id);
      } else {
        await AlertService.takeAction({
            alert_id: alertId,
            performed_by: "system-user",
            action: action as any,
            comment: `Action ${action} performed from Triage Inbox.`
        });
      }
      loadAlerts();
    } catch (err) {
      alert("Failed to perform action");
    }
  }

  // ... colors mapping same as before ...

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* 1. HEADER & FILTERS */}
      <header className="flex justify-between items-center bg-slate-50 dark:bg-white/[0.02] border border-white/[0.05] backdrop-blur-md p-4 rounded-xl">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-500/20 rounded-lg">
            <ShieldAlert className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-slate-800 dark:text-white">Alert & Risk Center</h1>
            <p className="text-xs text-slate-500 dark:text-white/70">Operational triage, cases and exception governance</p>
          </div>
        </div>

        <div className="flex bg-white dark:bg-black/20 p-1 rounded-lg border border-slate-200 dark:border-white/5">
          {["PENDING", "ACKNOWLEDGED", "CASES", "ALL"].map((f) => (
            <button
              key={f}
              onClick={() => setActiveFilter(f as any)}
              className={`px-3 py-1 text-[10px] font-bold tracking-widest uppercase rounded-md transition-all ${
                activeFilter === f ? "bg-indigo-500 text-white shadow-lg" : "text-slate-500 hover:text-white"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </header>

      {/* 2. ALERTS LIST */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
        {loading ? (
          <div className="flex items-center justify-center h-40">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
          </div>
        ) : alerts.length === 0 ? (
          <div className="bg-white/[0.01] border border-white/[0.05] rounded-xl p-12 text-center">
            <CheckCircle className="w-12 h-12 text-emerald-500/30 mx-auto mb-4" />
            <h3 className="text-slate-800 dark:text-white font-medium">Clear Slate</h3>
            <p className="text-sm text-slate-500">No active signals requiring immediate triage.</p>
          </div>
        ) : (
          alerts.map((alert) => (
            <div 
              key={alert.id}
              className="group bg-slate-50 dark:bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.05] rounded-xl p-4 transition-all flex items-start justify-between"
            >
              <div className="flex space-x-4">
                <div className={`mt-1 h-3 w-3 rounded-full ${
                  alert.severity === 'CRITICAL' ? 'bg-red-500 shadow-sm dark:shadow-[0_0_15px_rgba(239,68,68,0.7)]' :
                  alert.severity === 'HIGH' ? 'bg-orange-500' : 'bg-indigo-500'
                }`} />
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded border text-indigo-400 border-indigo-500/30 bg-indigo-500/10 uppercase">
                      {alert.category}
                    </span>
                    {alert.case_id && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded border text-emerald-400 border-emerald-500/30 bg-emerald-500/10 flex items-center">
                            <Briefcase className="w-3 h-3 mr-1" /> UNDER INVESTIGATION
                        </span>
                    )}
                  </div>
                  <h3 className="text-slate-800 dark:text-white font-semibold leading-snug">{alert.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-white/70 mt-1 max-w-2xl">{alert.description}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-all">
                {!alert.case_id && (
                    <button 
                        onClick={() => handleAction(alert.id, 'INVESTIGATE')}
                        title="Create Investigative Case"
                        className="p-2 hover:bg-slate-200 dark:bg-white/10 rounded-lg text-slate-500 dark:text-white/70 hover:text-indigo-400 transition-colors"
                    >
                        <Search className="w-4 h-4" />
                    </button>
                )}
                <button 
                  onClick={() => handleAction(alert.id, 'RESOLVE')}
                  className="p-2 hover:bg-slate-200 dark:bg-white/10 rounded-lg text-slate-500 dark:text-white/70 hover:text-emerald-400 transition-colors"
                >
                  <CheckCircle className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
