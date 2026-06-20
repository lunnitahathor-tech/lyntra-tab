"use client";

import React, { useState } from "react";
import {
    X,
    Save,
    Trash2,
    UserPlus,
    Calendar as CalendarIcon,
    AlertCircle,
    Clock,
    History,
    ShieldCheck,
    BellRing,
    CalendarDays
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { CAPAS_CALENDARIO } from "./calendar-filters";
import { cn } from "@/lib/utils";

interface EventModalProps {
    isOpen: boolean;
    onClose: () => void;
    event?: any; // Si existe, es edición. Si no, es creación.
    onSave: (data: any) => void;
    onDelete?: (id: string) => void;
}

export function EventModal({ isOpen, onClose, event, onSave, onDelete }: EventModalProps) {
    const [formData, setFormData] = useState(event || {
        titulo: '',
        tipo: 'impuestos',
        responsable: '',
        prioridad: 'Media',
        descripcion: '',
        fecha: new Date(),
        notificar: true
    });

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-white dark:bg-[#050505]/80 backdrop-blur-md animate-in fade-in duration-300">
            <div className="bg-white dark:bg-[#0a0a0a] border border-slate-300 dark:border-white/10 w-full max-w-2xl rounded-[3rem] overflow-hidden shadow-sm dark:shadow-[0_0_100px_rgba(0,0,0,0.5)] flex flex-col max-h-[90vh]">

                {/* --- HEADER DINÁMICO --- */}
                <div className={cn(
                    "p-8 border-b border-slate-200 dark:border-white/5 flex items-center justify-between",
                    event ? "bg-slate-50 dark:bg-white/[0.02]" : "bg-indigo-600/5"
                )}>
                    <div className="flex items-center gap-4">
                        <div className={cn(
                            "h-12 w-12 rounded-2xl flex items-center justify-center shadow-lg",
                            CAPAS_CALENDARIO[formData.tipo as keyof typeof CAPAS_CALENDARIO]?.color || "bg-indigo-600"
                        )}>
                            {event ? <History className="h-6 w-6 text-slate-800 dark:text-white" /> : <PlusIcon className="h-6 w-6 text-slate-800 dark:text-white" />}
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-slate-800 dark:text-white italic tracking-tighter uppercase">
                                {event ? "Editar Hito" : "Nuevo Hito Estratégico"}
                            </h2>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">
                                {event ? `ID: ${event.id} • Registro en Logs Activo` : "Configuración de evento 2026"}
                            </p>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 text-slate-500">
                        <X className="h-6 w-6" />
                    </Button>
                </div>

                {/* --- CUERPO DEL FORMULARIO --- */}
                <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">

                    {/* Fila 2: Fecha y Capa */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black text-slate-500 dark:text-white/70 uppercase tracking-widest ml-1">Fecha del Hito</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className={cn(
                                            "h-14 w-full justify-start text-left font-bold bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-2xl hover:bg-slate-200 dark:bg-white/10",
                                            !formData.fecha && "text-slate-500"
                                        )}
                                    >
                                        <CalendarIcon className="mr-3 h-5 w-5 text-indigo-500" />
                                        {formData.fecha ? (
                                            <span className="uppercase tracking-tight text-slate-800 dark:text-white">
                                                {format(formData.fecha, "PPP", { locale: es })}
                                            </span>
                                        ) : (
                                            <span>SELECCIONAR FECHA</span>
                                        )}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0 bg-white dark:bg-[#0f0f0f] border-slate-300 dark:border-white/10" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={formData.fecha}
                                        onSelect={(date) => setFormData({ ...formData, fecha: date || new Date() })}
                                        initialFocus
                                        className="rounded-2xl border-none text-slate-800 dark:text-white"
                                    />
                                </PopoverContent>
                            </Popover>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black text-slate-500 dark:text-white/70 uppercase tracking-widest ml-1">Capa de Color (Tipo)</Label>
                            <Select
                                value={formData.tipo}
                                onValueChange={(v) => setFormData({ ...formData, tipo: v })}
                            >
                                <SelectTrigger className="h-14 bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-2xl text-slate-800 dark:text-white font-bold">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="bg-white dark:bg-[#0f0f0f] border-slate-300 dark:border-white/10">
                                    {Object.values(CAPAS_CALENDARIO).map(capa => (
                                        <SelectItem key={capa.id} value={capa.id} className="text-[10px] font-black uppercase tracking-widest">
                                            <div className="flex items-center gap-2">
                                                <div className={cn("h-2 w-2 rounded-full", capa.color)} />
                                                {capa.label}
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {/* Fila 3: Título y Responsable */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black text-slate-500 dark:text-white/70 uppercase tracking-widest ml-1">Título Descriptivo</Label>
                            <Input
                                value={formData.titulo}
                                onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                                placeholder="EJ. LIQUIDACIÓN IGIC Q1"
                                className="h-14 bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-2xl text-sm font-bold uppercase tracking-tight text-slate-800 dark:text-white focus:ring-indigo-500/20"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black text-slate-500 dark:text-white/70 uppercase tracking-widest ml-1">Prioridad del Hito</Label>
                            <div className="flex gap-2">
                                {['Baja', 'Media', 'Alta'].map((p) => (
                                    <button
                                        key={p}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, prioridad: p })}
                                        className={cn(
                                            "flex-1 h-14 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all border",
                                            formData.prioridad === p
                                                ? "bg-indigo-600 border-transparent text-white shadow-lg shadow-indigo-600/20"
                                                : "bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/5 text-slate-600 hover:border-slate-300 dark:border-white/10"
                                        )}
                                    >
                                        {p}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Fila 3: Descripción / Justificación (Para el LOG) */}
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black text-slate-500 dark:text-white/70 uppercase tracking-widest ml-1">
                            {event ? "Motivo del Cambio (Obligatorio para Logs)" : "Descripción y Notas"}
                        </Label>
                        <Textarea
                            value={formData.descripcion}
                            onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                            placeholder="AÑADE DETALLES PARA EL EQUIPO..."
                            className="min-h-[120px] bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-[2rem] text-sm p-6 text-slate-500 dark:text-white/70 focus:ring-indigo-500/20"
                        />
                    </div>

                    {/* Alerta de Notificación IA */}
                    <div className="p-6 bg-indigo-600/5 border border-indigo-500/10 rounded-[2.5rem] flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="h-10 w-10 rounded-xl bg-indigo-600/10 flex items-center justify-center">
                                <BellRing className="h-5 w-5 text-indigo-500 animate-pulse" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-widest">Avisador 15 días activo</p>
                                <p className="text-[9px] text-slate-500 font-bold uppercase italic">Se enviará una notificación al responsable y al triángulo de control.</p>
                            </div>
                        </div>
                        <ShieldCheck className="h-5 w-5 text-emerald-500" />
                    </div>
                </div>

                {/* --- FOOTER DE ACCIONES --- */}
                <div className="p-8 border-t border-slate-200 dark:border-white/5 bg-white dark:bg-[#050505] flex items-center justify-between">
                    {event ? (
                        <Button
                            variant="ghost"
                            onClick={() => onDelete?.(event.id)}
                            className="h-14 px-8 text-rose-500 hover:bg-rose-500/5 rounded-2xl font-black uppercase text-[10px] tracking-widest"
                        >
                            <Trash2 className="mr-2 h-4 w-4" /> Eliminar Registro
                        </Button>
                    ) : <div />}

                    <div className="flex gap-3">
                        <Button
                            variant="ghost"
                            onClick={onClose}
                            className="h-14 px-8 text-slate-500 hover:text-slate-800 dark:text-white rounded-2xl font-black uppercase text-[10px] tracking-widest"
                        >
                            Cancelar
                        </Button>
                        <Button
                            onClick={() => onSave(formData)}
                            className="h-14 px-10 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black uppercase text-[10px] tracking-[0.2em] shadow-xl shadow-indigo-600/20"
                        >
                            <Save className="mr-2 h-4 w-4" /> {event ? "Actualizar y Registrar" : "Confirmar Hito"}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function PlusIcon(props: any) {
    return (
        <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
        </svg>
    );
}
