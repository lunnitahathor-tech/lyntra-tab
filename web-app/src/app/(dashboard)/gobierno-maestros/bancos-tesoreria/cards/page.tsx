"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    CreditCard, Search, Plus, Filter,
    MoreVertical, Edit2, Trash2, Ban,
    Lock, Calendar, User, Building2,
    ShieldCheck, Zap, History, Info, X
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCompany } from "@/contexts/CompanyContext";
import { useTenantSupabase } from "@/hooks/useTenantSupabase";

type CardRow = {
    id: string;
    holder: string;
    last4: string;
    expiry: string;
    bank: string;
    limit: string;
    status: string;
};

export default function CardsConfig() {
    const { activeCompanyId } = useCompany();
    const [cards, setCards] = useState<CardRow[]>([]);
    const [search, setSearch] = useState("");
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedCard, setSelectedCard] = useState<CardRow | null>(null);
    const [loading, setLoading] = useState(true);
    const { supabase } = useTenantSupabase();

    const companyId = activeCompanyId && activeCompanyId !== "all" ? activeCompanyId : "";

    const filteredCards = useMemo(() => {
        const query = search.toLowerCase();
        return cards.filter((card) =>
            card.holder.toLowerCase().includes(query) || card.bank.toLowerCase().includes(query)
        );
    }, [cards, search]);

    useEffect(() => {
        async function fetchCards() {
            if (!companyId || !supabase) {
                setCards([]);
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const { data, error } = await supabase
                    .from("eth_bank_cards")
                    .select(`
                        id,
                        holder_name,
                        card_number,
                        credit_limit,
                        expiration_date,
                        is_active,
                        account:eth_bank_accounts!eth_bank_cards_account_id_fkey(company_id, bank_name)
                    `)
                    .eq("account.company_id", companyId)
                    .order("created_at", { ascending: false });

                if (error) throw error;

                const normalized = (data || []).map((card: any) => ({
                    id: card.id,
                    holder: card.holder_name || "Sin titular",
                    last4: String(card.card_number || "").slice(-4) || "0000",
                    expiry: card.expiration_date ? new Date(card.expiration_date).toLocaleDateString() : "N/D",
                    bank: card.account?.bank_name || "Sin banco",
                    limit: typeof card.credit_limit === "number" ? `${card.credit_limit.toLocaleString()} €` : "Sin límite",
                    status: card.is_active ? "Activa" : "Bloqueada",
                }));

                setCards(normalized);
            } catch {
                setCards([]);
            } finally {
                setLoading(false);
            }
        }

        void fetchCards();
    }, [companyId]);

    return (
        <div className="space-y-6 relative h-full flex flex-col">
            {/* Header / Filters */}
            <div className="flex items-center justify-between gap-4 py-2 border-b border-slate-200 dark:border-white/5">
                <div className="flex items-center gap-6">
                    <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-500">Gestión de Tarjetas Corporativas</h2>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-slate-800 dark:text-white px-2 py-0.5 rounded bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 uppercase tracking-widest">{cards.length} Tarjetas</span>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#C448FA] transition-colors" size={16} />
                        <input
                            placeholder="Buscar por titular o banco..."
                            value={search} onChange={e => setSearch(e.target.value)}
                            className="bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-2xl pl-12 pr-4 py-3 text-xs font-bold text-slate-800 dark:text-white placeholder-slate-600 outline-none focus:border-[#C448FA]/50 transition-all w-80"
                        />
                    </div>
                    <button
                        onClick={() => setIsAddModalOpen(true)}
                        className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#C448FA] hover:bg-[#b040e0] text-white text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-sm dark:shadow-[#C448FA]/20 active:scale-95"
                    >
                        <Plus size={14} /> Nueva Tarjeta
                    </button>
                </div>
            </div>

            {/* Content: Cards Grid */}
            <div className={cn(
                "grid grid-cols-3 gap-6",
                filteredCards.length === 0 && "grid-cols-1"
            )}>
                {loading ? (
                    <div className="col-span-full py-32 text-center opacity-50">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em]">Cargando tarjetas...</p>
                    </div>
                ) : filteredCards.length > 0 ? (
                    filteredCards.map((card) => (
                        <motion.div
                            key={card.id}
                            whileHover={{ y: -5 }}
                            onClick={() => setSelectedCard(card)}
                            className="group relative p-6 rounded-[2.5rem] bg-white/[0.03] border border-slate-300 dark:border-white/10 backdrop-blur-xl overflow-hidden shadow-2xl transition-all hover:bg-white/[0.05] hover:border-[#C448FA]/40 cursor-pointer"
                        >
                            <div className="flex justify-between items-start mb-8">
                                <div className="p-3 rounded-2xl bg-[#C448FA]/10 border border-[#C448FA]/20 text-[#C448FA]">
                                    <CreditCard size={24} />
                                </div>
                                <div className={cn(
                                    "px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border",
                                    card.status === "Activa" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                                )}>
                                    {card.status}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Titular</p>
                                    <h3 className="text-lg font-black text-slate-800 dark:text-white">{card.holder}</h3>
                                </div>

                                <div className="flex justify-between items-end">
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Número</p>
                                        <p className="text-sm font-mono font-bold text-slate-500 dark:text-white/70">•••• •••• •••• {card.last4}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Expira</p>
                                        <p className="text-sm font-bold text-slate-800 dark:text-white">{card.expiry}</p>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-200 dark:border-white/5 flex justify-between items-center">
                                    <span className="text-[10px] font-black uppercase tracking-widest text-[#C448FA]">{card.bank}</span>
                                    <span className="text-xs font-black text-slate-800 dark:text-white">{card.limit}</span>
                                </div>
                            </div>

                            {/* Background Decoration */}
                            <div className="absolute top-0 right-0 w-32 h-32 bg-[#C448FA]/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-[#C448FA]/10 transition-colors" />
                        </motion.div>
                    ))
                ) : (
                    <div className="col-span-full py-40 text-center">
                        <div className="flex flex-col items-center gap-4 opacity-40">
                            <CreditCard size={64} strokeWidth={1} className="text-slate-400" />
                            <h3 className="text-lg font-black uppercase tracking-[0.3em]">Sin tarjetas registradas</h3>
                            <p className="text-[10px] font-bold uppercase tracking-widest max-w-sm mx-auto leading-relaxed italic">
                                Asigne tarjetas corporativas a sus operadores para el control automatizado de gastos de representación
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal & Drawer */}
            <AnimatePresence>
                {selectedCard && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            onClick={() => setSelectedCard(null)}
                            className="fixed inset-0 bg-white dark:bg-black/80 backdrop-blur-md z-[100]"
                        />
                        <motion.div
                            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
                            transition={{ type: "spring", damping: 30, stiffness: 300 }}
                            className="fixed top-0 right-0 w-[500px] h-full bg-white dark:bg-[#030303] border-l border-slate-300 dark:border-white/10 z-[101] shadow-2xl flex flex-col p-10"
                        >
                            <div className="flex justify-between items-center mb-10">
                                <h3 className="text-2xl font-black text-slate-800 dark:text-white uppercase tracking-tighter italic">Detalle de Tarjeta</h3>
                                <button onClick={() => setSelectedCard(null)} className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-500 hover:text-slate-800 dark:text-white transition-colors">
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="space-y-8">
                                <div className="p-8 rounded-[2.5rem] bg-gradient-to-br from-white/10 to-transparent border border-slate-300 dark:border-white/10 relative overflow-hidden">
                                    <CreditCard size={40} className="text-[#C448FA] mb-6" />
                                    <div className="space-y-2">
                                        <p className="text-2xl font-mono font-bold text-slate-800 dark:text-white tracking-[0.2em]">•••• •••• •••• {selectedCard.last4}</p>
                                        <div className="flex justify-between items-end">
                                            <div>
                                                <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">Card Holder</p>
                                                <p className="text-sm font-black text-slate-800 dark:text-white uppercase">{selectedCard.holder}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">Expires</p>
                                                <p className="text-sm font-black text-slate-800 dark:text-white">{selectedCard.expiry}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <button className="py-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-800 dark:text-white hover:bg-slate-200 dark:bg-white/10 transition-all flex flex-col items-center gap-2">
                                        <Lock size={16} className="text-amber-500" /> Bloquear Tarjeta
                                    </button>
                                    <button className="py-4 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-[10px] font-black uppercase tracking-widest text-slate-800 dark:text-white hover:bg-slate-200 dark:bg-white/10 transition-all flex flex-col items-center gap-2">
                                        <History size={16} className="text-blue-500" /> Ver Movimientos
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                <DialogContent className="sm:max-w-[500px] bg-background border-border/50 rounded-[2.5rem] p-8">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-black uppercase tracking-tight italic">Nueva Tarjeta</DialogTitle>
                        <DialogDescription>Asignación de tarjeta corporativa a empleado</DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-6 py-6 font-bold uppercase tracking-widest text-[10px]">
                        <Label>Titular / Empleado</Label>
                        <Input placeholder="Nombre Completo..." className="rounded-xl h-12" />
                        <Label>Entidad Bancaria</Label>
                        <Select defaultValue="santander">
                            <SelectTrigger className="h-12 rounded-xl">
                                <SelectValue placeholder="Seleccionar banco" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="santander">Banco Santander</SelectItem>
                                <SelectItem value="bbva">BBVA</SelectItem>
                                <SelectItem value="hsbc">HSBC</SelectItem>
                            </SelectContent>
                        </Select>
                        <Label>Límite Mensual</Label>
                        <Input placeholder="Ej: 5000" className="rounded-xl h-12" />
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsAddModalOpen(false)}>Cancelar</Button>
                        <Button className="bg-[#C448FA] hover:bg-[#b040e0] text-white underline decoration-white/20">Registrar Tarjeta</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
