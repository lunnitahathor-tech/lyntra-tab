"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
    FolderTree,
    LayoutDashboard,
    Inbox,
    SearchCode,
    Workflow,
    ShieldEllipsis,
    Link2,
    Settings,
    ArrowRight,
    Search,
    Plus,
    Clock7,
    AlertTriangle,
    Zap,
    Briefcase
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-[2.5rem] border border-border bg-card backdrop-blur-3xl overflow-hidden shadow-2xl transition-all", className)}>
            {children}
        </div>
    );
}

export default function GestionDocumentalHub() {
    const router = useRouter();

    const sections = [
        { id: 'dashboard', label: 'Dashboard GDoc', icon: LayoutDashboard, sub: 'Visión Ejecutiva & Analytics', color: 'text-[#C448FA]' },
        { id: 'documentos', label: 'Repositorio', icon: FolderTree, sub: 'Explorador de Metadatos', color: 'text-indigo-400' },
        { id: 'bandeja-entrada', label: 'Bandeja Ingesta', icon: Inbox, sub: 'OCR & Clasificación Inicial', color: 'text-emerald-400' },
        { id: 'expedientes', label: 'Expedientes', icon: Briefcase, sub: 'Agrupaciones Contextuales', color: 'text-amber-400' },
        { id: 'busqueda-avanzada', label: 'Búsqueda', icon: SearchCode, sub: 'Motor Transversal GDoc', color: 'text-blue-400' },
        { id: 'workflows', label: 'Workflows', icon: Workflow, sub: 'Automatización & Aprobación', color: 'text-[#C448FA]' },
        { id: 'permisos', label: 'Permisos & GRC', icon: ShieldEllipsis, sub: 'Matriz de Acceso GRC', color: 'text-rose-400' },
        { id: 'conexiones-externas', label: 'Conectores', icon: Link2, sub: 'SharePoint, S3, GDrive', color: 'text-cyan-400' },
        { id: 'caducidad', label: 'Retención', icon: Clock7, sub: 'Ciclo de Vida Documental', color: 'text-orange-400' },
    ];

    return (
        <div className="min-h-screen bg-app p-12 custom-scrollbar animate-in fade-in duration-1000">
            {/* Header */}
            <div className="mb-16 flex flex-col md:flex-row items-end justify-between gap-10">
                <div className="space-y-4">
                    <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-accent">
                        <FolderTree size={14} /> Enterprise Document Intelligence
                    </div>
                    <h1 className="text-7xl font-black uppercase italic leading-none tracking-tighter text-foreground">
                        Gestión <span className="text-accent">Documental</span>
                    </h1>
                    <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-muted-foreground">
                        Metadata Hub, External Storage Connectors & GRC Workflow Layer
                    </p>
                </div>

                <div className="flex gap-4">
                     <div className="relative group min-w-[300px]">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-accent transition-colors" size={18} />
                        <Input 
                            placeholder="BUSCAR EN EL ARCHIVO GLOBAL..." 
                            className="h-14 pl-12 bg-muted border-border rounded-2xl text-[10px] font-black italic tracking-widest text-foreground focus:border-accent/30 transition-all placeholder:text-muted-foreground/30"
                        />
                    </div>
                    <Button className="h-14 px-8 bg-accent text-accent-foreground rounded-2xl flex items-center gap-3 shadow-lg hover:scale-105 active:scale-95 transition-all">
                        <Plus size={20} /> <span className="text-[10px] font-black uppercase italic tracking-widest">Subir Documento</span>
                    </Button>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                {[
                    { label: 'Documentos Indexados', value: '42.5K', icon: FolderTree },
                    { label: 'Pendientes OCR', value: '18', icon: Zap, alert: true },
                    { label: 'Almacenamiento (Ext)', value: '1.2 TB', icon: Link2 },
                    { label: 'Caducidades Próximas', value: '4', icon: AlertTriangle, status: 'Warning' }
                ].map((stat, i) => (
                    <PremiumShell key={i} className="p-8 group hover:border-accent/20 transition-all cursor-pointer">
                        <div className="flex justify-between items-start mb-4">
                            <stat.icon className={cn("text-muted-foreground/40 group-hover:text-accent transition-colors", stat.alert && "text-amber-500")} size={20} />
                            <div className="h-2 w-2 rounded-full bg-accent/20" />
                        </div>
                        <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-1">{stat.label}</p>
                        <h3 className="text-3xl font-black italic text-foreground tracking-tighter uppercase">{stat.value}</h3>
                    </PremiumShell>
                ))}
            </div>

            {/* Navigation Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {sections.map((section, i) => (
                    <motion.div 
                        key={section.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        onClick={() => router.push(`/configuracion/gestion-documental/${section.id}`)}
                        className="group"
                    >
                        <PremiumShell className="p-10 h-full flex flex-col justify-between hover:bg-muted/10 hover:border-accent/30 transition-all cursor-pointer relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                                <section.icon size={120} className="text-foreground" />
                            </div>
                            
                            <div className="space-y-6 relative z-10">
                                <div className={cn("h-14 w-14 rounded-2xl bg-muted flex items-center justify-center transition-all group-hover:scale-110 group-hover:bg-accent/10", section.color)}>
                                    <section.icon size={28} />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-xl font-black italic text-foreground uppercase tracking-tighter">{section.label}</h3>
                                    <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-[0.2em] italic leading-relaxed">{section.sub}</p>
                                </div>
                            </div>

                            <div className="mt-8 flex items-center justify-between relative z-10">
                                <div className="h-[1px] flex-1 bg-border group-hover:bg-accent/20 transition-colors" />
                                <ArrowRight className="ml-4 text-muted-foreground group-hover:text-accent group-hover:translate-x-2 transition-all" size={20} />
                            </div>
                        </PremiumShell>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
