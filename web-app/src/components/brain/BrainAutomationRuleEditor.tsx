"use client";

import React, { useState } from "react";
import {
    X,
    Save,
    Zap,
    AlertCircle,
    MessageSquare,
    AlertTriangle,
    ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AutomationRule } from "@/lib/brain/contracts";

export function BrainAutomationRuleEditor({
    onClose,
    onSave,
    className
}: {
    onClose: () => void;
    onSave: (rule: Partial<AutomationRule>) => void;
    className?: string;
}) {
    const [name, setName] = useState("");
    const [triggerType, setTriggerType] = useState("message_sent");
    const [actionType, setActionType] = useState("post_message");
    const [body, setBody] = useState("");

    const handleSave = () => {
        if (!name) return;
        onSave({
            name,
            trigger_type: triggerType as any,
            status: 'active',
            action_payload: [
                {
                    type: actionType as any,
                    params: actionType === 'post_message' ? { body } : {},
                    is_async: actionType === 'trigger_webhook' || actionType === 'ai_analyze'
                }
            ],
            condition_payload: {
                conditions: [], // Placeholder for advanced condition builder
                logic: 'AND'
            }
        });
    };

    return (
        <div className={cn(
            "fixed inset-0 z-50 flex items-center justify-center p-6 bg-white dark:bg-black/60 backdrop-blur-sm animate-in fade-in duration-200",
            className
        )}>
            <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-white dark:bg-slate-950/50">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-500/20 rounded-lg text-purple-400">
                            <Zap className="h-5 w-5" />
                        </div>
                        <div>
                            <h2 className="text-base font-bold text-slate-800 dark:text-white">Nueva Regla de Automatización</h2>
                            <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Configuración inteligente</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-lg text-slate-500 dark:text-white/70 transition-colors">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh] custom-scrollbar">
                    {/* Basic Info */}
                    <div className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase text-slate-500 ml-1">Nombre de la Regla</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName((e.target as any).value)}
                                placeholder="Ej: Escalamiento de Entrega Fallida"
                                className="w-full bg-white dark:bg-slate-950/50 border border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-purple-500/50 transition-colors"
                            />
                        </div>

                        {/* Trigger */}
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase text-slate-500 ml-1">Disparador (Trigger)</label>
                            <div className="grid grid-cols-2 gap-3">
                                <TriggerOption
                                    active={triggerType === 'message_sent'}
                                    onClick={() => setTriggerType('message_sent')}
                                    icon={MessageSquare}
                                    label="Mensaje Enviado"
                                />
                                <TriggerOption
                                    active={triggerType === 'event_trigger'}
                                    onClick={() => setTriggerType('event_trigger')}
                                    icon={AlertTriangle}
                                    label="Evento de Sistema"
                                />
                                <TriggerOption
                                    active={triggerType === 'schedule_trigger'}
                                    onClick={() => setTriggerType('schedule_trigger')}
                                    icon={ShieldCheck}
                                    label="Programación"
                                />
                                <TriggerOption
                                    active={triggerType === 'external_webhook'}
                                    onClick={() => setTriggerType('external_webhook')}
                                    icon={AlertCircle}
                                    label="Webhook Externo"
                                />
                            </div>
                        </div>

                        {/* Action */}
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase text-slate-500 ml-1">Acción Automática</label>
                            <select
                                value={actionType}
                                onChange={(e) => setActionType((e.target as any).value)}
                                className="w-full bg-white dark:bg-slate-950/50 border border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-purple-500/50 transition-colors appearance-none cursor-pointer"
                            >
                                <option value="post_message">Publicar Mensaje en Thread</option>
                                <option value="ai_analyze">Lanzar Análisis IA</option>
                                <option value="create_alert">Crear Alerta Operativa</option>
                                <option value="update_entity_status">Cambiar Estado de Entidad</option>
                                <option value="trigger_webhook">Lanzar Webhook Outbound</option>
                            </select>
                        </div>

                        {actionType === 'post_message' && (
                            <div className="space-y-1.5 animate-in slide-in-from-top-1 duration-200">
                                <label className="text-[10px] font-black uppercase text-slate-500 ml-1">Contenido del Mensaje</label>
                                <textarea
                                    value={body}
                                    onChange={(e) => setBody((e.target as any).value)}
                                    placeholder="Mensaje que se publicará automáticamente..."
                                    rows={3}
                                    className="w-full bg-white dark:bg-slate-950/50 border border-slate-800 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-purple-500/50 transition-colors resize-none"
                                />
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 bg-white dark:bg-slate-950/50 border-t border-slate-800 flex items-center justify-between">
                    <p className="text-[10px] text-slate-500 font-medium italic pr-8">
                        * Toda automatización se ejecuta de forma controlada y deja trazabilidad en los logs.
                    </p>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-[11px] font-bold text-slate-500 dark:text-white/70 hover:text-slate-200 transition-colors"
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={!name}
                            className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:hover:bg-purple-600 text-white px-5 py-2 rounded-lg text-[11px] font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-lg shadow-purple-900/20"
                        >
                            <Save className="h-3.5 w-3.5" />
                            Guardar Regla
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function TriggerOption({ active, onClick, icon: Icon, label }: any) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                "flex items-center gap-3 p-3 rounded-xl border text-left transition-all",
                active
                    ? "bg-purple-500/10 border-purple-500/50 ring-1 ring-purple-500/20"
                    : "bg-white dark:bg-slate-950/50 border-slate-800 hover:border-slate-700"
            )}
        >
            <div className={cn(
                "p-1.5 rounded-lg",
                active ? "bg-purple-500/20 text-purple-400" : "bg-white dark:bg-slate-800 text-slate-500"
            )}>
                <Icon className="h-3.5 w-3.5" />
            </div>
            <span className={cn(
                "text-[10px] font-bold",
                active ? "text-purple-300" : "text-slate-500 dark:text-white/70"
            )}>{label}</span>
        </button>
    );
}
