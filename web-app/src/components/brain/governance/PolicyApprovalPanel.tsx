"use client";

import React, { useMemo, useState } from "react";
import {
  ShieldCheck,
  UserCheck,
  AlertTriangle,
  Lock,
  CheckCircle2,
  XCircle,
  Rocket,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BrainPolicyVersion } from "@/lib/brain/contracts";
import { PolicyValidationSummary } from "@/lib/brain/policy-validation";

interface PolicyApprovalPanelProps {
  version: BrainPolicyVersion;
  validation?: PolicyValidationSummary;
  currentUserId: string;
  currentUserRoles: string[];
  onApproved?: () => void;
  onActivated?: () => void;
  className?: string;
}

export function PolicyApprovalPanel({
  version,
  validation,
  currentUserId,
  currentUserRoles,
  onApproved,
  onActivated,
  className,
}: PolicyApprovalPanelProps) {
  const [loadingAction, setLoadingAction] = useState<"approve" | "activate" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isCreator = version.created_by === currentUserId;
  const isApprover = currentUserRoles.includes("Approver");
  const isDeployOperator = currentUserRoles.includes("DeployOperator");

  const isProposed = version.status === "proposed";
  const isApproved = version.status === "approved";
  const isActive = version.status === "active";

  const readiness = validation?.readiness;
  const isValidForApproval =
    readiness === "valid_for_approval" || readiness === "valid_for_deployment";

  const isValidForDeployment = readiness === "valid_for_deployment";

  const canApprove = useMemo(() => {
    return isProposed && !isCreator && isApprover && isValidForApproval;
  }, [isProposed, isCreator, isApprover, isValidForApproval]);

  const canActivate = useMemo(() => {
    return isApproved && !isCreator && isDeployOperator && isValidForDeployment;
  }, [isApproved, isCreator, isDeployOperator, isValidForDeployment]);

  const handleApprove = async () => {
    setLoadingAction("approve");
    setError(null);

    try {
      const response = await fetch("/api/policies/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ versionId: version.id }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Error al aprobar la política");
      }

      onApproved?.();
    } catch (err: any) {
      setError(err.message || "Error al aprobar la política");
    } finally {
      setLoadingAction(null);
    }
  };

  const handleActivate = async () => {
    setLoadingAction("activate");
    setError(null);

    try {
      const response = await fetch("/api/policies/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ versionId: version.id }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Error al activar la política");
      }

      onActivated?.();
    } catch (err: any) {
      setError(err.message || "Error al activar la política");
    } finally {
      setLoadingAction(null);
    }
  };

  const readinessLabel =
    readiness === "valid_for_deployment"
      ? "VALID_FOR_DEPLOYMENT"
      : readiness === "valid_for_approval"
      ? "VALID_FOR_APPROVAL"
      : readiness === "valid_for_review"
      ? "VALID_FOR_REVIEW"
      : readiness === "draft_only"
      ? "DRAFT_ONLY"
      : "BLOCKED";

  const readinessOk = isValidForApproval || isValidForDeployment;

  return (
    <div
      className={cn(
        "p-6 rounded-3xl bg-white dark:bg-slate-900/60 border border-slate-800 space-y-6",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-500/10 rounded-xl border border-purple-500/20">
            <ShieldCheck className="h-5 w-5 text-purple-400" />
          </div>
          <h3 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tight">
            Control de Aprobación
          </h3>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-end">
          {isApprover && (
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-black text-emerald-400 uppercase">
              <UserCheck className="h-3 w-3" />
              Approver
            </div>
          )}

          {isDeployOperator && (
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-sky-500/10 border border-sky-500/20 text-[9px] font-black text-sky-400 uppercase">
              <Rocket className="h-3 w-3" />
              Deploy Operator
            </div>
          )}

          {!isApprover && !isDeployOperator && (
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-slate-500/10 border border-slate-500/20 text-[9px] font-black text-slate-500 dark:text-white/70 uppercase">
              <Lock className="h-3 w-3" />
              Observer Only
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div
          className={cn(
            "flex items-center justify-between p-4 rounded-2xl border transition-all",
            readinessOk ? "bg-emerald-500/5 border-emerald-500/20" : "bg-rose-500/5 border-rose-500/20"
          )}
        >
          <div className="flex items-center gap-3">
            {readinessOk ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            ) : (
              <XCircle className="h-4 w-4 text-rose-500" />
            )}
            <span className="text-[11px] font-bold text-slate-200">Readiness de Validación</span>
          </div>
          <span
            className={cn(
              "text-[9px] font-black uppercase",
              readinessOk ? "text-emerald-500" : "text-rose-500"
            )}
          >
            {readinessLabel}
          </span>
        </div>

        <div
          className={cn(
            "flex items-center justify-between p-4 rounded-2xl border transition-all",
            !isCreator ? "bg-emerald-500/5 border-emerald-500/20" : "bg-amber-500/5 border-amber-500/20"
          )}
        >
          <div className="flex items-center gap-3">
            {!isCreator ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            )}
            <span className="text-[11px] font-bold text-slate-200">
              Segregación de Funciones (autor ≠ aprobador/desplegador)
            </span>
          </div>
          <span
            className={cn(
              "text-[9px] font-black uppercase",
              !isCreator ? "text-emerald-500" : "text-amber-500"
            )}
          >
            {!isCreator ? "CLEAR" : "VIOLATION"}
          </span>
        </div>
      </div>

      {isCreator && (
        <div className="p-4 bg-amber-500/5 border border-amber-500/10 rounded-2xl flex gap-3">
          <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
          <p className="text-[10px] text-amber-200/60 leading-relaxed font-medium">
            <strong className="text-amber-500">Aviso de Segregación:</strong> eres el autor de esta
            versión. No puedes aprobarla ni activarla.
          </p>
        </div>
      )}

      {isProposed && (
        <button
          onClick={handleApprove}
          disabled={!canApprove || loadingAction !== null}
          className={cn(
            "w-full h-12 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2",
            canApprove
              ? "bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/20"
              : "bg-white dark:bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"
          )}
        >
          {loadingAction === "approve" ? (
            <div className="h-4 w-4 border-2 border-white/20 border-t-white animate-spin rounded-full" />
          ) : (
            <>
              <ShieldCheck className="h-4 w-4" />
              APROBAR POLÍTICA
            </>
          )}
        </button>
      )}

      {isApproved && (
        <button
          onClick={handleActivate}
          disabled={!canActivate || loadingAction !== null}
          className={cn(
            "w-full h-12 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2",
            canActivate
              ? "bg-sky-600 hover:bg-sky-500 text-slate-800 dark:text-white shadow-lg shadow-sky-600/20"
              : "bg-white dark:bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"
          )}
        >
          {loadingAction === "activate" ? (
            <div className="h-4 w-4 border-2 border-white/20 border-t-white animate-spin rounded-full" />
          ) : (
            <>
              <Rocket className="h-4 w-4" />
              ACTIVAR POLÍTICA
            </>
          )}
        </button>
      )}

      {isActive && (
        <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl flex items-center justify-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          <span className="text-[11px] font-black text-emerald-400 uppercase tracking-widest">
            Política Actualmente Activa
          </span>
        </div>
      )}

      {error && <p className="text-[10px] font-bold text-rose-500 text-center mt-2">{error}</p>}
    </div>
  );
}
