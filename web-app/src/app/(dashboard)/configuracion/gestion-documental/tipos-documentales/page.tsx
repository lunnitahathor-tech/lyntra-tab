"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
    ListTree,
    ArrowLeft,
    Plus,
    Tag,
    Layers,
    ShieldCheck,
    Clock7,
    Search,
    Filter,
    ArrowUpRight,
    Settings,
    FileText,
    FileImage,
    FileCode,
    HelpCircle,
    ChevronDown,
    Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const docTypes = [
    { id: 'TYP-001', name: 'Factura Recibida', category: 'Finanzas', retention: '10 Años', security: 'Standard', rules: 4 },
    { id: 'TYP-002', name: 'Contrato de Préstamo', category: 'Deuda', retention: 'Permanente', security: 'High', rules: 12 },
    { id: 'TYP-003', name: 'Escritura Notarial', category: 'Legal', retention: 'Permanente', security: 'Critical', rules: 8 },
    { id: 'TYP-004', name: 'Nómina Empleado', category: 'RRHH', retention: '5 Años', security: 'Restricted', rules: 6 },
    { id: 'TYP-005', name: 'Extracto Bancario', category: 'Tesoreria', retention: '10 Años', security: 'Standard', rules: 2 },
];

function PremiumShell({ children, className }: { children: React.ReactNode, className?: string }) {
    return (
        <div className={cn("rounded-[2.5rem] border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-white/[0.02] backdrop-blur-3xl overflow-hidden shadow-2xl", className)}>
            {children}
        </div>
    );
}

