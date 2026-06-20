'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
    Building2,
    Scale,
    Coins,
    Network,
    FileText,
    History,
    ArrowLeftRight,
    Plus,
    Globe,
    Download,
    Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from '@/contexts/ToastContext';
import { CompanyWizardModal } from '@/components/configuracion/empresa/CompanyWizardModal';
import { CompanyList } from '@/components/configuracion/empresa/CompanyList';
import { CapitalStructureTab } from '@/components/configuracion/empresa/CapitalStructureTab';
import { IntercompanyModule } from '@/components/configuracion/empresa/intercompany-module';
import { CorporateDocumentVault } from '@/components/configuracion/empresa/CorporateDocumentVault';
import { useUser } from '@/contexts/UserContext';
import { useCompany } from '@/contexts/CompanyContext';
import { useAuth } from '@/contexts/AuthContext';

import { T } from "@/shared/components/v2/tokens";
import { EnterprisePageTemplate } from "@/shared/ui/states/EnterprisePageTemplate";

const TABS = [
    { id: 'general', label: 'General', icon: Building2 },
    { id: 'fiscal', label: 'Fiscalidad', icon: Scale },
    { id: 'moneda', label: 'Moneda & Formatos', icon: Coins },
    { id: 'holding', label: 'Estructura', icon: Network },
    { id: 'intercompany', label: 'Intercompany', icon: ArrowLeftRight },
    { id: 'compliance', label: 'Documentos', icon: FileText },
    { id: 'auditoria', label: 'Auditoría', icon: History },
];

import { usePermissions } from '@/hooks/usePermissions';
 
