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
    ChevronRight,
    ArrowLeftRight,
    ArrowLeft,
    Plus,
    Activity,
    Globe,
    ShieldCheck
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

const TABS = [
    { id: 'general', label: 'General', icon: Building2 },
    { id: 'fiscal', label: 'Fiscalidad', icon: Scale },
    { id: 'moneda', label: 'Moneda & Formatos', icon: Coins },
    { id: 'holding', label: 'Estructura', icon: Network },
    { id: 'intercompany', label: 'Intercompany', icon: ArrowLeftRight },
    { id: 'compliance', label: 'Documentos', icon: FileText },
    { id: 'auditoria', label: 'Auditoría', icon: History },
];

export default function CompanySettingsPage() {
    const router = useRouter();
    const { toast } = useToast();

    const [activeTab, setActiveTab] = useState('general');
    const [companies, setCompanies] = useState<any[]>([]);
    const [loadingCompanies, setLoadingCompanies] = useState(true);
    const [isWizardOpen, setIsWizardOpen] = useState(false);
    const [selectedCompany, setSelectedCompany] = useState<any>(null);

    const [taxRegimes] = useState([
        { id: 'iva', name: 'IVA', country: 'España', rates: [4, 10, 21] },
        { id: 'igic', name: 'IGIC', country: 'España (Canarias)', rates: [0, 3, 7, 9.5, 13.5, 15, 20] },
        { id: 'ipsi', name: 'IPSI', country: 'Ceuta / Melilla', rates: [0.5, 1, 2, 4, 8, 10] },
    ]);

    const fetchCompanies = useCallback(async () => {
        try {
            const res = await fetch('/api/masters/companies');
            const result = await res.json();
            if (result.success) {
                setCompanies(result.data);
            }
        } catch (err) {
            console.error("Error fetching companies", err);
        } finally {
            setLoadingCompanies(false);
        }
    }, []);

    useEffect(() => {
        fetchCompanies();
    }, [fetchCompanies]);

    const handleEditCompany = (company: any) => {
        setSelectedCompany({ ...company });
        setIsWizardOpen(true);
    };

    const handleNewCompany = () => {
        setSelectedCompany(null);
        setIsWizardOpen(true);
    };

    const handleDeleteCompany = async (companyId: string) => {
        try {
            const res = await fetch(`/api/masters/companies/${companyId}`, {
                method: 'DELETE'
            });
            const result = await res.json();
            if (result.success) {
                toast("Entidad eliminada con éxito", "success");
                fetchCompanies();
            }
        } catch (err) {
            toast("Error al eliminar la entidad", "error");
        }
    };
        if (loadingCompanies) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] space-y-6">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="h-16 w-16 border-4 border-accent/20 border-t-accent rounded-full"
                />
                <span className="text-[10px] font-black uppercase tracking-widest text-accent animate-pulse">
                    Validando Estructura de Grupo...
                </span>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-app p-12 custom-scrollbar animate-in fade-in duration-700">
            {/* Header Area */}
            <div className="mb-12 flex flex-col md:flex-row items-end justify-between gap-8">
                <div className="space-y-4">
                    <Button
                        variant="ghost"
                        onClick={() => router.push('/configuracion/gobierno-maestros/configuracion')}
                        className="h-10 px-4 -ml-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-xl flex items-center gap-2 group transition-all"
                    >
                        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Panel de Control</span>
                    </Button>

                    <div className="space-y-2">
                        <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-accent">
                            <Network size={14} /> Arquitectura de Entidades
                        </div>
                        <h1 className="text-5xl font-black uppercase italic leading-none tracking-tighter text-foreground">
                            Estructura <span className="text-accent">Holding</span>
                        </h1>
                        <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-muted-foreground">
                            Corporate Hierarchy & Tax Domains
                        </p>
                    </div>
                </div>

                <Button 
                    onClick={handleNewCompany}
                    className="h-14 px-10 rounded-[1.5rem] bg-accent text-accent-foreground text-[11px] font-black uppercase italic tracking-[0.2em] shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
                >
                    <Plus size={18} /> Añadir Nueva Entidad
                </Button>
            </div>


            {/* Tabs System - Hardened Design */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-10">
                <TabsList className="h-16 w-full bg-muted/50 border border-border rounded-[1.5rem] p-2 gap-2 backdrop-blur-3xl overflow-x-auto scrollbar-hide">
                    {TABS.map((tab) => (
                        <TabsTrigger
                            key={tab.id}
                            value={tab.id}
                            className={cn(
                                "flex-1 h-full rounded-xl transition-all duration-300 gap-3 px-6",
                                "data-[state=active]:bg-accent data-[state=active]:text-accent-foreground data-[state=active]:shadow-lg",
                                "text-muted-foreground hover:text-foreground hover:bg-muted border border-transparent data-[state=active]:border-accent/20"
                            )}
                        >
                            <tab.icon size={16} />
                            <span className="text-[10px] font-black uppercase tracking-widest hidden lg:inline">{tab.label}</span>
                        </TabsTrigger>
                    ))}
                </TabsList>

                <div className="relative">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                            className="bg-card border border-border rounded-[2.5rem] p-12 backdrop-blur-3xl min-h-[600px] overflow-hidden relative shadow-2xl"
                        >
                            {/* Decorative logic */}
                            <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none">
                                <Network size={240} />
                            </div>

                            <TabsContent value="general" className="mt-0">
                                <div className="space-y-10">
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="space-y-1">
                                            <h3 className="text-2xl font-black uppercase italic text-foreground tracking-tighter">Listado de Sociedades</h3>
                                            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-accent">Registro Maestro de Entidades</p>
                                        </div>
                                    </div>
                                    <CompanyList
                                        companies={companies}
                                        loading={loadingCompanies}
                                        onEdit={handleEditCompany}
                                        onDelete={handleDeleteCompany}
                                        onNewCompany={handleNewCompany}
                                        onRefresh={fetchCompanies}
                                    />
                                </div>
                            </TabsContent>

                            <TabsContent value="fiscal" className="mt-0">
                                <div className="space-y-12">
                                    <div className="space-y-1">
                                            <h3 className="text-2xl font-black uppercase italic text-foreground tracking-tighter">Regímenes Fiscales</h3>
                                            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-accent">Governance de Impuestos & Jurisdicciones</p>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {taxRegimes.map((reg) => (
                                            <div key={reg.id} className="p-8 rounded-[2rem] bg-muted/20 border border-border hover:border-accent/30 transition-all group">
                                                <div className="flex justify-between items-start mb-6">
                                                    <div className="h-12 w-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center">
                                                        <Scale className="text-accent" size={20} />
                                                    </div>
                                                    <span className="text-[9px] font-black px-3 py-1 bg-muted text-muted-foreground rounded-full uppercase tracking-widest">{reg.country}</span>
                                                </div>
                                                <h4 className="text-xl font-black uppercase italic text-foreground tracking-tighter">{reg.name}</h4>
                                                <div className="mt-6 flex flex-wrap gap-2">
                                                    {reg.rates.map(r => (
                                                        <span key={r} className="px-3 py-1 bg-muted border border-border rounded-lg text-[10px] font-black text-accent">{r}%</span>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="moneda" className="mt-0">
                                <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
                                    <div className="space-y-8 p-10 rounded-[2rem] bg-muted/20 border border-border">
                                        <div className="flex items-center gap-4 mb-2">
                                            <Coins className="text-accent" />
                                            <Label className="text-sm font-black uppercase italic text-foreground tracking-widest">Divisa Funcional Base</Label>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            {['EUR', 'USD', 'GBP', 'CHF'].map(curr => (
                                                <button key={curr} className={cn(
                                                    "h-16 rounded-2xl border text-xs font-black transition-all uppercase tracking-[0.2em]",
                                                    curr === 'EUR' ? "bg-accent border-accent text-accent-foreground shadow-xl shadow-accent/20" : "bg-muted border-border text-muted-foreground hover:text-foreground"
                                                )}>
                                                    {curr}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="space-y-8 p-10 rounded-[2rem] bg-muted/20 border border-border">
                                        <div className="flex items-center gap-4 mb-2">
                                            <Globe className="text-accent" />
                                            <Label className="text-sm font-black uppercase italic text-foreground tracking-widest">Localización Operativa</Label>
                                        </div>
                                        <div className="space-y-6">
                                            <div className="p-6 rounded-2xl bg-background/40 border border-border flex justify-between items-center">
                                                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Formato de Fecha</span>
                                                <span className="text-xs font-black text-foreground italic">DD / MM / YYYY</span>
                                            </div>
                                            <div className="p-6 rounded-2xl bg-background/40 border border-border flex justify-between items-center">
                                                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Separador Decimal</span>
                                                <span className="text-xs font-black text-foreground italic">Coma ( , )</span>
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
                                    <div className="space-y-1">
                                        <h3 className="text-2xl font-black uppercase italic text-foreground tracking-tighter">Log de Cambios Maestros</h3>
                                        <p className="text-[9px] font-black uppercase tracking-[0.3em] text-accent">Trazabilidad de la Configuración Holding</p>
                                    </div>
                                    <div className="space-y-3">
                                        {[
                                            { event: 'Entidad "Lyntra Global" actualizada', user: 'Admin System', time: 'Hace 5 min' },
                                            { event: 'Tipo impositivo IPSI modificado', user: 'Eliza Support', time: 'Hace 2h' },
                                            { event: 'Estructura Holding Refactorizada', user: 'Treasury Analyst', time: 'Ayer' },
                                        ].map((log, i) => (
                                            <div key={i} className="p-6 rounded-2xl bg-muted/20 border border-border flex items-center justify-between group hover:bg-muted/40 transition-all">
                                                <div className="flex items-center gap-6">
                                                    <div className="h-2 w-2 rounded-full bg-accent shadow-lg shadow-accent/20" />
                                                    <div>
                                                        <p className="text-sm font-black italic text-foreground">{log.event}</p>
                                                        <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest mt-1">Por {log.user} • {log.time}</p>
                                                    </div>
                                                </div>
                                                <History size={16} className="text-muted-foreground/40 group-hover:text-accent transition-colors" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </TabsContent>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </Tabs>

            {/* Wizard Modal Proxy */}
            {isWizardOpen && (
                <CompanyWizardModal
                    initialData={selectedCompany || undefined}
                    onClose={() => {
                        setIsWizardOpen(false);
                        setSelectedCompany(null);
                    }}
                    onSuccess={() => {
                        fetchCompanies();
                    }}
                />
            )}
        </div>
    );
}
