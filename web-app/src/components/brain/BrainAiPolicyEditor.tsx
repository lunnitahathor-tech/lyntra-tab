"use client";

import React, { useState } from "react";
import {
    Settings2,
    Save,
    RotateCcw,
    Lock,
    Unlock,
    Command,
    AlertTriangle,
    Check
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BrainAiPolicy } from "@/lib/brain/contracts";

interface BrainAiPolicyEditorProps {
    policy: BrainAiPolicy;
    onSave: (policy: Partial<BrainAiPolicy>) => Promise<void>;
    className?: string;
}

export function BrainAiPolicyEditor({
    policy,
    onSave,
    className
}: BrainAiPolicyEditorProps) {
    const [formData, setFormData] = useState<Partial<BrainAiPolicy>>(policy);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSave = async () => {
        setSaving(true);
        try {
            await onSave(formData);
            setSuccess(true);
            (globalThis as any).setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            (globalThis as any).console.error("Error saving policy", err);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className={cn("bg-white dark:bg-slate-900/60 border border-slate-800 rounded-3xl overflow-hidden", className)}>
            <div className="p-6 border-b border-slate-800">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-purple-500/10 text-purple-400 rounded-2xl border border-purple-500/20">
                            <Settings2 className="h-5 w-5" />
                        </div>
                        <div>
                            <h3 className="text-lg font-black text-slate-800 dark:text-white tracking-tight">Política de IA Enterprise</h3>
                            <p className="text-xs text-slate-500 font-medium">Gestiona límites, restricciones y costes por organización.</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setFormData(policy)}
                            className="p-2.5 hover:bg-slate-800 rounded-xl text-slate-500 transition-colors"
                        >
                            <RotateCcw className="h-4 w-4" />
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className={cn(
                                "flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black transition-all",
                                success ? "bg-emerald-500 text-white" : "bg-purple-600 text-white hover:bg-purple-500 shadow-lg shadow-purple-600/20"
                            )}
                        >
                            {saving ? <div className="h-3 w-3 border-2 border-white/30 border-t-white animate-spin rounded-full" /> :
                                success ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                            {success ? 'Guardado' : saving ? 'Guardando...' : 'Guardar Cambios'}
                        </button>
                    </div>
                </div>
            </div>

            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-12">
                {/* Cuotas Diarias */}
                <div className="space-y-6">
                    <div className="flex items-center gap-2 text-slate-500 dark:text-white/70">
                        <Command className="h-4 w-4 text-purple-400" />
                        <h4 className="text-xs font-black uppercase tracking-widest">Cuotas de Ejecución</h4>
                    </div>

                    <div className="space-y-4">
                        <div className="group">
                            <label className="text-[10px] font-black uppercase text-slate-500 ml-1 mb-2 block tracking-widest">Máx Runs por Usuario / Día</label>
                            <input
                                type="number"
                                value={formData.max_runs_per_user_day}
                                onChange={(e) => setFormData({ ...formData, max_runs_per_user_day: parseInt(e.target.value) })}
                                className="w-full bg-white dark:bg-black/40 border border-slate-800 rounded-2xl px-5 py-4 text-sm font-bold text-slate-200 outline-none focus:border-purple-500/50 transition-all focus:bg-slate-900/40"
                            />
                        </div>

                        <div className="group">
                            <label className="text-[10px] font-black uppercase text-slate-500 ml-1 mb-2 block tracking-widest">Máx Runs Globales / Día</label>
                            <input
                                type="number"
                                value={formData.max_runs_per_company_day}
                                onChange={(e) => setFormData({ ...formData, max_runs_per_company_day: parseInt(e.target.value) })}
                                className="w-full bg-white dark:bg-black/40 border border-slate-800 rounded-2xl px-5 py-4 text-sm font-bold text-slate-200 outline-none focus:border-purple-500/50 transition-all focus:bg-slate-900/40"
                            />
                        </div>
                    </div>
                </div>

                {/* Restricciones de Capability */}
                <div className="space-y-6">
                    <div className="flex items-center gap-2 text-slate-500 dark:text-white/70">
                        <Lock className="h-4 w-4 text-purple-400" />
                        <h4 className="text-xs font-black uppercase tracking-widest">Privacidad & Capabilities</h4>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-white dark:bg-black/20 rounded-2xl border border-slate-800/40 group hover:border-slate-700/50 transition-colors">
                            <div>
                                <h5 className="text-xs font-bold text-slate-200">Análisis de Snapshots Operativos</h5>
                                <p className="text-[10px] text-slate-500 mt-0.5">Permite a la IA leer datos de integraciones conectadas.</p>
                            </div>
                            <button
                                onClick={() => setFormData({ ...formData, allow_snapshot_analysis: !formData.allow_snapshot_analysis })}
                                className={cn(
                                    "w-10 h-5 rounded-full relative transition-colors",
                                    formData.allow_snapshot_analysis ? "bg-purple-600" : "bg-white dark:bg-slate-800"
                                )}
                            >
                                <div className={cn(
                                    "absolute top-1 w-3 h-3 rounded-full bg-white transition-all",
                                    formData.allow_snapshot_analysis ? "left-6" : "left-1"
                                )} />
                            </button>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-white dark:bg-black/20 rounded-2xl border border-slate-800/40 group hover:border-slate-700/50 transition-colors">
                            <div>
                                <h5 className="text-xs font-bold text-slate-200">Contexto Sensible (High Precision)</h5>
                                <p className="text-[10px] text-slate-500 mt-0.5">Activa modelos más potentes para datos con riesgo crítico.</p>
                            </div>
                            <button
                                onClick={() => setFormData({ ...formData, allow_sensitive_analysis: !formData.allow_sensitive_analysis })}
                                className={cn(
                                    "w-10 h-5 rounded-full relative transition-colors",
                                    formData.allow_sensitive_analysis ? "bg-purple-600" : "bg-white dark:bg-slate-800"
                                )}
                            >
                                <div className={cn(
                                    "absolute top-1 w-3 h-3 rounded-full bg-white transition-all",
                                    formData.allow_sensitive_analysis ? "left-6" : "left-1"
                                )} />
                            </button>
                        </div>

                        <div className="mt-6 flex gap-3 p-4 bg-amber-500/5 border border-amber-500/10 rounded-2xl">
                            <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                            <p className="text-[10px] text-amber-200/60 leading-relaxed font-medium">
                                <strong className="text-amber-500 uppercase font-black">Nota:</strong> Los cambios en la política afectan de forma inmediata a todas las ejecuciones de IA en curso y futures de este tenant.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
