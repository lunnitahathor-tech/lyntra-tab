"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Search, Filter, MoreVertical, Edit2,
    Trash2, Ban, CheckCircle2, Building2,
    Globe, ExternalLink, X, Save, History,
    Info, Wallet, Network, ChevronDown
} from "lucide-react";
import { cn } from "@/lib/utils";

import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type BankRow = {
    id: string;
    name: string;
    bic: string;
    country: string;
    rating: string;
    logo: string;
    accounts: number;
    status: string;
};

function normalizeBank(bank: any): BankRow {
    return {
        id: bank.id,
        name: bank.bank_name || bank.name || "Banco",
        bic: bank.bic || bank.swift_bic || bank.bank_code || "",
        country: bank.country || "ES",
        rating: bank.rating || "N/A",
        logo: bank.logo_url || bank.logo || "",
        accounts: bank._count?.accounts || 0,
        status: bank.deleted_at ? "Inactivo" : "Activo",
    };
}

export default function BanksConfig() {
    const [banks, setBanks] = useState<BankRow[]>([]);
    const [selectedBank, setSelectedBank] = useState<BankRow | null>(null);
    const [search, setSearch] = useState("");
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [newBank, setNewBank] = useState({
        name: "",
        bic: "",
        country: "ES",
        rating: "A",
        logo: ""
    });

    const filteredBanks = useMemo(() => {
        const query = search.toLowerCase();
        return banks.filter((bank) =>
            bank.name.toLowerCase().includes(query) || bank.bic.toLowerCase().includes(query)
        );
    }, [banks, search]);

    async function fetchBanks() {
        try {
            setLoading(true);
            const response = await fetch("/api/treasury/banks", { cache: "no-store" });
            const payload = await response.json();

            if (!response.ok) {
                throw new Error(payload?.error || "No se pudo cargar la configuración bancaria.");
            }

            setBanks((payload || []).map(normalizeBank));
        } catch (error: any) {
            toast.error(error.message || "No se pudo cargar la configuración bancaria.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchBanks();
    }, []);

    const handleAddBank = async () => {
        if (!newBank.name || !newBank.bic) {
            toast.error("Por favor, completa los campos requeridos.");
            return;
        }

        try {
            const response = await fetch("/api/treasury/banks", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    bank_name: newBank.name,
                    bank_code: newBank.bic,
                    bic: newBank.bic,
                    country: newBank.country,
                    notes: newBank.rating ? `Rating ${newBank.rating}` : undefined,
                }),
            });
            const payload = await response.json();

            if (!response.ok) {
                throw new Error(payload?.error || "No se pudo registrar la entidad.");
            }

            setBanks((prev) => [normalizeBank(payload), ...prev]);
            toast.success(`Entidad ${newBank.name} registrada correctamente.`);
            setIsAddModalOpen(false);
            setNewBank({ name: "", bic: "", country: "ES", rating: "A", logo: "" });
        } catch (error: any) {
            toast.error(error.message || "No se pudo registrar la entidad.");
        }
    };

    return (
        <div className="space-y-6 relative h-full flex flex-col">

            {/* Table Header / Filters */}
            <div className="flex items-center justify-between gap-4 py-2 border-b border-slate-200 dark:border-white/5">
                <div className="flex items-center gap-6">
                    <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Configuración de Bancos</h2>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-slate-800 dark:text-white px-2 py-0.5 rounded bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 uppercase tracking-widest">{banks.length} Entidades</span>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#C448FA] transition-colors" size={16} />
                        <input
                            placeholder="Buscar por BIC o Nombre..."
                            value={search} onChange={e => setSearch(e.target.value)}
                            className="bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-2xl pl-12 pr-4 py-3 text-xs font-bold text-slate-800 dark:text-white placeholder-slate-600 outline-none focus:border-[#C448FA]/50 transition-all w-80"
                        />
                    </div>
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#C448FA] hover:bg-[#b040e0] text-white text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-sm dark:shadow-[#C448FA]/20 active:scale-95"
                    >
                        <Plus size={14} /> Nuevo Banco
                    </button>
                    <button className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white hover:bg-slate-200 dark:bg-white/10 transition-all">
                        <Filter size={14} /> Filtros
                    </button>
                </div>
            </div>

            {/* Enterprise Table */}
            <div className="flex-1 min-h-0 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[2rem] overflow-hidden backdrop-blur-3xl shadow-2xl flex flex-col">
                <div className="w-full h-full overflow-x-auto custom-scrollbar">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-100 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                                <th className="px-8 py-5 border-b border-slate-200 dark:border-white/5">Entidad / Banco</th>
                                <th className="px-8 py-5 border-b border-slate-200 dark:border-white/5">BIC / SWIFT</th>
                                <th className="px-8 py-5 border-b border-slate-200 dark:border-white/5">País</th>
                                <th className="px-8 py-5 border-b border-slate-200 dark:border-white/5">Rating</th>
                                <th className="px-8 py-5 border-b border-slate-200 dark:border-white/5 text-center">Cuentas</th>
                                <th className="px-8 py-5 border-b border-slate-200 dark:border-white/5 text-center">Estado</th>
                                <th className="px-8 py-5 border-b border-slate-200 dark:border-white/5 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="px-8 py-12 text-center text-xs font-bold uppercase tracking-widest text-slate-500">
                                        Cargando entidades bancarias...
                                    </td>
                                </tr>
                            ) : filteredBanks.length > 0 ? (
                                filteredBanks.map((bank) => (
                                    <tr key={bank.id} className="group hover:bg-white/[0.03] transition-all cursor-pointer">
                                        <td className="px-8 py-6" onClick={() => setSelectedBank(bank)}>
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center p-1.5 border border-slate-300 dark:border-white/10 shadow-inner group-hover:scale-110 transition-transform overflow-hidden">
                                                    {bank.logo ? (
                                                        <img src={bank.logo} alt={bank.name} className="w-full h-full object-contain" />
                                                    ) : (
                                                        <span className="text-xs font-black text-[#C448FA]">{bank.name[0]}</span>
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-slate-800 dark:text-white group-hover:text-[#C448FA] transition-colors">{bank.name}</p>
                                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Lyntra ID: {bank.id}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6" onClick={() => setSelectedBank(bank)}>
                                            <span className="text-xs font-mono font-bold text-slate-500 dark:text-white/70">{bank.bic}</span>
                                        </td>
                                        <td className="px-8 py-6" onClick={() => setSelectedBank(bank)}>
                                            <div className="flex items-center gap-2">
                                                <Globe size={14} className="text-slate-500" />
                                                <span className="text-xs font-bold text-slate-500 dark:text-white/70">{bank.country}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6" onClick={() => setSelectedBank(bank)}>
                                            <div className="flex flex-col gap-1">
                                                <span className={cn(
                                                    "text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border w-fit",
                                                    bank.rating.startsWith('A') ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                                )}>
                                                    {bank.rating}
                                                </span>
                                                <span className="text-[8px] font-bold text-slate-500 uppercase tracking-tighter">Solvencia Fitch/S&P</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-center" onClick={() => setSelectedBank(bank)}>
                                            <div className="flex items-center justify-center gap-2 text-xs font-black text-slate-800 dark:text-white">
                                                <Wallet size={12} className="text-[#C448FA]" />
                                                {bank.accounts}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-center" onClick={() => setSelectedBank(bank)}>
                                            <div className="flex items-center justify-center gap-2">
                                                <div className={cn(
                                                    "w-1.5 h-1.5 rounded-full shadow-sm dark:shadow-[0_0_8px_rgba(0,0,0,0.5)]",
                                                    bank.status === "Activo" ? "bg-emerald-500 shadow-emerald-500/50" : bank.status === "Mantenimiento" ? "bg-amber-500 animate-pulse" : "bg-slate-500"
                                                )} />
                                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">{bank.status}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => setSelectedBank(bank)}
                                                    className="p-2 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 hover:border-[#C448FA]/50 hover:text-[#C448FA] transition-all"
                                                >
                                                    <Edit2 size={14} />
                                                </button>
                                                <button className="p-2 rounded-lg bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 hover:border-red-500/50 hover:text-red-500 transition-all">
                                                    <Ban size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="px-8 py-32 text-center">
                                        <div className="flex flex-col items-center gap-4 opacity-40">
                                            <Building2 size={64} strokeWidth={1} className="text-slate-400" />
                                            <h3 className="text-lg font-black uppercase tracking-[0.3em]">Sin bancos registrados</h3>
                                            <p className="text-[10px] font-bold uppercase tracking-widest max-w-sm mx-auto leading-relaxed italic">
                                                Registre su primera entidad financiera para comenzar la configuración del Master Data bancario
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}

                        </tbody>
                    </table>
                </div>
            </div>

            {/* Sidebar Drawer */}
            <AnimatePresence>
                {selectedBank && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setSelectedBank(null)}
                            className="fixed inset-0 bg-white dark:bg-black/60 backdrop-blur-sm z-[100]"
                        />
                        <motion.div
                            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
                            transition={{ type: "spring", damping: 30, stiffness: 300 }}
                            className="fixed top-0 right-0 w-[500px] h-full bg-white dark:bg-[#050505] border-l border-slate-300 dark:border-white/10 z-[101] shadow-2xl flex flex-col overflow-hidden"
                        >
                            {/* Drawer Header */}
                            <div className="p-8 border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] relative">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-[#C448FA]/10 blur-3xl -mr-16 -mt-16 pointer-events-none" />
                                <div className="flex items-start justify-between mb-8">
                                    <div className="flex items-center gap-4">
                                        <div className="w-16 h-16 rounded-[1.5rem] bg-gradient-to-br from-white/10 to-transparent border border-slate-300 dark:border-white/10 flex items-center justify-center text-2xl font-black text-[#C448FA] shadow-2xl shadow-sm dark:shadow-[#C448FA]/20 underline decoration-[#C448FA]/50">{selectedBank.name[0]}</div>
                                        <div>
                                            <h3 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tighter leading-tight">{selectedBank.name}</h3>
                                            <div className="flex items-center gap-3 mt-1 text-[10px] font-black uppercase tracking-widest text-[#C448FA] bg-[#C448FA]/5 border border-[#C448FA]/20 px-3 py-1 rounded-full w-fit">
                                                ID Maestro: {selectedBank.id}
                                            </div>
                                        </div>
                                    </div>
                                    <button onClick={() => setSelectedBank(null)} className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-500 hover:text-slate-800 dark:text-white hover:bg-slate-200 dark:bg-white/10 transition-colors">
                                        <X size={20} />
                                    </button>
                                </div>

                                <div className="flex gap-4">
                                    <button className="flex-1 py-4 px-6 rounded-2xl bg-[#C448FA] hover:bg-[#b040e0] text-white text-[10px] font-black uppercase tracking-widest transition-all shadow-lg active:scale-95 flex items-center justify-center gap-3">
                                        <Save size={16} /> Guardar Cambios
                                    </button>
                                    <button className="flex items-center justify-center p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-400 hover:text-red-500 hover:bg-red-500/5 transition-all">
                                        <Ban size={18} />
                                    </button>
                                </div>
                            </div>

                            {/* Drawer Tabs */}
                            <div className="flex px-4 border-b border-slate-200 dark:border-white/5 bg-white dark:bg-black/40">
                                {["Información", "Cuentas Asociadas", "Auditoría"].map((tab) => (
                                    <button key={tab} className={cn(
                                        "px-6 py-5 text-[11px] font-black uppercase tracking-widest transition-all border-b-2",
                                        tab === "Información" ? "text-slate-800 dark:text-white border-[#C448FA]" : "text-slate-500 border-transparent hover:text-slate-500 dark:text-white/70"
                                    )}>
                                        {tab}
                                    </button>
                                ))}
                            </div>

                            {/* Drawer Content */}
                            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-8 pb-32">

                                <div className="space-y-6">
                                    <h4 className="flex items-center gap-3 text-xs font-black uppercase tracking-widest text-slate-800 dark:text-white">
                                        <Info size={16} className="text-[#C448FA]" /> Datos Estructurales
                                    </h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70 block mb-2 px-1">Código BIC / SWIFT</label>
                                            <input defaultValue={selectedBank.bic} className="w-full bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 dark:text-white outline-none focus:border-[#C448FA]/50 transition-all font-mono" />
                                        </div>
                                        <div>
                                            <label className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70 block mb-2 px-1">País Sede</label>
                                            <input defaultValue={selectedBank.country} className="w-full bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 dark:text-white outline-none focus:border-[#C448FA]/50 transition-all uppercase" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70 block mb-2 px-1">Nombre Comercial</label>
                                        <input defaultValue={selectedBank.name} className="w-full bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 dark:text-white outline-none focus:border-[#C448FA]/50 transition-all" />
                                    </div>
                                    <div className="p-4 rounded-3xl bg-blue-500/5 border border-blue-500/20 flex items-start gap-4">
                                        <Network className="text-blue-400 mt-1 shrink-0" size={18} />
                                        <div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-blue-300">Conectividad Core</p>
                                            <p className="text-xs font-medium text-blue-400/80 leading-relaxed mt-1">Este banco utiliza el protocolo de conexión segura EBICS 3.0 para la transmisión automatizada.</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6 rounded-[2rem] bg-slate-50 dark:bg-white/[0.02] border border-slate-300 dark:border-white/10 space-y-4">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2">
                                        <History size={14} className="text-[#C448FA]" /> Últimas acciones de config
                                    </p>
                                    <div className="space-y-4">
                                        {[
                                            { action: "BIC Modificado", user: "Admin", ts: "10 JUN 2025" },
                                            { action: "Banco Creado", user: "System", ts: "01 ENE 2025" },
                                        ].map((log, i) => (
                                            <div key={i} className="flex items-center justify-between text-[11px] font-bold">
                                                <span className="text-slate-200">{log.action}</span>
                                                <span className="text-slate-500 uppercase tracking-tighter">{log.user} · {log.ts}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                            </div>

                            {/* Floating footer in drawer */}
                            <div className="absolute bottom-6 left-6 right-6 p-4 rounded-3xl bg-white/[0.05] border border-slate-300 dark:border-white/10 backdrop-blur-2xl flex items-center justify-between shadow-2xl">
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm dark:shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">Auditado v3.1</span>
                                </div>
                                <button className="text-[10px] font-bold text-[#C448FA] hover:underline uppercase tracking-widest">Abrir Ficha Extendida</button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Add Bank Modal */}
            <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                <DialogContent className="sm:max-w-[500px] bg-background border-border/50 rounded-[2.5rem] p-8">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-black uppercase tracking-tight italic">Nuevo Banco</DialogTitle>
                        <DialogDescription className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/40">
                            Registro de nueva entidad financiera en el Master Data
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-6 py-6">
                        <div className="grid gap-2">
                            <Label htmlFor="name" className="text-[10px] font-black uppercase tracking-widest text-foreground/40">Nombre de la Entidad</Label>
                            <Input
                                id="name"
                                value={newBank.name}
                                onChange={(e) => setNewBank({ ...newBank, name: e.target.value })}
                                className="bg-muted/10 border-none rounded-xl h-12 text-sm font-bold uppercase tracking-widest"
                                placeholder="Santander, BBVA, etc."
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="bic" className="text-[10px] font-black uppercase tracking-widest text-foreground/40">BIC / SWIFT</Label>
                                <Input
                                    id="bic"
                                    value={newBank.bic}
                                    onChange={(e) => setNewBank({ ...newBank, bic: e.target.value.toUpperCase() })}
                                    className="bg-muted/10 border-none rounded-xl h-12 text-sm font-bold uppercase tracking-widest font-mono"
                                    placeholder="BSCH ESMM"
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="country" className="text-[10px] font-black uppercase tracking-widest text-foreground/40">País</Label>
                                <Input
                                    id="country"
                                    value={newBank.country}
                                    onChange={(e) => setNewBank({ ...newBank, country: e.target.value.toUpperCase() })}
                                    className="bg-muted/10 border-none rounded-xl h-12 text-sm font-bold uppercase tracking-widest"
                                    placeholder="ES"
                                    maxLength={2}
                                />
                            </div>
                        </div>
                        <div className="grid gap-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-foreground/40">Rating Crédito</Label>
                            <Select onValueChange={(v) => setNewBank({ ...newBank, rating: v })} defaultValue="A">
                                <SelectTrigger className="bg-muted/10 border-none rounded-xl h-12 text-[10px] font-black uppercase tracking-widest">
                                    <SelectValue placeholder="A" />
                                </SelectTrigger>
                                <SelectContent className="bg-background border-border shadow-2xl rounded-xl">
                                    <SelectItem value="AAA">AAA</SelectItem>
                                    <SelectItem value="AA+">AA+</SelectItem>
                                    <SelectItem value="AA">AA</SelectItem>
                                    <SelectItem value="AA-">AA-</SelectItem>
                                    <SelectItem value="A+">A+</SelectItem>
                                    <SelectItem value="A">A</SelectItem>
                                    <SelectItem value="A-">A-</SelectItem>
                                    <SelectItem value="BBB+">BBB+</SelectItem>
                                </SelectContent>
                            </Select>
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
                            onClick={handleAddBank}
                            className="bg-[#C448FA] hover:bg-[#b040e0] text-white rounded-xl h-12 px-8 text-[10px] font-black uppercase tracking-widest shadow-xl shadow-sm dark:shadow-[#C448FA]/20"
                        >
                            Registrar Entidad
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Logoteca Section */}
            <div className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-slate-300 dark:border-white/10 backdrop-blur-xl">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-tighter italic">Logoteca de Entidades</h3>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Gestión centralizada de activos visuales para reportes y extractos</p>
                    </div>
                </div>
                <div className="grid grid-cols-6 gap-4">
                    {banks.map((bank) => (
                        <div key={bank.id} className="p-4 rounded-2xl bg-white dark:bg-black/40 border border-slate-200 dark:border-white/5 flex flex-col items-center gap-3 group hover:border-[#C448FA]/30 transition-all">
                            <div className="w-16 h-16 rounded-xl bg-white flex items-center justify-center p-2 border border-slate-300 dark:border-white/10 overflow-hidden shadow-2xl">
                                {bank.logo ? (
                                    <img src={bank.logo} alt={bank.name} className="w-full h-full object-contain filter group-hover:scale-110 transition-transform" />
                                ) : (
                                    <span className="text-xl font-black text-black">{bank.name[0]}</span>
                                )}
                            </div>
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70 group-hover:text-slate-800 dark:text-white transition-colors">{bank.name}</span>
                        </div>
                    ))}
                    <button className="p-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-dashed border-slate-300 dark:border-white/10 flex flex-col items-center justify-center gap-3 hover:bg-slate-200 dark:bg-white/10 hover:border-[#C448FA]/50 transition-all group">
                        <div className="w-16 h-16 rounded-xl border border-dashed border-white/20 flex items-center justify-center text-slate-500 group-hover:text-[#C448FA] transition-colors">
                            <Plus size={24} />
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Nuevo Logo</span>
                    </button>
                </div>
            </div>

        </div>
    );
}
