"use client";

import React, { useState } from 'react';
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle,
    DialogFooter 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
    BudgetLine, 
    BudgetPeriod, 
    BudgetReserveSummary 
} from '@/lib/brain/contracts';
import { BudgetReserveService } from '@/lib/brain/budget-reserve.service';
import { toast } from 'sonner';
import { ShieldCheck, ArrowRightLeft } from 'lucide-react';

interface BudgetReserveTransferDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    targetLine: BudgetLine | null;
    periods: BudgetPeriod[];
    reserveLines: BudgetLine[]; // Las líneas de tipo RESERVE disponibles
    companyId: string;
    onSuccess: () => void;
}

export function BudgetReserveTransferDialog({
    open,
    onOpenChange,
    targetLine,
    periods,
    reserveLines,
    companyId,
    onSuccess
}: BudgetReserveTransferDialogProps) {
    const [selectedReserveId, setSelectedReserveId] = useState<string>("");
    const [selectedPeriodId, setSelectedPeriodId] = useState<string>("");
    const [amount, setAmount] = useState<string>("");
    const [reason, setReason] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const [reserveSummary, setReserveSummary] = useState<BudgetReserveSummary | null>(null);

    // Cargar resumen de reserva al seleccionar una
    const handleReserveChange = async (reserveId: string) => {
        setSelectedReserveId(reserveId);
        if (!reserveId) {
            setReserveSummary(null);
            return;
        }
        try {
            const summary = await BudgetReserveService.getReserveSummary(reserveId);
            setReserveSummary(summary);
        } catch (err) {
            console.error("Error fetching reserve summary:", err);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!targetLine || !selectedReserveId || !selectedPeriodId || !amount) {
            toast.error("Por favor completa todos los campos");
            return;
        }

        setLoading(true);
        try {
            await BudgetReserveService.allocateFromReserve(
                companyId,
                selectedReserveId,
                targetLine.id,
                selectedPeriodId,
                parseFloat(amount),
                reason
            );
            toast.success("Fondos transferidos correctamente");
            onOpenChange(false);
            onSuccess();
        } catch (err: any) {
            toast.error(err.message || "Error al transferir fondos");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px] bg-white dark:bg-[#0c0c0c] border-slate-300 dark:border-white/10 text-white rounded-[2rem]">
                <DialogHeader>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-indigo-500/10 rounded-xl">
                            <ArrowRightLeft className="h-5 w-5 text-indigo-500" />
                        </div>
                        <DialogTitle className="text-xl font-black italic tracking-tighter uppercase">Transferencia de Reserva</DialogTitle>
                    </div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                        Refuerzo de fondos para: <span className="text-slate-800 dark:text-white">{targetLine?.name}</span>
                    </p>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6 pt-4">
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">Seleccionar Reserva</Label>
                        <select 
                            value={selectedReserveId}
                            onChange={(e) => handleReserveChange(e.target.value)}
                            className="w-full bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl h-12 px-4 text-xs font-bold focus:ring-indigo-500 outline-none"
                        >
                            <option value="" disabled className="bg-white dark:bg-black">Seleccionar...</option>
                            {reserveLines.map(res => (
                                <option key={res.id} value={res.id} className="bg-white dark:bg-black">{res.name} ({res.code})</option>
                            ))}
                        </select>
                        {reserveSummary && (
                            <p className="text-[9px] font-bold text-emerald-500 uppercase flex items-center gap-1 mt-1">
                                <ShieldCheck className="h-3 w-3" /> Disponible en reserva: {reserveSummary.available_amount.toLocaleString()} €
                            </p>
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">Periodo</Label>
                            <select 
                                value={selectedPeriodId}
                                onChange={(e) => setSelectedPeriodId(e.target.value)}
                                className="w-full bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl h-12 px-4 text-xs font-bold outline-none"
                            >
                                <option value="" disabled className="bg-white dark:bg-black">Seleccionar...</option>
                                {periods.map(p => (
                                    <option key={p.id} value={p.id} className="bg-white dark:bg-black">{p.label}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">Importe (€)</Label>
                            <Input 
                                type="number"
                                step="any"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="0.00"
                                className="bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 h-12 rounded-xl text-xs font-black italic tracking-tighter"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">Motivo / Justificación</Label>
                        <Textarea 
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Ej: Desviación inesperada en campaña Q2..."
                            className="bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-xl text-xs font-medium min-h-[80px]"
                        />
                    </div>

                    <DialogFooter className="pt-4">
                        <Button 
                            type="button" 
                            variant="ghost" 
                            onClick={() => onOpenChange(false)}
                            className="text-[10px] font-black uppercase tracking-widest text-slate-500 border border-slate-200 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5"
                        >
                            Cancelar
                        </Button>
                        <Button 
                            type="submit"
                            disabled={loading || !amount}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white border-none h-12 rounded-xl text-[10px] font-black uppercase tracking-widest px-8"
                        >
                            {loading ? "Procesando..." : "Confirmar Transferencia"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
