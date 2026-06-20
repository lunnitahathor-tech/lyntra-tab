"use client";

import React, { useState } from 'react';
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle, 
    DialogDescription,
    DialogFooter
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar, Target, Loader2 } from 'lucide-react';

interface CreatePlanDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSubmit: (data: { name: string; fiscal_year: number; description: string }) => Promise<void>;
}

export function CreatePlanDialog({ open, onOpenChange, onSubmit }: CreatePlanDialogProps) {
    const [name, setName] = useState("");
    const [fiscalYear, setFiscalYear] = useState(new Date().getFullYear() + 1);
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await onSubmit({ name, fiscal_year: fiscalYear, description });
            onOpenChange(false);
            // Reset form
            setName("");
            setFiscalYear(new Date().getFullYear() + 1);
            setDescription("");
        } catch (err) {
            console.error("Error submitting plan:", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px] bg-white dark:bg-[#0f0f0f] border-slate-300 dark:border-white/10 rounded-[2.5rem] overflow-hidden">
                <DialogHeader className="p-6 pb-0">
                    <div className="flex items-center gap-2 text-indigo-500 font-black uppercase tracking-[0.2em] text-[10px] mb-2">
                        <Target className="h-3.5 w-3.5" />
                        <span>Intelligence Budgeting Unit</span>
                    </div>
                    <DialogTitle className="text-3xl font-black text-slate-800 dark:text-white italic tracking-tighter uppercase leading-none">
                        Nuevo <span className="text-indigo-600">Plan Fiscal</span>
                    </DialogTitle>
                    <DialogDescription className="text-[10px] font-bold text-slate-500 uppercase tracking-widest italic pt-2">
                        Define los parámetros base para tu nuevo ciclo presupuestario.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name" className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">Nombre del Plan</Label>
                            <Input 
                                id="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Ej: Presupuesto Anual 2026"
                                className="bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-xl h-12 text-slate-800 dark:text-white placeholder:text-slate-600 focus:border-indigo-600 transition-colors"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="year" className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">Año Fiscal</Label>
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                                    <Input 
                                        id="year"
                                        type="number"
                                        value={fiscalYear}
                                        onChange={(e) => setFiscalYear(parseInt(e.target.value))}
                                        className="bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-xl h-12 pl-10 text-slate-800 dark:text-white focus:border-indigo-600 transition-colors"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">Moneda Base</Label>
                                <div className="h-12 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-xl flex items-center px-4 text-xs font-black text-slate-500 uppercase tracking-widest">
                                    EUR (Canónico)
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description" className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">Descripción Estratégica</Label>
                            <Textarea 
                                id="description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Objetivos y contexto del plan..."
                                className="bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-xl min-h-[100px] text-slate-800 dark:text-white placeholder:text-slate-600 focus:border-indigo-600 transition-colors resize-none"
                            />
                        </div>
                    </div>

                    <DialogFooter className="pt-4">
                        <Button 
                            type="button" 
                            variant="ghost" 
                            onClick={() => onOpenChange(false)}
                            className="h-12 border border-slate-200 dark:border-white/5 text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl text-[10px] font-black uppercase tracking-widest"
                        >
                            Cancelar
                        </Button>
                        <Button 
                            type="submit" 
                            disabled={loading || !name}
                            className="h-12 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-8 text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-600/20"
                        >
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Crear Plan Maestro"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