export default function TiposDocumentalesPage() {
    const router = useRouter();
    const handleBack = () => router.push('/configuracion/gestion-documental');

    return (
        <div className="min-h-screen bg-white dark:bg-black p-12 custom-scrollbar animate-in fade-in duration-1000">
            {/* Header */}
            <div className="mb-16 flex flex-col md:flex-row items-end justify-between gap-10">
                <div className="space-y-4">
                    <Button
                        variant="ghost"
                        onClick={handleBack}
                        className="h-10 px-4 -ml-2 text-slate-500 hover:text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-100 dark:bg-white/5 rounded-xl flex items-center gap-2 group transition-all"
                    >
                        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#C448FA]">Gestión Documental</span>
                    </Button>

                    <div className="space-y-2">
                        <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-[#C448FA]">
                            <ListTree size={14} /> Taxonomy & Metadata Rules Desk
                        </div>
                        <h1 className="text-6xl font-black uppercase italic leading-none tracking-tighter text-slate-800 dark:text-white">
                            Tipos <span className="text-[#C448FA]">Documentales</span>
                        </h1>
                        <p className="px-1 text-[11px] font-black uppercase italic tracking-[0.4em] text-slate-500">
                            Class Governance, Taxonomy Definitions & Automated Business Rules
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                     <Button className="h-14 px-10 rounded-[1.5rem] bg-[#C448FA] text-white text-[11px] font-black uppercase italic tracking-[0.2em] shadow-sm dark:shadow-[0_10px_30px_rgba(196,72,250,0.3)] hover:scale-105 transition-all flex items-center gap-3">
                        <Plus size={18} /> Nueva Clase
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
                {/* Taxonomy Tree / List */}
                <main className="xl:col-span-8 space-y-8">
                     <PremiumShell className="p-10 space-y-10">
                        <div className="flex justify-between items-center">
                            <h4 className="text-xl font-black italic tracking-tighter text-slate-800 dark:text-white uppercase">Jerarquía de Clases & Taxonomía</h4>
                            <div className="relative group">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-hover:text-[#C448FA] transition-colors" size={14} />
                                <Input placeholder="BUSCAR CLASE..." className="h-10 pl-10 w-48 bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/5 rounded-lg text-[8px] font-black italic tracking-widest text-slate-800 dark:text-white focus:border-[#C448FA]/30 transition-all placeholder:text-slate-700" />
                            </div>
                        </div>

                        <div className="space-y-4">
                             {docTypes.map((type, i) => (
                                 <motion.div 
                                    key={type.id} 
                                    initial={{ opacity: 0, x: -10 }} 
                                    animate={{ opacity: 1, x: 0 }} 
                                    transition={{ delay: i * 0.1 }}
                                 >
                                    <div className="p-8 bg-white/[0.01] border border-slate-200 dark:border-white/5 rounded-2xl group hover:border-[#C448FA]/20 transition-all flex flex-col md:flex-row md:items-center justify-between gap-8 cursor-pointer">
                                        <div className="flex items-center gap-8">
                                            <div className="h-12 w-12 rounded-xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-[#C448FA] group-hover:scale-110 transition-transform">
                                                <FileText size={20} />
                                            </div>
                                            <div>
                                                <div className="text-[12px] font-black italic text-slate-800 dark:text-white uppercase tracking-widest group-hover:text-[#C448FA] transition-colors">{type.name}</div>
                                                <div className="flex items-center gap-4 mt-1">
                                                    <span className="text-[8px] font-bold text-slate-700 uppercase tracking-widest">Cat: {type.category}</span>
                                                    <span className="text-[8px] font-bold text-slate-700 uppercase tracking-widest flex items-center gap-2">
                                                        <Clock7 size={10} className="text-[#C448FA]" /> {type.retention}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-8 border-l border-slate-200 dark:border-white/5 pl-8">
                                            <div className="text-center">
                                                <div className="text-[8px] font-black text-slate-600 uppercase italic">Seguridad</div>
                                                <Badge className={cn(
                                                    "mt-1 font-black text-[7px] uppercase border-none tracking-widest",
                                                    type.security === 'Critical' ? 'bg-rose-500/10 text-rose-500 shadow-sm dark:shadow-[0_0_15px_rgba(244,63,94,0.1)]' : 
                                                    type.security === 'High' ? 'bg-amber-500/10 text-amber-500' : 'bg-slate-100 dark:bg-white/5 text-slate-400'
                                                )}>{type.security}</Badge>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-[8px] font-black text-slate-600 uppercase italic">Reglas</div>
                                                <div className="text-[14px] font-black text-slate-800 dark:text-white italic tracking-tighter mt-1">{type.rules}</div>
                                            </div>
                                            <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-800 hover:text-[#C448FA] transition-colors">
                                                <ArrowUpRight size={18} />
                                            </Button>
                                        </div>
                                    </div>
                                 </motion.div>
                             ))}
                        </div>
                     </PremiumShell>
                </main>

                {/* Info Panel: Rules Preview */}
                <aside className="xl:col-span-4 space-y-8">
                     <PremiumShell className="p-10 space-y-10 bg-gradient-to-br from-[#C448FA]/5 to-transparent border-[#C448FA]/10">
                         <div className="flex items-center gap-4">
                             <ShieldCheck className="text-[#C448FA]" size={24} />
                             <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-800 dark:text-white italic">Motor de Reglas GDoc</h4>
                         </div>
                         <div className="space-y-6">
                              <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest leading-relaxed italic">
                                  Las reglas definen comportamientos automáticos por clase. Se basan en triggers de tiempo, eventos delegados o IA Verification.
                              </p>
                              <div className="space-y-4">
                                   {[
                                       { label: 'Auto-Expediente', desc: 'Mover a Auditoría si Meta:Audit' },
                                       { label: 'Blockchain Hash', desc: 'Inmutabilidad activada (Legal)' },
                                       { label: 'Dual View Required', desc: '2 Aprobadores (Finanzas)' },
                                   ].map((r, i) => (
                                       <div key={i} className="flex gap-4 p-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-xl">
                                           <div className="h-2 w-2 rounded-full bg-[#C448FA] shrink-0 mt-1" />
                                           <div className="space-y-1">
                                               <div className="text-[9px] font-black text-slate-800 dark:text-white uppercase italic tracking-widest">{r.label}</div>
                                               <div className="text-[8px] font-bold text-slate-700 uppercase">{r.desc}</div>
                                           </div>
                                       </div>
                                   ))}
                              </div>
                              <Button className="w-full h-12 bg-[#C448FA]/5 border border-[#C448FA]/10 text-[#C448FA] text-[10px] font-black uppercase italic tracking-widest rounded-xl hover:bg-[#C448FA] hover:text-white transition-all">Editar Motor Global</Button>
                         </div>
                     </PremiumShell>
                </aside>
            </div>
        </div>
    );
}
