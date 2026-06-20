"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { AlertCircle, Landmark, Save } from "lucide-react";

interface BalanceAdjustmentModalProps {
    account: { id: string; name: string; balance: number; currency: string } | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
}

export function BalanceAdjustmentModal({ account, open, onOpenChange, onSuccess }: BalanceAdjustmentModalProps) {
    const [amount, setAmount] = useState("");
    const [reason, setReason] = useState("");
    const [loading, setLoading] = useState(false);

    if (!account) return null;

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!amount || !reason) return;

        setLoading(true);
        try {
            const res = await fetch(`/api/banks/accounts/${account!.id}/balance`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ amount: parseFloat(amount), reason }),
            });

            if (!res.ok) {
                const json = await res.json();
                throw new Error(json.error || "Error al actualizar saldo");
            }

            toast.success("Consolidación de saldo exitosa");
            onSuccess();
            onOpenChange(false);
            setAmount("");
            setReason("");
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[450px] bg-white dark:bg-[#0a0a0a] border-slate-300 dark:border-white/10 rounded-[2rem] shadow-2xl overflow-hidden p-0">
                <div className="h-1.5 w-full bg-indigo-600 shadow-sm dark:shadow-[0_0_15px_rgba(79,70,229,0.5)]" />

                <form onSubmit={handleSubmit} className="p-8">
                    <DialogHeader className="mb-6 text-left">
                        <div className="flex items-center gap-3 mb-2">
                            <Landmark className="h-5 w-5 text-indigo-500" />
                            <DialogTitle className="text-xl font-black italic uppercase tracking-tighter text-slate-800 dark:text-white">
                                Ajuste de Tesorería
                            </DialogTitle>
                        </div>
                        <DialogDescription className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-relaxed">
                            Modificando cuenta: <span className="text-slate-500 dark:text-white/70">{account.name}</span>.
                            Este ajuste generará un registro inmutable en el log de auditoría.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6 mb-8">
                        <div className="p-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-2xl flex justify-between items-center">
                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Saldo Actual</span>
                            <span className="font-mono text-slate-800 dark:text-white font-bold">
                                {new Intl.NumberFormat("es-ES", { style: "currency", currency: account.currency }).format(account.balance)}
                            </span>
                        </div>

                        <div className="space-y-3">
                            <Label htmlFor="amount" className="text-[10px] font-black text-slate-500 dark:text-white/70 uppercase tracking-widest ml-1">
                                Nuevo Importe Consolidado
                            </Label>
                            <Input
                                id="amount"
                                type="number"
                                step="0.01"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="h-12 bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-xl focus:ring-indigo-600 text-slate-800 dark:text-white font-bold"
                                placeholder="0.00"
                                required
                            />
                        </div>

                        <div className="space-y-3">
                            <Label htmlFor="reason" className="text-[10px] font-black text-slate-500 dark:text-white/70 uppercase tracking-widest ml-1">
                                Justificación del Ajuste
                            </Label>
                            <Input
                                id="reason"
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                className="h-12 bg-slate-100 dark:bg-white/5 border-slate-300 dark:border-white/10 rounded-xl focus:ring-indigo-600 text-slate-800 dark:text-white font-bold"
                                placeholder="Ej. Diferencia de cambio, Cierre de mes..."
                                required
                            />
                        </div>
                    </div>

                    <DialogFooter className="gap-3">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => onOpenChange(false)}
                            className="flex-1 rounded-xl text-slate-500 dark:text-white/70 font-bold hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5"
                        >
                            Abortar
                        </Button>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="flex-1 bg-white text-black hover:bg-indigo-600 hover:text-white font-black uppercase text-[10px] tracking-widest rounded-xl transition-all h-11"
                        >
                            {loading ? "Sincronizando..." : "Confirmar Ajuste"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}