"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Landmark,
    ArrowLeft,
    Plus,
    Search,
    Filter,
    Settings,
    RefreshCw,
    ShieldCheck,
    Globe,
    FileText,
    Activity,
    Lock,
} from "lucide-react";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useToast } from "@/contexts/ToastContext";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { Shell } from "@/shared/components/v2/Shell";

type AccountStatus = "Connected" | "Pending";

type BankAccount = {
    id: string;
    bank: string;
    type: string;
    iban: string;
    status: AccountStatus;
    balance: string;
    lastSync: string;
};

type HealthStatusType = "Stable" | "Active" | "Sleep";

type HealthSystem = {
    name: string;
    status: HealthStatusType;
    lat: string;
};

type EventLog = {
    event: string;
    user: string;
    time: string;
};

const bankAccts: BankAccount[] = [
    {
        id: "1",
        bank: "Santander España",
        type: "Corriente Corp.",
        iban: "ES12 0049 **** 1234",
        status: "Connected",
        balance: "€2.4M",
        lastSync: "10 min ago",
    },
    {
        id: "2",
        bank: "BBVA Global",
        type: "Inversión MM",
        iban: "ES88 0182 **** 5678",
        status: "Connected",
        balance: "€1.2M",
        lastSync: "5 min ago",
    },
    {
        id: "3",
        bank: "Citi New York",
        type: "Operating USD",
        iban: "US22 0001 **** 9012",
        status: "Pending",
        balance: "$240K",
        lastSync: "2h ago",
    },
    {
        id: "4",
        bank: "HSBC London",
        type: "Payroll Account",
        iban: "GB11 0040 **** 3456",
        status: "Connected",
        balance: "£420K",
        lastSync: "1h ago",
    },
];

const healthSystems: HealthSystem[] = [
    { name: "Gateway Nordigen", status: "Stable", lat: "120ms" },
    { name: "API Direct (Santander)", status: "Active", lat: "45ms" },
    { name: "EBICS Cluster", status: "Sleep", lat: "---" },
];

const eventLogs: EventLog[] = [
    {
        event: "Limit threshold updated (Santander)",
        user: "Admin",
        time: "Today 14:20",
    },
    {
        event: "New connectivity established (HSBC)",
        user: "System",
        time: "Yesterday 09:12",
    },
    {
        event: "Auto-sync interval changed to 15m",
        user: "Strategy v5",
        time: "Mar 12, 18:00",
    },
];

