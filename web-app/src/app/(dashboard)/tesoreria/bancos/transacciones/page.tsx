"use client";

import React, { useMemo, useState, useEffect } from "react";
import {
  Filter,
  Download,
  History,
  ArrowUpRight,
  ArrowDownLeft,
  Tag,
  Calendar,
  FilterX,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

import { Shell } from "@/shared/components/v2/Shell";

// Removed local PremiumShell

const banks = ["BBVA", "Santander", "Caixabank", "American Express"];
const categories = ["Tecnología", "Ventas", "Impuestos", "RRHH", "Infraestructura"];
const types = ["Ingreso", "Gasto"];
const statuses = ["Conciliado", "Pendiente", "Detectado"];

export default function TransaccionesPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(true);
  const [search, setSearch] = useState("");
  const [activeBanks, setActiveBanks] = useState<string[]>([]);
  const [activeCategories, setActiveCategories] = useState<string[]>([]);
  const [activeTypes, setActiveTypes] = useState<string[]>([]);
  const [activeStatuses, setActiveStatuses] = useState<string[]>([]);

  useEffect(() => {
    async function fetchTransactions() {
      setLoading(true);
      try {
        const res = await fetch("/api/banks/transactions?limit=100");
        const json = await res.json();
        if (json.success) {
          setTransactions(json.data || []);
        }
      } catch (err) {
        console.error("Error fetching transactions:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchTransactions();
  }, []);

  const toggleValue = (current: string[], value: string) => {
    if (current.includes(value)) {
      return current.filter((item) => item !== value);
    }
    return [...current, value];
  };

  const mappedTransactions = useMemo(() => {
    return transactions.map(t => ({
      id: t.id,
      date: t.posted_at ? new Date(t.posted_at).toLocaleDateString('es-ES', { day: '2-digit', month: 'short' }) : '---',
      concept: t.description || 'Sin concepto',
      category: t.category || 'Sin clasificación',
      amount: Number(t.amount || 0),
      currency: t.currency || 'EUR',
      account: t.product_name || 'Cuenta General',
      bank: t.bank_name || 'Multibanco',
      status: t.status || 'Pendiente',
      type: Number(t.amount || 0) < 0 ? 'Gasto' : 'Ingreso'
    }));
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return mappedTransactions.filter((tx) => {
      const normalized = search.trim().toLowerCase();
      const matchesSearch =
        normalized.length === 0 ||
        tx.concept.toLowerCase().includes(normalized) ||
        tx.account.toLowerCase().includes(normalized) ||
        tx.bank.toLowerCase().includes(normalized);
      const matchesBank = activeBanks.length === 0 || activeBanks.includes(tx.bank);
      const matchesCategory = activeCategories.length === 0 || activeCategories.includes(tx.category);
      const matchesType = activeTypes.length === 0 || activeTypes.includes(tx.type);
      const matchesStatus = activeStatuses.length === 0 || activeStatuses.includes(tx.status);
      return matchesSearch && matchesBank && matchesCategory && matchesType && matchesStatus;
    });
  }, [search, activeBanks, activeCategories, activeTypes, activeStatuses, mappedTransactions]);

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      <AnimatePresence>
        {filterOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="bg-white dark:bg-black border-r border-slate-200 dark:border-white/5 p-8 flex flex-col gap-8 overflow-y-auto custom-scrollbar shadow-2xl z-20"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#C448FA]">Filtros Operativos</h3>
              <Button variant="ghost" size="sm" className="text-slate-600 hover:text-slate-800 dark:text-white" onClick={() => setFilterOpen(false)}>
                <FilterX size={14} />
              </Button>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">Buscar</label>
                <Input
                  className="text-xs"
                  placeholder="Concepto, cuenta o banco"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">Entidad Bancaria</label>
                <div className="flex flex-wrap gap-2">
                  {banks.map((bank) => {
                    const active = activeBanks.includes(bank);
                    return (
                      <Button
                        key={bank}
                        size="sm"
                        variant={active ? "secondary" : "outline"}
                        onClick={() => setActiveBanks(toggleValue(activeBanks, bank))}
                        className={cn("text-[9px] uppercase tracking-widest py-1 px-2", active ? "bg-[#C448FA] text-white" : "bg-slate-100 dark:bg-white/5 text-slate-300 border-slate-300 dark:border-white/10")}
                      >
                        {bank}
                      </Button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">Categoría</label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => {
                    const active = activeCategories.includes(category);
                    return (
                      <Button
                        key={category}
                        size="sm"
                        variant={active ? "secondary" : "outline"}
                        onClick={() => setActiveCategories(toggleValue(activeCategories, category))}
                        className={cn("text-[9px] uppercase tracking-widest py-1 px-2", active ? "bg-emerald-500 text-white" : "bg-slate-100 dark:bg-white/5 text-slate-300 border-slate-300 dark:border-white/10")}
                      >
                        {category}
                      </Button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">Tipo de Operación</label>
                <div className="flex gap-2">
                  {types.map((type) => {
                    const active = activeTypes.includes(type);
                    return (
                      <Button
                        key={type}
                        size="sm"
                        variant={active ? "secondary" : "outline"}
                        onClick={() => setActiveTypes(toggleValue(activeTypes, type))}
                        className={cn("text-[9px] uppercase tracking-widest py-1 px-3", active ? "bg-rose-500 text-white" : "bg-slate-100 dark:bg-white/5 text-slate-300 border-slate-300 dark:border-white/10")}
                      >
                        {type}
                      </Button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">Estado</label>
                <div className="flex flex-wrap gap-2">
                  {statuses.map((status) => {
                    const active = activeStatuses.includes(status);
                    return (
                      <Button
                        key={status}
                        size="sm"
                        variant={active ? "secondary" : "outline"}
                        onClick={() => setActiveStatuses(toggleValue(activeStatuses, status))}
                        className={cn("text-[9px] uppercase tracking-widest py-1 px-2", active ? "bg-amber-500 text-white" : "bg-slate-100 dark:bg-white/5 text-slate-300 border-slate-300 dark:border-white/10")}
                      >
                        {status}
                      </Button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-auto pt-6 border-t border-slate-200 dark:border-white/5">
              <Button
                className="w-full bg-[#C448FA] hover:bg-[#C448FA]/80 text-white font-black uppercase text-[10px] tracking-widest h-12 rounded-xl italic"
                onClick={() => setFilterOpen(false)}
              >
                Aplicar Segmentación
              </Button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      <main className="flex-1 overflow-y-auto no-scrollbar bg-white dark:bg-black p-12">
        <div className="space-y-12">
          <div className="flex items-end justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-[#C448FA]">
                <History size={14} /> Transaccionalidad Multibanco
              </div>
              <h2 className="text-5xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                Registro de <span className="text-[#C448FA]">Transacciones</span>
              </h2>
              <div className="text-xs text-slate-500 dark:text-white/70 uppercase tracking-widest">
                {loading ? "Sincronizando..." : `Filtrado: ${filteredTransactions.length} registros`}
              </div>
            </div>
            <div className="flex gap-4">
              <Button variant="ghost" className="h-12 w-12 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white" onClick={() => setFilterOpen(!filterOpen)}>
                <Filter size={18} />
              </Button>
              <Button className="h-12 px-6 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 text-slate-800 dark:text-white text-[10px] font-black uppercase italic tracking-widest hover:bg-slate-200 dark:bg-white/10 flex items-center gap-2">
                <Download size={14} /> Exportar
              </Button>
            </div>
          </div>

          <Shell className="overflow-hidden border-slate-200 dark:border-white/5">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-separate border-spacing-y-2">
                <thead className="bg-slate-100 dark:bg-white/5 text-[9px] font-black uppercase tracking-widest text-slate-500 italic">
                  <tr>
                    <th className="px-8 py-4">Operación / Concepto</th>
                    <th className="px-8 py-4">Categoría</th>
                    <th className="px-8 py-4">Producto / Banco</th>
                    <th className="px-8 py-4 text-right">Importe</th>
                    <th className="px-8 py-4 text-center">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="py-20">
                         <div className="flex flex-col items-center justify-center gap-4 text-slate-400">
                            <Loader2 className="h-8 w-8 animate-spin text-[#C448FA]" />
                            <p className="text-[10px] font-black uppercase tracking-widest">Consultando registro multibanco...</p>
                         </div>
                      </td>
                    </tr>
                  ) : filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center text-slate-500 dark:text-white/70 py-20 font-black uppercase text-[10px] tracking-widest opacity-40">
                        No hay transacciones que coincidan con los filtros
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((tx) => (
                      <tr key={tx.id} className="group hover:bg-slate-50 dark:bg-white/[0.02] transition-colors cursor-pointer">
                        <td className="px-8 py-5">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">{tx.concept}</span>
                              {tx.amount < 0 ? <ArrowUpRight size={12} className="text-rose-500" /> : <ArrowDownLeft size={12} className="text-emerald-500" />}
                            </div>
                            <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">{tx.date}</span>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex items-center gap-2 px-3 py-1 bg-slate-100 dark:bg-white/5 rounded-full border border-slate-200 dark:border-white/5 w-fit">
                            <Tag size={10} className="text-[#C448FA]" />
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 dark:text-white/70">{tx.category}</span>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black italic text-slate-800 dark:text-white uppercase">{tx.account}</span>
                            <span className="text-[8px] font-bold text-slate-700 uppercase tracking-widest">{tx.bank}</span>
                          </div>
                        </td>
                        <td className="px-8 py-5 text-right">
                          <div className={cn("text-lg font-black italic tracking-widest", tx.amount < 0 ? "text-rose-500" : "text-emerald-500")}>
                             {tx.amount > 0 ? "+" : ""}{tx.amount.toLocaleString("es-ES", { minimumFractionDigits: 2 })} <span className="text-[10px]">{tx.currency}</span>
                          </div>
                        </td>
                        <td className="px-8 py-5">
                          <div className="flex justify-center">
                            <Badge className={cn("text-[8px] font-black uppercase border-none px-2 py-0.5", 
                              tx.status === "Conciliado" || tx.status === "COMPLETED" ? "bg-emerald-500/10 text-emerald-500" : 
                              tx.status === "Pendiente" || tx.status === "PENDING" ? "bg-[#C448FA]/10 text-[#C448FA]" : 
                              "bg-amber-500/10 text-amber-500")}>
                                {tx.status}
                            </Badge>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Shell>
        </div>
      </main>
    </div>
  );
}