export default function CompanySettingsPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { user: authUser, loading: authLoading } = useUser();
    const { hasPermission } = usePermissions();
    const { refreshCompanies: refreshGlobalCompanies } = useCompany();
    const { refreshAuth } = useAuth();
 
    const canManage = hasPermission('manage_companies');

    const [activeTab, setActiveTab] = useState('general');
    const [companies, setCompanies] = useState<any[]>([]);
    const [hasAttemptedFetch, setHasAttemptedFetch] = useState(false);
    const [loadingCompanies, setLoadingCompanies] = useState(true);
    const [isWizardOpen, setIsWizardOpen] = useState(false);
    const [selectedCompany, setSelectedCompany] = useState<any>(null);

    const fetchCompanies = useCallback(async () => {
        try {
            setLoadingCompanies(true);
            const res = await fetch('/api/masters/companies');
            const result = await res.json();
            
            if (result.success && result.data?.length > 0) {
                setCompanies(result.data);
            } else {
                setCompanies([]);
            }
        } catch (err) {
            console.error("Error fetching companies", err);
            setCompanies([]);
        } finally {
            setLoadingCompanies(false);
            setHasAttemptedFetch(true);
        }
    }, [hasAttemptedFetch]);

    useEffect(() => {
        if (!authLoading && authUser) {
            fetchCompanies();
        }
    }, [authLoading, authUser]); // Removed fetchCompanies from deps to avoid loop

    const handleEditCompany = (company: any) => {
        setSelectedCompany({ ...company });
        setIsWizardOpen(true);
    };

    const handleNewCompany = () => {
        setSelectedCompany(null);
        setIsWizardOpen(true);
    };
    const handleDeleteCompany = async (id: string) => {
        try {
            const res = await fetch(`/api/masters/companies?id=${id}`, { method: 'DELETE' });
            
            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || "Error al eliminar de la base de datos");
            }
            
            setCompanies(prev => prev.filter(c => c.id !== id));
            
            // Sync global state
            await refreshAuth();
            await refreshGlobalCompanies();
            
            toast("Empresa eliminada correctamente", "success");
        } catch (err: any) {
            console.error("Delete error:", err);
            toast(err.message || "Error al eliminar la empresa", "error");
        }
    };

    const [taxRegimes] = useState([
        { id: 'iva', name: 'IVA', country: 'España', rates: [4, 10, 21] },
        { id: 'igic', name: 'IGIC', country: 'España (Canarias)', rates: [0, 3, 7, 9.5, 13.5, 15, 20] },
        { id: 'ipsi', name: 'IPSI', country: 'Ceuta / Melilla', rates: [0.5, 1, 2, 4, 8, 10] },
    ]);

    const [auditLogs, setAuditLogs] = useState<any[]>([]);
    const [loadingAudit, setLoadingAudit] = useState(false);

    const fetchAuditLogs = useCallback(async () => {
        try {
            setLoadingAudit(true);
            const res = await fetch(`/api/governance/audit?entity=company`);
            const result = await res.json();
            if (result.success) {
                setAuditLogs(result.data || []);
            }
        } catch (err) {
            console.error("Error fetching audit logs", err);
        } finally {
            setLoadingAudit(false);
        }
    }, []);

    useEffect(() => {
        if (activeTab === 'auditoria') {
            fetchAuditLogs();
        }
    }, [activeTab, fetchAuditLogs]);

    if (authLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-6">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="h-16 w-16 border-4 border-[#C448FA]/20 border-t-[#C448FA] rounded-full"
                />
                <span className="text-[10px] font-black uppercase tracking-widest text-[#C448FA] animate-pulse">
                    Validando Estructura de Grupo...
                </span>
            </div>
        );
    }

    return (
        <EnterprisePageTemplate
            title="ESTRUCTURA DEL GRUPO"
            description="Arquitectura de entidades, gobernanza holding y dominios fiscales internacionales."
            breadcrumb={[{ label: "GOBIERNO", href: "/gobierno-maestros" }, "ESTRUCTURA"]}
            headerActions={
                <div className="flex gap-4">
                    <Button 
                        onClick={() => toast("Exportando organigrama holding...", "info")}
                        variant="ghost" 
                        className="h-11 px-6 rounded-xl border border-white/10 bg-white/5 text-white text-[10px] font-bold uppercase tracking-widest gap-2"
                    >
                        <Download size={16} /> Exportar Holding
                    </Button>
                    {canManage && (
                        <Button 
                            onClick={handleNewCompany}
                            className="h-11 px-8 rounded-xl bg-[#C448FA] text-white text-[10px] font-bold uppercase tracking-widest hover:scale-105 transition-all flex items-center gap-2"
                        >
                            <Plus size={18} /> Nueva Entidad
                        </Button>
                    )}
                </div>
            }
            headerMetrics={
                <>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Total Sociedades</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: "white", letterSpacing: "-0.01em", lineHeight: 1 }}>{companies.length} Entidades</div>
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Jurisdicciones Activas</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.green, letterSpacing: "-0.01em", textTransform: "uppercase", lineHeight: 1 }}>12 Países</div>
                        </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        <div>
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 8, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Nivel Integridad GRC</div>
                            <div style={{ fontFamily: "var(--font-sans)", fontSize: 22, fontWeight: 700, color: T.violet, letterSpacing: "-0.01em", lineHeight: 1 }}>99.9% Compliance</div>
                        </div>
                    </div>
                </>
            }
        >
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-10">
                <TabsList className="h-14 w-full bg-white/5 border border-white/10 rounded-xl p-1.5 gap-2 backdrop-blur-3xl flex items-center overflow-x-auto scrollbar-hide">
                    {TABS.map((tab) => (
                        <TabsTrigger
                            key={tab.id}
                            value={tab.id}
                            className={cn(
                                "flex-1 h-full rounded-lg transition-all duration-300 gap-3 px-6",
                                "data-[state=active]:bg-[#C448FA]/20 data-[state=active]:text-[#C448FA] text-white/40 border border-transparent data-[state=active]:border-[#C448FA]/30"
                            )}
                        >
                            <tab.icon size={14} />
                            <span className="text-[9px] font-black uppercase tracking-widest hidden lg:inline">{tab.label}</span>
                        </TabsTrigger>
                    ))}
                </TabsList>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                    >
                        <TabsContent value="general" className="mt-0">
                            <CompanyList
                                companies={companies}
                                loading={loadingCompanies && companies.length === 0}
                                canManage={canManage}
                                onEdit={handleEditCompany}
                                onDelete={handleDeleteCompany}
                                onNewCompany={handleNewCompany}
                                onRefresh={fetchCompanies}
                            />
                        </TabsContent>

                        <TabsContent value="fiscal" className="mt-0">
                            <div className="space-y-12">
                                <div className="space-y-1 px-2">
                                        <h3 className="text-2xl font-black uppercase italic text-white tracking-tighter">Regímenes Fiscales</h3>
                                        <p className="text-[9px] font-black uppercase tracking-widest text-[#C448FA]">Governance de Impuestos & Jurisdicciones</p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {taxRegimes.map((reg) => (
                                        <div key={reg.id} className="p-8 rounded-[2rem] bg-white/[0.02] border border-white/5 hover:border-[#C448FA]/30 transition-all group">
                                            <div className="flex justify-between items-start mb-6">
                                                <div className="h-12 w-12 rounded-2xl bg-[#C448FA]/10 border border-[#C448FA]/20 flex items-center justify-center">
                                                    <Scale className="text-[#C448FA]" size={20} />
                                                </div>
                                                <span className="text-[9px] font-black px-3 py-1 bg-white/5 text-white/70 rounded-full uppercase tracking-widest border border-white/10">{reg.country}</span>
                                            </div>
                                            <h4 className="text-xl font-black uppercase italic text-white tracking-tighter">{reg.name}</h4>
                                            <div className="mt-6 flex flex-wrap gap-2">
                                                {reg.rates.map(r => (
                                                    <span key={r} className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-[10px] font-black text-[#C448FA]">{r}%</span>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="moneda" className="mt-0">
                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                                <div className="space-y-8 p-10 rounded-[2rem] bg-white/[0.02] border border-white/5">
                                    <div className="flex items-center gap-4 mb-2 px-1">
                                        <Coins className="text-[#C448FA]" />
                                        <Label className="text-[10px] font-black uppercase italic text-white tracking-widest">Divisa Funcional Base</Label>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        {['EUR', 'USD', 'GBP', 'CHF'].map(curr => (
                                            <button key={curr} className={cn(
                                                "h-16 rounded-2xl border text-[10px] font-black transition-all uppercase tracking-[0.2em]",
                                                curr === 'EUR' ? "bg-[#C448FA] border-[#C448FA] text-white shadow-lg" : "bg-white/5 border-white/5 text-white/40 hover:text-white"
                                            )}>
                                                {curr}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="space-y-8 p-10 rounded-[2rem] bg-white/[0.02] border border-white/5">
                                    <div className="flex items-center gap-4 mb-2 px-1">
                                        <Globe className="text-[#C448FA]" />
                                        <Label className="text-[10px] font-black uppercase italic text-white tracking-widest">Localización Operativa</Label>
                                    </div>
                                    <div className="space-y-6">
                                        <div className="p-6 rounded-2xl bg-black/40 border border-white/5 flex justify-between items-center">
                                            <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Formato de Fecha</span>
                                            <span className="text-xs font-black text-white italic">DD / MM / YYYY</span>
                                        </div>
                                        <div className="p-6 rounded-2xl bg-black/40 border border-white/5 flex justify-between items-center">
                                            <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Separador Decimal</span>
                                            <span className="text-xs font-black text-white italic">Punto ( . )</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        <TabsContent value="holding" className="mt-0 h-full">
                            <CapitalStructureTab companies={companies} />
                        </TabsContent>

                        <TabsContent value="intercompany" className="mt-0">
                            <IntercompanyModule companies={companies} />
                        </TabsContent>

                        <TabsContent value="compliance" className="mt-0">
                            <CorporateDocumentVault companies={companies} />
                        </TabsContent>

                        <TabsContent value="auditoria" className="mt-0">
                            <div className="space-y-10">
                                <div className="space-y-1 px-2">
                                    <h3 className="text-2xl font-black uppercase italic text-white tracking-tighter">Log de Cambios Maestros</h3>
                                    <p className="text-[9px] font-black uppercase tracking-widest text-[#C448FA]">Trazabilidad de la Configuración Holding</p>
                                </div>
                                <div className="space-y-3">
                                    {loadingAudit ? (
                                        <div className="flex items-center justify-center py-20">
                                            <Loader2 className="h-6 w-6 text-[#C448FA] animate-spin" />
                                        </div>
                                    ) : auditLogs.length === 0 ? (
                                        <p className="text-[10px] text-white/20 font-bold uppercase tracking-widest text-center py-20 border border-dashed border-white/10 rounded-2xl">No hay registros de auditoría para entidades</p>
                                    ) : (
                                        auditLogs.map((log, i) => (
                                            <div key={log.id || i} className="p-6 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between group hover:bg-white/[0.04] transition-all">
                                                <div className="flex items-center gap-6">
                                                    <div className={cn(
                                                        "h-2 w-2 rounded-full shadow-[0_0_8px]",
                                                        log.result === 'DENIED' ? "bg-red-500 shadow-red-500" : "bg-[#C448FA] shadow-[#C448FA]"
                                                    )} />
                                                    <div>
                                                        <p className="text-sm font-black italic text-white">
                                                            {log.action_type} - {log.resource_name || 'Entidad'}
                                                        </p>
                                                        <p className="text-[9px] font-bold text-white/30 uppercase tracking-widest mt-1">
                                                            Por {log.actor_email} • {new Date(log.created_at).toLocaleString()}
                                                        </p>
                                                    </div>
                                                </div>
                                                <History size={16} className="text-white/20 group-hover:text-[#C448FA] transition-colors" />
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </TabsContent>
                    </motion.div>
                </AnimatePresence>
            </Tabs>

            {/* Wizard Modal Proxy */}
            {isWizardOpen && (
                <CompanyWizardModal
                    initialData={selectedCompany || undefined}
                    onClose={() => {
                        setIsWizardOpen(false);
                        setSelectedCompany(null);
                    }}
                    onSuccess={async () => {
                        fetchCompanies();
                        // Sync global state
                        await refreshAuth();
                        await refreshGlobalCompanies();
                    }}
                />
            )}
        </EnterprisePageTemplate>
    );
}