export default function CuentasBancariasPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [searchTerm, setSearchTerm] = useState<string>("");

    const handleBack = (): void => {
        router.push("/tesoreria");
    };

    const filteredAccounts: BankAccount[] = bankAccts.filter((acc) => {
        const query = searchTerm.trim().toLowerCase();
        if (!query) return true;
        return (
            acc.bank.toLowerCase().includes(query) ||
            acc.iban.toLowerCase().includes(query) ||
            acc.type.toLowerCase().includes(query)
        );
    });

    return (
        <EnterprisePageTemplate
            title="Cuentas Bancarias"
            description="EcoStream Energy · Bank Connectivity, Statement Aggregation & Lifecycle · Abr 2026"
            breadcrumb={["Tesorería", "Cuentas Bancarias"]}
            headerMetrics={
                <div className="flex gap-12">
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">Saldo Agregado</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">€4.06M</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Conectividad</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">92%</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-[8px] font-black uppercase tracking-widest text-[#BC13FE]">Cuentas Activas</div>
                        <div className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">4</div>
                    </div>
                </div>
            }
            actions={
                <div className="flex items-center gap-3">
                    <Button
                        variant="ghost"
                        onClick={handleBack}
                        className="h-10 px-4 text-slate-500 hover:text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl flex items-center gap-2 group transition-all"
                    >
                        <ArrowLeft size={16} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Atrás</span>
                    </Button>
                    <Button
                        onClick={() => toast("Iniciando conexión bancaria (Open Banking)...", "success")}
                        className="h-12 px-8 rounded-xl bg-[#BC13FE] text-white text-[10px] font-black uppercase italic tracking-[0.2em] shadow-lg shadow-[#BC13FE]/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                    >
                        <Plus size={18} /> Vincular Nueva Cuenta
                    </Button>
                </div>
            }
        >
            <div className="space-y-12">
                <Shell className="p-10 space-y-10 border-[#BC13FE]/10">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-700" />
                            <Input
                                placeholder="BUSCAR POR BANCO O IBAN..."
                                value={searchTerm}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
                                className="h-14 pl-12 bg-white dark:bg-black border border-slate-200 dark:border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-800 dark:text-white"
                            />
                        </div>

                        <div className="flex items-center gap-4">
                            <Button
                                variant="ghost"
                                className="h-12 px-6 text-[9px] font-black uppercase text-slate-500 hover:text-slate-800 dark:text-white border border-slate-200 dark:border-white/5 rounded-2xl"
                            >
                                <Globe size={14} className="mr-2" /> Todas las Regiones
                            </Button>

                            <Button
                                variant="ghost"
                                className="h-12 px-6 text-[9px] font-black uppercase text-slate-500 hover:text-slate-800 dark:text-white border border-slate-200 dark:border-white/5 rounded-2xl"
                            >
                                <Filter size={14} className="mr-2" /> Estado: Todos
                            </Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {filteredAccounts.map((acc: BankAccount, i: number) => (
                            <motion.div
                                key={acc.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                            >
                                <Shell className="p-8 group hover:border-[#BC13FE]/30 transition-all border-[#BC13FE]/5 relative overflow-hidden">
                                    <div className="flex flex-col h-full space-y-8 relative z-10">
                                        <div className="flex justify-between items-start">
                                            <div className="flex items-center gap-4">
                                                <div className="h-14 w-14 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-300 dark:border-white/10 flex items-center justify-center text-[#BC13FE] group-hover:scale-110 transition-transform">
                                                    <Landmark size={24} />
                                                </div>

                                                <div>
                                                    <h4 className="text-xl font-black italic text-slate-800 dark:text-white uppercase tracking-tighter">
                                                        {acc.bank}
                                                    </h4>
                                                    <p className="text-[9px] font-black uppercase text-[#BC13FE] tracking-widest">
                                                        {acc.type}
                                                    </p>
                                                </div>
                                            </div>

                                            <Badge
                                                className={cn(
                                                    "px-3 py-1 font-black text-[8px] uppercase tracking-widest border-none rounded-lg",
                                                    acc.status === "Connected"
                                                        ? "bg-emerald-500/10 text-emerald-500"
                                                        : "bg-amber-500/10 text-amber-500"
                                                )}
                                            >
                                                {acc.status}
                                            </Badge>
                                        </div>

                                        <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/5">
                                            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                                                <span className="text-slate-600">IBAN Identificador</span>
                                                <span className="text-slate-800 dark:text-white italic">
                                                    {acc.iban}
                                                </span>
                                            </div>

                                            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                                                <span className="text-slate-600">Saldo Disponible</span>
                                                <span className="text-slate-800 dark:text-white text-xl italic font-black">
                                                    {acc.balance}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between pt-4">
                                            <div className="flex items-center gap-2 text-[8px] font-black text-slate-700 uppercase tracking-widest italic">
                                                <RefreshCw
                                                    size={10}
                                                    className={cn(
                                                        acc.status === "Connected"
                                                            ? "text-[#BC13FE]"
                                                            : "text-slate-800"
                                                    )}
                                                />
                                                Last Sync: {acc.lastSync}
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-10 w-10 bg-slate-100 dark:bg-white/5 rounded-xl hover:bg-[#BC13FE]/10 hover:text-[#BC13FE] transition-all"
                                                >
                                                    <Settings size={16} />
                                                </Button>

                                                <Button
                                                    size="sm"
                                                    className="h-10 px-4 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[9px] font-black uppercase text-slate-800 dark:text-white hover:bg-slate-50 dark:hover:bg-white/10 rounded-xl transition-all shadow-sm"
                                                >
                                                    Explorar Movimientos
                                                </Button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="absolute -right-8 -bottom-8 text-white/[0.02] rotate-12 group-hover:text-[#BC13FE]/5 transition-colors">
                                        <ShieldCheck size={180} />
                                    </div>
                                </Shell>
                            </motion.div>
                        ))}
                    </div>
                </Shell>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    <Shell className="p-10 space-y-10 lg:col-span-1">
                        <div className="flex items-center gap-4">
                            <Activity size={20} className="text-[#BC13FE]" />
                            <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">
                                Health Status
                            </h5>
                        </div>

                        <div className="space-y-8">
                            {healthSystems.map((sys: HealthSystem, i: number) => (
                                <div
                                    key={`${sys.name}-${i}`}
                                    className="flex justify-between items-center font-black uppercase text-[10px] tracking-widest"
                                >
                                    <span className="text-slate-500 italic leading-none">
                                        {sys.name}
                                        <br />
                                        <span className="text-[8px] font-bold opacity-30">
                                            {sys.lat}
                                        </span>
                                    </span>

                                    <Badge
                                        className={cn(
                                            "bg-slate-100 dark:bg-white/5 font-black text-[8px] border-none px-3 py-1 rounded-lg",
                                            sys.status === "Stable" || sys.status === "Active"
                                                ? "text-emerald-500 bg-emerald-500/10"
                                                : "text-slate-500 bg-slate-100"
                                        )}
                                    >
                                        {sys.status}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </Shell>

                    <Shell className="p-10 space-y-10 lg:col-span-2 border-amber-500/10">
                        <div className="flex items-center gap-4">
                            <FileText size={20} className="text-amber-500" />
                            <h5 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">
                                Event Log: Account Changes
                            </h5>
                        </div>

                        <div className="space-y-4">
                            {eventLogs.map((log: EventLog, i: number) => (
                                <div
                                    key={`${log.event}-${i}`}
                                    className="flex items-center justify-between p-6 bg-slate-50 dark:bg-white/[0.01] border border-slate-200 dark:border-white/5 rounded-[2rem] group hover:border-amber-500/20 transition-all"
                                >
                                    <div className="flex items-center gap-6">
                                        <div className="h-12 w-12 rounded-xl bg-white dark:bg-white/5 flex items-center justify-center text-slate-400 group-hover:text-amber-500 transition-colors shadow-sm">
                                            <Lock size={18} />
                                        </div>

                                        <div>
                                            <p className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-tighter">
                                                {log.event}
                                            </p>
                                            <p className="text-[8px] font-bold text-slate-500 uppercase">
                                                {log.time}
                                            </p>
                                        </div>
                                    </div>

                                    <Badge className="bg-white dark:bg-white/5 text-slate-500 font-bold text-[8px] border border-slate-200 dark:border-white/10 px-3 py-1 rounded-lg">
                                        {log.user}
                                    </Badge>
                                </div>
                            ))}
                        </div>
                    </Shell>
                </div>
            </div>
        </EnterprisePageTemplate>
    );
}