"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams, useRouter } from "next/navigation";
import {
    Building2, ShieldCheck, Zap, FileText, BarChart3, Search, Filter, Plus,
    Lock, RefreshCw, Wallet, AlertCircle, CheckCircle2, Clock, 
    Fingerprint, Network, Scale, FileCheck, CreditCard, ChevronDown, 
    Activity, Info, ExternalLink, Pause, Play, Settings2, Globe, Building,
    ShieldAlert, History, Mail, CreditCard as CardIcon, LayoutDashboard,
    Banknote, CheckSquare, Trash2, Edit2, X, Copy, Ban, Save, MoreHorizontal,
    MoreVertical, ArrowUpRight, ArrowDownRight, PlugZap, Check
} from "lucide-react";
import { cn } from "@/lib/utils";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { useToast } from "@/contexts/ToastContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// --- Types ---
type TabId = "resumen" | "bancos" | "cuentas" | "tarjetas" | "limites" | "reglas" | "riesgo" | "integraciones" | "auditoria";

// --- UI Components ---
const Badge = ({ children, variant = "default", className }: any) => {
    const variants: any = {
        default: "bg-slate-100 dark:bg-white/5 text-slate-400 border-slate-300 dark:border-white/10",
        success: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
        warning: "bg-amber-500/10 text-amber-400 border-amber-500/20",
        error: "bg-red-500/10 text-red-400 border-red-500/20",
        info: "bg-blue-500/10 text-blue-400 border-blue-500/20",
        vip: "bg-[#C448FA]/10 text-[#C448FA] border-[#C448FA]/20",
    };
    return (
        <span className={cn("px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border", variants[variant], className)}>
            {children}
        </span>
    );
};

const SectionCard = ({ children, title, subtitle, icon: Icon, actions }: any) => (
    <div className="bg-slate-50 dark:bg-white/[0.02] border border-[#C448FA]/10 dark:border-[#C448FA]/20 rounded-[2.5rem] p-8 backdrop-blur-3xl shadow-2xl relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#C448FA]/5 rounded-full blur-[100px] -mr-32 -mt-32 group-hover:bg-[#C448FA]/10 transition-colors duration-700 pointer-events-none" />
        <div className="flex items-center justify-between mb-8 relative z-10">
            <div className="flex items-center gap-4">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-white/5 to-transparent border border-slate-300 dark:border-white/10 shadow-xl">
                    <Icon size={24} className="text-[#C448FA]" />
                </div>
                <div>
                    <h3 className="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tighter leading-none">{title}</h3>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mt-2">{subtitle}</p>
                </div>
            </div>
            {actions && <div className="flex items-center gap-3">{actions}</div>}
        </div>
        <div className="relative z-10">{children}</div>
    </div>
);

// --- Sub-Views ---

