"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRightLeft,
  Building2,
  Check,
  Plus,
  Settings2,
  ShieldCheck,
  Trash2,
  Users,
  Play,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  BudgetLine,
  IntercompanyAllocationKey,
  IntercompanyRule,
  IntercompanyCharge,
} from "@/lib/brain/contracts";
import { BudgetIntercompanyService } from "@/lib/brain/budget-intercompany.service";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

interface IntercompanyRulesPanelProps {
  companyId: string;
  lines: BudgetLine[];
}

type CompanyOption = {
  id: string;
  name: string;
};

type ConsumptionModel = "RECEPTOR" | "EMISOR" | "DUAL" | "NONE";

type IncomingChargeExtended = IntercompanyCharge & {
  source_line?: {
    id?: string;
    code?: string;
    name?: string;
  } | null;
};

type NewAllocationKeyState = {
  name: string;
  description: string;
  splits: {
    target_company_id: string;
    weight: number;
  }[];
};

const EMPTY_NEW_KEY: NewAllocationKeyState = {
  name: "",
  description: "",
  splits: [],
};

export function IntercompanyRulesPanel({
  companyId,
  lines,
}: IntercompanyRulesPanelProps) {
  const [keys, setKeys] = useState<IntercompanyAllocationKey[]>([]);
  const [rules, setRules] = useState<IntercompanyRule[]>([]);
  const [companies, setCompanies] = useState<CompanyOption[]>([]);
  const [incomingCharges, setIncomingCharges] = useState<IncomingChargeExtended[]>([]);
  const [loading, setLoading] = useState(true);

  const [isKeyDialogOpen, setIsKeyDialogOpen] = useState(false);
  const [runningRuleId, setRunningRuleId] = useState<string | null>(null);
  const [savingKey, setSavingKey] = useState(false);

  const [newKey, setNewKey] = useState<NewAllocationKeyState>(EMPTY_NEW_KEY);

  const [selectedTargetLines, setSelectedTargetLines] = useState<Record<string, string>>({});
  const [approvingChargeId, setApprovingChargeId] = useState<string | null>(null);
  const [rejectingChargeId, setRejectingChargeId] = useState<string | null>(null);

  const pendingIncomingCharges = useMemo(
    () => incomingCharges.filter((c) => c.status === "PENDING"),
    [incomingCharges]
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [keysData, rulesData, incomingData, companiesRes] = await Promise.all([
        BudgetIntercompanyService.getAllocationKeys(companyId),
        BudgetIntercompanyService.getIntercompanyRules(companyId),
        BudgetIntercompanyService.getIncomingCharges(companyId),
        supabase.from("eth_companies").select("id, name").order("name"),
      ]);

      if (companiesRes.error) throw companiesRes.error;

      setKeys(keysData ?? []);
      setRules(rulesData ?? []);
      setIncomingCharges((incomingData ?? []) as IncomingChargeExtended[]);
      setCompanies((companiesRes.data ?? []) as CompanyOption[]);
    } catch (err) {
      console.error("Error loading intercompany data:", err);
      toast.error("Error cargando datos intercompany");
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleRunAllocation = async (ruleId: string) => {
    setRunningRuleId(ruleId);
    try {
      await BudgetIntercompanyService.runAllocation(ruleId);
      toast.success("Motor de reparto ejecutado con éxito");
      await loadData();
    } catch (err) {
      console.error("Error running allocation:", err);
      toast.error("Error al ejecutar el motor de reparto");
    } finally {
      setRunningRuleId(null);
    }
  };

  const handleCreateKey = async () => {
    if (!newKey.name.trim()) {
      toast.error("El nombre de la llave es obligatorio");
      return;
    }

    if (newKey.splits.length === 0) {
      toast.error("Debes añadir al menos una empresa receptora");
      return;
    }

    if (newKey.splits.some((s) => !s.target_company_id)) {
      toast.error("Todas las filas deben tener empresa destino");
      return;
    }

    const duplicatedTargets = new Set<string>();
    const hasDuplicates = newKey.splits.some((s) => {
      if (duplicatedTargets.has(s.target_company_id)) return true;
      duplicatedTargets.add(s.target_company_id);
      return false;
    });

    if (hasDuplicates) {
      toast.error("No puede haber empresas repetidas en la misma llave");
      return;
    }

    const totalWeight = newKey.splits.reduce((acc, s) => acc + Number(s.weight || 0), 0);
    if (Math.abs(totalWeight - 100) > 0.01) {
      toast.error("El reparto total debe sumar 100%");
      return;
    }

    setSavingKey(true);
    try {
      const created = await BudgetIntercompanyService.upsertAllocationKey({
        company_id: companyId,
        name: newKey.name.trim(),
        description: newKey.description.trim(),
        key_type: "PERCENTAGE",
        splits: newKey.splits.map((s) => ({
          target_company_id: s.target_company_id,
          weight: Number(s.weight),
        })),
      });

      setKeys((prev) => [...prev, created]);
      setIsKeyDialogOpen(false);
      setNewKey(EMPTY_NEW_KEY);
      toast.success("Llave de reparto creada");
    } catch (err) {
      console.error("Error creating allocation key:", err);
      toast.error("Error al crear llave");
    } finally {
      setSavingKey(false);
    }
  };

  const handleAssignRule = async (
    lineId: string,
    keyId: string,
    model: ConsumptionModel = "RECEPTOR"
  ) => {
    const existingRule = rules.find((r) => r.source_line_id === lineId);

    try {
      // "none" desactiva la regla actual sin mandar un allocation_key_id inválido.
      if (keyId === "none") {
        if (!existingRule) {
          setRules((prev) => prev.filter((r) => r.source_line_id !== lineId));
          toast.success("Regla eliminada");
          return;
        }

        await BudgetIntercompanyService.upsertIntercompanyRule({
          company_id: companyId,
          source_line_id: lineId,
          allocation_key_id: existingRule.allocation_key_id,
          consumption_model: existingRule.consumption_model ?? "RECEPTOR",
          is_active: false,
        });

        setRules((prev) => prev.filter((r) => r.source_line_id !== lineId));
        toast.success("Regla eliminada");
        return;
      }

      const rule = await BudgetIntercompanyService.upsertIntercompanyRule({
        company_id: companyId,
        source_line_id: lineId,
        allocation_key_id: keyId,
        consumption_model: model,
        is_active: true,
      });

      setRules((prev) => {
        const filtered = prev.filter((r) => r.source_line_id !== lineId);
        return [...filtered, rule];
      });

      toast.success("Regla actualizada");
    } catch (err) {
      console.error("Error assigning rule:", err);
      toast.error("Error al asignar regla");
    }
  };

  const handleApproveCharge = async (chargeId: string) => {
    const targetLineId = selectedTargetLines[chargeId];
    if (!targetLineId) {
      toast.error("Selecciona una línea destino antes de aprobar");
      return;
    }

    setApprovingChargeId(chargeId);
    try {
      await BudgetIntercompanyService.updateChargeStatus(chargeId, "POSTED", targetLineId);
      setIncomingCharges((prev) => prev.filter((c) => c.id !== chargeId));
      setSelectedTargetLines((prev) => {
        const next = { ...prev };
        delete next[chargeId];
        return next;
      });
      toast.success("Cargo intercompany aprobado e imputado");
      await loadData();
    } catch (err) {
      console.error("Error approving charge:", err);
      toast.error("Error al aprobar cargo");
    } finally {
      setApprovingChargeId(null);
    }
  };

  const handleRejectCharge = async (chargeId: string) => {
    setRejectingChargeId(chargeId);
    try {
      await BudgetIntercompanyService.updateChargeStatus(chargeId, "REJECTED");
      setIncomingCharges((prev) => prev.filter((c) => c.id !== chargeId));
      setSelectedTargetLines((prev) => {
        const next = { ...prev };
        delete next[chargeId];
        return next;
      });
      toast.success("Cargo intercompany rechazado");
      await loadData();
    } catch (err) {
      console.error("Error rejecting charge:", err);
      toast.error("Error al rechazar cargo");
    } finally {
      setRejectingChargeId(null);
    }
  };

  if (loading) {
    return (
      <div className="p-12 animate-pulse space-y-4">
        <div className="h-40 bg-slate-100 dark:bg-white/5 rounded-3xl" />
        <div className="h-60 bg-slate-100 dark:bg-white/5 rounded-3xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Sección 0: Cargos Pendientes de Aprobación */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-6 w-6 text-emerald-500" />
          <div>
            <h2 className="text-2xl font-black italic tracking-tighter uppercase text-slate-800 dark:text-white">
              Cargos Entrantes
            </h2>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              Aprobación de imputaciones intercompany desde Holding
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pendingIncomingCharges.map((charge) => (
            <Card
              key={charge.id}
              className="bg-emerald-500/[0.03] border-emerald-500/20 rounded-3xl overflow-hidden border-dashed group hover:border-emerald-500/40 transition-all"
            >
              <CardContent className="p-6 flex flex-col gap-4">
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1 min-w-0">
                    <Badge className="bg-emerald-500/10 text-emerald-500 border-none text-[8px] h-4 rounded-md mb-1 uppercase font-black">
                      Pendiente de Imputación
                    </Badge>

                    <p className="text-[12px] font-black uppercase text-slate-800 dark:text-white truncate">
                      {charge.source_line?.name || "Cargo Intercompany"}
                    </p>

                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">
                      Origen: {charge.source_line?.code || "Holding"} •{" "}
                      {Number(charge.amount || 0).toLocaleString()} €
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-xl font-black italic tracking-tighter text-emerald-500">
                      +{Number(charge.amount || 0).toLocaleString()} €
                    </p>
                  </div>
                </div>

                <div className="flex gap-2 pt-2 border-t border-slate-200 dark:border-white/5">
                  <Select
                    value={selectedTargetLines[charge.id] || ""}
                    onValueChange={(val) =>
                      setSelectedTargetLines((prev) => ({
                        ...prev,
                        [charge.id]: val,
                      }))
                    }
                  >
                    <SelectTrigger className="flex-1 bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 h-10 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">
                      <SelectValue placeholder="Seleccionar línea local..." />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-slate-900 border-slate-300 dark:border-white/10 text-slate-800 dark:text-white">
                      {lines.map((l) => (
                        <SelectItem key={l.id} value={l.id}>
                          {l.name} ({l.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Button
                    variant="ghost"
                    onClick={() => void handleApproveCharge(charge.id)}
                    disabled={!selectedTargetLines[charge.id] || approvingChargeId === charge.id}
                    className="h-10 px-3 rounded-xl text-emerald-500 hover:bg-emerald-500/10 border border-slate-200 dark:border-white/5"
                  >
                    <Check className="h-4 w-4" />
                  </Button>

                  <Button
                    variant="ghost"
                    onClick={() => void handleRejectCharge(charge.id)}
                    disabled={rejectingChargeId === charge.id}
                    className="h-10 w-10 rounded-xl text-rose-500 hover:bg-rose-500/10 border border-slate-200 dark:border-white/5"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {pendingIncomingCharges.length === 0 && (
            <div className="col-span-2 p-8 border border-dashed border-slate-200 dark:border-white/5 rounded-3xl text-center">
              <ShieldCheck className="h-8 w-8 text-slate-700 mx-auto mb-3 opacity-50" />
              <p className="text-[10px] font-black uppercase text-slate-600 tracking-widest">
                No hay cargos intercompany pendientes
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Sección 1: Gestión de Llaves */}
      <div className="flex justify-between items-end pt-8 border-t border-slate-200 dark:border-white/5 gap-4">
        <div>
          <h2 className="text-3xl font-black italic tracking-tighter uppercase text-slate-800 dark:text-white">
            Allocation Keys
          </h2>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            Modelos de reparto para Shared Services
          </p>
        </div>

        <Dialog open={isKeyDialogOpen} onOpenChange={setIsKeyDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl h-10 px-6 font-black uppercase text-[10px] tracking-widest">
              <Plus className="h-4 w-4 mr-2" /> Nueva Llave
            </Button>
          </DialogTrigger>

          <DialogContent className="bg-white dark:bg-[#0a0a0a] border-slate-300 dark:border-white/10 rounded-[2rem] text-white">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black italic tracking-tighter uppercase">
                Crear Modelo de Reparto
              </DialogTitle>
              <DialogDescription className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                Define cómo se distribuirá el coste entre filiales
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6 pt-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">
                  Nombre del Modelo
                </label>
                <Input
                  placeholder="Ej: Reparto por Ingresos 2026"
                  className="bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 h-10 rounded-xl text-slate-800 dark:text-white font-bold"
                  value={newKey.name}
                  onChange={(e) => setNewKey((prev) => ({ ...prev, name: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest">
                  Descripción
                </label>
                <Input
                  placeholder="Ej: Reparto corporativo de IT entre filiales"
                  className="bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 h-10 rounded-xl text-slate-800 dark:text-white font-bold"
                  value={newKey.description}
                  onChange={(e) =>
                    setNewKey((prev) => ({ ...prev, description: e.target.value }))
                  }
                />
              </div>

              <div className="space-y-4 bg-slate-100 dark:bg-white/5 p-6 rounded-3xl border border-slate-200 dark:border-white/5">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-[10px] font-black uppercase text-indigo-400 tracking-widest">
                    Distribución Filiales (%)
                  </label>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-[9px] font-black uppercase text-indigo-400 p-0 h-auto"
                    onClick={() =>
                      setNewKey((prev) => ({
                        ...prev,
                        splits: [
                          ...prev.splits,
                          { target_company_id: "", weight: 0 },
                        ],
                      }))
                    }
                  >
                    + Añadir Empresa
                  </Button>
                </div>

                {newKey.splits.map((split, i) => (
                  <div
                    key={`${split.target_company_id}-${i}`}
                    className="flex gap-4 items-center animate-in slide-in-from-left duration-300"
                  >
                    <div className="flex-1">
                      <Select
                        value={split.target_company_id}
                        onValueChange={(val) => {
                          setNewKey((prev) => {
                            const copy = [...prev.splits];
                            copy[i] = { ...copy[i], target_company_id: val };
                            return { ...prev, splits: copy };
                          });
                        }}
                      >
                        <SelectTrigger className="bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 h-10 rounded-xl">
                          <SelectValue placeholder="Seleccionar Empresa" />
                        </SelectTrigger>
                        <SelectContent className="bg-white dark:bg-slate-900 border-slate-300 dark:border-white/10 text-slate-800 dark:text-white">
                          {companies
                            .filter((c) => c.id !== companyId)
                            .map((c) => (
                              <SelectItem key={c.id} value={c.id}>
                                {c.name}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="w-24">
                      <Input
                        type="number"
                        placeholder="%"
                        className="bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 h-10 rounded-xl font-black italic text-right"
                        value={split.weight}
                        onChange={(e) => {
                          const nextWeight = Number(e.target.value);
                          setNewKey((prev) => {
                            const copy = [...prev.splits];
                            copy[i] = {
                              ...copy[i],
                              weight: Number.isFinite(nextWeight) ? nextWeight : 0,
                            };
                            return { ...prev, splits: copy };
                          });
                        }}
                      />
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-10 w-10 text-rose-500 hover:bg-rose-500/10"
                      onClick={() => {
                        setNewKey((prev) => ({
                          ...prev,
                          splits: prev.splits.filter((_, idx) => idx !== i),
                        }));
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}

                {newKey.splits.length > 0 && (
                  <div className="pt-2 border-t border-slate-200 dark:border-white/5 flex justify-between items-center">
                    <span className="text-[9px] font-black uppercase text-slate-500 tracking-widest">
                      Total actual
                    </span>
                    <span
                      className={cn(
                        "text-sm font-black italic tracking-tighter",
                        Math.abs(
                          newKey.splits.reduce((acc, s) => acc + Number(s.weight || 0), 0) - 100
                        ) < 0.01
                          ? "text-emerald-500"
                          : "text-rose-500"
                      )}
                    >
                      {newKey.splits
                        .reduce((acc, s) => acc + Number(s.weight || 0), 0)
                        .toFixed(2)}
                      %
                    </span>
                  </div>
                )}
              </div>
            </div>

            <DialogFooter className="mt-6">
              <Button
                onClick={() => void handleCreateKey()}
                disabled={savingKey}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white h-12 rounded-2xl font-black uppercase tracking-widest"
              >
                Crear Llave de Asignación
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Listado de Llaves Existentes */}
        <div className="space-y-4">
          {keys.map((key) => (
            <Card
              key={key.id}
              className="bg-white dark:bg-[#0c0c0c] border-slate-200 dark:border-white/5 rounded-[2rem] overflow-hidden group hover:border-indigo-500/30 transition-all"
            >
              <CardHeader className="pb-4 border-b border-slate-200 dark:border-white/5">
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1 min-w-0">
                    <CardTitle className="text-xl font-black italic tracking-tighter uppercase text-slate-800 dark:text-white truncate">
                      {key.name}
                    </CardTitle>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                      {key.key_type} • {key.splits.length} Filiales
                    </p>
                    {key.description && (
                      <p className="text-[10px] font-bold text-slate-600">
                        {key.description}
                      </p>
                    )}
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 shrink-0"
                    type="button"
                  >
                    <Settings2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="pt-6 space-y-4">
                <div className="space-y-3">
                  {key.splits.map((s, i) => (
                    <div
                      key={`${key.id}-${s.target_company_id}-${i}`}
                      className="flex justify-between items-center bg-slate-50 dark:bg-white/[0.02] p-3 rounded-2xl border border-slate-200 dark:border-white/5"
                    >
                      <div className="flex items-center gap-3">
                        <Building2 className="h-3.5 w-3.5 text-indigo-400" />
                        <p className="text-[10px] font-black uppercase text-slate-500 dark:text-white/70">
                          {companies.find((c) => c.id === s.target_company_id)?.name ||
                            "Empresa Desconocida"}
                        </p>
                      </div>
                      <p className="text-sm font-black italic tracking-tighter text-slate-800 dark:text-white">
                        {s.weight}%
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}

          {keys.length === 0 && (
            <div className="p-8 border border-dashed border-slate-300 dark:border-white/10 rounded-3xl text-center">
              <Users className="h-8 w-8 text-slate-600 mx-auto mb-3" />
              <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">
                No hay llaves de reparto definidas
              </p>
            </div>
          )}
        </div>

        {/* Asignación de Reglas a Líneas */}
        <div className="bg-white dark:bg-[#060606] border border-slate-200 dark:border-white/5 rounded-[2.5rem] p-8 flex flex-col h-full overflow-hidden">
          <div className="flex items-center gap-4 mb-8">
            <div className="h-12 w-12 bg-indigo-600/10 rounded-2xl flex items-center justify-center border border-indigo-500/20">
              <ArrowRightLeft className="h-6 w-6 text-indigo-500" />
            </div>
            <div>
              <h3 className="text-2xl font-black italic tracking-tighter uppercase text-slate-800 dark:text-white">
                Mapeo de Líneas Emisoras
              </h3>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Asigna llaves de reparto y modelo de consumo
              </p>
            </div>
          </div>

          <div className="flex-1 overflow-auto custom-scrollbar space-y-3 pr-2">
            {lines.map((line) => {
              const rule = rules.find((r) => r.source_line_id === line.id);

              return (
                <div
                  key={line.id}
                  className="p-4 bg-white/[0.01] border border-slate-200 dark:border-white/5 rounded-2xl flex flex-col gap-4 group/line hover:bg-white/[0.03] transition-all"
                >
                  <div className="flex justify-between items-center gap-4">
                    <div className="space-y-1 min-w-0">
                      <p className="text-[11px] font-black uppercase text-slate-800 dark:text-white tracking-widest truncate">
                        {line.name}
                      </p>
                      <p className="text-[9px] font-bold text-slate-600 uppercase tracking-tighter">
                        {line.code} • {line.line_type}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Select
                        value={rule?.allocation_key_id || "none"}
                        onValueChange={(val) =>
                          void handleAssignRule(
                            line.id,
                            val,
                            (rule?.consumption_model as ConsumptionModel | undefined) ||
                              "RECEPTOR"
                          )
                        }
                      >
                        <SelectTrigger
                          className={cn(
                            "w-44 bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 h-10 rounded-xl text-[10px] font-black uppercase tracking-widest",
                            rule ? "text-indigo-400 border-indigo-500/30" : "text-slate-500"
                          )}
                        >
                          <SelectValue placeholder="Sin reparto" />
                        </SelectTrigger>
                        <SelectContent className="bg-white dark:bg-slate-900 border-slate-300 dark:border-white/10 text-slate-800 dark:text-white">
                          <SelectItem value="none">Ninguno</SelectItem>
                          {keys.map((k) => (
                            <SelectItem key={k.id} value={k.id}>
                              {k.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      {rule && (
                        <Button
                          onClick={() => void handleRunAllocation(rule.id)}
                          disabled={runningRuleId === rule.id}
                          className="h-10 w-10 rounded-xl bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-500 border border-indigo-500/10"
                        >
                          {runningRuleId === rule.id ? (
                            <Play className="h-4 w-4 animate-ping" />
                          ) : (
                            <Play className="h-4 w-4" />
                          )}
                        </Button>
                      )}
                    </div>
                  </div>

                  {rule && (
                    <div className="flex items-center gap-4 pt-2 border-t border-slate-200 dark:border-white/5 flex-wrap">
                      <p className="text-[8px] font-black uppercase text-slate-500 tracking-widest">
                        Impacto en Consumo:
                      </p>

                      <div className="flex bg-slate-100 dark:bg-white/5 p-1 rounded-xl border border-slate-200 dark:border-white/5 flex-wrap">
                        {(["RECEPTOR", "EMISOR", "DUAL", "NONE"] as ConsumptionModel[]).map(
                          (m) => (
                            <button
                              key={m}
                              onClick={() =>
                                void handleAssignRule(line.id, rule.allocation_key_id, m)
                              }
                              className={cn(
                                "px-3 py-1.5 rounded-lg text-[8px] font-black uppercase tracking-widest transition-all",
                                rule.consumption_model === m
                                  ? "bg-indigo-600 text-white"
                                  : "text-slate-500 hover:text-white"
                              )}
                              type="button"
                            >
                              {m}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}