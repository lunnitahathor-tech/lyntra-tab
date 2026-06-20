"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { 
    Landmark, 
    Plus, 
    Search, 
    Globe, 
    ShieldCheck, 
    Box, 
    TrendingUp, 
    Filter, 
    MoreVertical, 
    ExternalLink,
    Building2,
    RefreshCw,
    Activity,
    AlertTriangle,
    CreditCard,
    ChevronRight,
    SearchCode,
    ShieldAlert,
    Trash2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { EntityWizard } from "@/components/financial/EntityWizard";

export default function EntidadesFinancierasPage() {
    const router = useRouter();
    const [entities, setEntities] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [isWizardOpen, setIsWizardOpen] = useState(false);

    const fetchEntities = async () => {
        setIsLoading(true);
        try {
            const res = await fetch("/api/financial/entities");
            const data = await res.json();
            if (data.success) {
                setEntities(data.data);
            } else {
                toast.error("Error al cargar entidades");
            }
        } catch (error) {
            toast.error("Error de conexión");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`¿Estás seguro de que deseas eliminar la entidad "${name}"? Esta acción no se puede deshacer.`)) return;
        
        try {
            const res = await fetch(`/api/financial/entities/${id}`, {
                method: 'DELETE'
            });
            const data = await res.json();
            if (data.success) {
                toast.success("Entidad eliminada correctamente");
                fetchEntities();
            } else {
                toast.error("Error al eliminar: " + (data.error || "Desconocido"));
            }
        } catch (error) {
            toast.error("Error de conexión al eliminar");
        }
    };

    useEffect(() => {
        fetchEntities();
    }, []);

    const filteredEntities = entities.filter(e => 
        e.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        e.legal_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.bic_swift?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-slate-950 p-6 md:p-10 space-y-10">
            {/* Header / Hero */}
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-white/5">
                <div className="space-y-2">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-[#BC13FE]/10 border border-[#BC13FE]/20 flex items-center justify-center text-[#BC13FE]">
                            <Landmark size={20} strokeWidth={2.5} />
                        </div>
                        <h1 className="text-4xl font-black text-white uppercase italic tracking-tighter leading-none">
                            Entidades <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#BC13FE] to-white/80 transition-all duration-1000">Financieras</span>
                        </h1>
                    </div>
                    <p className="text-white/40 text-[11px] font-black uppercase tracking-[0.4em] italic pl-1">
                        Gestión maestra de bancos, proveedores y conectores institucionales
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <Button 
                        onClick={() => setIsWizardOpen(true)}
                        className="h-12 px-8 bg-[#BC13FE] hover:bg-[#BC13FE]/90 text-white font-black uppercase text-[11px] tracking-widest rounded-2xl shadow-[0_0_20px_rgba(188,19,254,0.3)] transition-all active:scale-95 group"
                    >
                        <Plus className="mr-2 h-4 w-4 group-hover:rotate-90 transition-transform" /> Nueva Entidad
                    </Button>
                </div>
            </header>

            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                 {[
                    { label: "Total Entidades", value: entities.length, icon: Landmark, color: "#BC13FE" },
                    { label: "Países Activos", value: new Set(entities.map(e => e.country_code)).size, icon: Globe, color: "#00FFCC" },
                    { label: "Salud Conexión", value: "98.2%", icon: RefreshCw, color: "#6B21A8" },
                    { label: "Calidad Datos", value: "A+", icon: ShieldCheck, color: "#10B981" }
                 ].map((stat, i) => (
                    <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        key={i} 
                        className="p-6 rounded-3xl bg-white/5 border border-white/5 space-y-4 hover:bg-white/10 transition-all group overflow-hidden relative"
                    >
                        <div className="absolute top-0 right-0 h-24 w-24 bg-white/5 blur-[40px] opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="flex items-center justify-between relative z-10">
                            <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">{stat.label}</span>
                            <stat.icon size={16} style={{ color: stat.color }} className="opacity-50" />
                        </div>
                        <div className="flex items-end gap-2 relative z-10">
                            <span className="text-3xl font-black text-white uppercase italic tracking-tighter leading-none">{stat.value}</span>
                            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 mb-1 pulse" />
                        </div>
                    </motion.div>
                 ))}
            </div>

            {/* Filters Bar */}
            <div className="flex flex-col md:flex-row items-center gap-6">
                 <div className="flex-1 relative w-full group">
                    <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-white/20 group-focus-within:text-[#BC13FE] transition-colors" />
                    <Input 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="BUSCAR POR NOMBRE, BIC/SWIFT O JURISDICCIÓN..."
                        className="h-14 bg-white/5 border-white/10 rounded-2xl pl-14 text-white font-black uppercase tracking-widest text-[11px] placeholder:text-white/10 focus:border-[#BC13FE] transition-all"
                    />
                 </div>
                 <div className="flex items-center gap-4 w-full md:w-auto">
                    <Button variant="outline" className="h-14 bg-white/5 border-white/10 rounded-2xl px-6 text-white/40 hover:text-white font-black uppercase text-[10px] tracking-widest">
                        <Filter className="mr-2 h-4 w-4" /> Filtros
                    </Button>
                    <div className="h-14 flex items-center gap-1 bg-white/5 rounded-2xl px-2 border border-white/10">
                         <Button variant="ghost" className="h-10 w-10 p-0 rounded-xl bg-[#BC13FE] text-white">
                             <Box size={16} />
                         </Button>
                         <Button variant="ghost" className="h-10 w-10 p-0 rounded-xl text-white/40 hover:text-white">
                             <MoreVertical size={16} />
                         </Button>
                    </div>
                 </div>
            </div>

            {/* Grid Area */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 min-h-[400px]">
                {isLoading ? (
                    Array(8).fill(0).map((_, i) => (
                        <div key={i} className="h-64 bg-white/5 rounded-[2.5rem] animate-pulse border border-white/5" />
                    ))
                ) : filteredEntities.length > 0 ? (
                    filteredEntities.map((entity, i) => (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.05 }}
                            key={entity.id}
                            className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 flex flex-col hover:bg-white/10 hover:border-[#BC13FE]/30 transition-all group overflow-hidden relative h-full"
                        >
                            <div className="absolute top-0 right-0 h-40 w-40 bg-[#BC13FE]/5 blur-[60px] opacity-0 group-hover:opacity-100 transition-opacity" />
                            
                            <div className="flex items-start justify-between mb-8 relative z-10">
                                <div className="h-16 w-16 bg-white rounded-2xl flex items-center justify-center p-3 shadow-2xl group-hover:scale-105 transition-transform duration-500">
                                    {entity.logo_url ? (
                                        <img src={entity.logo_url} alt={entity.name} className="h-full w-full object-contain" />
                                    ) : (
                                        <Landmark className="text-slate-200 h-8 w-8" />
                                    )}
                                </div>
                                <div className={cn(
                                    "px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest",
                                    entity.status === 'ACTIVE' ? "bg-emerald-500 text-white" : "bg-orange-500 text-white"
                                )}>
                                    {entity.status}
                                </div>
                            </div>

                            <div className="space-y-1 relative z-10">
                                <span className="text-[10px] font-black text-[#BC13FE] uppercase tracking-[0.4em] leading-none">
                                    {entity.country_code} / SWIFT
                                </span>
                                <h3 className="text-2xl font-black text-white uppercase italic tracking-tighter truncate leading-tight">
                                    {entity.name}
                                </h3>
                                <p className="text-[10px] text-white/30 font-black uppercase tracking-widest truncate">
                                    {entity.legal_name || 'RAZÓN SOCIAL NO REGISTRADA'}
                                </p>
                            </div>

                            <div className="mt-8 pt-8 border-t border-white/5 grid grid-cols-2 gap-4 relative z-10">
                                <div className="space-y-1">
                                    <span className="text-[8px] font-black text-white/20 uppercase tracking-widest block">Productos</span>
                                    <div className="flex items-center gap-2">
                                        <Building2 size={12} className="text-white/40" />
                                        <span className="text-sm font-black text-white uppercase italic">0</span>
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-[8px] font-black text-white/20 uppercase tracking-widest block">Rating</span>
                                    <div className="flex items-center gap-2">
                                        <ShieldCheck size={12} className="text-emerald-500" />
                                        <span className="text-sm font-black text-white uppercase italic">{entity.rating_internal || 'B+'}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-auto pt-8 flex items-center justify-between relative z-10">
                                <Button variant="ghost" className="h-8 px-0 text-[10px] font-black text-white/40 hover:text-white uppercase tracking-widest group" onClick={() => router.push(`/gobierno-maestros/entidades/${entity.id}`)}>
                                     VER DETALLE <ChevronRight className="ml-1 h-3 w-3 group-hover:translate-x-1 transition-transform" />
                                 </Button>
                                 <div className="flex items-center gap-2">
                                     <Button 
                                         variant="ghost" 
                                         size="icon" 
                                         className="h-8 w-8 rounded-xl bg-white/5 hover:bg-rose-500/20 text-rose-500/50 hover:text-rose-500 transition-colors"
                                         onClick={() => handleDelete(entity.id, entity.name)}
                                     >
                                         <Trash2 size={14} />
                                     </Button>
                                     <Button variant="ghost" size="icon" className="h-8 w-8 rounded-xl bg-white/5 hover:bg-white/10 text-white/50">
                                         <ExternalLink size={14} />
                                     </Button>
                                 </div>
                            </div>
                        </motion.div>
                    ))
                ) : (
                    <div className="col-span-full h-96 flex flex-col items-center justify-center space-y-6">
                         <div className="h-24 w-24 rounded-[2.5rem] bg-white/5 border border-white/10 flex items-center justify-center opacity-40">
                             <Landmark className="text-white h-10 w-10" />
                         </div>
                         <div className="text-center space-y-2">
                             <p className="text-xl font-black text-white uppercase italic tracking-tighter">Bóveda Maestra Vacía</p>
                             <p className="text-[10px] text-white/20 font-black uppercase tracking-widest">No se han registrado centros financieros aún.</p>
                         </div>
                         <Button 
                            onClick={() => setIsWizardOpen(true)}
                            className="bg-white/5 border border-white/10 hover:bg-white/10 text-white px-8 h-12 rounded-2xl font-black uppercase text-[10px] tracking-widest"
                         >
                            INICIAR PROTOCOLO DE ALTA
                         </Button>
                    </div>
                )}
            </div>

            <AnimatePresence>
                {isWizardOpen && (
                    <EntityWizard 
                        onClose={() => setIsWizardOpen(false)} 
                        onSuccess={() => {
                            fetchEntities();
                            setIsWizardOpen(false);
                            toast.success("Maestro actualizado");
                        }} 
                    />
                )}
            </AnimatePresence>

            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background: rgba(255, 255, 255, 0.1);
                    border-radius: 10px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background: rgba(188, 19, 254, 0.5);
                }
                .pulse {
                    animation: pulse 2s infinite;
                }
                @keyframes pulse {
                    0% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.5; transform: scale(1.2); }
                    100% { opacity: 1; transform: scale(1); }
                }
                .italic-font {
                    font-style: italic;
                }
            `}</style>
        </div>
    );
}
