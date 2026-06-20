"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    CreditCard,
    ShieldCheck,
    TrendingDown,
    Search,
    MoreHorizontal,
    Plus,
    RefreshCw,
    Settings,
    Layers,
    AlertCircle,
    X,
    Landmark,
    Zap,
    Briefcase
} from "lucide-react";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useCompany } from "@/contexts/CompanyContext";
import { useToast } from "@/contexts/ToastContext";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useTenantSupabase } from "@/hooks/useTenantSupabase";

type ProductRow = {
    id: string;
    company_id: string;
    name?: string | null;
    bank_account_id?: string | null;
    type_id?: string | null;
    product_type_name?: string;
    bank_name?: string;
    type?: string;
    status?: string;
    currency?: string;
    limit?: number;
    spent?: number;
};

export default function ProductosPage() {
    const { activeCompanyId } = useCompany();
    const { info } = useToast();
    const [activeTab, setActiveTab] = useState<"productos" | "configuracion">("productos");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedBank, setSelectedBank] = useState("all");
    const [selectedType, setSelectedType] = useState("all");
    const [products, setProducts] = useState<ProductRow[]>([]);
    const [loading, setLoading] = useState(true);
    const { supabase } = useTenantSupabase();

    useEffect(() => {
        async function loadProducts() {
            if (!activeCompanyId || activeCompanyId === "all") {
                setProducts([]);
                setLoading(false);
                return;
            }

            setLoading(true);
            try {
                if (!supabase) return;
                const [productsRes, typesRes, accountsRes, banksRes] = await Promise.all([
                    supabase.from("eth_financial_products").select("*").eq("company_id", activeCompanyId).order("created_at", { ascending: false }),
                    supabase.from("eth_product_types").select("id, name"),
                    supabase.from("eth_bank_accounts").select("id, bank_id, bank_name, iban"),
                    supabase.from("eth_banks").select("id, name")
                ]);

                if (productsRes.error) throw productsRes.error;

                const types = new Map((typesRes.data || []).map((row: any) => [row.id, row.name]));
                const accounts = new Map((accountsRes.data || []).map((row: any) => [row.id, row]));
                const banks = new Map((banksRes.data || []).map((row: any) => [row.id, row.name]));

                const normalized = (productsRes.data || []).map((product: any) => {
                    const account = product.bank_account_id ? accounts.get(product.bank_account_id) : null;
                    const bankName = account?.bank_name || (account?.bank_id ? banks.get(account.bank_id) : null) || "Banco no asignado";
                    const typeName = product.type || types.get(product.type_id) || "PRODUCT";
                    const limit = Number(product.credit_limit || product.limit_amount || product.notional_amount || product.amount || 0);
                    const spent = Number(product.outstanding_balance || product.utilized_amount || product.drawn_amount || 0);

                    return {
                        id: product.id,
                        company_id: product.company_id,
                        name: product.name || product.alias || "Producto sin nombre",
                        bank_account_id: product.bank_account_id,
                        type_id: product.type_id,
                        product_type_name: typeName,
                        bank_name: bankName,
                        type: String(typeName).toUpperCase(),
                        status: String(product.status || "ACTIVE").toUpperCase(),
                        currency: product.currency || "EUR",
                        limit,
                        spent
                    } as ProductRow;
                });

                setProducts(normalized);
            } catch (error) {
                console.error("[treasury/products] loadProducts", error);
                setProducts([]);
            } finally {
                setLoading(false);
            }
        }

        void loadProducts();
    }, [activeCompanyId, supabase]);

    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const matchesSearch =
                (product.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
                (product.bank_name || "").toLowerCase().includes(searchQuery.toLowerCase());
            const matchesBank = selectedBank === "all" || product.bank_name === selectedBank;
            const matchesType = selectedType === "all" || product.type === selectedType;
            return matchesSearch && matchesBank && matchesType;
        });
    }, [products, searchQuery, selectedBank, selectedType]);

    const bankOptions = useMemo(() => Array.from(new Set(products.map((product) => product.bank_name).filter(Boolean))), [products]);
    const typeOptions = useMemo(() => Array.from(new Set(products.map((product) => product.type).filter(Boolean))), [products]);

    const resetFilters = () => {
        setSearchQuery("");
        setSelectedBank("all");
        setSelectedType("all");
        info("Filtros reseteados");
    };

    return (
        <EnterprisePageTemplate
            title="Productos Bancarios"
            description="Gestión integral de tarjetas, pólizas, préstamos e instrumentos financieros."
            breadcrumb={["Tesorería", "Bancos", "Productos"]}
            actions={
                <Button disabled className="bg-[#C448FA] hover:bg-[#C448FA]/90 text-white gap-2 rounded-xl h-12 px-6 font-bold uppercase text-[10px] tracking-widest shadow-lg shadow-sm dark:shadow-[#C448FA]/20 disabled:opacity-60">
                    <Plus size={16} /> Nuevo Producto
                </Button>
            }
        >
            <div className="space-y-8">
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-white/5 p-1.5 rounded-2xl w-fit">
                    <button onClick={() => setActiveTab("productos")} className={cn("px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", activeTab === "productos" ? "bg-[#C448FA] text-white shadow-lg" : "text-slate-500 hover:text-white")}>
                        Productos
                    </button>
                    <button onClick={() => setActiveTab("configuracion")} className={cn("px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all", activeTab === "configuracion" ? "bg-[#C448FA] text-white shadow-lg" : "text-slate-500 hover:text-white")}>
                        Configuración
                    </button>
                </div>

                {activeTab === "productos" ? (
                    <div className="space-y-6">
                        <div className="flex flex-wrap items-center gap-4 bg-slate-50 dark:bg-white/[0.02] p-6 rounded-[2rem] border border-slate-200 dark:border-white/5 shadow-inner">
                            <div className="relative flex-1 min-w-[300px]">
                                <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                                <Input
                                    placeholder="Buscar por nombre o banco..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="h-12 pl-12 bg-slate-100 dark:bg-white/5 border-none text-[10px] font-bold uppercase tracking-widest text-slate-800 dark:text-white placeholder:text-slate-600 rounded-xl"
                                />
                            </div>

                            <select value={selectedBank} onChange={(e) => setSelectedBank(e.target.value)} className="h-12 px-6 rounded-xl bg-slate-100 dark:bg-white/5 border-none text-[10px] font-black uppercase text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-[#C448FA]/30 transition-all appearance-none cursor-pointer min-w-[180px]">
                                <option value="all">Todos los Bancos</option>
                                {bankOptions.map((bank) => (
                                    <option key={bank} value={bank}>{bank}</option>
                                ))}
                            </select>

                            <select value={selectedType} onChange={(e) => setSelectedType(e.target.value)} className="h-12 px-6 rounded-xl bg-slate-100 dark:bg-white/5 border-none text-[10px] font-black uppercase text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-[#C448FA]/30 transition-all appearance-none cursor-pointer min-w-[180px]">
                                <option value="all">Todos los Tipos</option>
                                {typeOptions.map((type) => (
                                    <option key={type} value={type}>{type}</option>
                                ))}
                            </select>

                            <Button variant="ghost" onClick={resetFilters} className="h-12 px-6 text-[10px] font-black uppercase text-slate-500 hover:text-slate-800 dark:text-white gap-2 hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl transition-all">
                                <X size={14} /> Limpiar Filtros
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                            {!activeCompanyId || activeCompanyId === "all" ? (
                                <div className="col-span-full py-32 flex flex-col items-center justify-center text-center space-y-8 animate-in fade-in duration-700">
                                    <div className="h-24 w-24 rounded-[2.5rem] bg-white dark:bg-zinc-900 border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-700 shadow-2xl">
                                        <Landmark size={48} className="text-[#C448FA]/40" />
                                    </div>
                                    <div className="space-y-3">
                                        <h3 className="text-2xl font-black uppercase italic text-slate-800 dark:text-white tracking-widest">Selecciona una Empresa</h3>
                                        <p className="text-xs text-slate-500 uppercase font-black tracking-[0.3em] leading-relaxed max-w-sm">
                                            Para gestionar productos bancarios, primero debes seleccionar una entidad en el panel lateral.
                                        </p>
                                    </div>
                                </div>
                            ) : filteredProducts.length > 0 ? (
                                filteredProducts.map((product) => {
                                    const usagePct = product.limit > 0 ? Math.min(100, (product.spent / product.limit) * 100) : 0;
                                    return (
                                        <motion.div key={product.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="group bg-white/[0.03] border border-slate-200 dark:border-white/5 rounded-[2.5rem] p-8 space-y-6 hover:border-[#C448FA]/30 transition-all hover:bg-white/[0.05] relative overflow-hidden shadow-xl">
                                            <div className="absolute top-0 right-0 w-32 h-32 bg-[#C448FA]/5 blur-[60px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                                            <div className="flex items-start justify-between relative z-10">
                                                <div className="h-14 w-14 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 flex items-center justify-center text-[#C448FA] shadow-inner group-hover:scale-110 transition-transform duration-500">
                                                    {product.type?.includes("CARD") ? <CreditCard size={28} /> : product.type?.includes("LOAN") ? <TrendingDown size={28} /> : product.type?.includes("INSURANCE") || product.type?.includes("POLICY") ? <ShieldCheck size={28} /> : <Briefcase size={28} />}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Badge className={cn("px-4 py-1.5 text-[9px] font-black uppercase tracking-[0.1em] border-none rounded-lg", product.status === "ACTIVE" ? "bg-emerald-500/10 text-emerald-500 shadow-sm dark:shadow-[0_0_20px_rgba(16,185,129,0.1)]" : "bg-amber-500/10 text-amber-500")}>
                                                        {product.status}
                                                    </Badge>
                                                    <Button variant="ghost" disabled className="h-10 w-10 p-0 rounded-xl text-slate-500 dark:text-white hover:bg-slate-200 dark:bg-white/10 transition-all">
                                                        <MoreHorizontal size={20} />
                                                    </Button>
                                                </div>
                                            </div>

                                            <div className="space-y-1 relative z-10">
                                                <h4 className="text-xl font-black italic uppercase tracking-tighter text-slate-800 dark:text-white">{product.name}</h4>
                                                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                                    <Landmark size={12} className="text-[#C448FA]/50" /> {product.bank_name}
                                                </p>
                                            </div>

                                            <div className="space-y-3 relative z-10">
                                                <div className="flex justify-between text-[11px] font-black uppercase tracking-widest">
                                                    <span className="text-slate-500 italic">Uso del Límite</span>
                                                    <span className="text-slate-800 dark:text-white">{usagePct.toFixed(0)}%</span>
                                                </div>
                                                <div className="h-2.5 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden p-[2px] border border-slate-200 dark:border-white/5">
                                                    <motion.div initial={{ width: 0 }} animate={{ width: `${usagePct}%` }} transition={{ duration: 1.2, ease: "easeOut" }} className="h-full bg-gradient-to-r from-[#BC13FE] to-[#0070FF] rounded-full shadow-sm dark:shadow-[0_0_15px_rgba(188,19,254,0.4)]" />
                                                </div>
                                                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest py-1 border-t border-slate-200 dark:border-white/5 mt-2 pt-2">
                                                    <div className="flex flex-col">
                                                        <span className="text-slate-600 text-[8px]">Dispuesto</span>
                                                        <span className="text-slate-800 dark:text-white">{product.spent.toLocaleString()} {product.currency}</span>
                                                    </div>
                                                    <div className="flex flex-col items-end">
                                                        <span className="text-slate-600 text-[8px]">Cupo Total</span>
                                                        <span className="text-slate-500 dark:text-white/70">{product.limit.toLocaleString()} {product.currency}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="pt-4 flex gap-3 relative z-10">
                                                <Button asChild variant="outline" className="flex-1 h-12 border-slate-300 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-slate-200 dark:hover:bg-white/10 text-slate-800 dark:text-white rounded-xl transition-all italic">
                                                    <Link href={`/gobierno-maestros/productos/${product.id}`}>Ver Detalle</Link>
                                                </Button>
                                                <Button disabled className="h-12 px-5 border-slate-300 dark:border-white/10 bg-[#C448FA]/10 text-[#C448FA] rounded-xl transition-all shadow-lg disabled:opacity-60">
                                                    <RefreshCw size={18} />
                                                </Button>
                                            </div>
                                        </motion.div>
                                    );
                                })
                            ) : (
                                <div className="col-span-full py-32 flex flex-col items-center justify-center text-center space-y-8 animate-pulse">
                                    <div className="h-24 w-24 rounded-[2.5rem] bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-700 border border-slate-200 dark:border-white/5 shadow-2xl">
                                        <Layers size={48} />
                                    </div>
                                    <div className="space-y-3">
                                        <h3 className="text-2xl font-black uppercase italic text-slate-800 dark:text-white tracking-widest">{loading ? "Cargando productos" : "Sin resultados"}</h3>
                                        <p className="text-xs text-slate-500 uppercase font-black tracking-[0.3em] leading-relaxed max-w-sm">
                                            {loading ? "Consultando productos bancarios reales." : "No encontramos productos reales que coincidan con los criterios de búsqueda."}
                                        </p>
                                    </div>
                                    <Button onClick={resetFilters} className="bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-800 dark:text-white text-[10px] font-black uppercase tracking-widest px-8 rounded-xl h-12 border border-slate-200 dark:border-white/5">Reiniciar Exploración</Button>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl space-y-8 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-[3rem] p-12 shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-[#C448FA]/5 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />

                        <div className="space-y-10 relative z-10">
                            <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/5 pb-8">
                                <div className="space-y-1">
                                    <h3 className="text-2xl font-black uppercase italic text-slate-800 dark:text-white tracking-tighter flex items-center gap-4">
                                        <Settings className="text-[#C448FA]" /> Configuración Bancaria
                                    </h3>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest italic">Estado real del inventario y gobierno de productos</p>
                                </div>
                                <Zap className="text-amber-500/20" size={32} />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="group p-6 bg-slate-100 dark:bg-white/5 rounded-3xl border border-slate-200 dark:border-white/5">
                                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#C448FA] mb-3">Inventario</p>
                                    <p className="text-3xl font-black text-slate-800 dark:text-white">{products.length}</p>
                                    <p className="text-[9px] text-slate-500 font-bold uppercase leading-relaxed mt-2">Productos financieros reales en la empresa activa.</p>
                                </div>
                                <div className="group p-6 bg-slate-100 dark:bg-white/5 rounded-3xl border border-slate-200 dark:border-white/5">
                                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#C448FA] mb-3">Bancos</p>
                                    <p className="text-3xl font-black text-slate-800 dark:text-white">{bankOptions.length}</p>
                                    <p className="text-[9px] text-slate-500 font-bold uppercase leading-relaxed mt-2">Entidades conectadas al catálogo real de productos.</p>
                                </div>
                                <div className="group p-6 bg-slate-100 dark:bg-white/5 rounded-3xl border border-slate-200 dark:border-white/5">
                                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#C448FA] mb-3">Tipos</p>
                                    <p className="text-3xl font-black text-slate-800 dark:text-white">{typeOptions.length}</p>
                                    <p className="text-[9px] text-slate-500 font-bold uppercase leading-relaxed mt-2">Familias de producto detectadas en datos reales.</p>
                                </div>
                            </div>

                            <div className="bg-amber-500/5 border border-amber-500/10 rounded-3xl p-8 flex gap-6 items-start">
                                <AlertCircle className="text-amber-500 shrink-0 mt-1" size={24} />
                                <div className="space-y-3">
                                    <p className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-widest italic">Configuración operativa pendiente</p>
                                    <p className="text-[10px] text-slate-500 font-bold uppercase leading-relaxed tracking-wider">
                                        Esta vista ya consume productos reales. Los controles de parametrización avanzada todavía no están conectados a edición persistente, así que se dejan fuera hasta cerrar ese backend.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>
        </EnterprisePageTemplate>
    );
}