// 1. RESUMEN
const OverviewView = ({ kpis, setTab }: any) => {
    const [section, setSection] = useState("inventario");

    const sections = [
        { id: "inventario", label: "Inventario Global", icon: Building2 },
        { id: "mejora", label: "Hub de Mejora", icon: Zap },
        { id: "gobernanza", label: "Gobernanza", icon: ShieldCheck },
        { id: "documentos", label: "Documentos", icon: FileText },
        { id: "pooling", label: "Pooling", icon: Network },
    ];

    return (
        <div className="space-y-6 lg:space-y-8">
            {/* BAM Enterprise Style Hero (Reduced) */}
            <div className="relative p-6 lg:p-10 rounded-[2rem] lg:rounded-[2.5rem] bg-gradient-to-br from-indigo-500/10 to-[#C448FA]/10 border border-[#C448FA]/20 overflow-hidden group">
                <div className="absolute top-0 right-0 w-96 h-96 bg-[#C448FA]/20 blur-[120px] rounded-full -mr-48 -mt-48 group-hover:bg-[#C448FA]/30 transition-all pointer-events-none" />
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                    <div className="space-y-4 max-w-2xl">
                        <div className="inline-flex items-center gap-3 px-3 py-1 rounded-full bg-black/20 border border-white/5 text-[#C448FA] text-[9px] font-black uppercase tracking-[0.2em]">
                            Lyntra GRC Domain
                        </div>
                        <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tighter uppercase leading-[0.9]">
                            Consola de <span className="text-[#C448FA]">Gestión Bancaria</span>
                        </h2>
                        <p className="text-[9px] font-bold text-slate-500 dark:text-white/60 uppercase tracking-[0.2em] leading-relaxed">
                            Control unificado de entidades, poderes de firma, límites y protocolos de conectividad.
                        </p>
                        <div className="flex items-center gap-3 pt-2">
                            <button onClick={() => setTab("auditoria")} className="px-5 py-2.5 rounded-xl bg-white text-black text-[9px] font-black uppercase tracking-widest hover:bg-[#C448FA] hover:text-white transition-all shadow-lg">
                                Ver Registro
                            </button>
                            <button onClick={() => setTab("integraciones")} className="px-5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-[9px] font-black uppercase tracking-widest hover:bg-white/10 transition-all">
                                Estado de Conexión
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 grid grid-cols-2 gap-3">
                        {[
                            { label: "Seguridad", val: "Nivel Enterprise", icon: ShieldCheck, color: "text-[#C448FA]" },
                            { label: "Integraciones", val: "X-EBICS Active", icon: Zap, color: "text-amber-500" },
                            { label: "Alertas", val: "03 Pendientes", icon: AlertCircle, color: "text-red-400" },
                            { label: "Parámetros", val: "Auditados v2.4", icon: Settings2, color: "text-blue-400" },
                        ].map((s, i) => (
                            <div key={i} className="p-4 rounded-[1.5rem] bg-white/[0.02] border border-[#C448FA]/10 dark:border-[#C448FA]/20 backdrop-blur-3xl group/card hover:border-[#C448FA]/40 transition-all">
                                <s.icon size={16} className={cn("mb-2", s.color)} />
                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none">{s.label}</p>
                                <p className="text-[11px] font-black text-slate-800 dark:text-white uppercase mt-1 tracking-tight">{s.val}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Internal Sections Navigation (Segmented Control) */}
            <div className="flex flex-col gap-6">
                <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-2xl w-fit mx-auto backdrop-blur-xl">
                    {sections.map((s) => (
                        <button
                            key={s.id}
                            onClick={() => setSection(s.id)}
                            className={cn(
                                "flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all relative overflow-hidden group",
                                section === s.id
                                    ? "bg-white text-black shadow-lg"
                                    : "text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white"
                            )}
                        >
                            <s.icon size={14} />
                            <span className="text-[9px] font-black uppercase tracking-widest">{s.label}</span>
                        </button>
                    ))}
                </div>

                <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                    {section === "inventario" && <div className="p-10 text-center text-[9px] font-black uppercase text-slate-500 tracking-widest border border-dashed rounded-[2rem] border-white/10 opacity-40">Módulo de Inventario Integrado · Selección de Entidad Requerida</div>}
                    {section === "mejora" && <div className="p-10 text-center text-[9px] font-black uppercase text-slate-500 tracking-widest border border-dashed rounded-[2rem] border-white/10 opacity-40">Hub de Optimización de Comisiones · Análisis Predictivo</div>}
                    {section === "gobernanza" && <div className="p-10 text-center text-[9px] font-black uppercase text-slate-500 tracking-widest border border-dashed rounded-[2rem] border-white/10 opacity-40">Gobernanza & Matrices de Poder · Audit Log Inmutable</div>}
                    {section === "documentos" && <div className="p-10 text-center text-[9px] font-black uppercase text-slate-500 tracking-widest border border-dashed rounded-[2rem] border-white/10 opacity-40">Repositorio Legal · Pólizas y Contratos Digitalizados</div>}
                    {section === "pooling" && <div className="p-10 text-center text-[9px] font-black uppercase text-slate-500 tracking-widest border border-dashed rounded-[2rem] border-white/10 opacity-40">Motor de Cash Pooling · Visión de Concentración Global</div>}
                </div>
            </div>
        </div>
    );
};

// 2. BANCOS
const BanksView = ({ banks, loading, onSelect }: any) => {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-tighter italic">Inventario de Entidades</h3>
                    <Badge variant="info">{banks.length} Bancos</Badge>
                </div>
                <div className="flex gap-2">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-[#C448FA] transition-colors" size={14} />
                        <input
                            placeholder="Buscar por BIC o Nombre..."
                            className="bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl pl-10 pr-4 py-2 text-xs font-bold text-slate-800 dark:text-white placeholder-slate-600 outline-none focus:border-[#C448FA]/50 transition-all w-64"
                        />
                    </div>
                    <button className="p-2 rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-all"><Filter size={16} /></button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {(banks || []).map((bank: any) => (
                    <div key={bank.id} onClick={() => onSelect(bank)} className="p-6 rounded-[1.5rem] bg-white/[0.02] border border-white/5 hover:border-[#C448FA]/40 transition-all group overflow-hidden relative cursor-pointer shadow-sm">
                        <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-10 transition-opacity"><Building2 size={40} /></div>
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center p-2 shadow-xl shrink-0">
                                {bank.logo ? <img src={bank.logo} alt={bank.name} className="w-full h-full object-contain" /> : <span className="text-xl font-black text-black">{bank.name[0]}</span>}
                            </div>
                            <div className="min-w-0">
                                <h4 className="text-sm font-black text-slate-800 dark:text-white uppercase tracking-tighter leading-none truncate">{bank.name}</h4>
                                <p className="text-[8px] font-black uppercase text-[#C448FA] tracking-widest mt-1.5">{bank.bic}</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3 pb-6 border-b border-white/5">
                            <div>
                                <p className="text-[8px] font-black uppercase text-slate-500 tracking-widest">País</p>
                                <p className="text-[10px] font-bold text-white uppercase mt-0.5">{bank.country}</p>
                            </div>
                            <div>
                                <p className="text-[8px] font-black uppercase text-slate-500 tracking-widest">Rating</p>
                                <p className="text-[10px] font-bold text-emerald-400 mt-0.5">{bank.rating}</p>
                            </div>
                        </div>
                        <div className="pt-6 flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                                <Wallet size={12} className="text-[#C448FA]" />
                                <span className="text-[10px] font-black text-white">{bank.accounts} CUENTAS</span>
                            </div>
                            <button className="text-[9px] font-black uppercase tracking-widest text-slate-400 group-hover:text-white transition-colors">Ver →</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// 3. CUENTAS
const AccountsView = ({ accounts, loading, onSelect }: any) => {
    const [maskIBAN, setMaskIBAN] = useState(true);

    const formatIBAN = (iban: string) => {
        if (!maskIBAN) return iban;
        return `${iban.substring(0, 4)} **** ${iban.substring(iban.length - 4)}`;
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex flex-col">
                        <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-tighter">Maestro de Cuentas</h3>
                        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">Gobernanza centralizada</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 rounded-xl px-4 py-2 w-72 group focus-within:border-[#C448FA]/50 transition-all">
                        <Search size={14} className="text-slate-500" />
                        <input placeholder="Buscar cuenta o IBAN..." className="bg-transparent border-none focus:outline-none text-xs text-white w-full placeholder:text-slate-600 font-medium" />
                    </div>
                    <button onClick={() => setMaskIBAN(!maskIBAN)} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-[9px] font-black uppercase tracking-widest text-white/70 hover:text-white transition-all">
                        {maskIBAN ? <Lock size={12} /> : <ExternalLink size={12} />} {maskIBAN ? "Revelar" : "Ocultar"}
                    </button>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/5 bg-black/20 backdrop-blur-3xl shadow-xl">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-white/5 bg-white/[0.02]">
                            <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Cuenta / Alias</th>
                            <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">IBAN</th>
                            <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Entidad</th>
                            <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest text-center">Estado</th>
                            <th className="px-6 py-4 text-[9px] font-black text-slate-500 uppercase tracking-widest text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {accounts.map((acc: any) => (
                            <tr key={acc.id} onClick={() => onSelect(acc)} className="group hover:bg-white/[0.02] transition-all cursor-pointer">
                                <td className="px-6 py-4">
                                    <p className="text-xs font-black text-white italic tracking-tighter uppercase">{acc.bank_name || acc.bank}</p>
                                    <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-1">ID: {acc.id}</p>
                                </td>
                                <td className="px-6 py-4">
                                    <p className="text-xs font-mono font-bold text-slate-400 group-hover:text-[#C448FA] transition-colors">{formatIBAN(acc.iban || acc.account_number)}</p>
                                </td>
                                <td className="px-6 py-4">
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest truncate max-w-[150px]">{acc.company_name || "Nexus Holding"}</p>
                                </td>
                                <td className="px-6 py-4 text-center">
                                    <div className="flex items-center justify-center gap-1.5">
                                        <div className="w-1 h-1 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                        <span className="text-[9px] font-black uppercase text-emerald-500 leading-none">OK</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-500 hover:text-white"><Edit2 size={12} /></button>
                                        <button className="p-1.5 rounded-lg bg-white/5 border border-white/10 text-slate-500 hover:text-red-400"><Trash2 size={12} /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

// --- Main Domain View ---

export default function BAMModule() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const tabParam = (searchParams.get("tab") || "resumen") as TabId;
    const [activeTab, setActiveTab] = useState<TabId>(tabParam);
    const [accounts, setAccounts] = useState<any[]>([]);
    const [overview, setOverview] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [selectedEntity, setSelectedEntity] = useState<any>(null);
    const [isBankModalOpen, setIsBankModalOpen] = useState(false);
    const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
    const [newBank, setNewBank] = useState({ name: "", bic: "", country: "ES", rating: "A", logo: "" });
    const [newAccount, setNewAccount] = useState({ code: "", bank: "", IBAN: "", currency: "EUR", type: "OPERATIVA" });
    const { toast } = useToast();

    // Sync tab with URL
    useEffect(() => {
        setActiveTab(tabParam);
    }, [tabParam]);

    const setTab = (newTab: TabId) => {
        router.push(`?tab=${newTab}`);
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const [accRes, overRes] = await Promise.all([
                fetch('/api/banks/accounts'),
                fetch('/api/banks/overview')
            ]);
            
            const accs = await accRes.json();
            const over = await overRes.json();
            
            if (Array.isArray(accs)) setAccounts(accs);
            if (over.success) setOverview(over.data);
        } catch (err) {
            console.error("Error fetching BAM data:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const kpis = overview?.kpis || { totalBalance: 0, accountCount: 0, bankCount: 0, lastSync: new Date() };

    const navTabs = [
        { id: "resumen", label: "Resumen", icon: LayoutDashboard },
        { id: "bancos", label: "Bancos", icon: Building2 },
        { id: "cuentas", label: "Cuentas", icon: Wallet },
        { id: "tarjetas", label: "Tarjetas", icon: CreditCard },
        { id: "limites", label: "Límites & Alertas", icon: ShieldAlert },
        { id: "reglas", label: "Reglas Automáticas", icon: Settings2 },
        { id: "riesgo", label: "Riesgo & Umbrales", icon: Scale },
        { id: "integraciones", label: "Integraciones", icon: PlugZap },
        { id: "auditoria", label: "Auditoría", icon: History },
    ];

    const headerActions = (
        <div className="flex items-center gap-3">
            <Badge variant="success" className="mr-6">System OK</Badge>
            <button className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white/5 border border-white/10 text-white text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all shadow-xl backdrop-blur-xl">
                Validar Integridad
            </button>
            <button onClick={() => setIsBankModalOpen(true)} className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-white/5 border border-white/10 text-white text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all shadow-xl backdrop-blur-xl">
                <Plus size={14} className="text-[#C448FA]" /> Crear Banco
            </button>
            <button onClick={() => setIsAccountModalOpen(true)} className="flex items-center gap-2 px-10 py-3 rounded-2xl bg-[#C448FA] hover:bg-[#b040e0] text-white text-[10px] font-black uppercase tracking-[0.2em] transition-all shadow-2xl dark:shadow-[#C448FA]/40 active:scale-95">
                <Banknote size={16} /> Crear Cuenta
            </button>
        </div>
    );

    const kpiStrip = (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4 py-4 border-b border-white/5">
            {[
                { label: "Bancos Activos", val: String(kpis.bankCount).padStart(2, '0'), icon: Building2, color: "text-[#C448FA]" },
                { label: "Cuentas", val: String(kpis.accountCount).padStart(2, '0'), icon: Wallet, color: "text-blue-400" },
                { label: "Liquidez", val: `€${(kpis.totalBalance / 1000000).toFixed(1)}M`, icon: Activity, color: "text-emerald-400" },
                { label: "Integraciones", val: "OK", icon: Zap, color: "text-amber-500" },
                { label: "Alertas", val: "03", icon: AlertCircle, color: "text-red-400" },
                { label: "Sincro", val: "Hoy 10:42", icon: Clock, color: "text-slate-500" },
            ].map((k, i) => (
                <div key={i} className="flex flex-col gap-1.5 p-4 rounded-2xl bg-white/[0.02] border border-[#C448FA]/10 dark:border-[#C448FA]/20 hover:border-[#C448FA]/40 transition-all group">
                    <div className="flex items-center gap-2">
                        <k.icon size={12} className={cn("opacity-60", k.color)} />
                        <p className="text-[8px] lg:text-[9px] font-black uppercase tracking-[0.1em] text-slate-500 group-hover:text-slate-400 transition-colors leading-none">{k.label}</p>
                    </div>
                    <p className="text-base font-black text-white italic tracking-tighter leading-none">{k.val}</p>
                </div>
            ))}
        </div>
    );

    return (
        <EnterprisePageTemplate
            title="Bancos y Tesorería"
            description="Maestro de entidades, límites y riesgo bancario"
            breadcrumb={["Gobierno", "BAM", activeTab]}
            headerActions={headerActions}
            status={loading ? 'loading' : 'ok'}
        >
            <div className="space-y-8">
                {/* KPI STRIP */}
                {kpiStrip}

                {/* MAIN TABS */}
                <div className="w-full overflow-x-auto no-scrollbar py-2">
                    <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-[#C448FA]/20 rounded-2xl w-fit backdrop-blur-xl">
                        {navTabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setTab(tab.id as TabId)}
                                className={cn(
                                    "flex items-center gap-2 px-5 py-2 rounded-xl transition-all relative overflow-hidden group shrink-0",
                                    activeTab === tab.id
                                        ? "bg-white text-black shadow-md border border-[#C448FA]/20"
                                        : "text-slate-500 dark:text-white/70 hover:text-slate-800 dark:text-white"
                                )}
                            >
                                <tab.icon size={14} />
                                <span className="text-[8px] font-black uppercase tracking-widest leading-none">{tab.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* VIEW CONTROLLER */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -16 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    >
                        {activeTab === "resumen" && <OverviewView kpis={kpis} setTab={setTab} />}
                        {activeTab === "bancos" && <BanksView banks={overview?.groupedBanks || []} loading={loading} onSelect={setSelectedEntity} />}
                        {activeTab === "cuentas" && <AccountsView accounts={accounts} loading={loading} onSelect={setSelectedEntity} />}
                        {activeTab === "tarjetas" && <div className="p-20 text-center text-xs font-black uppercase text-slate-500 tracking-widest border border-dashed rounded-[3rem] border-white/10 opacity-30">Módulo de Tarjetas Corporativas · En desarrollo</div>}
                        {activeTab === "limites" && <div className="p-20 text-center text-xs font-black uppercase text-slate-500 tracking-widest border border-dashed rounded-[3rem] border-white/10 opacity-30">Motor de Límites y Alertas Operativas</div>}
                        {activeTab === "reglas" && <div className="p-20 text-center text-xs font-black uppercase text-slate-500 tracking-widest border border-dashed rounded-[3rem] border-white/10 opacity-30">Configurador de Reglas Automáticas & Barridos</div>}
                        {activeTab === "riesgo" && <div className="p-20 text-center text-xs font-black uppercase text-slate-500 tracking-widest border border-dashed rounded-[3rem] border-white/10 opacity-30">Análisis de Riesgo Bancario & Umbrales</div>}
                        {activeTab === "integraciones" && <div className="p-20 text-center text-xs font-black uppercase text-slate-500 tracking-widest border border-dashed rounded-[3rem] border-white/10 opacity-30">Gestión de Conectividad & Protocolos EBICS/Swift</div>}
                        {activeTab === "auditoria" && <div className="p-20 text-center text-xs font-black uppercase text-slate-500 tracking-widest border border-dashed rounded-[3rem] border-white/10 opacity-30">Registro de Auditoría & Trazabilidad de Maestros</div>}
                    </motion.div>
                </AnimatePresence>

                {/* SIDE CONTEXT PANEL (Drawer) */}
                <AnimatePresence>
                    {selectedEntity && (
                        <>
                            <motion.div
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                onClick={() => setSelectedEntity(null)}
                                className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100]"
                            />
                            <motion.div
                                initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
                                transition={{ type: "spring", damping: 30, stiffness: 300 }}
                                className="fixed top-0 right-0 w-[600px] h-full bg-[#030303] border-l border-white/10 z-[101] shadow-2xl flex flex-col pt-24"
                            >
                                <div className="p-10 space-y-8">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="p-4 rounded-2xl bg-[#C448FA]/10 border border-[#C448FA]/20 text-[#C448FA]">
                                                {selectedEntity.iban ? <Wallet size={32} /> : <Building2 size={32} />}
                                            </div>
                                            <div>
                                                <h3 className="text-2xl font-black text-white uppercase tracking-tighter italic">{selectedEntity.name || selectedEntity.bank_name || "Detalle Entidad"}</h3>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">{selectedEntity.id}</p>
                                            </div>
                                        </div>
                                        <button onClick={() => setSelectedEntity(null)} className="p-3 rounded-xl hover:bg-white/5 transition-colors text-slate-500"><X size={24} /></button>
                                    </div>
                                    
                                    <div className="space-y-6">
                                        <div className="p-6 rounded-[2rem] bg-white/[0.02] border border-white/5 space-y-4">
                                            <h4 className="text-[10px] font-black uppercase tracking-widest text-[#C448FA]">Información Maestra</h4>
                                            <div className="grid grid-cols-2 gap-6">
                                                <div>
                                                    <p className="text-[8px] font-black uppercase text-slate-500 mb-1">Identificador</p>
                                                    <p className="text-xs font-bold text-white uppercase">{selectedEntity.bic || selectedEntity.iban || "N/A"}</p>
                                                </div>
                                                <div>
                                                    <p className="text-[8px] font-black uppercase text-slate-500 mb-1">Estado</p>
                                                    <Badge variant="success">ACTIVA</Badge>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="p-6 rounded-[2rem] bg-white/[0.02] border border-white/5 space-y-4">
                                            <h4 className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Gobernanza & Riesgo</h4>
                                            <p className="text-[11px] font-medium text-slate-500 leading-relaxed italic">Esta entidad opera bajo política de firma mancomunada Clase A + Clase B con límite diario de 250.000€.</p>
                                        </div>

                                        <div className="pt-8 space-y-4">
                                            <button className="w-full py-5 rounded-2xl bg-[#C448FA] text-white text-[11px] font-black uppercase tracking-widest shadow-xl shadow-sm hover:scale-105 transition-all">Editar Configuración Completa</button>
                                            <button className="w-full py-5 rounded-2xl bg-white/5 border border-white/10 text-white text-[11px] font-black uppercase tracking-widest hover:bg-white/10 transition-all">Ver Histórico de Auditoría</button>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        </>
                    )}
                </AnimatePresence>

                {/* MODALS */}
                <Dialog open={isBankModalOpen} onOpenChange={setIsBankModalOpen}>
                    <DialogContent className="sm:max-w-[500px] bg-black border-white/10 rounded-[2rem] p-8 shadow-2xl backdrop-blur-2xl">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-black text-white uppercase italic tracking-tighter">Registrar Banco</DialogTitle>
                            <DialogDescription className="text-[10px] font-black uppercase tracking-widest text-[#C448FA]/60">Gobernanza Master Data Bancario</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-6 py-6 font-black">
                            <div className="grid gap-2 text-[9px] uppercase tracking-widest text-slate-500">Nombre Entidad
                                <Input value={newBank.name} onChange={e => setNewBank({...newBank, name: e.target.value})} className="bg-white/5 border-white/10 rounded-xl" placeholder="SANTANDER, BBVA..." />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="grid gap-2 text-[9px] uppercase tracking-widest text-slate-500">Código BIC
                                    <Input value={newBank.bic} onChange={e => setNewBank({...newBank, bic: e.target.value.toUpperCase()})} className="bg-white/5 border-white/10 rounded-xl font-mono" placeholder="BSCH ESMM" />
                                </div>
                                <div className="grid gap-2 text-[9px] uppercase tracking-widest text-slate-500">País
                                    <Input value={newBank.country} onChange={e => setNewBank({...newBank, country: e.target.value.toUpperCase()})} className="bg-white/5 border-white/10 rounded-xl" placeholder="ES" />
                                </div>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={() => {toast("Enviado a auditoría para validación", "info"); setIsBankModalOpen(false)}} className="w-full bg-[#C448FA] hover:bg-[#b040e0] text-white rounded-xl py-6 text-xs font-black uppercase tracking-[0.2em] shadow-xl">Registrar en Master Data</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                <Dialog open={isAccountModalOpen} onOpenChange={setIsAccountModalOpen}>
                    <DialogContent className="sm:max-w-[550px] bg-black border-white/10 rounded-[2.5rem] p-10 shadow-2xl backdrop-blur-3xl">
                        <DialogHeader>
                            <div className="flex items-center gap-3 mb-2">
                                <Wallet className="text-[#C448FA]" />
                                <DialogTitle className="text-2xl font-black text-white uppercase tracking-tighter italic">Vincular Nueva Cuenta</DialogTitle>
                            </div>
                            <DialogDescription className="text-[10px] font-bold uppercase tracking-[.3em] text-slate-500">Apertura técnica de instrumento financiero</DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-8 py-8 font-black">
                            <div className="grid gap-3 text-[10px] uppercase tracking-widest text-slate-500">IBAN Operativo
                                <Input value={newAccount.IBAN} onChange={e => setNewAccount({...newAccount, IBAN: e.target.value.toUpperCase()})} className="bg-white/5 border-white/10 h-14 rounded-2xl text-base tracking-widest" placeholder="ES91 0000..." />
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div className="grid gap-3 text-[10px] uppercase tracking-widest text-slate-500">Moneda
                                    <Select defaultValue="EUR">
                                        <SelectTrigger className="bg-white/5 border-white/10 h-14 rounded-2xl text-xs"><SelectValue /></SelectTrigger>
                                        <SelectContent className="bg-black border-white/10"><SelectItem value="EUR">EURO (EUR)</SelectItem><SelectItem value="USD">DÓLAR (USD)</SelectItem></SelectContent>
                                    </Select>
                                </div>
                                <div className="grid gap-3 text-[10px] uppercase tracking-widest text-slate-500">Tipo de Producto
                                    <Select defaultValue="OPERATIVA">
                                        <SelectTrigger className="bg-white/5 border-white/10 h-14 rounded-2xl text-xs"><SelectValue /></SelectTrigger>
                                        <SelectContent className="bg-black border-white/10"><SelectItem value="OPERATIVA">OPERATIVA</SelectItem><SelectItem value="POLLING">CASH POOLING</SelectItem></SelectContent>
                                    </Select>
                                </div>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button onClick={() => {toast("Sincronizando via EBICS...", "success"); setIsAccountModalOpen(false)}} className="w-full h-16 bg-white text-black hover:bg-slate-200 rounded-2xl text-xs font-black uppercase tracking-[0.3em] shadow-2xl">Confirmar Apertura</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </EnterprisePageTemplate>
    );
}
