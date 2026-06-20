"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/contexts/ToastContext";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";
import { BanksHeaderMetrics } from "@/components/banks/hub/BanksHeaderMetrics";
import { BanksHubFilters } from "@/components/banks/hub/BanksHubFilters";
import { BanksKpiRow } from "@/components/banks/hub/BanksKpiRow";
import { BankEntityGrid } from "@/components/banks/hub/BankEntityGrid";
import { BankContextPanel } from "@/components/banks/hub/BankContextPanel";
import { BankRecentActivityTable } from "@/components/banks/hub/BankRecentActivityTable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Zap, FileUp } from "lucide-react";

import { cn } from "@/lib/utils";
import { TransactionsTable } from "@/components/banks/TransactionsTable";
import { BankAccountsTable } from "@/components/banks/BankAccountsTable";

export default function BancosPage() {
    const router = useRouter();
    const { toast, success, error } = useToast();
    const [banks, setBanks] = useState<any[]>([]);
    const [accounts, setAccounts] = useState<any[]>([]);
    const [transactions, setTransactions] = useState<any[]>([]);
    const [kpis, setKpis] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedBankId, setSelectedBankId] = useState<string | null>(null);
    const [attachments, setAttachments] = useState<any[]>([]);
    const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'done' | 'failed'>('idle');

    const [activeTab, setActiveTab] = useState("Resumen");
    const [filters, setFilters] = useState<any>({});

    const loadBanks = async () => {
        setLoading(true);
        try {
            const queryParams = new URLSearchParams();
            if (filters.company_id) queryParams.append("company_id", filters.company_id);

            const res = await fetch(`/api/banks/overview?${queryParams.toString()}`);
            const result = await res.json();
            if (result.success && result.data) {
                setKpis(result.data.kpis);
                const mapped = result.data.groupedBanks.map((b: any) => ({
                    id: b.id || b.name.toLowerCase().replace(/\s+/g, '-'),
                    name: b.name,
                    productsCount: b.products.length,
                    syncMode: "API Connect",
                    lastSync: "Actualizado",
                    status: "Active",
                    products: b.products
                }));
                setBanks(mapped);
            } else {
                setBanks([]);
                setKpis(null);
            }
        } catch (err) {
            console.error("Error loading banks:", err);
            error("No se pudieron cargar las entidades bancarias.");
        } finally {
            setLoading(false);
        }
    };

    const loadAccounts = async () => {
        try {
            const queryParams = new URLSearchParams();
            if (filters.company_id) queryParams.append("company_id", filters.company_id);
            const res = await fetch(`/api/banks/accounts?${queryParams.toString()}`);
            const result = await res.json();
            if (result.success) setAccounts(result.data);
        } catch (err) {
            console.error("Error loading accounts:", err);
        }
    };

    const loadTransactions = async () => {
        try {
            const queryParams = new URLSearchParams();
            if (filters.company_id) queryParams.append("company_id", filters.company_id);
            const res = await fetch(`/api/banks/transactions?${queryParams.toString()}`);
            const result = await res.json();
            if (result.success) {
                // Map API format to Transaction interface
                const mapped = result.data.map((tx: any) => ({
                    id: tx.id,
                    date: tx.posted_at,
                    description: tx.description,
                    amount: tx.amount,
                    currency: tx.currency,
                    account: {
                        name: tx.product_name,
                        bank_name: tx.bank_name
                    }
                }));
                setTransactions(mapped);
            }
        } catch (err) {
            console.error("Error loading transactions:", err);
        }
    };


    const loadStatements = async () => {
        try {
            const queryParams = new URLSearchParams();
            if (filters.company_id) queryParams.append("company_id", filters.company_id);
            const res = await fetch(`/api/banks/statements?${queryParams.toString()}`);
            const result = await res.json();
            if (result.success) setAttachments(result.data || []);
        } catch (err) {
            console.warn('No se pudo cargar lista de extractos:', err);
        }
    };

    useEffect(() => {
        loadBanks();
        loadAccounts();
        loadTransactions();
        loadStatements();
    }, [filters]);

    const handleFilterChange = (newFilters: any) => {
        setFilters(newFilters);
    };

    const handleFileUpload = async (file: File) => {
        setUploadStatus('uploading');
        try {
            const formData = new FormData();
            formData.append('file', file);
            
            // Critical context: company_id and account_id
            const company_id = filters.company_id || (banks.length > 0 ? banks[0].products[0]?.company_id : null);
            const bank_account_id = selectedBankId || (accounts.length > 0 ? accounts[0].id : null);

            if (!company_id || !bank_account_id) {
                error("Selecciona una cuenta o empresa para subir el extracto.");
                setUploadStatus('idle');
                return;
            }

            formData.append('company_id', company_id);
            formData.append('bank_account_id', bank_account_id);

            const res = await fetch('/api/banks/statements/upload', {
                method: 'POST',
                body: formData,
            });

            const result = await res.json();
            if (!res.ok || !result.success) throw new Error(result.error || 'Error al subir el archivo');
            
            success("Extracto subido correctamente. Registrado en el sistema.");
            setUploadStatus('done');
            loadStatements();
        } catch (err: any) {
            error(err.message || "Error en la subida del extracto.");
            setUploadStatus('failed');
        }
    };

    const filteredBanks = banks.filter(bank => 
        bank.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        bank.products.some((p: any) => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const selectedBank = banks.find(b => b.id === selectedBankId);

    const handleSyncBank = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        toast(`Sincronizando ${id}...`);
    };

    const headerActions = (
        <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                <Input 
                    placeholder="Buscar banco o producto..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    data-testid="bancos-search-input"
                    className="h-12 w-64 pl-10 bg-white/10 dark:bg-white/5 border-none text-[10px] uppercase font-black tracking-widest text-white placeholder:text-white/30 rounded-xl" 
                />
            </div>
            <div className="flex gap-2">
                <Button 
                    variant="ghost"
                    onClick={() => document.getElementById('statementInput')?.click()}
                    className="h-12 px-5 rounded-xl bg-white/10 text-white/70 hover:bg-white/20 transition-all font-black uppercase italic text-[9px] tracking-widest"
                >
                    <FileUp size={14} className="mr-2" /> Subir Extracto Bancario
                </Button>
                <Button 
                    onClick={() => toast("Iniciando conexión bancaria...")}
                    className="h-12 px-5 rounded-xl bg-[#c448fa] text-white flex items-center shadow-lg active:scale-95 font-black uppercase italic text-[9px] tracking-widest"
                >
                    <Zap size={14} className="mr-2" /> Conectar Banco
                </Button>
            </div>
            <input
                id="statementInput"
                type="file"
                className="hidden"
                onChange={(e) => {
                    const picked = e.target.files?.[0];
                    if (picked) handleFileUpload(picked);
                }}
            />
        </div>
    );

    const subNavTabs = [
        "Resumen",
        "Cuentas",
        "Transacciones",
        "Transferencias",
        "Pagos y remesas",
        "Conciliación",
        "Productos",
    ];

    return (
        <EnterprisePageTemplate
            title="Bancos y Conectividad"
            description="Consolidación Bancaria, Cuentas, Extractos y Operativa por Entidad"
            breadcrumb={[
                { label: "Tesorería", href: "/tesoreria/bancos" }, 
                { label: "Bancos", href: "/tesoreria/bancos" }, 
                activeTab
            ]}
            headerActions={headerActions}
            headerMetrics={<BanksHeaderMetrics banks={banks} />}
            status={loading ? 'loading' : 'ok'}
        >
            <div className="space-y-12 pb-20">
                {/* Sub-navigation Tabs */}
                <div className="flex items-center gap-8 px-4 border-b border-white/5 pb-4 overflow-x-auto no-scrollbar">
                    {subNavTabs.map((tab) => (
                        <button 
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={cn(
                                "text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap italic relative pb-4 -mb-4",
                                activeTab === tab 
                                    ? "text-[#c448fa]" 
                                    : "text-slate-500 hover:text-white/60"
                            )}
                        >
                            {tab}
                            {activeTab === tab && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#c448fa] animate-in slide-in-from-left-full duration-300" />
                            )}
                        </button>
                    ))}
                </div>

                {/* Filtros Unificados */}
                <BanksHubFilters onFilterChange={handleFilterChange} />

                {activeTab === "Resumen" && (
                    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        {/* Main Content Hub - 70/30 Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                            {/* Columna Izquierda (70%) - Listado de Bancos */}
                            <div className="lg:col-span-8">
                                <BankEntityGrid 
                                    banks={filteredBanks}
                                    loading={loading}
                                    selectedBankId={selectedBankId}
                                    onSelectBank={setSelectedBankId}
                                    onSyncBank={handleSyncBank}
                                />
                            </div>

                            {/* Columna Derecha (30%) - Panel Contextual */}
                            <div className="lg:col-span-4 lg:sticky lg:top-24">
                                <BankContextPanel 
                                    selectedBank={selectedBank}
                                    onClose={() => setSelectedBankId(null)}
                                    onUploadClick={() => document.getElementById('statementInput')?.click()}
                                    attachments={attachments}
                                />
                            </div>
                        </div>

                        {/* KPIs compactos (Second layer) */}
                        <BanksKpiRow kpis={kpis} />

                        {/* Sección Inferior - Actividad Reciente */}
                        <BankRecentActivityTable attachments={attachments} />
                    </div>
                )}

                {activeTab === "Cuentas" && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div className="space-y-6">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#c448fa] italic px-4">Consolidación de Cuentas a la Vista</h3>
                            <BankAccountsTable accounts={accounts} loading={loading} />
                        </div>
                    </div>
                )}

                {activeTab === "Transacciones" && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div className="space-y-6">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#c448fa] italic px-4">Explorador Global de Movimientos</h3>
                            <TransactionsTable 
                                transactions={transactions}
                                onTagClick={() => {}}
                                onInvoiceClick={() => {}}
                                onStatusClick={() => {}}
                            />
                        </div>
                    </div>
                )}

                {activeTab !== "Resumen" && activeTab !== "Cuentas" && activeTab !== "Transacciones" && (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 py-32 text-center">
                        <div className="max-w-md mx-auto space-y-6">
                            <div className="h-16 w-16 rounded-3xl bg-[#c448fa]/10 flex items-center justify-center text-[#c448fa] mx-auto opacity-40">
                                <Zap size={32} />
                            </div>
                            <h3 className="text-xl font-black uppercase italic tracking-tighter text-white">Módulo {activeTab}</h3>
                            <p className="text-xs font-bold text-white/30 uppercase tracking-widest leading-relaxed">
                                Estamos sincronizando los datos de esta sección con el motor de tesorería central.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </EnterprisePageTemplate>
    );
}
