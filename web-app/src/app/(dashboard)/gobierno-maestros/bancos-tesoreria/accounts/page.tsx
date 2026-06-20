"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Search, Filter, Edit2, Trash2, Ban, Wallet,
    Building2, Globe, Copy, CheckCircle2, X, Plus,
    BarChart, ShieldAlert, History, Activity, Zap, Info
} from "lucide-react";
import { cn } from "@/lib/utils";

import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

type AccountRow = {
    id: string;
    code: string;
    bank: string;
    type: string;
    currency: string;
    IBAN: string;
    autoConc: boolean;
    autoClass: boolean;
    status: string;
};

function normalizeAccount(account: any): AccountRow {
    return {
        id: account.id,
        code: account.name || account.code || account.alias || account.id,
        bank: account.bank_name || account.bank_entity?.bank_name || account.bank || "Sin banco",
        type: account.type || "ACCOUNT",
        currency: account.currency || "EUR",
        IBAN: account.iban || account.IBAN || "",
        autoConc: Boolean(account.auto_reconcile ?? account.autoConc ?? true),
        autoClass: Boolean(account.auto_classify ?? account.autoClass ?? true),
        status: account.deleted_at ? "Inactiva" : "Activa",
    };
}

export default function AccountsConfig() {
    const [accounts, setAccounts] = useState<AccountRow[]>([]);
    const [selectedAccount, setSelectedAccount] = useState<AccountRow | null>(null);
    const [search, setSearch] = useState("");
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [newAccount, setNewAccount] = useState({
        code: "",
        bank: "",
        IBAN: "",
        currency: "EUR",
        type: "ACCOUNT"
    });

    const filteredAccounts = useMemo(() => {
        const query = search.toLowerCase();
        return accounts.filter((account) =>
            account.code.toLowerCase().includes(query) ||
            account.bank.toLowerCase().includes(query) ||
            account.IBAN.toLowerCase().includes(query)
        );
    }, [accounts, search]);

    async function fetchAccounts() {
        try {
            setLoading(true);
            const response = await fetch("/api/treasury/accounts", { cache: "no-store" });
            const payload = await response.json();

            if (!response.ok) {
                throw new Error(payload?.error || "No se pudieron cargar las cuentas.");
            }

            setAccounts((payload || []).map(normalizeAccount));
        } catch (error: any) {
            toast.error(error.message || "No se pudieron cargar las cuentas.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchAccounts();
    }, []);

    const copyToClipboard = (iban: string, id: string) => {
        navigator.clipboard.writeText(iban);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    const handleAddAccount = async () => {
        if (!newAccount.code || !newAccount.bank || !newAccount.IBAN) {
            toast.error("Por favor, completa los campos requeridos.");
            return;
        }

        try {
            const response = await fetch("/api/treasury/accounts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: newAccount.code,
                    bank_name: newAccount.bank,
                    iban: newAccount.IBAN,
                    currency: newAccount.currency,
                    type: newAccount.type,
                    opening_balance: 0,
                }),
            });
            const payload = await response.json();

            if (!response.ok) {
                throw new Error(payload?.error || "No se pudo crear la cuenta.");
            }

            setAccounts((prev) => [normalizeAccount(payload), ...prev]);
            toast.success(`Cuenta ${newAccount.code} creada correctamente.`);
            setIsAddModalOpen(false);
            setNewAccount({ code: "", bank: "", IBAN: "", currency: "EUR", type: "ACCOUNT" });
        } catch (error: any) {
            toast.error(error.message || "No se pudo crear la cuenta.");
        }
    };

    return (
        <div className="space-y-6 relative h-full flex flex-col">

            {/* Filters */}
            <div className="flex items-center justify-between gap-4 py-2 border-b border-slate-200 dark:border-white/5">
                <div className="flex items-center gap-6">
                    <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Master Data de Cuentas</h2>
                    <div className="flex items-center gap-3">
                        <span className="text-[10px] font-black text-white px-3 py-1 rounded-lg bg-[#C448FA]/10 border border-[#C448FA]/20 uppercase tracking-widest">{accounts.length} Cuentas</span>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#C448FA] transition-colors" size={16} />
                        <input
                            placeholder="Buscar código, banco o IBAN..."
                            value={search} onChange={e => setSearch(e.target.value)}
                            className="bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-2xl pl-12 pr-4 py-3 text-xs font-bold text-slate-800 dark:text-white placeholder-slate-600 outline-none focus:border-[#C448FA]/50 transition-all w-80"
                        />
                    </div>
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#C448FA] hover:bg-[#b040e0] text-white text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-sm dark:shadow-[#C448FA]/20 active:scale-95"
                    >
                        <Plus size={14} /> Nueva Cuenta
                    </button>
                </div>
            </div>

            {/* Mapped Table Data Change */}
            <div className="flex-1 min-h-0 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[2.5rem] overflow-hidden backdrop-blur-3xl shadow-2xl flex flex-col relative">
                <div className="w-full h-full overflow-x-auto custom-scrollbar">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-100 dark:bg-white/5 text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">
                                <th className="px-6 py-4 border-b border-slate-200 dark:border-white/5">Código / Alias</th>
                                <th className="px-6 py-4 border-b border-slate-200 dark:border-white/5">Entidad Bancaria</th>
                                <th className="px-6 py-4 border-b border-slate-200 dark:border-white/5">Tipo</th>
                                <th className="px-6 py-4 border-b border-slate-200 dark:border-white/5">Moneda</th>
                                <th className="px-6 py-4 border-b border-slate-200 dark:border-white/5">IBAN</th>
                                <th className="px-6 py-4 border-b border-slate-200 dark:border-white/5 text-center">Auto-Conc</th>
                                <th className="px-6 py-4 border-b border-slate-200 dark:border-white/5 text-center">Estado</th>
                                <th className="px-6 py-4 border-b border-slate-200 dark:border-white/5 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan={8} className="px-6 py-12 text-center text-xs font-bold uppercase tracking-widest text-slate-500">
                                        Cargando cuentas bancarias...
                                    </td>
                                </tr>
                            ) : filteredAccounts.length > 0 ? (
                                filteredAccounts.map((acc) => (
                                    <tr key={acc.id} className="group hover:bg-white/[0.03] transition-all cursor-pointer">
                                        <td className="px-6 py-4 font-black text-slate-800 dark:text-white text-xs tracking-widest" onClick={() => setSelectedAccount(acc)}>
                                            <div className="flex items-center gap-3">
                                                <div className="w-2 h-2 rounded-full bg-[#C448FA]/40 shadow-sm dark:shadow-[0_0_8px_rgba(196,72,250,0.2)]" />
                                                {acc.code}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-white/70" onClick={() => setSelectedAccount(acc)}>
                                            <div className="flex items-center gap-2">
                                                <Building2 size={12} className="text-slate-500" />
                                                {acc.bank}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4" onClick={() => setSelectedAccount(acc)}>
                                            <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-slate-500 dark:text-white/70">
                                                {acc.type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-xs font-black text-slate-800 dark:text-white" onClick={() => setSelectedAccount(acc)}>
                                            {acc.currency}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3 group/iban">
                                                <span className="text-[10px] font-mono font-bold text-slate-500 dark:text-white/70 group-hover/iban:text-[#C448FA] transition-colors">
                                                    {acc.IBAN.substring(0, 4)} •••• {acc.IBAN.substring(acc.IBAN.length - 4)}
                                                </span>
                                                <button
                                                    onClick={() => copyToClipboard(acc.IBAN, acc.id)}
                                                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 hover:border-[#C448FA]/40 text-slate-500 hover:text-[#C448FA] transition-all"
                                                >
                                                    {copiedId === acc.id ? <CheckCircle2 size={12} className="text-emerald-500" /> : <Copy size={12} />}
                                                </button>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className={cn(
                                                "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest",
                                                acc.autoConc ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-slate-100 dark:bg-white/5 text-slate-500 border border-slate-300 dark:border-white/10"
                                            )}>
                                                <Zap size={10} className={acc.autoConc ? "text-emerald-400" : "text-slate-500"} />
                                                {acc.autoConc ? "ON" : "OFF"}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <div className={cn(
                                                    "w-1.5 h-1.5 rounded-full shadow-inner",
                                                    acc.status === "Activa" ? "bg-emerald-500 ring-4 ring-emerald-500/10 shadow-emerald-500/50" : "bg-slate-500 ring-4 ring-slate-500/10"
                                                )} />
                                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">{acc.status}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => setSelectedAccount(acc)}
                                                    className="p-2 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 hover:border-[#C448FA]/50 hover:text-[#C448FA] transition-all"
                                                >
                                                    <Edit2 size={12} />
                                                </button>
                                                <button className="p-2 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 hover:border-red-500/50 hover:text-red-500 transition-all"><Trash2 size={12} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={8} className="px-6 py-32 text-center">
                                        <div className="flex flex-col items-center gap-4 opacity-40">
                                            <Wallet size={64} strokeWidth={1} className="text-slate-400" />
                                            <h3 className="text-lg font-black uppercase tracking-[0.3em]">Sin cuentas registradas</h3>
                                            <p className="text-[10px] font-bold uppercase tracking-widest max-w-sm mx-auto leading-relaxed italic">
                                                Vincule sus cuentas IBAN para comenzar la consolidación global de saldos en tiempo real
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Detailed Account Drawer */}
            <AnimatePresence>
                {selectedAccount && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setSelectedAccount(null)}
                            className="fixed inset-0 bg-white dark:bg-black/80 backdrop-blur-md z-[100]"
                        />
                        <motion.div
                            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
                            transition={{ type: "spring", damping: 30, stiffness: 300 }}
                            className="fixed top-0 right-0 w-[600px] h-full bg-white dark:bg-[#030303] border-l border-slate-300 dark:border-white/10 z-[101] shadow-2xl flex flex-col"
                        >
                            {/* Drawer Header with Account Visual */}
                            <div className="p-10 border-b border-slate-200 dark:border-white/5 bg-gradient-to-br from-white/5 to-transparent relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-[#C448FA]/10 blur-[100px] -mr-32 -mt-32 pointer-events-none" />

                                <div className="flex items-start justify-between mb-8">
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-4">
                                            <div className="p-4 rounded-[1.5rem] bg-[#C448FA]/10 border border-[#C448FA]/30 flex items-center justify-center text-[#C448FA] shadow-2xl shadow-sm dark:shadow-[#C448FA]/20 ring-4 ring-[#C448FA]/5">
                                                <Wallet size={32} />
                                            </div>
                                            <div>
                                                <h3 className="text-3xl font-black text-slate-800 dark:text-white uppercase tracking-tighter leading-tight">{selectedAccount.code}</h3>
                                                <p className="text-xs font-bold text-[#C448FA] uppercase tracking-[0.2em]">{selectedAccount.bank}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <button onClick={() => setSelectedAccount(null)} className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-500 hover:text-slate-800 dark:text-white hover:bg-slate-200 dark:bg-white/10 transition-colors">
                                        <X size={24} />
                                    </button>
                                </div>

                                <div className="p-5 rounded-2xl bg-white dark:bg-black/50 border border-slate-300 dark:border-white/10 backdrop-blur-xl flex items-center justify-between group cursor-pointer hover:border-[#C448FA]/50 transition-all">
                                    <div className="flex items-center gap-4">
                                        <Globe size={18} className="text-slate-500" />
                                        <span className="text-lg font-mono font-bold text-slate-500 dark:text-white/70 group-hover:text-slate-800 dark:text-white transition-colors">{selectedAccount.IBAN}</span>
                                    </div>
                                    <Copy size={18} className="text-slate-500 group-hover:text-[#C448FA] transition-colors" />
                                </div>
                            </div>

                            {/* Dense Detail Tabs */}
                            <div className="flex px-8 border-b border-slate-300 dark:border-white/10 bg-white dark:bg-black/50">
                                {["Resumen", "Límites", "Alertas", "Automatización", "Auditoría"].map((tab) => (
                                    <button key={tab} className={cn(
                                        "px-6 py-5 text-[10px] font-black uppercase tracking-widest transition-all border-b-2",
                                        tab === "Resumen" ? "text-slate-800 dark:text-white border-[#C448FA]" : "text-slate-500 border-transparent hover:text-slate-500 dark:text-white/70"
                                    )}>
                                        {tab}
                                    </button>
                                ))}
                            </div>

                            {/* Content area with internal sections */}
                            <div className="flex-1 overflow-y-auto p-10 space-y-12 custom-scrollbar pb-32">

                                <section className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-xs font-black uppercase tracking-widest text-[#C448FA] flex items-center gap-2">
                                            <Info size={14} /> Configuración de Enlace
                                        </h4>
                                        <Edit2 size={14} className="text-slate-500 hover:text-slate-800 dark:text-white cursor-pointer" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-8">
                                        <div className="p-5 rounded-3xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5">
                                            <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-2">Moneda Virtual</p>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xl font-black text-slate-800 dark:text-white">{selectedAccount.currency}</span>
                                                <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">FX MARKET ACTIVE</span>
                                            </div>
                                        </div>
                                        <div className="p-5 rounded-3xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5">
                                            <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-2">Tipo de Producto</p>
                                            <span className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest">{selectedAccount.type}</span>
                                        </div>
                                    </div>
                                </section>

                                <section className="space-y-6">
                                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-800 dark:text-white flex items-center gap-2">
                                        <Zap size={14} className="text-yellow-500" /> Motor de Automatización
                                    </h4>
                                    <div className="space-y-4">
                                        {[
                                            { label: "Conciliación Automática", active: selectedAccount.autoConc },
                                            { label: "Clasificación Inteligente (IA)", active: selectedAccount.autoClass },
                                            { label: "Reporting Global Holding", active: true },
                                        ].map((cfg, i) => (
                                            <div key={i} className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 dark:border-white/5 hover:bg-slate-50 dark:bg-white/[0.02] transition-all">
                                                <span className="text-[11px] font-bold text-slate-200">{cfg.label}</span>
                                                <button className={cn(
                                                    "relative w-10 h-5 rounded-full transition-colors",
                                                    cfg.active ? "bg-[#C448FA]" : "bg-slate-700"
                                                )}>
                                                    <div className={cn("absolute top-1 w-3 h-3 rounded-full bg-white transition-all shadow-sm dark:shadow-[0_0_5px_white]", cfg.active ? "right-1" : "left-1")} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                <section className="p-6 rounded-[2rem] bg-amber-500/5 border border-amber-500/20">
                                    <div className="flex items-start gap-4">
                                        <ShieldAlert size={20} className="text-amber-500 mt-1 shrink-0" />
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-amber-500">Alerta de Seguridad</p>
                                            <p className="text-xs font-medium text-amber-500/80 leading-relaxed mt-1">Esta cuenta no tiene configurados umbrales de liquidez mínima. El sistema ignorará predicciones de descubierto.</p>
                                        </div>
                                    </div>
                                </section>

                            </div>

                            {/* Persistent Footer Actions */}
                            <div className="p-8 border-t border-slate-300 dark:border-white/10 bg-white dark:bg-black/40 backdrop-blur-xl flex items-center gap-4 mt-auto">
                                <button className="flex-1 py-5 rounded-2xl bg-[#C448FA] hover:bg-[#b040e0] text-white text-[11px] font-black uppercase tracking-[0.2em] transition-all shadow-xl shadow-sm dark:shadow-[#C448FA]/20 active:scale-95">Actualizar Configuración</button>
                                <button onClick={() => setSelectedAccount(null)} className="px-10 py-5 rounded-2xl border-2 border-slate-200 dark:border-white/5 text-slate-500 text-[11px] font-black uppercase tracking-widest hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 transition-all">Cancelar</button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Add Account Modal */}
            <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                <DialogContent className="sm:max-w-[500px] bg-background border-border/50 rounded-[2.5rem] p-8">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-black uppercase tracking-tight italic">Nueva Cuenta</DialogTitle>
                        <DialogDescription className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/40">
                            Registro de nueva cuenta bancaria en el Master Data
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-6 py-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="code" className="text-[10px] font-black uppercase tracking-widest text-foreground/40">Código / Alias</Label>
                                <Input
                                    id="code"
                                    value={newAccount.code}
                                    onChange={(e) => setNewAccount({ ...newAccount, code: e.target.value.toUpperCase() })}
                                    className="bg-muted/10 border-none rounded-xl h-12 text-sm font-bold uppercase tracking-widest"
                                    placeholder="SANT-MAD-01"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="bank" className="text-[10px] font-black uppercase tracking-widest text-foreground/40">Entidad Bancaria</Label>
                                <Input
                                    id="bank"
                                    value={newAccount.bank}
                                    onChange={(e) => setNewAccount({ ...newAccount, bank: e.target.value })}
                                    className="bg-muted/10 border-none rounded-xl h-12 text-sm font-bold uppercase tracking-widest"
                                    placeholder="Santander..."
                                />
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="iban" className="text-[10px] font-black uppercase tracking-widest text-foreground/40">IBAN</Label>
                            <Input
                                id="iban"
                                value={newAccount.IBAN}
                                onChange={(e) => setNewAccount({ ...newAccount, IBAN: e.target.value.toUpperCase() })}
                                className="bg-muted/10 border-none rounded-xl h-12 text-sm font-bold uppercase tracking-widest"
                                placeholder="ES91 0000..."
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-foreground/40">Moneda</Label>
                                <Select onValueChange={(v) => setNewAccount({ ...newAccount, currency: v })} defaultValue="EUR">
                                    <SelectTrigger className="bg-muted/10 border-none rounded-xl h-12 text-[10px] font-black uppercase tracking-widest">
                                        <SelectValue placeholder="EUR" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-background border-border shadow-2xl rounded-xl">
                                        <SelectItem value="EUR">EUR - Euro</SelectItem>
                                        <SelectItem value="USD">USD - Dólar</SelectItem>
                                        <SelectItem value="GBP">GBP - Libra</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-foreground/40">Tipo de Cuenta</Label>
                                <Select onValueChange={(v) => setNewAccount({ ...newAccount, type: v })} defaultValue="ACCOUNT">
                                    <SelectTrigger className="bg-muted/10 border-none rounded-xl h-12 text-[10px] font-black uppercase tracking-widest">
                                        <SelectValue placeholder="ACCOUNT" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-background border-border shadow-2xl rounded-xl">
                                        <SelectItem value="ACCOUNT">OPERATIVA</SelectItem>
                                        <SelectItem value="CREDIT">CRÉDITO</SelectItem>
                                        <SelectItem value="POLICY">PÓLIZA CRÉDITO</SelectItem>
                                        <SelectItem value="CARD">TARJETA</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            variant="ghost"
                            onClick={() => setIsAddModalOpen(false)}
                            className="rounded-xl h-12 text-[10px] font-black uppercase tracking-widest"
                        >
                            Cancelar
                        </Button>
                        <Button
                            onClick={handleAddAccount}
                            className="bg-[#C448FA] hover:bg-[#b040e0] text-white rounded-xl h-12 px-8 text-[10px] font-black uppercase tracking-widest shadow-xl shadow-sm dark:shadow-[#C448FA]/20"
                        >
                            Crear Cuenta
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

        </div>
    );
}

